(async () => {
  'use strict';
  const designSystem = window.__tmStrapiDesignSystem;
  if (!designSystem?.createToolProgress) throw Error('Обновите расширения через forceUpdate()');
  const __tm = designSystem.createToolProgress('extractor/categoryTreeProducts.js');
  try {


  const CATEGORY_UID = 'api::category.category';
  const LOCALE = 'ru';
  const PAGE_SIZE = 100;
  const FILE_NAME = 'catalog-tree-products.csv';

  const rootDocumentId = decodeURIComponent(
    location.pathname.match(
      /\/collection-types\/api::category\.category\/([^/?#]+)/
    )?.[1] || ''
  );

  if (!rootDocumentId) {
    throw new Error('Открой карточку корневой категории');
  }

  const adminToken = window.__tmStrapiApi?.getToken() || '';
  if (!adminToken) {
    throw new Error('Не найден jwtToken в Cookie');
  }

  const getRows = json => {
    if (Array.isArray(json?.results)) return json.results;
    if (Array.isArray(json?.data?.results)) return json.data.results;
    if (Array.isArray(json?.data)) return json.data;
    return null;
  };

  const getPagination = json =>
    json?.pagination ??
    json?.meta?.pagination ??
    json?.data?.pagination ??
    json?.data?.meta?.pagination ??
    null;

  async function getJson(url, label) {
    const response = await window.__tmStrapiApi.fetch(url);

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      throw new Error(
        `${label}: HTTP ${response.status}${body ? ` — ${body.slice(0, 250)}` : ''}`
      );
    }

    return response.json();
  }

  async function getAllRelation(categoryDocumentId, field) {
    const all = [];
    for await (const page of window.__tmStrapiApi.pages(async (page, pageSize) => {
      const params = new URLSearchParams({locale: LOCALE, page: String(page), pageSize: String(pageSize)});
      const json = await getJson(`/content-manager/relations/${CATEGORY_UID}/${encodeURIComponent(categoryDocumentId)}/${field}?${params}`,
        `${categoryDocumentId} relation ${field} page ${page}`);
      return {results: getRows(json), pagination: getPagination(json)};
    }, {pageSize: PAGE_SIZE, parallel: true, key: row => row.documentId})) {
      all.push(...page.rows);
    }
    return all;
  }

  const queue = [rootDocumentId];
  const visitedCategories = new Set();
  const productDocumentIds = new Set();

  __tm.phase('Обход дерева категорий');
  while (queue.length && !__tm.st.stop) {
    const categoryDocumentId = queue.shift();

    if (visitedCategories.has(categoryDocumentId)) {
      continue;
    }

    visitedCategories.add(categoryDocumentId);
    __tm.st.total=visitedCategories.size+queue.length;__tm.step();

    const [children, products] = await Promise.all([
      getAllRelation(categoryDocumentId, 'categories'),
      getAllRelation(categoryDocumentId, 'product')
    ]);

    for (const product of products) {
      if (!product?.documentId) {
        throw new Error(
          `Категория ${categoryDocumentId}: relation product вернул запись без documentId`
        );
      }

      productDocumentIds.add(product.documentId);
    }

    for (const child of children) {
      if (!child?.documentId) {
        throw new Error(
          `Категория ${categoryDocumentId}: relation categories вернул запись без documentId`
        );
      }

      if (!visitedCategories.has(child.documentId)) {
        queue.push(child.documentId);
      }
    }

    console.log(
      `[categoryTreeProduct] categories ${visitedCategories.size} | queue ${queue.length} | products ${productDocumentIds.size}`
    );
  }

  if(__tm.st.stop){__tm.finish('Остановлено');return;}
  __tm.finish();
  const csv = [
    'documentId',
    ...[...productDocumentIds].sort()
  ].join('\r\n');

  const url = URL.createObjectURL(
    new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  );

  const link = Object.assign(document.createElement('a'), {
    href: url,
    download: FILE_NAME
  });

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);

  console.log(
    `[categoryTreeProduct] Готово: категорий ${visitedCategories.size} | уникальных товаров ${productDocumentIds.size}`
  );
  } catch (error) {
    __tm.st.failed++;
    __tm.finish('Ошибка: ' + (error?.message || String(error)));
    console.error(error);
  } finally {
    if (!__tm.finished) __tm.finish(__tm.st.stop ? 'Остановлено' : 'Завершено');
  }
})();
