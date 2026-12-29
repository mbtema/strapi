(async () => {
  'use strict';

  const {api, design} = window.__tm;
  const base = '/content-manager/collection-types/api::category.category';
  const locales = ['ru', 'kk'];
  const batchSize = 10;
  const fields = ['id', 'documentId', 'locale', 'publishedAt', 'updatedAt'];
  const ui = design.createToolStatus('Публикация категорий');
  const stop = ui.button('Остановить');
  const started = performance.now();
  let stopped = false;
  let phase = 'Конфигурация';
  const report = window.categoryPublisherReport = {
    status: 'running', requests: 0, elapsedMs: 0, batches: [], results: [], errors: [],
    locales: Object.fromEntries(locales.map(locale => [locale, {
      total: 0, read: 0, draft: 0, modified: 0, published: 0, plan: [],
      planned: 0, success: 0, failed: 0, unknown: 0, pending: 0, elapsedMs: 0
    }]))
  };
  const options = {onAttempt: () => report.requests++};

  function render() {
    report.elapsedMs = performance.now() - started;
    ui.phase.textContent = phase;
    ui.detail.textContent = locales.map(locale => {
      const s = report.locales[locale];
      const done = s.success + s.failed;
      const speed = s.elapsedMs ? done * 1000 / s.elapsedMs : 0;
      const eta = speed && !s.unknown ? Math.ceil(s.pending / speed) + ' с' : '—';
      return [
        locale.toUpperCase() + ' · Прочитано ' + s.read + ' из ' + s.total,
        'Draft ' + s.draft + ' · Modified ' + s.modified + ' · Published ' + s.published,
        'План ' + s.planned + ' · Успешно ' + s.success + ' · Ошибки ' + s.failed,
        'Не подтверждено ' + s.unknown + ' · Осталось ' + s.pending,
        speed.toFixed(1) + ' зап./с · До завершения ' + eta
      ].join('\n');
    }).join('\n\n');
  }

  stop.onclick = () => {
    stopped = true;
    stop.disabled = true;
    stop.textContent = 'Остановка…';
  };

  async function scan(locale) {
    const s = report.locales[locale];
    let lastId = 0;
    phase = 'Конфигурация · ' + locale.toUpperCase();
    ui.setProgress(0, 0);
    render();
    const load = (page, pageSize) => {
      const q = new URLSearchParams({locale, status: 'draft', page, pageSize, sort: 'id:ASC', populate: 'false'});
      fields.forEach((field, i) => q.set('fields[' + i + ']', field));
      return api.get(base + '?' + q, options);
    };
    for await (const {rows, total} of api.pages(load, {pageSize: api.pagination.maxPageSize, key: row => row.documentId})) {
      s.total = total;
      for (const {id, documentId, status, publishedAt, locale: actual} of rows) {
        if (actual !== locale || publishedAt !== null || !Number.isSafeInteger(id) || id <= lastId ||
            typeof documentId !== 'string' || !/^[a-zA-Z0-9]+$/.test(documentId) ||
            !['draft', 'modified', 'published'].includes(status)) {
          throw Error('Некорректная запись ' + locale + ' ' + documentId + ' (' + status + ')');
        }
        lastId = id;
        s.read++;
        s[status]++;
        if (status !== 'published') s.plan.push({documentId, status});
      }
      s.planned = s.pending = s.plan.length;
      ui.setProgress(s.read, total);
      render();
      if (stopped) return;
    }
  }

  async function publish(locale, items) {
    const s = report.locales[locale];
    const documentIds = items.map(item => item.documentId);
    const q = new URLSearchParams({page: 1, pageSize: 100, sort: 'createdAt:DESC', _q: '', locale});
    const batch = {locale, documentIds, outcome: 'unknown'};
    report.batches.push(batch);
    const start = performance.now();
    try {
      const response = await api.fetch(base + '/actions/bulkPublish?' + q, {
        method: 'POST', body: JSON.stringify({documentIds})
      }, options);
      batch.http = response.status;
      const data = await response.json();
      if (response.status === 400 && data?.error?.name === 'ValidationError') {
        batch.outcome = items.length > 1 ? 'split' : 'failed';
        batch.error = data.error.message || 'Ошибка валидации';
      } else {
        batch.count = data?.count;
        if (!response.ok || batch.count !== items.length) {
          throw Error('HTTP ' + response.status + ' · ' + (data?.error?.message ||
            'Получено count=' + batch.count + ', ожидалось ' + items.length));
        }
        batch.outcome = 'success';
      }
    } catch (error) {
      batch.error = error.message;
    } finally {
      batch.elapsedMs = performance.now() - start;
      s.elapsedMs += batch.elapsedMs;
    }
    if (batch.outcome === 'split') {
      for (const item of items) {
        if (stopped) return;
        await publish(locale, [item]);
      }
      return;
    }
    for (const item of items) {
      const result = {...item, locale, outcome: batch.outcome, error: batch.error || ''};
      report.results.push(result);
      if (batch.outcome !== 'success') report.errors.push(result);
      s[batch.outcome]++;
      s.pending--;
    }
    ui.setProgress(s.planned - s.pending, s.planned);
    render();
    if (batch.outcome === 'unknown') throw Error('Результат публикации не подтверждён · ' + batch.error);
  }

  function downloadErrors() {
    const columns = ['documentId', 'locale', 'status', 'error'];
    const escape = value => '"' + String(value).replace(/"/g, '""') + '"';
    const rows = report.errors.map(row => columns.map(key => escape(
      key === 'error' && row.outcome === 'unknown' ? 'Не подтверждено · ' + row.error : row[key]
    )).join(';'));
    const csv = [columns.join(';'), ...rows].join('\r\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob(['\uFEFF', csv], {type: 'text/csv;charset=utf-8'}));
    link.download = 'publisher-categories-errors.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  ui.open();
  try {
    for (const locale of locales) {
      if (stopped) break;
      await scan(locale);
    }
    for (const locale of locales) {
      const s = report.locales[locale];
      if (stopped || !s.planned) continue;
      phase = 'Публикация · ' + locale.toUpperCase();
      ui.setProgress(0, s.planned);
      render();
      for (let i = 0; i < s.planned && !stopped; i += batchSize) {
        await publish(locale, s.plan.slice(i, i + batchSize));
      }
    }
    report.status = stopped ? 'stopped' : report.errors.length ? 'completed-with-issues' :
      report.results.length ? 'completed' : 'no-changes';
    phase = stopped ? 'Остановлено' : report.errors.length ? 'Завершено с ошибками' :
      report.results.length ? 'Завершено' : 'Нет записей для публикации';
    if (!stopped) ui.setProgress(1, 1);
  } catch (error) {
    report.status = 'error';
    report.error = error.message;
    phase = 'Ошибка · ' + error.message;
    console.error('[publisher/categories]', error);
  } finally {
    render();
    ui.finish(stop);
    if (report.errors.length) downloadErrors();
  }
})();
