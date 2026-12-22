(async () => {
  'use strict';

function visibleText(value, html) {
  let text = value ?? '';
  if (html && /[<&]/u.test(text)) {
    const template = document.createElement('template');
    template.innerHTML = text;
    for (const node of template.content.querySelectorAll('script,style,template,noscript,head')) node.remove();
    for (const node of template.content.querySelectorAll('br,hr')) node.replaceWith(document.createTextNode(' '));
    for (const node of template.content.querySelectorAll('p,div,li,ul,ol,section,article,h1,h2,h3,h4,h5,h6,table,tr,td,th,blockquote,pre')) {
      node.prepend(document.createTextNode(' '));
      node.append(document.createTextNode(' '));
    }
    text = template.content.textContent;
  }
  return text.normalize('NFC').replace(/[\u200B-\u200F\u202A-\u202E\u2060\u2066-\u2069\uFEFF]/gu, '').replace(/\s+/gu, ' ').trim();
}

function inspectText(ru, kk) {
  const reasons = [];
  if (!ru) return reasons;
  if (!kk) return ['empty_kk'];
  const cyrillic = /\p{Script=Cyrillic}/u;
  const latin = /\p{Script=Latin}/u;
  const firstCased = text => Array.from(text).find(ch => ch.toLowerCase() !== ch.toUpperCase());
  const a = firstCased(ru), b = firstCased(kk);
  if (a && b && a === a.toUpperCase() && b === b.toLowerCase()) reasons.push('lowercase_start');
  const sourceForeign = new Set(Array.from(ru).filter(ch => /\p{L}/u.test(ch) && !latin.test(ch) && !cyrillic.test(ch)));
  if (Array.from(kk).some(ch => /\p{L}/u.test(ch) && !latin.test(ch) && !cyrillic.test(ch) && !sourceForeign.has(ch))) reasons.push('foreign_script');
  if (!cyrillic.test(ru)) {
    if (ru !== kk) reasons.push('protected_text_changed');
    return reasons;
  }
  if (!cyrillic.test(kk)) reasons.push('no_cyrillic_translation');
  const words = text => text.toLowerCase().match(/\p{Script=Cyrillic}+/gu) || [];
  const ruWords = words(ru), kkWords = words(kk);
  if (ruWords.length && ruWords.join(' ') === kkWords.join(' ')) reasons.push('untranslated');
  const markers = new Set(['для','который','которая','которые','которых','которое','обеспечивает','обеспечивают','помогает','помогают','содержит','содержат','нанесите','наносите','используйте','подходит','предназначен','предназначена','предназначено','благодаря','позволяет','позволяют','предотвращает','предотвращают','уменьшает','увеличивает','способствует','способствуют','удаляет','очищает','увлажняет','питает','защищает','восстанавливает','укрепляет','разглаживает','придаёт','придает','создаёт','создает','оставляет','снижает','выравнивает','кожей','волосами','нежной','чувствительной']);
  if (!reasons.includes('untranslated') && kkWords.some(word => markers.has(word))) reasons.push('russian_text');
  const latinWords = text => new Set(text.match(/\p{Script=Latin}[\p{Script=Latin}\p{M}]*/gu) || []);
  const kkLatin = latinWords(kk);
  if ([...latinWords(ru)].some(word => !kkLatin.has(word))) reasons.push('protected_latin_changed');
  return reasons;
}

async function workflow() {
  'use strict';
  const TAG = '[translateCheck]';
  const LOCK = '__tmTranslateCheckRunning';
  const BASE = '/content-manager/collection-types/api::product.product';
  const FIELDS = ['name1', 'name2', 'detail_text'];
  const {api, design: ds} = window.__tm || {};
  if (window[LOCK]) return;
  if (!api?.pages || !ds?.createToolStatus || !ds?.formatToolProgress) throw Error('Выполните forceUpdate()');
  window[LOCK] = true;
  window.translateCheckStop = false;
  const started = Date.now();
  const report = {
    status: 'running', ruTotal: 0, kkTotal: 0, checked: 0, matched: 0,
    kkOnly: 0, missingKK: 0, noSourceFields: 0, requests: 0, retries: 0,
    detailFallbacks: 0, relationFallbacks: 0, barcodeFallbacks: 0, paginationFallbacks: 0,
    exceptions: 0, exceptionReasons: {}, excluded: [],
    reasons: {}, fields: {}, issues: [], output: [], activeOutput: 0, inactiveOutput: 0, error: null
  };
  window.translateCheckReport = report;
  let ui, stop, save, lastLog = 0, lastPhase = '';
  const ensure = (ok, message) => { if (!ok) throw Error(message); };
  const guard = () => ensure(!window.translateCheckStop, 'Проверка остановлена');
  const own = (obj, field) => Object.prototype.hasOwnProperty.call(obj, field);
  const validId = id => typeof id === 'string' && /^[a-z0-9]+$/i.test(id);
  const options = {guard, onAttempt: () => report.requests++, onRetry: () => report.retries++};
  const get = path => api.get(path, options);
  const details = () => 'Проверено: ' + report.checked + ' · С проблемами: ' + report.issues.length +
    ' · Без проблем: ' + report.matched + ' · Исключений: ' + report.exceptions + '\nБез KK: ' + report.missingKK +
    '\nС проблемами: активных ' + report.activeOutput + ' · неактивных ' + report.inactiveOutput;
  function render(phase, done, total, detail) {
    ui.phase.textContent = phase;
    ui.setProgress(done, total);
    ui.detail.textContent = ds.formatToolProgress(done, total) + '\n' + detail;
    const now = Date.now();
    if (phase !== lastPhase || now - lastLog >= 5000 || done === total) {
      console.info(TAG, phase, {done, total, requests: report.requests, retries: report.retries,
        detailFallbacks: report.detailFallbacks, relationFallbacks: report.relationFallbacks,
        barcodeFallbacks: report.barcodeFallbacks, paginationFallbacks: report.paginationFallbacks,
        exceptions: report.exceptions, problems: report.issues.length});
      lastLog = now;
      lastPhase = phase;
    }
  }
  function validateRow(row, locale, expectedId) {
    ensure(row && validId(row.documentId) && (!expectedId || row.documentId === expectedId) &&
      row.locale === locale && Number.isSafeInteger(row.id) && row.id > 0 &&
      row.publishedAt === null,
      'Неверная версия Product: ' + locale + '/' + (expectedId || row?.documentId));
  }
  const PAGE_SIZE = 1000;
  const excluded = new Map();
  async function collect(locale, fields, filters, phase, consume) {
    let loaded = 0, lastId = 0, expected = null;
    render(phase, 0, null, details());
    for await (const {rows, total} of api.pages((page, size) => {
      const params = new URLSearchParams({locale, status: 'draft', sort: 'id:ASC', page: String(page), pageSize: String(size), populate: 'false', ...filters});
      fields.forEach((field, i) => params.set('fields[' + i + ']', field));
      return get(BASE + '?' + params);
    }, {pageSize: PAGE_SIZE, parallel: false, guard, key: row => row.documentId})) {
      expected = total;
      for (const row of rows) {
        guard();
        validateRow(row, locale);
        ensure(row.publishedAt === null && row.id > lastId, 'Неверная версия или порядок Product: ' + locale);
        lastId = row.id;
        consume(row);
        loaded++;
      }
      render(phase, loaded, total, details());
    }
    ensure(expected !== null && loaded === expected, 'Неполное чтение Product: ' + locale);
    return loaded;
  }
  async function readExclusions() {
    await collect('ru', ['id', 'documentId', 'locale', 'publishedAt', 'name'], {
      'filters[$or][0][name][$containsi]': 'подарок',
      'filters[$or][1][attributes][barcode][$startsWith]': '2000'
    }, 'Конфигурация: исключения', row => {
      ensure(typeof row.name === 'string', 'Некорректное name: ' + row.documentId);
      const reason = row.name.toLowerCase().includes('подарок') ? 'gift' : 'barcode2000';
      excluded.set(row.documentId, reason);
    });
  }
  async function read(locale) {
    const records = new Map();
    const fields = ['id', 'documentId', 'locale', 'publishedAt', ...FIELDS, ...(locale === 'ru' ? ['name', 'active'] : [])];
    const filters = locale === 'ru' ? {
      'filters[$or][0][name][$notContainsi]': 'подарок',
      'filters[$or][1][name][$null]': 'true'
    } : {};
    const loaded = await collect(locale, fields, filters, 'Конфигурация: Product ' + locale.toUpperCase(), row => {
      const exception = excluded.get(row.documentId);
      if (locale === 'ru') {
        ensure(typeof row.name === 'string', 'Некорректное name: ' + row.documentId);
        ensure(!row.name.toLowerCase().includes('подарок'), 'Неверный фильтр подарков: ' + row.documentId);
        if (exception) {
          ensure(exception === 'barcode2000', 'Несогласованные исключения: ' + row.documentId);
          records.set(row.documentId, {documentId: row.documentId, exception});
          return;
        }
        ensure(typeof row.active === 'boolean', 'Некорректное active: ' + row.documentId);
      }
      if (locale === 'kk' && exception) {
        records.set(row.documentId, {documentId: row.documentId});
        return;
      }
      const values = {};
      for (const field of FIELDS) {
        ensure(own(row, field) && (row[field] === null || typeof row[field] === 'string'),
          'Не удалось прочитать ' + row.documentId + '/' + locale + '/' + field);
        values[field] = visibleText(row[field], field === 'detail_text');
      }
      records.set(row.documentId, {documentId: row.documentId, values, active: locale === 'ru' ? row.active : undefined});
    });
    if (locale === 'ru') {
      for (const [id, exception] of excluded) {
        if (exception === 'gift') {
          ensure(!records.has(id), 'Несогласованный подарок: ' + id);
          records.set(id, {documentId: id, exception});
        } else ensure(records.has(id), 'Отсутствует исключение: ' + id);
      }
    }
    report[locale + 'Total'] = records.size;
    report[locale + 'Loaded'] = loaded;
    return records;
  }
  function download() {
    ensure(report.status === 'completed', 'CSV ещё не готов');
    const rows = report.issues.slice().sort((a, b) => a.documentId.localeCompare(b.documentId));
    const url = URL.createObjectURL(new Blob(['\uFEFF' + ['productDocumentId;active', ...rows.map(item => item.documentId + ';' + item.active)].join('\r\n') + '\r\n'],
      {type: 'text/csv;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'translateCheck.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function classify(documentId, ru, kk, active) {
    const fields = {};
    const reasons = new Set();
    if (!kk) {
      report.missingKK++;
      if (FIELDS.some(field => ru[field])) reasons.add('missing_kk_locale');
    }
    for (const field of FIELDS) {
      if (!ru[field]) {
        report.noSourceFields++;
        continue;
      }
      if (!kk) continue;
      const found = inspectText(ru[field], kk[field]);
      if (!found.length) continue;
      fields[field] = found;
      report.fields[field] = (report.fields[field] || 0) + 1;
      for (const reason of found) reasons.add(reason);
    }
    if (!reasons.size) {
      report.matched++;
      return;
    }
    for (const reason of reasons) report.reasons[reason] = (report.reasons[reason] || 0) + 1;
    report.issues.push({documentId, active, reasons: [...reasons], fields});
    if (active) report.activeOutput++; else report.inactiveOutput++;
  }
  try {
    ui = ds.createToolStatus('catalog/translateCheck.js');
    stop = ui.button('Остановить');
    save = ui.button('Скачать CSV');
    save.hidden = true;
    stop.onclick = () => {
      window.translateCheckStop = true;
      stop.disabled = true;
      stop.textContent = 'Остановка…';
    };
    save.onclick = download;
    ui.open();
    await readExclusions();
    const ru = await read('ru');
    const kk = await read('kk');
    report.kkOnly = [...kk.keys()].filter(id => !ru.has(id)).length;
    for (const [id, record] of ru) {
      guard();
      if (record.exception) {
        report.exceptions++;
        report.exceptionReasons[record.exception] = (report.exceptionReasons[record.exception] || 0) + 1;
        report.excluded.push({documentId: id, reason: record.exception});
      } else {
        classify(id, record.values, kk.get(id)?.values, record.active);
      }
      report.checked++;
      if (report.checked % 200 === 0 || report.checked === ru.size) {
        render('Проверка переводов RU → KK', report.checked, ru.size, details());
        await new Promise(resolve => setTimeout(resolve, 0));
      }
    }
    guard();
    ensure(report.checked === ru.size && report.matched + report.issues.length + report.exceptions === ru.size &&
      report.activeOutput + report.inactiveOutput === report.issues.length, 'Проверка не завершена');
    report.output = report.issues.map(item => item.documentId).sort();
    report.status = 'completed';
    save.hidden = false;
    download();
  } catch (error) {
    report.status = window.translateCheckStop ? 'stopped' : 'error';
    report.error = error.message;
    if (report.status === 'error') console.error(TAG, error);
  } finally {
    report.elapsedMs = Date.now() - started;
    window[LOCK] = false;
    if (ui && stop) {
      try {
        render(report.status === 'completed' ? 'Проверка завершена' : report.status === 'stopped' ? 'Остановлено' : 'Ошибка',
          report.checked, report.ruTotal, details() + (report.status === 'completed' ?
          '\nВ CSV: ' + report.output.length : '\nИтоговый CSV не сформирован.') + (report.error ? '\n' + report.error : ''));
        if (report.status !== 'completed') save.hidden = true;
      } finally {
        ui.finish(stop);
      }
    }
    console.info(TAG, 'Итог', report);
  }
}

await workflow();
})();
