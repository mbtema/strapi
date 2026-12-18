(async () => {
  'use strict';

  const LOCALE = 'ru';
  const PAGE_SIZE = 100;
  const BATCH_SIZE = 50;
  const FILE_NAME = 'brand-active-products.csv';

  try {
    const brandId = decodeURIComponent(
      location.pathname.match(
        /\/collection-types\/api::brand\.brand\/([^/?#]+)/
      )?.[1] || ''
    );

    if (!brandId) {
      throw new Error('Откройте конкретную запись Brand');
    }

    const token = window.__tm?.api?.getToken() || '';

    if (typeof token !== 'string' || !token) {
      throw new Error('Не найден Admin JWT');
    }

    async function get(path) {
      return window.__tm.api.get(path);
    }

    const relationBase =
      '/content-manager/relations/api::brand.brand/' +
      encodeURIComponent(brandId) + '/products';

    async function relationPage(page) {
      const params = new URLSearchParams({
        locale: LOCALE,
        status: 'draft',
        page: String(page),
        pageSize: String(PAGE_SIZE)
      });

      const response = await get(relationBase + '?' + params);
      const results = response?.results ?? response?.data?.results;
      const pagination =
        response?.pagination ??
        response?.meta?.pagination ??
        response?.data?.pagination ??
        response?.data?.meta?.pagination;

      if (!Array.isArray(results) || !pagination) {
        throw new Error('Некорректная страница relation: ' + page);
      }

      return { results, pagination };
    }

    console.log('[brandActiveProducts] Brand:', brandId);
    console.log('[brandActiveProducts] Чтение relation products...');

    const relations = [];
    for await (const page of window.__tm.api.pages(relationPage, {pageSize: PAGE_SIZE, parallel: true, key: row => row.documentId})) {
      relations.push(...page.rows);
      console.log('[brandActiveProducts] Relation: ' + relations.length + '/' + page.total);
    }

    const allIds = relations.map(item => item?.documentId);

    if (allIds.some(id => typeof id !== 'string' || !id)) {
      throw new Error('Relation содержит Product без documentId');
    }

    if (new Set(allIds).size !== allIds.length) {
      throw new Error('В relation обнаружены дубликаты documentId');
    }

    const activeIds = [];
    let checked = 0;
    for (let offset = 0; offset < allIds.length; offset += BATCH_SIZE) {
      const batch = allIds.slice(offset, offset + BATCH_SIZE);
      const params = new URLSearchParams({locale: LOCALE, status: 'draft', page: '1', pageSize: String(batch.length)});
      batch.forEach((id, i) => params.set('filters[documentId][$in][' + i + ']', id));
      const response = await get('/content-manager/collection-types/api::product.product?' + params);
      const expected = new Set(batch);
      const {rows, total, pageCount} = window.__tm.api.pageInfo(response, 1, batch.length);
      if (total !== batch.length || pageCount !== 1 || rows.length !== batch.length ||
          new Set(rows.map(row => row.documentId)).size !== batch.length ||
          rows.some(row => !expected.has(row.documentId) || row.locale !== LOCALE ||
            row.publishedAt !== null || typeof row.active !== 'boolean')) {
        throw new Error('Неполный или некорректный ответ Product Draft: ' + offset);
      }
      activeIds.push(...rows.filter(row => row.active).map(row => row.documentId));
      checked += rows.length;
      console.log('[brandActiveProducts] Проверено: ' + checked + '/' + allIds.length + '; активных: ' + activeIds.length);
    }

    activeIds.sort();

    const csv = ['productDocumentId', ...activeIds].join('\r\n');
    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = FILE_NAME;
    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    console.log('[brandActiveProducts] Готово');
    console.log('Brand:', brandId);
    console.log('Всего Product:', allIds.length);
    console.log('Active=true:', activeIds.length);
    console.log('Active=false:', allIds.length - activeIds.length);
    console.log('CSV скачан:', FILE_NAME);
  } catch (error) {
    console.error('[brandActiveProducts] Ошибка. CSV не сформирован:', error);
  }
})();