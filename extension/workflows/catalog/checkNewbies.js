(async () => {
  'use strict';
  const UID = 'api::product.product', ATTR = 'api::attribute.attribute';
  const BASE = '/content-manager/collection-types/', LOCALE = 'ru';
  const SIZE = 100, CONCURRENCY = 4, PAUSE = 350;
  const KEY = 'tmCheckNewbiesPendingV1', LOCK = '__tmCheckNewbiesRunning', TAG = '[checkNewbies]';
  const TEXT = ['name1', 'name2', 'detail_text'];
  const MEDIA = ['detail_picture', 'preview_picture'];
  const REL = ['attributes', 'brand', 'categories'];
  const SCALAR = ['name', 'newFrom1C', ...TEXT, ...MEDIA];
  const ds = window.__tmStrapiDesignSystem, token = window.__tmStrapiAuth?.getToken();
  if (window[LOCK]) throw Error('Проверка уже запущена');
  if (!ds?.createToolStatus) throw Error('Выполните forceUpdate()');
  if (!token) throw Error('Нет авторизации Strapi');
  window[LOCK] = true;
  const report = { status: 'running', locale: LOCALE, total: 0, checked: 0, incomplete: 0,
    complete: 0, exceptions: 0, toTrue: 0, toFalse: 0, unchanged: 0, updated: 0, processed: 0,
    requests: 0, detailFallbacks: 0, relationFallbacks: 0, barcodeFallbacks: 0, paginationFallbacks: 0,
    changes: [], output: [], writes: [], pending: null, error: '' };
  window.checkNewbiesReport = report;
  let ui, stop, apply, save, stopped = false, scanned = false;
  let lastPhase = '', lastLog = -Infinity;
  const started = Date.now(), own = (v, k) => Object.hasOwn(v, k);
  const valid = v => typeof v === 'string' && /^[a-zA-Z0-9]+$/.test(v);
  const ensure = (ok, msg) => { if (!ok) throw Error(msg); };
  const guard = () => ensure(!stopped, 'Остановлено пользователем');
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const url = (p, q) => p + '?' + new URLSearchParams(q);
  const path = (uid, id) => BASE + uid + '/' + encodeURIComponent(id);
  const unwrap = v => v && typeof v === 'object' && own(v, 'data') ? v.data : v;
  async function request(p, method = 'GET', body) {
    report.requests++;
    const res = await fetch(p, { method, credentials: 'include',
      headers: { Accept: 'application/json', Authorization: 'Bearer ' + token,
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
    ensure(res.ok, method + ' HTTP ' + res.status + ': ' + p);
    return res.json();
  }
  async function read(uid, id, status = 'draft') {
    const { data } = await request(url(path(uid, id), { locale: LOCALE, status }));
    ensure(data?.documentId === id && data.locale === LOCALE &&
      (status === 'draft' ? data.publishedAt === null : !!data.publishedAt),
      'Не подтверждена версия ' + status + ': ' + id);
    return data;
  }
  function pagination(data, page, size) {
    const p = data?.pagination;
    ensure(Array.isArray(data?.results) && Number.isSafeInteger(p?.total) && p.total >= 0 &&
      Number.isSafeInteger(p.pageCount) && p.pageCount >= 0 && Number(p.page) === page &&
      data.results.length <= size && (p.total === 0 ? data.results.length === 0 && p.pageCount <= 1 :
      p.pageCount >= page && data.results.length > 0), 'Некорректная пагинация');
    return p;
  }
  function rel(raw, single) {
    const v = unwrap(raw);
    if (v === null) return { count: 0, rows: [] };
    if (v && typeof v === 'object' && own(v, 'count')) {
      ensure(Number.isSafeInteger(v.count) && v.count >= 0 && (!single || v.count <= 1), 'Некорректный count');
      return { count: v.count, rows: v.count === 0 ? [] : null };
    }
    if (v === undefined) return { count: null, rows: null };
    const rows = (Array.isArray(v) ? v : [v]).map(unwrap);
    if (!rows.every(r => valid(r?.documentId)) ||
      new Set(rows.map(r => r.documentId)).size !== rows.length) return { count: null, rows: null };
    ensure(!single || rows.length <= 1, 'Некорректная to-one relation');
    return { count: rows.length, rows };
  }
  async function relations(id, field, expected) {
    report.relationFallbacks++;
    let prior = null;
    async function collect(size, retry) {
      const rows = [], seen = new Map();
      let total = null, pages = 1;
      for (let page = 1; page <= pages; page++) {
        const data = await request(url('/content-manager/relations/' + UID + '/' + encodeURIComponent(id) + '/' + field,
          { locale: LOCALE, status: 'draft', page, pageSize: size }));
        const p = pagination(data, page, size);
        if (total === null) {
          total = p.total; pages = p.pageCount;
          ensure((expected === null || total === expected) && (prior === null || total === prior),
            'Изменился count: ' + id + '/' + field);
        }
        ensure(p.total === total && p.pageCount === pages, 'Изменились relations: ' + id + '/' + field);
        for (const raw of data.results) {
          const r = unwrap(raw);
          ensure(valid(r?.documentId) && r.locale === LOCALE, 'Некорректная relation: ' + id + '/' + field);
          const old = seen.get(r.documentId);
          if (old) {
            if (!retry && old.page !== page && Number.isSafeInteger(r.id) && r.id === old.id) {
              prior = total; return null;
            }
            throw Error('Дубль relation: ' + id + '/' + field);
          }
          seen.set(r.documentId, { page, id: r.id }); rows.push(r);
        }
      }
      ensure(rows.length === total && (field !== 'brand' || rows.length <= 1), 'Неполные relations: ' + id);
      return rows;
    }
    let rows = await collect(SIZE, false);
    if (rows === null) {
      report.paginationFallbacks++;
      console.warn(TAG, 'Повтор пагинации', id, field, 97);
      rows = await collect(97, true);
    }
    return { count: rows.length, rows };
  }
  function media(raw) {
    const v = unwrap(raw);
    if (v === null) return false;
    const id = typeof v === 'number' ? v : v?.id;
    return Number.isSafeInteger(id) && id > 0 ? true : undefined;
  }
  function text(v, rich) {
    ensure(v === null || typeof v === 'string', 'Некорректный текст');
    if (v === null) return false;
    if (!rich) return !!v.trim();
    const t = document.createElement('template');
    t.innerHTML = v;
    t.content.querySelectorAll('script,style').forEach(n => n.remove());
    return !!t.content.textContent.replace(/[\u200b-\u200d\uFEFF]/g, '').trim();
  }
  async function classify(row, fresh = false) {
    const id = row.documentId;
    ensure(valid(id) && row.locale === LOCALE, 'Некорректный Product');
    if (SCALAR.some(k => !own(row, k)) || MEDIA.some(k => media(row[k]) === undefined)) {
      report.detailFallbacks++; row = await read(UID, id); fresh = true;
    }
    ensure(SCALAR.every(k => own(row, k)) && typeof row.name === 'string' &&
      [true, false, null].includes(row.newFrom1C), 'Неполный Product: ' + id);
    const missing = [], links = {};
    for (const k of TEXT) if (!text(row[k], k === 'detail_text')) missing.push(k);
    for (const k of MEDIA) {
      const v = media(row[k]);
      ensure(v !== undefined, 'Некорректный Media: ' + id + '/' + k);
      if (!v) missing.push(k);
    }
    for (const k of REL) {
      let r = rel(row[k], k === 'brand');
      if (r.count === null) r = await relations(id, k, null);
      links[k] = r;
      if (!r.count) missing.push(k);
    }
    let exception = row.name.toLowerCase().includes('подарок') ? 'gift' : '';
    if (!exception && missing.length && links.attributes.count) {
      const attrs = fresh || !links.attributes.rows ?
        (await relations(id, 'attributes', links.attributes.count)).rows : links.attributes.rows;
      for (const a of attrs) {
        ensure(!a.locale || a.locale === LOCALE, 'Неверная локаль Attribute: ' + a.documentId);
        let barcode = a.barcode;
        if (typeof barcode !== 'string') {
          report.barcodeFallbacks++; barcode = (await read(ATTR, a.documentId)).barcode;
        }
        ensure(typeof barcode === 'string', 'Нет barcode: ' + a.documentId);
        if (barcode.startsWith('2000')) { exception = 'barcode2000'; break; }
      }
    }
    return { documentId: id, name: row.name, current: row.newFrom1C, target: !!missing.length && !exception,
      missing, exception };
  }
  function counts() {
    return 'Неполных без исключений: ' + report.incomplete + ' · Полных: ' + report.complete +
      ' · Исключений: ' + report.exceptions + '\nНа true: ' + report.toTrue + ' · На false: ' + report.toFalse;
  }
  function render(phase, done, total, detail = '') {
    ui.phase.textContent = phase; ui.setProgress(done, total);
    ui.detail.textContent = ds.formatToolProgress(done, total) + '\n' + detail;
    const now = performance.now();
    if (lastPhase !== phase || now - lastLog >= 5000 || done === total) {
      console.info(TAG, phase, { done, total, requests: report.requests, updated: report.updated,
        detailFallbacks: report.detailFallbacks, relationFallbacks: report.relationFallbacks,
        barcodeFallbacks: report.barcodeFallbacks, paginationFallbacks: report.paginationFallbacks,
        elapsedSeconds: Math.round((Date.now() - started) / 1000) });
      lastPhase = phase; lastLog = now;
    }
  }
  async function scan() {
    const seen = new Set(), output = [];
    let pages = 1, prev = 0;
    for (let page = 1; page <= pages; page++) {
      guard();
      const q = { locale: LOCALE, status: 'draft', page, pageSize: SIZE, sort: 'id:ASC' };
      for (const k of MEDIA) q['populate[' + k + '][fields][0]'] = 'id';
      for (const k of REL) q['populate[' + k + '][fields][0]'] = 'documentId';
      q['populate[attributes][fields][1]'] = 'barcode';
      const data = await request(url(BASE + UID, q)), p = pagination(data, page, SIZE);
      if (page === 1) { report.total = p.total; pages = p.pageCount; }
      ensure(p.total === report.total && p.pageCount === pages, 'Изменилось количество Product');
      const rows = data.results.map(unwrap);
      for (const row of rows) {
        ensure(valid(row?.documentId) && row.locale === LOCALE && Number.isSafeInteger(row.id) &&
          row.id > prev && !seen.has(row.documentId), 'Дубль или неверный порядок Product');
        seen.add(row.documentId); prev = row.id;
      }
      for (let i = 0; i < rows.length; i += CONCURRENCY) {
        guard();
        const batch = await Promise.allSettled(rows.slice(i, i + CONCURRENCY).map(r => classify(r)));
        for (const result of batch) {
          if (result.status === 'rejected') throw result.reason;
          const r = result.value;
          if (r.exception) report.exceptions++;
          else if (r.target) report.incomplete++;
          else report.complete++;
          if (r.target) output.push(r.documentId);
          if (r.current !== r.target) {
            report.changes.push(r);
            if (r.target) report.toTrue++; else report.toFalse++;
          } else report.unchanged++;
          report.checked++;
        }
        ui.setProgress(report.checked, report.total);
      }
      render('Аудит Product RU', report.checked, report.total, counts());
    }
    guard(); ensure(report.checked === report.total, 'Обход не завершён');
    report.output = output.sort(); scanned = true;
  }
  function download() {
    ensure(scanned && report.status === 'completed', 'CSV ещё не готов');
    const href = URL.createObjectURL(new Blob(['\uFEFF' + ['productDocumentId', ...report.output].join('\r\n')],
      { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = href; a.download = 'checkNewbies.csv';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  }
  function stopRun() { stopped = true; stop.disabled = true; stop.textContent = 'Остановка…'; }
  function confirm(phase, detail) {
    render(phase, report.processed, report.changes.length, detail);
    stop.textContent = 'Отмена'; apply.hidden = false;
    return new Promise(resolve => {
      const finish = yes => {
        apply.hidden = true; apply.onclick = null;
        stop.textContent = 'Остановить'; stop.onclick = stopRun;
        ui.dialog.removeEventListener('cancel', cancel);
        if (!yes) stopped = true;
        resolve(yes);
      };
      const cancel = () => finish(false);
      apply.onclick = () => finish(true); stop.onclick = cancel;
      ui.dialog.addEventListener('cancel', cancel);
    });
  }
  function journal(log, stage) {
    log.stage = stage;
    const value = { documentId: log.documentId, locale: LOCALE, previous: log.previous, target: log.target, stage };
    localStorage.setItem(KEY, JSON.stringify(value)); report.pending = value;
  }
  async function verifyPublished(id, target) {
    const p = await read(UID, id, 'published'), d = await read(UID, id);
    ensure(p.newFrom1C === target && d.newFrom1C === target, 'Publish не подтверждён: ' + id);
  }
  async function recover() {
    const raw = localStorage.getItem(KEY);
    if (!raw) return;
    const p = JSON.parse(raw);
    ensure(valid(p.documentId) && p.locale === LOCALE && typeof p.target === 'boolean', 'Некорректный журнал');
    report.pending = p;
    render('Проверка предыдущей операции', 0, 1, p.documentId);
    await verifyPublished(p.documentId, p.target);
    localStorage.removeItem(KEY); report.pending = null;
  }
  async function update(plan) {
    const id = plan.documentId, log = { documentId: id, target: plan.target, previous: null, stage: 'read', status: 'running' };
    report.writes.push(log);
    try {
      ensure(!localStorage.getItem(KEY), 'Есть неподтверждённая операция');
      const before = await read(UID, id), live = await classify(before, true);
      ensure(live.target === plan.target, 'Контент изменился: ' + id + '. Повторите аудит.');
      log.previous = live.current;
      if (live.current === live.target) { log.status = 'unchanged'; report.unchanged++; return false; }
      ensure(typeof before.updatedAt === 'string' && before.updatedAt, 'Нет updatedAt: ' + id);
      const check = await read(UID, id);
      ensure(check.updatedAt === before.updatedAt && check.newFrom1C === before.newFrom1C, 'Product изменился перед Save: ' + id);
      guard(); journal(log, 'save');
      await request(url(path(UID, id), { locale: LOCALE }), 'PUT', { newFrom1C: live.target });
      journal(log, 'verify_save');
      const saved = await read(UID, id);
      ensure(saved.newFrom1C === live.target && (await classify(saved, true)).target === live.target, 'Save не подтверждён: ' + id);
      const current = await read(UID, id);
      ensure(current.updatedAt === saved.updatedAt && current.newFrom1C === live.target, 'Product изменился перед Publish: ' + id);
      journal(log, 'publish');
      await request(url(path(UID, id) + '/actions/publish', { locale: LOCALE }), 'POST', {});
      journal(log, 'verify_publish');
      await verifyPublished(id, live.target);
      localStorage.removeItem(KEY); report.pending = null;
      log.status = 'completed'; log.stage = 'complete'; report.updated++; return true;
    } catch (error) {
      log.status = report.pending ? 'verification_required' : 'error'; log.error = error.message; throw error;
    }
  }
  try {
    ui = ds.createToolStatus('catalog/checkNewbies.js');
    stop = ui.button('Остановить'); apply = ui.button('Продолжить'); apply.classList.add('tm-ds-button-primary');
    save = ui.button('Скачать CSV'); apply.hidden = save.hidden = true;
    stop.onclick = stopRun; save.onclick = download; ui.open();
    await recover(); await scan();
    console.info(TAG, 'План', report.changes);
    if (report.changes.length) {
      if (!await confirm('Аудит завершён', counts() + '\nБудет опубликован текущий RU Draft изменяемых записей. Начать с одного товара?')) {
        report.status = 'cancelled'; return;
      }
      let pilot = false;
      for (const plan of report.changes) {
        if (stopped) break;
        const changed = await update(plan); report.processed++;
        render('Save → Publish → Verify', report.processed, report.changes.length, 'Опубликовано: ' + report.updated + '\n' + plan.documentId);
        if (changed && !pilot) {
          pilot = true;
          if (!stopped && report.processed < report.changes.length &&
            !await confirm('Контрольный товар проверен', 'Продолжить обработку остальных: ' + (report.changes.length - report.processed) + '?')) break;
        }
        if (!stopped && report.processed < report.changes.length) await sleep(PAUSE);
      }
    }
    if (stopped) { report.status = 'stopped'; return; }
    ensure(report.processed === report.changes.length, 'Обработка не завершена');
    report.status = 'completed'; save.hidden = false; download();
  } catch (error) {
    report.status = stopped && !report.pending ? 'stopped' : 'error'; report.error = error.message;
    console.error(TAG, error);
  } finally {
    report.elapsedMs = Date.now() - started; window[LOCK] = false;
    if (ui && stop) {
      apply.hidden = true;
      render(report.status === 'completed' ? 'Проверка завершена' : report.status === 'error' ? 'Ошибка' : 'Остановлено',
        scanned ? report.processed : report.checked, scanned ? report.changes.length : report.total,
        counts() + '\nОпубликовано: ' + report.updated + (report.status === 'completed' ?
        ' · В CSV: ' + report.output.length : '\nИтоговый CSV не сформирован.') +
        (report.error ? '\n' + report.error : '') +
        (report.pending ? '\nТребуется проверка: ' + report.pending.documentId + ' · ' + report.pending.stage : ''));
      ui.finish(stop);
    }
    console.info(TAG, 'Итог', report);
  }
})();
