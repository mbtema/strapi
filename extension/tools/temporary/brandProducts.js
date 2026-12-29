(async () => {
  'use strict';

  const {api, design} = window.__tm;
  const progress = design.createToolProgress('Экспорт товаров бренда');

  try {
    const path = decodeURIComponent(location.pathname);
    const brandId = path.match(/\/collection-types\/api::brand\.brand\/([a-zA-Z0-9]+)\/?$/)?.[1];
    if (!brandId || ['create', 'configure', 'clone'].includes(brandId)) {
      throw Error('Откройте существующую карточку Brand');
    }

    const locale = new URLSearchParams(location.search).get('plugins[i18n][locale]') || 'ru';
    const params = new URLSearchParams({locale, status: 'draft'});
    const base = '/content-manager/relations/api::brand.brand/' + brandId + '/products';
    progress.phase('Чтение товаров · ' + locale);
    const rows = await api.getAll(base + '?' + params, {
      pageSize: api.pagination.relationPageSize,
      key: row => {
        const id = row?.documentId;
        if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(id)) {
          throw Error('Некорректный documentId товара');
        }
        return id;
      },
      guard() {
        if (progress.st.stop) throw Error('Остановлено');
      },
      onPage(done, total) {
        progress.st.total = total;
        progress.st.done = done;
        progress.render();
      }
    });

    const csv = ['documentId', ...rows.map(row => row.documentId)].join('\r\n');
    const blob = new Blob(['\uFEFF', csv], {type: 'text/csv;charset=utf-8'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'output.csv';
    document.body.appendChild(link);
    try {
      link.click();
    } finally {
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    }
    progress.finish(rows.length ? 'Готово · output.csv' : 'Связей нет · CSV содержит только заголовок');
  } catch (error) {
    if (!progress.st.stop) console.error('[brandProducts]', error);
    progress.finish(progress.st.stop ? 'Остановлено' : 'Ошибка: ' + error.message);
  }
})();
