(async () => {
  'use strict';
  const api = window.__tm.api;
  const ds = window.__tm.design;
  if (!ds?.createToolProgress) throw Error('Обновите расширения через forceUpdate()');
  const __tm = ds.createToolProgress('catalog/checkNewbies.js');
  const UID = 'api::product.product', BASE = '/content-manager/collection-types/', LOCALE = 'ru';
  const {collectionPageSize} = api.pagination;
  const TEXT = ['name1'], MEDIA = ['detail_picture'], REL = ['attributes', 'brand', 'categories'];
  const started = performance.now();
  const report = {status: 'running', locale: LOCALE, total: 0, checked: 0, incomplete: 0,
    complete: 0, exceptions: 0, toTrue: 0, toFalse: 0, unchanged: 0, requests: 0,
    changes: [], output: [], writes: [], planned: 0, published: 0, failed: 0, pending: 0};
  window.checkNewbiesReport = report;
  const own = (v, k) => Object.hasOwn(v, k);
  const valid = v => typeof v === 'string' && /^[a-zA-Z0-9]+$/.test(v);
  const ensure = (ok, msg) => { if (!ok) throw Error(msg); };
  const guard = () => ensure(!__tm.st.stop, 'Остановлено');
  const url = (p, q) => p + '?' + new URLSearchParams(q);
  const unwrap = v => v && typeof v === 'object' && own(v, 'data') ? v.data : v;
  const request = p => api.get(p, {onAttempt: () => report.requests++});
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
  function media(raw) {
    const v = unwrap(raw);
    if (v === null) return false;
    const id = typeof v === 'number' ? v : v?.id;
    return Number.isSafeInteger(id) && id > 0 ? true : undefined;
  }
  function text(v) {
    ensure(v === null || typeof v === 'string', 'Некорректный текст');
    return v !== null && !!v.trim();
  }
  async function scan() {
    const fields = ['id', 'documentId', 'locale', 'publishedAt', 'name', 'name1', 'newFrom1C'];
    const conditions = [
      ['[name1][$null]', 'true'], ['[name1][$eq]', ''],
      ['[detail_picture][id][$null]', 'true'], ['[brand][id][$null]', 'true'],
      ['[categories][id][$null]', 'true'], ['[attributes][id][$null]', 'true'],
      ['[newFrom1C][$eq]', 'true'], ['[newFrom1C][$null]', 'true']
    ];
    const whitespace = Array.from('\u0009\u000A\u000B\u000C\u000D\u0020\u00A0\u1680' +
      '\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007' +
      '\u2008\u2009\u200A\u2028\u2029\u202F\u205F\u3000\uFEFF');
    async function collect(phase, filters, selected) {
      const rows = new Map();
      let total = null, pages = null, prev = 0;
      for (let page = 1; pages === null || page <= pages; page++) {
        guard();
        const q = {locale: LOCALE, status: 'draft', page, pageSize: collectionPageSize, sort: 'id:ASC'};
        selected.forEach((field, i) => { q['fields[' + i + ']'] = field; });
        for (const [key, value] of filters) q[key] = value;
        const data = await request(url(BASE + UID, q));
        const p = api.pageInfo(data, page, collectionPageSize);
        if (total === null) { total = p.total; pages = p.pageCount; __tm.phase(phase, Math.max(1, pages)); }
        ensure(p.total === total && p.pageCount === pages, 'Изменилась выборка: ' + phase);
        for (const row of p.rows) {
          ensure(valid(row.documentId) && row.locale === LOCALE && row.publishedAt === null &&
            Number.isSafeInteger(row.id) && row.id > prev && !rows.has(row.documentId),
            'Некорректный Product: ' + phase);
          prev = row.id; rows.set(row.documentId, row);
        }
        __tm.step();
      }
      guard(); ensure(rows.size === total, 'Неполная выборка: ' + phase);
      return rows;
    }
    const candidates = await collect('Конфигурация: кандидаты', conditions.map(([key, value], i) =>
      ['filters[$or][' + i + ']' + key, value]), fields);
    const barcode = await collect('Конфигурация: barcode 2000',
      [['filters[attributes][barcode][$startsWith]', '2000']], fields.slice(0, 4));
    const spaces = await collect('Конфигурация: пробельные символы', whitespace.map((char, i) =>
      ['filters[$or][' + i + '][name1][$startsWith]', char]), fields);
    report.selection = {candidates: candidates.size, barcode: barcode.size, whitespace: spaces.size};
    for (const [id, row] of spaces) if (!candidates.has(id)) candidates.set(id, row);
    report.total = candidates.size;
    __tm.phase('Конфигурация: классификация', 1);
    const output = [];
    for (const [id, row] of candidates) {
      guard();
      ensure(typeof row.name === 'string' && [true, false, null].includes(row.newFrom1C),
        'Некорректные поля: ' + id);
      const missing = [];
      for (const k of TEXT) if (!text(row[k])) missing.push(k);
      for (const k of MEDIA) {
        const v = media(row[k]);
        ensure(v !== undefined, 'Некорректный Media: ' + id);
        if (!v) missing.push(k);
      }
      const links = {};
      for (const k of REL) {
        const r = rel(row[k], k === 'brand');
        ensure(r.count !== null, 'Некорректная relation: ' + id + '/' + k);
        links[k] = r;
        if (!r.count) missing.push(k);
      }
      const exception = row.name.toLowerCase().includes('подарок') ? 'gift' :
        missing.length && links.attributes.count && barcode.has(id) ? 'barcode2000' : '';
      const target = !!missing.length && !exception;
      const r = {documentId: id, name: row.name, current: row.newFrom1C, target, missing, exception};
      if (exception) report.exceptions++;
      else if (target) report.incomplete++;
      else report.complete++;
      if (target) output.push(id);
      if (r.current !== target) {
        report.changes.push(r);
        if (target) report.toTrue++; else report.toFalse++;
      } else report.unchanged++;
      report.checked++;
    }
    guard(); ensure(report.checked === report.total, 'Обход не завершён');
    report.output = output.sort();
    __tm.step();
  }

  function download(filename, headers, rows) {
    const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const csv = [headers.join(';'), ...rows.map(row => headers.map(k => q(row[k])).join(';'))].join('\r\n');
    const href = URL.createObjectURL(new Blob(['\uFEFF' + csv], {type: 'text/csv;charset=utf-8'}));
    const a = Object.assign(document.createElement('a'), {href, download: filename});
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  }
  async function publish(plan) {
    const p = BASE + UID + '/' + encodeURIComponent(plan.documentId) + '/actions/publish?locale=' + LOCALE;
    try {
      const data = await api.post(p, {newFrom1C: plan.target}, {onAttempt: () => report.requests++});
      const row = unwrap(data);
      ensure(row?.documentId === plan.documentId && row.locale === LOCALE &&
        !!row.publishedAt && row.newFrom1C === plan.target, 'Ответ Publish не подтверждает изменение');
      return {...plan, ok: true, error: ''};
    } catch (error) {
      return {...plan, ok: false, error: error.message || String(error)};
    }
  }
  try {
    __tm.phase('Конфигурация', 1);
    await scan();
    guard();
    report.planned = report.changes.length;
    report.pending = report.planned;
    console.table(report.changes);
    if (report.planned) {
      __tm.phase('Редакция / Публикация', report.planned);
      for (const plan of report.changes) {
        if (__tm.st.stop) break;
        const result = await publish(plan);
        report.writes.push(result);
        report.pending--;
        if (result.ok) report.published++;
        else { report.failed++; __tm.st.failed++; }
        __tm.step();
      }
    }
    __tm.phase('Отчёт', 1);
    download('checkNewbies.csv', ['productDocumentId'], report.output.map(productDocumentId => ({productDocumentId})));
    const errors = report.writes.filter(row => !row.ok);
    if (errors.length) download('checkNewbies-errors.csv', ['documentId', 'current', 'target', 'error'], errors);
    report.status = __tm.st.stop ? 'stopped' : report.failed ? 'completed-with-issues' : report.planned ? 'completed' : 'no-changes';
    __tm.step();
    __tm.finish(__tm.st.stop ? 'Остановлено' : report.failed ? 'Завершено с ошибками' : report.planned ? 'Завершено' : 'Изменений нет');
  } catch (error) {
    report.status = __tm.st.stop ? 'stopped' : 'error';
    report.error = error.message;
    if (!__tm.st.stop) __tm.st.failed++;
    __tm.finish(__tm.st.stop ? 'Остановлено' : 'Ошибка: ' + error.message);
    console.error(error);
  } finally {
    report.elapsedMs = Math.round(performance.now() - started);
    console.log('[checkNewbies] Итог', report);
    if (!__tm.finished) __tm.finish('Завершено');
  }
})();
