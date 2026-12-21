(async () => {
  'use strict';
  const designSystem = window.__tm.design;
  if (!designSystem?.createToolProgress) throw Error('Обновите расширения через forceUpdate()');
  const __tm = designSystem.createToolProgress('catalog/groupMirror.js');
  try {


  const PRODUCT_UID = 'api::product.product';
  const CATEGORY_UID = 'api::category.category';
  const LOCALE = 'ru';
  const POPULATE_LIMIT = 1500;
  const PAGE_SIZE = window.__tm.api.pagination.relationPageSize;

  const MIRROR_SYNC_GROUPS = [
    {
      name: 'Парфюмерные наборы для нее',
      categories: [
        'yiydsm3f7bh2pfxh18jhnwr5',
        'ojpi51144amf8wfk2fj85go9'
      ]
    },
    {
      name: 'Парфюмерные наборы для него',
      categories: [
        'k37blstm44sz9x1pib51b4s6',
        'pybua20raonlmbtk8grtc81p',
        'v08z42zs9vwx8dxx3kzkr93o'
      ]
    },
    {
      name: 'Мужские ароматы',
      categories: [
        'z6any10eysps8lq87zi41kuv',
        'xknqvho95grwz8g8oq2knqie'
      ]
    },
    {
      name: 'Накладные ресницы',
      categories: [
        'cs1pn1fsfgnccbzeybf6m93b',
        'dkt914987gaoa4k85ro5nqub',
        'bk1oxriqa9uv9ayztf96xh0g'
      ]
    },
    {
      name: 'BB CC крема',
      categories: [
        'rcdjq59axctxbwlgxonekvsl',
        's9s5o9pc2grmazelvp9t4lol'
      ]
    },
    {
      name: 'Декоративные наборы',
      categories: [
        'tpu6an49hhza41r6nf8v1ozb',
        'q3dy0xlgvxqq0ag2rah2ar8h'
      ]
    },
    {
      name: 'Зеркала',
      categories: [
        'i54m20lo1pumrx32he9856c7',
        'lyw5la9cjdmqua8blaxmjp4l'
      ]
    },
    {
      name: 'Кисти и аппликаторы',
      categories: [
        'zkxi0kay7okxiifqewspza06',
        'v0w0bfafqb57ccdj2dzcbilj'
      ]
    },
    {
      name: 'Пинцеты',
      categories: [
        'pwvwb9fs0hrnw4j2zm58jg17',
        'myskvjdzzdf9uw5xwrqrougm'
      ]
    },
    {
      name: 'Прочее',
      categories: [
        'rssbmhycuxxf2lptllo4wmgw',
        's9gy1g4fjfnclh4g5bonstka',
        'o2rh7h558cshdud8vipu39tl'
      ]
    },
    {
      name: 'Спонжи и пуфы',
      categories: [
        'q9sj5patwtfwqyxvqdh60xr9',
        'k9v6199z48mqux3urhk3slwr'
      ]
    },
    {
      name: 'Точилки',
      categories: [
        'kz95bqjiih1wez27az8c9h7j',
        'v7dxsm3b1gqvc27e6yxq0qwh'
      ]
    },
    {
      name: 'Щипцы для завивки',
      categories: [
        'rcvdcahqvj9r2zc8n5yyzmcp',
        'xz5onwixhlsxycob2gavl7f4'
      ]
    },
    {
      name: 'Наборы по уходу за лицом (М)',
      categories: [
        'r80pm3gk1n5a9panxahra78r',
        'guuddnd684zilyxygrbnz6zx'
      ]
    },
    {
      name: 'Наборы по уходу за телом (М)',
      categories: [
        'uenx7ueeq7pebj1c4m2xr7dj',
        'urr31xq3jdt7tkcfnchkowke'
      ]
    },
    {
      name: 'Наборы для бритья',
      categories: [
        'p4mlbvnmv54t13yhmuhz2qwa',
        'zf9c9knukrboxq5wqbtzsp99'
      ]
    },
    {
      name: 'Наборы по уходу за волосами (М)',
      categories: [
        'sj4ug9485b1it7ccxs8grfva',
        'bml9vy58rjoekruo3kel9wie'
      ]
    },
    {
      name: 'Наборы по уходу за лицом (Ж)',
      categories: [
        'nrbgr3jjygcwpsswf4u276u4',
        'xtunbkgbi1yaihwm3mvi5ifq'
      ]
    },
    {
      name: 'Наборы по уходу за телом (Ж)',
      categories: [
        'kqxpeb7abzyhlle224w3jfdw',
        'w5oulzst4bv7kxnktfdo3znu'
      ]
    },
    {
      name: 'Расчески',
      categories: [
        'ppg02oir0j3m82nt44xte6zv',
        'jj4kjryw9a80emyhsmc8enyd'
      ]
    },
    {
      name: 'Наборы по уходу за волосами (Ж)',
      categories: [
        'z20lqspttx2u4bp8z4ryocpc',
        'ce192gec9vkw4c4t7baallyq'
      ]
    },
    {
      name: 'Заколки',
      categories: [
        'i3ndqp4iok0ph0d1gjybx4hm',
        'v0nwhgahn9x6f51vxrujpay7'
      ]
    },
    {
      name: 'Наборы для ногтей',
      categories: [
        'k856h9iqhsq9n8rlds8w8hj8',
        'qjk230tz6sg5dzdlwn0osb28'
      ]
    },
    {
      name: 'Ободки',
      categories: [
        'c9a05whhgl73nhozy5h8e8sv',
        'phqd42665omyvh3k8sjb6cda'
      ]
    },
    {
      name: 'Резинки',
      categories: [
        'x6gzlcr5cwqi16zsj9s36ou7',
        'tgf1oz0q21j9lektdyxapwzc'
      ]
    }
  ];

  const CSV_HEADERS = [
    'group',
    'productDocumentId',
    'targetCategory',
    'error',
    'publishStatus'
  ];

  const adminToken = window.__tm?.api?.getToken() || '';

  if (!adminToken) {
    throw new Error(
      '[products-category-mirror-sync] Не найден jwtToken в Cookie'
    );
  }

  const getRows = json => Array.isArray(json?.results)
    ? json.results
    : Array.isArray(json?.data)
      ? json.data
      : [];

  const getPagination = json =>
    json?.pagination ?? json?.meta?.pagination ?? null;

  const categoryLabel = category => {
    const candidates = [
      category?.title,
      category?.name,
      category?.name1
    ];

    const value = candidates.find(item =>
      typeof item === 'string' && item.trim()
    );

    return value ? value.trim() : category.documentId;
  };

  async function getJson(url, label) {
    try { return await window.__tm.api.get(url); }
    catch (error) { throw Error(label + ': ' + error.message); }
  }

  async function getCategoryProducts(category, phase) {
    const products = new Map();
    for await (const page of window.__tm.api.pages(async (page, pageSize) => {
      const params = new URLSearchParams({locale: LOCALE, page: String(page), pageSize: String(pageSize)});
      const json = await getJson('/content-manager/relations/' + CATEGORY_UID + '/' +
        encodeURIComponent(category.documentId) + '/product?' + params,
        phase + ' | ' + category.documentId + ' | page ' + page);
      return {results: getRows(json), pagination: getPagination(json)};
    }, {pageSize: PAGE_SIZE, parallel: true, key: row => row.documentId, allowMissingPage: true})) {
      for (const item of page.rows) products.set(item.documentId, item);
    }
    return products;
  }

  function validateGroupConfig() {
    const seen = new Set();
    if (!MIRROR_SYNC_GROUPS.length) throw Error('MIRROR_SYNC_GROUPS пуст');
    for (const group of MIRROR_SYNC_GROUPS) {
      if (!group.name?.trim() || !Array.isArray(group.categories) || group.categories.length < 2) {
        throw Error('Некорректная группа');
      }
      for (const id of group.categories) {
        if (typeof id !== 'string' || !id.trim() || seen.has(id)) {
          throw Error('Некорректная или повторная категория ' + id);
        }
        seen.add(id);
      }
    }
  }

  async function resolveCategories() {
    const ids = [...new Set(MIRROR_SYNC_GROUPS.flatMap(group => group.categories))];
    const requested = new Set(ids);
    const params = new URLSearchParams({
      locale: LOCALE, status: 'draft', page: '1', pageSize: String(ids.length)
    });
    ids.forEach((id, index) => params.set(`filters[documentId][$in][${index}]`, id));
    const json = await getJson('/content-manager/collection-types/' + CATEGORY_UID + '?' + params, 'Category configuration');
    const { rows, total, pageCount } = window.__tm.api.pageInfo(json, 1, ids.length);
    if (total !== ids.length || pageCount !== 1 || rows.length !== ids.length) {
      throw Error('Category configuration: неполный список категорий');
    }
    const categories = new Map();
    for (const row of rows) {
      if (!requested.has(row.documentId) || categories.has(row.documentId) ||
          !Number.isSafeInteger(row.id) || row.id <= 0 ||
          row.locale !== LOCALE || row.publishedAt !== null ||
          !Number.isSafeInteger(row.product?.count) || row.product.count < 0) {
        throw Error('Category configuration: некорректная категория ' + row.documentId);
      }
      categories.set(row.documentId, {
        id: row.id, documentId: row.documentId, label: categoryLabel(row), productCount: row.product.count
      });
    }
    return categories;
  }

  function planBatches(categories) {
    const batches = [];
    const oversized = [];
    for (const category of [...categories.values()].sort((a, b) => b.productCount - a.productCount)) {
      if (category.productCount > POPULATE_LIMIT) {
        oversized.push(category);
        continue;
      }
      let batch = batches.find(item => item.total + category.productCount <= POPULATE_LIMIT);
      if (!batch) {
        batch = {total: 0, categories: []};
        batches.push(batch);
      }
      batch.categories.push(category);
      batch.total += category.productCount;
    }
    return {batches, oversized};
  }

  async function loadConfigProducts(categories) {
    const snapshot = new Map();
    const {batches, oversized} = planBatches(categories);
    __tm.phase('Конфигурация: чтение связей', batches.length + oversized.length);
    for (const batch of batches) {
      if (__tm.st.stop) throw Error('Остановлено');
      const params = new URLSearchParams({
        locale: LOCALE, status: 'draft', page: '1',
        pageSize: String(batch.categories.length), 'populate[product]': 'true'
      });
      const expected = new Map(batch.categories.map(category => [category.documentId, category]));
      batch.categories.forEach((category, index) =>
        params.set(`filters[documentId][$in][${index}]`, category.documentId));
      const json = await getJson('/content-manager/collection-types/' + CATEGORY_UID + '?' + params, 'Config populate');
      const {rows, total, pageCount} = window.__tm.api.pageInfo(json, 1, expected.size);
      if (total !== expected.size || rows.length !== expected.size || pageCount !== 1) {
        throw Error('Config: неполная пачка категорий');
      }
      for (const row of rows) {
        const category = expected.get(row.documentId);
        if (!category || snapshot.has(row.documentId) || row.id !== category.id ||
            row.locale !== LOCALE || row.publishedAt !== null || !Array.isArray(row.product)) {
          throw Error('Config: некорректная категория ' + row.documentId);
        }
        const ids = new Set(row.product.map(product => product.documentId));
        if (row.product.length !== category.productCount || ids.size !== row.product.length ||
            [...ids].some(id => typeof id !== 'string' || !id.trim())) {
          throw Error('Config: расхождение связей ' + row.documentId);
        }
        snapshot.set(row.documentId, ids);
      }
      __tm.step();
    }
    for (const category of oversized) {
      if (__tm.st.stop) throw Error('Остановлено');
      const products = await getCategoryProducts(category, 'Config fallback');
      const ids = new Set(products.keys());
      if (ids.size !== category.productCount || [...ids].some(id => typeof id !== 'string' || !id.trim())) {
        throw Error('Config: расхождение связей ' + category.documentId);
      }
      snapshot.set(category.documentId, ids);
      __tm.step();
    }
    if (snapshot.size !== categories.size) throw Error('Config: неполный snapshot');
    return snapshot;
  }

  function analyzeSnapshot(groupInfo, snapshot) {
    const states = groupInfo.categories.map(category => ({category, ids: snapshot.get(category.documentId)}));
    const union = new Set();
    for (const state of states) for (const id of state.ids) union.add(id);
    const tasks = [];
    for (const state of states) {
      for (const productDocumentId of union) {
        if (!state.ids.has(productDocumentId)) tasks.push({
          groupNumber: groupInfo.number, productDocumentId, targetCategory: state.category
        });
      }
    }
    return {groupInfo, states, union, tasks};
  }

  function buildGroupInfo(group, index, categories) {
    return {number: index + 1, name: group.name, categories: group.categories.map(id => categories.get(id))};
  }

  function buildPublishPlan(plans) {
    const products = new Map();
    for (const plan of plans) {
      for (const relation of plan.tasks) {
        let task = products.get(relation.productDocumentId);
        if (!task) {
          task = {productDocumentId: relation.productDocumentId, targets: new Map()};
          products.set(relation.productDocumentId, task);
        }
        task.targets.set(relation.targetCategory.documentId, relation.targetCategory);
      }
    }
    return [...products.values()];
  }

  async function publishTask(task) {
    const startedAt = performance.now();
    const url =
      '/content-manager/collection-types/' +
      PRODUCT_UID + '/' +
      encodeURIComponent(task.productDocumentId) +
      '/actions/publish?locale=' +
      encodeURIComponent(LOCALE);

    const payload = {
      categories: {
        connect: [...task.targets.values()].map(category => ({
          id: category.id,
          documentId: category.documentId,
          locale: LOCALE
        })),
        disconnect: []
      }
    };

    let response;

    try {
      response = await window.__tm.api.fetch(url, {method: 'POST', body: JSON.stringify(payload)});
    } catch (error) {
      return {
        ok: false,
        transient: true,
        status: 'NETWORK',
        durationMs: Math.round(
          performance.now() - startedAt
        ),
        error: error?.message || String(error)
      };
    }

    const durationMs = Math.round(
      performance.now() - startedAt
    );

    if (response.ok) {
      return {
        ok: true,
        transient: false,
        status: response.status,
        durationMs,
        error: ''
      };
    }

    const body = await response.text().catch(() => '');
    const transient =
      response.status === 429 || response.status >= 500;

    return {
      ok: false,
      transient,
      status: response.status,
      durationMs,
      error:
        'HTTP ' + response.status +
        (body ? ' — ' + body.slice(0, 400) : '')
    };
  }

  async function runSequential(tasks) {
    const results = new Map();
    __tm.phase('Редакция / Публикация', tasks.length);
    for (const task of tasks) {
      if (__tm.st.stop) break;
      const result = await publishTask(task);
      results.set(task.productDocumentId, result);
      if (!result.ok) __tm.st.failed++;
      __tm.step();
    }
    return results;
  }

  const downloadCSV = (
    items,
    headersList,
    filename
  ) => {
    const q = value =>
      '"' +
      String(value ?? '').replace(/"/g, '""') +
      '"';

    const csv = [
      headersList.join(';'),
      ...items.map(row =>
        headersList
          .map(key => q(row[key]))
          .join(';')
      )
    ].join('\n');

    const url = URL.createObjectURL(
      new Blob(['\uFEFF' + csv], {
        type: 'text/csv;charset=utf-8;'
      })
    );

    const link = Object.assign(
      document.createElement('a'),
      {
        href: url,
        download: filename
      }
    );

    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(
      () => URL.revokeObjectURL(url),
      1000
    );
  };

  const startedAt = performance.now();
  validateGroupConfig();
  __tm.phase('Конфигурация', 1);
  const categories = await resolveCategories();
  const groupInfos = MIRROR_SYNC_GROUPS.map((group, index) => buildGroupInfo(group, index, categories));
  const snapshot = await loadConfigProducts(categories);
  const configPlans = groupInfos.map(groupInfo => analyzeSnapshot(groupInfo, snapshot));
  const tasks = buildPublishPlan(configPlans);
  const configRelations = tasks.reduce((sum, task) => sum + task.targets.size, 0);
  const results = tasks.length ? await runSequential(tasks) : new Map();
  const issueRows = [];
  const groupResults = configPlans.map(analysis => {
    let published = 0;
    let failed = 0;
    let pending = 0;
    for (const relation of analysis.tasks) {
      const result = results.get(relation.productDocumentId);
      if (!result) pending++;
      else if (result.ok) published++;
      else {
        failed++;
        issueRows.push({
          group: relation.groupNumber,
          productDocumentId: relation.productDocumentId,
          targetCategory: relation.targetCategory.documentId,
          error: result.error,
          publishStatus: result.status
        });
      }
    }
    return {
      group: analysis.groupInfo.number,
      name: analysis.groupInfo.name,
      products: analysis.states.map(state => state.ids.size).join(' / '),
      union: analysis.union.size,
      planned: analysis.tasks.length,
      published,
      failed,
      pending
    };
  });
  const published = tasks.filter(task => results.get(task.productDocumentId)?.ok);
  const failed = tasks.filter(task => results.has(task.productDocumentId) && !results.get(task.productDocumentId).ok);
  const report = {
    status: __tm.st.stop ? 'stopped' : failed.length ? 'completed-with-issues' : tasks.length ? 'completed' : 'no-changes',
    locale: LOCALE,
    groups: groupInfos.length,
    configChanges: tasks.length,
    configRelations,
    planned: tasks.length,
    published: published.length,
    failed: failed.length,
    pending: tasks.length - results.size,
    publishedRelations: published.reduce((sum, task) => sum + task.targets.size, 0),
    failedRelations: failed.reduce((sum, task) => sum + task.targets.size, 0),
    issueRows: issueRows.length,
    elapsedMs: Math.round(performance.now() - startedAt),
    groupResults
  };
  window.productsCategoryMirrorSyncReport = report;
  console.table(groupResults);
  console.log('[products-category-mirror-sync] Итог', report);
  if (issueRows.length) {
    console.table(issueRows);
    downloadCSV(issueRows, CSV_HEADERS, 'products-category-mirror-sync-errors.csv');
  }
  __tm.finish(__tm.st.stop ? 'Остановлено' : !tasks.length ? 'Изменений нет' : failed.length ? 'Завершено с ошибками' : 'Завершено');
  } catch (error) {
    if (!__tm.st.stop) __tm.st.failed++;
    __tm.finish(__tm.st.stop ? 'Остановлено' : 'Ошибка: ' + (error?.message || String(error)));
    console.error(error);
  } finally {
    if (!__tm.finished) __tm.finish(__tm.st.stop ? 'Остановлено' : 'Завершено');
  }
})();
