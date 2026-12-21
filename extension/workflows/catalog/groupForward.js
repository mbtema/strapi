(async () => {
  'use strict';
  const designSystem = window.__tm.design;
  if (!designSystem?.createToolProgress) throw Error('Обновите расширения через forceUpdate()');
  const __tm = designSystem.createToolProgress('catalog/groupForward.js');
  try {


  const PRODUCT_UID = 'api::product.product';
  const CATEGORY_UID = 'api::category.category';
  const LOCALE = 'ru';
  const POPULATE_LIMIT = 1500;
  const PAGE_SIZE = window.__tm.api.pagination.relationPageSize;

  const FORWARD_SYNC_GROUPS = [
    {
      name: 'Питание и увлажнение (Лицо)',
      source: 'r4mskoxq9sf8x4kbmxos84v2',
      target: 'bp1hq8n7b9px82t2i8p4f7zj'
    },
    {
      name: 'Очищение (Лицо)',
      source: 's1oepjnv5is7lwdo2blauyjk',
      target: 'x6yjqk3pcqo04px1njwkzai5'
    },
    {
      name: 'Уход за кожей вокруг глаз',
      source: 'uvbntzls7ou3ixdkzcexgb5m',
      target: 'l7eg3exlskpsngjli7415l8z'
    },
    {
      name: 'Антивозрастной уход (Лицо)',
      source: 'to6qf40s4aeh9g8zw5p1anrx',
      target: 'qgb4mkvanvvs24chnjkkdzst'
    },
    {
      name: 'Специальный уход (Лицо)',
      source: 'a6xmudit8u5kivwa0ztrt1p4',
      target: 'p6pkrxo0tlwedvov0e36yo68'
    },
    {
      name: 'BB CC крема',
      source: 'wlaptimja0i6obm3bp1kd01v',
      target: 'rcdjq59axctxbwlgxonekvsl'
    },
    {
      name: 'Маски',
      source: 'fyzb2kdqgwhyv7iglqxvw2na',
      target: 'e6ydbzikuhrmfci9fe8yn7fg'
    },
    {
      name: 'Очищение (Тело)',
      source: 'ik2jvqljb6hebv0qigkpue66',
      target: 'skcrmqztdt90uvuxjixjon12'
    },
    {
      name: 'Питание и увлажнение (Тело)',
      source: 'wggtl2k14x05etlu8fyes6zk',
      target: 'mek0fsgegv52s9q9z2nymto4'
    },
    {
      name: 'Шампуни и кондиционеры',
      source: 'qqks8jws6e1kyfo2ga0hwr63',
      target: 'jofup78lsu49kc4phmq8f93q'
    },
    {
      name: 'Маски и сыворотки',
      source: 'owkukl3n90u8g6fypglqjbkj',
      target: 'm8p4q9aosbbv9gczghycx0f6'
    },
    {
      name: 'Солнечная линия',
      source: 'noiowyj4fpy9vo6sdctixh28',
      target: 'tlsueik73oho5duwf0ylttsh'
    },
    {
      name: 'Защита от солнца',
      source: 'arfksuoh23h2arbbkpomkyj0',
      target: 'tlsueik73oho5duwf0ylttsh'
    },
    {
      name: 'Уход за губами',
      source: 'hva81vfsppwgan6tn5rblyyw',
      target: 'x7z70pjwjjqmhsql4bsgfkle'
    }

  ];

  const CSV_HEADERS = [
    'group',
    'productDocumentId',
    'sourceCategory',
    'targetCategory',
    'error',
    'verifyStatus'
  ];

  const adminToken = window.__tm?.api?.getToken() || '';

  if (!adminToken) {
    throw new Error(
      '[products-category-forward-sync] Не найден jwtToken в Cookie'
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

  const difference = (left, right) => {
    const result = [];

    for (const value of left) {
      if (!right.has(value)) result.push(value);
    }

    return result;
  };

  const sourceDocumentId = task =>
    task.sourceCategory.documentId;

  const targetDocumentId = task =>
    task.targetCategory.documentId;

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
    if (
      !Array.isArray(FORWARD_SYNC_GROUPS) ||
      !FORWARD_SYNC_GROUPS.length
    ) {
      throw new Error(
        '[products-category-forward-sync] FORWARD_SYNC_GROUPS пуст'
      );
    }

    const pairs = new Set();

    FORWARD_SYNC_GROUPS.forEach((group, index) => {
      const valid =
        group &&
        typeof group === 'object' &&
        !Array.isArray(group) &&
        typeof group.name === 'string' &&
        group.name.trim() &&
        typeof group.source === 'string' &&
        group.source.trim() &&
        typeof group.target === 'string' &&
        group.target.trim();

      if (!valid) {
        throw new Error(
          '[products-category-forward-sync] Некорректная группа #' +
          (index + 1) +
          ': нужны name, source и target'
        );
      }

      if (group.source === group.target) {
        throw new Error(
          '[products-category-forward-sync] Группа #' +
          (index + 1) +
          ': source и target не должны совпадать'
        );
      }

      const pairKey =
        group.source.trim() + '→' + group.target.trim();

      if (pairs.has(pairKey)) {
        throw new Error(
          '[products-category-forward-sync] Дублирующая группа #' +
          (index + 1) +
          ': ' + pairKey
        );
      }

      pairs.add(pairKey);
    });
  }

  async function resolveCategories() {
    const ids = [...new Set(FORWARD_SYNC_GROUPS.flatMap(group => [
      group.source.trim(), group.target.trim()
    ]))];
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
    __tm.phase('Чтение связей категорий', batches.length + oversized.length);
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
    const sourceIds = snapshot.get(groupInfo.sourceCategory.documentId);
    const targetIds = snapshot.get(groupInfo.targetCategory.documentId);
    const missingIds = difference(sourceIds, targetIds);
    return {
      groupInfo,
      sourceState: {category: groupInfo.sourceCategory, ids: sourceIds},
      targetState: {category: groupInfo.targetCategory, ids: targetIds},
      missingIds,
      tasks: missingIds.map(productDocumentId => ({
        groupNumber: groupInfo.number,
        groupLabel: groupInfo.label,
        productDocumentId,
        sourceCategory: groupInfo.sourceCategory,
        targetCategory: groupInfo.targetCategory
      }))
    };
  }

  function buildGroupInfo(group, groupIndex, categories) {
    const sourceCategory =
      categories.get(group.source.trim());
    const targetCategory =
      categories.get(group.target.trim());

    return {
      index: groupIndex,
      number: groupIndex + 1,
      key: 'group-' + (groupIndex + 1),
      name: group.name.trim(),
      sourceCategory,
      targetCategory,
      label:
        '#' + (groupIndex + 1) + ' ' +
        group.name.trim() + ' | ' +
        sourceCategory.label + ' → ' +
        targetCategory.label
    };
  }

  async function analyzeGroup(groupInfo, phase) {
    const prefix =
      '[products-category-forward-sync] ' +
      phase + ' | group ' + groupInfo.number;

    const [sourceProducts, targetProducts] =
      await Promise.all([
        getCategoryProducts(
          groupInfo.sourceCategory,
          prefix + ' source'
        ),
        getCategoryProducts(
          groupInfo.targetCategory,
          prefix + ' target'
        )
      ]);

    const sourceIds =
      new Set(sourceProducts.keys());
    const targetIds =
      new Set(targetProducts.keys());
    const missingIds =
      difference(sourceIds, targetIds);

    const tasks = missingIds.map(
      productDocumentId => ({
        groupNumber: groupInfo.number,
        groupLabel: groupInfo.label,
        productDocumentId,
        sourceCategory: groupInfo.sourceCategory,
        targetCategory: groupInfo.targetCategory
      })
    );

    return {
      groupInfo,
      sourceState: {
        category: groupInfo.sourceCategory,
        products: sourceProducts,
        ids: sourceIds
      },
      targetState: {
        category: groupInfo.targetCategory,
        products: targetProducts,
        ids: targetIds
      },
      missingIds,
      tasks
    };
  }

  function dryRunRow(analysis) {
    return {
      group: analysis.groupInfo.number,
      name: analysis.groupInfo.name,
      sourceProducts: analysis.sourceState.ids.size,
      targetProducts: analysis.targetState.ids.size,
      missingInTarget: analysis.missingIds.length,
      toPublish: analysis.tasks.length
    };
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
        connect: [
          {
            id: task.targetCategory.id,
            documentId: task.targetCategory.documentId,
            locale: LOCALE
          }
        ],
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

  async function runSequential(tasks, globalProgress) {
    const failures = [];
    let successes = 0;
    __tm.phase('Публикация товаров', tasks.length);
    for (const task of tasks) {
      const result = await publishTask(task);
      if (result.ok) {
        successes++;
        globalProgress.success++;
      } else {
        globalProgress.failed++;
        __tm.st.failed++;
        failures.push({
          ...task,
          status: result.status,
          durationMs: result.durationMs,
          error: result.error,
          transient: result.transient
        });
      }
      globalProgress.completed++;
      __tm.step();
    }
    return { successes, failures };
  }

  function buildVerify(
    groupInfo,
    sourceState,
    targetState
  ) {
    const missingIds = difference(
      sourceState.ids,
      targetState.ids
    );

    return {
      groupInfo,
      sourceState,
      targetState,
      missingIds,
      ok: missingIds.length === 0
    };
  }

  function verifyStatusForFailure(
    failure,
    verify
  ) {
    return verify.targetState.ids.has(
      failure.productDocumentId
    )
      ? 'relation-present-after-error'
      : 'missing';
  }

  function issueKey(row) {
    return [
      row.group,
      row.productDocumentId,
      row.sourceCategory,
      row.targetCategory
    ].join('|');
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

  validateGroupConfig();

  console.log(
    '[products-category-forward-sync] Проверяю FORWARD_SYNC_GROUPS...'
  );

  const categories = await resolveCategories();

  const groupInfos = FORWARD_SYNC_GROUPS.map(
    (group, index) =>
      buildGroupInfo(group, index, categories)
  );

  console.log(
    '[products-category-forward-sync] Dry-run всех групп...'
  );

  const snapshot = await loadConfigProducts(categories);
  const dryRuns = groupInfos.map(groupInfo => analyzeSnapshot(groupInfo, snapshot));

  const dryRunTable =
    dryRuns.map(dryRunRow);
  const dryRunTotal =
    dryRuns.reduce(
      (sum, analysis) =>
        sum + analysis.tasks.length,
      0
    );
  const dryRunRelations = dryRunTotal;

  console.table(dryRunTable);
  console.log(
    '[products-category-forward-sync] Dry-run: групп ' +
    groupInfos.length +
    ', Products к публикации ' +
    dryRunTotal +
    ', relations к добавлению ' +
    dryRunRelations
  );

  if (dryRunTotal === 0) {
    const report = {
      status: 'no-changes',
      locale: LOCALE,
      groups: groupInfos.length,
      dryRunChanges: 0,
      published: 0,
      failed: 0,
      verifyMismatches: 0
    };

    window.productsCategoryForwardSyncReport =
      report;

    console.log(
      '[products-category-forward-sync] Все группы синхронизированы. ' +
      'Изменений: 0. Publish не выполнялся.'
    );
    __tm.finish('Изменений нет');
    return;
  }

  const approved = window.confirm(
    'Односторонняя синхронизация категорий товаров\n\n' +
    'Locale: ' + LOCALE + '\n' +
    'Групп: ' + groupInfos.length + '\n' +
    'Products к публикации по dry-run: ' +
    dryRunTotal + '\n' +
    'Relations к добавлению: ' +
    dryRunRelations + '\n\n' +
    'Запустить write + publish?'
  );

  if (!approved || __tm.st.stop) {
    console.log(
      '[products-category-forward-sync] Отменено пользователем'
    );
    __tm.finish(__tm.st.stop ? 'Остановлено' : 'Отменено');
    return;
  }

  const startedAt = performance.now();

  const globalProgress = {
    total: 0,
    completed: 0,
    success: 0,
    failed: 0
  };

  const groupResults = [];
  const issueRows = [];
  const issueRowKeys = new Set();

  for (const groupInfo of groupInfos) {
    if (__tm.st.stop) break;
    console.log(
      '[products-category-forward-sync] Group ' +
      groupInfo.number + '/' +
      groupInfos.length +
      ': live re-check | ' +
      groupInfo.label
    );

    let liveAnalysis;

    try {
      liveAnalysis = await analyzeGroup(
        groupInfo,
        'live re-check'
      );
    } catch (error) {
      const message =
        error?.message || String(error);

      groupResults.push({
        group: groupInfo.number,
        status: 'read-error',
        planned: 0,
        published: 0,
        failed: 0,
        verifyMissing: null,
        error: message
      });

      const row = {
        group: groupInfo.number,
        productDocumentId: '',
        sourceCategory: groupInfo.sourceCategory.documentId,
        targetCategory: groupInfo.targetCategory.documentId,
        error: message,
        verifyStatus: 'group-read-error'
      };

      const key = issueKey(row);
      if (!issueRowKeys.has(key)) {
        issueRowKeys.add(key);
        issueRows.push(row);
      }

      console.error(
        '[products-category-forward-sync] Group ' +
        groupInfo.number +
        ': read error, перехожу к следующей группе',
        error
      );

      continue;
    }

    const tasks = liveAnalysis.tasks;
    globalProgress.total += tasks.length;

    if (!tasks.length) {
      groupResults.push({
        group: groupInfo.number,
        status: 'already-synced',
        planned: 0,
        published: 0,
        failed: 0,
        verifyMissing: 0,
        error: ''
      });

      console.log(
        '[products-category-forward-sync] Group ' +
        groupInfo.number +
        ': уже синхронизирована'
      );
      continue;
    }

    const relationCount = tasks.length;

    console.log(
      '[products-category-forward-sync] Group ' +
      groupInfo.number +
      ': publish ' + tasks.length +
      ' Products | relations +' +
      relationCount
    );

    const writeResult = await runSequential(tasks, globalProgress);

    let verify;

    try {
      const [sourceProducts, targetProducts] =
        await Promise.all([
          getCategoryProducts(
            groupInfo.sourceCategory,
            '[products-category-forward-sync] verify | group ' +
              groupInfo.number + ' source'
          ),
          getCategoryProducts(
            groupInfo.targetCategory,
            '[products-category-forward-sync] verify | group ' +
              groupInfo.number + ' target'
          )
        ]);

      verify = buildVerify(
        groupInfo,
        {
          category: groupInfo.sourceCategory,
          products: sourceProducts,
          ids: new Set(sourceProducts.keys())
        },
        {
          category: groupInfo.targetCategory,
          products: targetProducts,
          ids: new Set(targetProducts.keys())
        }
      );
    } catch (error) {
      const message =
        error?.message || String(error);

      groupResults.push({
        group: groupInfo.number,
        status: 'verify-read-error',
        planned: tasks.length,
        published: writeResult.successes,
        failed: writeResult.failures.length,
        verifyMissing: null,
        error: message
      });

      const verifyReadErrorRow = {
        group: groupInfo.number,
        productDocumentId: '',
        sourceCategory: groupInfo.sourceCategory.documentId,
        targetCategory: groupInfo.targetCategory.documentId,
        error: message,
        verifyStatus: 'verify-read-error'
      };

      const verifyReadErrorKey =
        issueKey(verifyReadErrorRow);

      if (
        !issueRowKeys.has(
          verifyReadErrorKey
        )
      ) {
        issueRowKeys.add(
          verifyReadErrorKey
        );
        issueRows.push(
          verifyReadErrorRow
        );
      }

      for (const failure of writeResult.failures) {
        const row = {
          group: groupInfo.number,
          productDocumentId:
            failure.productDocumentId,
          sourceCategory:
            sourceDocumentId(failure),
          targetCategory:
            targetDocumentId(failure),
          error: failure.error,
          verifyStatus: 'verify-read-error'
        };

        const key = issueKey(row);
        if (!issueRowKeys.has(key)) {
          issueRowKeys.add(key);
          issueRows.push(row);
        }
      }

      console.error(
        '[products-category-forward-sync] Group ' +
        groupInfo.number +
        ': verify read error, перехожу к следующей группе',
        error
      );

      continue;
    }

    for (const failure of writeResult.failures) {
      const row = {
        group: groupInfo.number,
        productDocumentId:
          failure.productDocumentId,
        sourceCategory:
          sourceDocumentId(failure),
        targetCategory:
          targetDocumentId(failure),
        error: failure.error,
        verifyStatus:
          verifyStatusForFailure(
            failure,
            verify
          )
      };

      const key = issueKey(row);
      if (!issueRowKeys.has(key)) {
        issueRowKeys.add(key);
        issueRows.push(row);
      }
    }

    for (const productDocumentId of verify.missingIds) {
      const row = {
        group: groupInfo.number,
        productDocumentId,
        sourceCategory:
          groupInfo.sourceCategory.documentId,
        targetCategory:
          groupInfo.targetCategory.documentId,
        error: 'verify mismatch',
        verifyStatus: 'missing'
      };

      const key = issueKey(row);
      if (!issueRowKeys.has(key)) {
        issueRowKeys.add(key);
        issueRows.push(row);
      }
    }

    const verifyMissing =
      verify.missingIds.length;

    groupResults.push({
      group: groupInfo.number,
      status:
        verify.ok
          ? 'verified'
          : 'verify-mismatch',
      planned: tasks.length,
      published: writeResult.successes,
      failed: writeResult.failures.length,
      verifyMissing,
      error: ''
    });

    const counts =
      'source=' + verify.sourceState.ids.size +
      ' | target=' + verify.targetState.ids.size;

    console.log(
      '[products-category-forward-sync] Group ' +
      groupInfo.number +
      ': verify ' +
      (verify.ok ? 'OK' : 'MISMATCH') +
      ' | ' + counts +
      ' | missing relations ' +
      verifyMissing
    );
  }

  const elapsedMs = Math.round(
    performance.now() - startedAt
  );

  const mismatchGroups =
    groupResults.filter(
      item =>
        item.status === 'verify-mismatch' ||
        item.status === 'verify-read-error' ||
        item.status === 'read-error'
    ).length;

  const report = {
    status:
      issueRows.length || mismatchGroups
        ? 'completed-with-issues'
        : 'completed',
    locale: LOCALE,
    groups: groupInfos.length,
    dryRunChanges: dryRunTotal,
    dryRunRelations,
    livePlanned: globalProgress.total,
    published: globalProgress.success,
    failed: globalProgress.failed,
    issueRows: issueRows.length,
    mismatchGroups,
    elapsedMs,
    groupResults
  };

  window.productsCategoryForwardSyncReport =
    report;

  console.log(
    '[products-category-forward-sync] Итог'
  );
  __tm.finish(__tm.st.stop ? 'Остановлено после текущей группы' : 'Завершено');
  console.table(groupResults);

  console.log(
    '[products-category-forward-sync] Готово | dry-run ' +
    dryRunTotal +
    ' | live planned ' +
    globalProgress.total +
    ' | published ' +
    globalProgress.success +
    ' | failed ' +
    globalProgress.failed +
    ' | problem rows ' +
    issueRows.length +
    ' | ' +
    (elapsedMs / 1000).toFixed(1) +
    ' sec'
  );

  if (issueRows.length) {
    console.table(issueRows);

    downloadCSV(
      issueRows,
      CSV_HEADERS,
      'products-category-forward-sync-errors.csv'
    );
  }
  } catch (error) {
    __tm.st.failed++;
    __tm.finish('Ошибка: ' + (error?.message || String(error)));
    console.error(error);
  } finally {
    if (!__tm.finished) __tm.finish(__tm.st.stop ? 'Остановлено' : 'Завершено');
  }
})();
