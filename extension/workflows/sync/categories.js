(async () => {
  'use strict';

  const TAG = '[categoryRelations]';
  const UID = 'api::category.category';
  const PRODUCT_UID = 'api::product.product';
  const BRAND_UID = 'api::brand.brand';
  const FIELDS = ['parent', 'categories', 'product', 'products', 'brand', 'top_brands'];
  const CONTENT_FIELDS = ['active', 'custom', 'filters_app'];
  const FILTER_TYPES = new Set([
    'category-filters.boolean-filter-app',
    'category-filters.dropdown-filter-app',
    'category-filters.price-filter'
  ]);
  const FILTER_COMPONENTS = new Set([...FILTER_TYPES, 'common.common-price']);
  const TARGET_UID = {
    parent: UID,
    categories: UID,
    product: PRODUCT_UID,
    products: PRODUCT_UID,
    brand: BRAND_UID,
    top_brands: BRAND_UID
  };
  const INTEGRITY_IGNORE = {
    [UID]: new Set(['key']),
    [PRODUCT_UID]: new Set(['InStock', 'inStock'])
  };
  const PAGE_SIZE = 100;
  const RUN_KEY = '__tmCategoryRelationsRunning';
  if (window[RUN_KEY]) {
    console.warn(TAG, 'Уже выполняется');
    return;
  }
  const designSystem = window.__tmStrapiDesignSystem;
  if (!designSystem?.createToolStatus || !designSystem?.formatToolProgress) throw Error('Обновите расширения через forceUpdate()');
  window[RUN_KEY] = true;
  delete window.categoryRelationsStop;

  function sameContent(a, b) {
    const canonical = value => JSON.stringify(value, (_, current) =>
      current && typeof current === 'object' && !Array.isArray(current)
        ? Object.fromEntries(Object.keys(current).sort().map(key => [key, current[key]]))
        : current);
    return canonical(a) === canonical(b);
  }

  function contentSchema(schema, components) {
    const attrs = schema?.attributes;
    if (attrs?.active?.type !== 'boolean' || attrs?.custom?.type !== 'boolean' ||
        attrs?.filters_app?.type !== 'dynamiczone' ||
        !Array.isArray(attrs.filters_app.components) ||
        ![...FILTER_TYPES].every(uid => attrs.filters_app.components.includes(uid)) ||
        ![...FILTER_COMPONENTS].every(uid => components.get(uid)?.attributes))
      throw Error('Изменилась схема синхронизируемых полей Category');
  }

  function contentOf(row, components) {
    function need(condition, message) {
      if (!condition) throw Error(message);
    }

    function component(uid, raw, path) {
      need(FILTER_COMPONENTS.has(uid), 'Неподдерживаемый компонент ' + uid + ': ' + path);
      need(raw && typeof raw === 'object' && !Array.isArray(raw), 'Некорректный компонент ' + path);
      const schema = components.get(uid);
      need(schema?.attributes, 'Нет схемы компонента ' + uid);
      const result = {};
      for (const [key, def] of Object.entries(schema.attributes)) {
        if (key === 'id') continue;
        const value = raw[key], label = path + '.' + key;
        need(value !== undefined, 'Нет поля ' + label);
        if (def.type === 'component') {
          need(FILTER_COMPONENTS.has(def.component), 'Неподдерживаемый компонент ' + label);
          if (value === null) result[key] = null;
          else if (def.repeatable) {
            need(Array.isArray(value), 'Некорректный массив ' + label);
            result[key] = value.map((item, index) => component(def.component, item, label + '[' + index + ']'));
          } else result[key] = component(def.component, value, label);
          continue;
        }
        need(['string', 'enumeration', 'integer', 'boolean'].includes(def.type),
          'Неподдерживаемый тип поля ' + label + ': ' + def.type);
        need(value === null ? !def.required :
          def.type === 'boolean' ? typeof value === 'boolean' :
          def.type === 'integer' ? Number.isSafeInteger(value) :
          def.type === 'enumeration' ? typeof value === 'string' && def.enum?.includes(value) :
          typeof value === 'string', 'Некорректное значение ' + label);
        result[key] = value;
      }
      return result;
    }

    const result = {};
    for (const name of ['active', 'custom']) {
      need(row[name] === null || typeof row[name] === 'boolean', 'Некорректное значение ' + name);
      result[name] = row[name];
    }
    need(Array.isArray(row.filters_app), 'Некорректная Dynamic Zone filters_app');
    result.filters_app = row.filters_app.map((item, index) => {
      const uid = item?.__component;
      need(FILTER_TYPES.has(uid), 'Неподдерживаемый компонент filters_app: ' + uid);
      return { __component: uid, ...component(uid, item, 'filters_app[' + index + ']') };
    });
    return result;
  }

  function contentDelta(ru, kk, components) {
    const source = contentOf(ru, components), target = contentOf(kk, components);
    return Object.fromEntries(CONTENT_FIELDS.filter(name => !sameContent(source[name], target[name]))
      .map(name => [name, source[name]]));
  }

  async function normalize(categoryId, bulk = false) {
    const report = {
      categoryId,
      status: 'running',
      startedAt: new Date().toISOString(),
      finishedAt: null,
      plan: {},
      skipped: [],
      operations: [],
      updatedFields: [],
      published: [],
      errors: [],
      integrityDiffs: [],
      ignoredIntegrityDiffs: [],
      unpublishedRelations: [],
      counters: { GET: 0, PUT: 0, POST: 0, retries: 0 },
      pending: null
    };
    window.categoryRelationsReport = report;

    const seenSkips = new Set();
    const schemas = new Map();
    const components = new Map();
    const targetCache = new Map();
    let categorySchema;

    function ensure(condition, reason) {
      if (!condition) throw Error(reason);
    }

    function token() {
      let value = localStorage.getItem('jwtToken');
      try { value = JSON.parse(value); } catch {}
      ensure(typeof value === 'string' && value.trim(), 'Нет Admin jwtToken');
      return value.trim().replace(/^Bearer\s+/i, '');
    }

    function stopCheck() {
      ensure(bulk || window.categoryRelationsStop !== true, 'Остановлено пользователем');
    }

    function same(a, b) {
      const normalize = value => JSON.stringify(value, (_, current) =>
        current && typeof current === 'object' && !Array.isArray(current)
          ? Object.fromEntries(Object.keys(current).sort().map(key => [key, current[key]]))
          : current);
      return normalize(a) === normalize(b);
    }

    const idsOf = rows => rows.map(row => row.documentId).sort();
    const names = rows => new Set(idsOf(rows));
    const sortUnique = values => [...new Set(values)].sort();
    const entryPath = (uid, id, locale, status = 'draft') =>
      '/content-manager/collection-types/' + uid + '/' + encodeURIComponent(id) +
      '?locale=' + locale + '&status=' + status;

    async function request(method, path, payload, allow404 = false) {
      const attempts = method === 'GET' ? 3 : 1;
      for (let attempt = 1; attempt <= attempts; attempt++) {
        report.counters[method]++;
        let response, body;
        try {
          response = await fetch(path, {
            method,
            credentials: 'include',
            cache: 'no-store',
            headers: {
              Authorization: 'Bearer ' + token(),
              Accept: 'application/json',
              ...(payload === undefined ? {} : { 'Content-Type': 'application/json' })
            },
            ...(payload === undefined ? {} : { body: JSON.stringify(payload) })
          });
          body = await response.text();
        } catch (error) {
          if (method !== 'GET' || attempt === attempts)
            throw Error(method + ' network ' + path + ': ' + error.message);
          report.counters.retries++;
          await new Promise(resolve => setTimeout(resolve, attempt * 450));
          continue;
        }

        if (response.status === 404 && allow404) return null;
        let data;
        try { data = body ? JSON.parse(body) : null; }
        catch { throw Error('Некорректный JSON: ' + method + ' ' + path); }
        if (response.ok) return data;
        if (method === 'GET' && attempt < attempts &&
            [408, 429, 500, 502, 503, 504].includes(response.status)) {
          report.counters.retries++;
          await new Promise(resolve => setTimeout(resolve, attempt * 600));
          continue;
        }
        throw Error(method + ' HTTP ' + response.status + ' ' + path + ': ' +
          (data?.error?.message || body.slice(0, 180)));
      }
    }

    async function detail(uid, id, locale = 'kk', status = 'draft', optional = false) {
      const data = await request('GET', entryPath(uid, id, locale, status), undefined, optional);
      if (data === null) return null;
      const row = data?.data;
      if (optional && (!row || !Object.keys(row).length)) return null;
      ensure(row && row.documentId === id && row.locale === locale,
        'Неверный ответ ' + uid + '/' + id + '/' + locale + '/' + status);
      if (status === 'published' && !row.publishedAt) return null;
      return row;
    }

    async function relations(uid, id, field, locale, count, status = 'draft') {
      if (count === 0) return [];
      const base = '/content-manager/relations/' + uid + '/' +
        encodeURIComponent(id) + '/' + field;
      const result = [];
      const unique = new Set();
      let total = null, pageCount = null;
      for (let page = 1; page <= 10000; page++) {
        const params = new URLSearchParams({
          locale, status, page: String(page), pageSize: String(PAGE_SIZE)
        });
        const data = await request('GET', base + '?' + params);
        const pagination = data?.pagination;
        ensure(Array.isArray(data?.results) &&
          Number.isSafeInteger(pagination?.total) && pagination.total >= 0 &&
          Number.isSafeInteger(pagination?.pageCount) && pagination.pageCount >= 0,
          'Некорректная пагинация ' + field + '/' + id);
        if (total === null) {
          total = pagination.total;
          pageCount = pagination.pageCount;
        }
        ensure(total === pagination.total && pageCount === pagination.pageCount,
          'Пагинация изменилась ' + field + '/' + id);
        for (const item of data.results) {
          ensure(typeof item?.documentId === 'string' && item.documentId &&
            Number.isSafeInteger(item.id) && item.id > 0 &&
            (!item.locale || item.locale === locale) &&
            !unique.has(item.documentId), 'Некорректная связь ' + field + '/' + id);
          unique.add(item.documentId);
          result.push({ documentId: item.documentId, id: item.id, locale });
        }
        if (page >= pageCount) break;
        ensure(data.results.length > 0, 'Пустая промежуточная страница ' + field);
      }
      ensure(result.length === total && (count == null || result.length === count),
        'Неполный набор связей ' + field + '/' + id);
      return result.sort((a, b) => a.documentId.localeCompare(b.documentId));
    }

    async function links(uid, id, field, locale = 'kk', knownRow = null, status = 'draft') {
      const row = knownRow || await detail(uid, id, locale, status);
      const count = row[field]?.count;
      ensure(Number.isSafeInteger(count) && count >= 0,
        'Нет точного count ' + uid + '/' + id + '/' + field + '/' + locale);
      return relations(uid, id, field, locale, count, status);
    }

    async function rootSnapshot() {
      const ru = await detail(UID, categoryId, 'ru');
      const kk = await detail(UID, categoryId, 'kk', 'draft', true);
      ensure(kk, 'У Category ' + categoryId + ' отсутствует KK-локаль. Синхронизация остановлена без записей');
      const ruLinks = {}, kkLinks = {};
      for (const field of FIELDS) {
        ruLinks[field] = await links(UID, categoryId, field, 'ru', ru);
        kkLinks[field] = await links(UID, categoryId, field, 'kk', kk);
      }
      return { ru, kk, ruLinks, kkLinks };
    }

    async function target(uid, id) {
      const key = uid + '/' + id;
      if (!targetCache.has(key)) {
        const row = await detail(uid, id, 'kk', 'draft', true);
        targetCache.set(key, row
          ? { id: row.id, documentId: id, locale: 'kk' }
          : null);
      }
      return targetCache.get(key);
    }

    function skip(field, id) {
      const key = field + '/' + id;
      if (seenSkips.has(key)) return;
      seenSkips.add(key);
      report.skipped.push({
        field,
        documentId: id,
        reason: 'Отсутствует KK-локаль связанной записи'
      });
    }

    const system = new Set([
      'id', 'documentId', 'locale', 'status', 'createdAt', 'updatedAt',
      'publishedAt', 'createdBy', 'updatedBy', 'localizations', '__pivot'
    ]);

    function normalizeField(def, raw, label, forWrite = false) {
      ensure(raw !== undefined, 'Нет поля ' + label + ' в CMS');
      if (raw === null) return null;
      if (def.type === 'media') {
        const mediaId = item => {
          const id = Number.isSafeInteger(item) ? item : item?.id;
          ensure(Number.isSafeInteger(id) && id > 0, 'Нет media id ' + label);
          return id;
        };
        if (!def.multiple) return mediaId(raw);
        ensure(Array.isArray(raw), 'Неверный media list ' + label);
        return raw.map(mediaId);
      }
      if (def.type === 'component') {
        const convert = (item, name) => normalizeComponent(def.component, item, name, forWrite);
        if (def.repeatable) {
          ensure(Array.isArray(raw), 'Неверный component list ' + label);
          return raw.map((item, index) => convert(item, label + '[' + index + ']'));
        }
        return convert(raw, label);
      }
      if (def.type === 'dynamiczone') {
        ensure(Array.isArray(raw), 'Неверная dynamic zone ' + label);
        return raw.map((item, index) => {
          ensure(def.components?.includes(item?.__component),
            'Неизвестный компонент ' + label);
          return {
            __component: item.__component,
            ...normalizeComponent(item.__component, item, label + '[' + index + ']', forWrite)
          };
        });
      }
      if (def.type === 'relation') {
        const count = raw?.count ?? (Array.isArray(raw) ? raw.length : raw?.documentId ? 1 : 0);
        if (!forWrite) return raw;
        ensure(count === 0, 'Неподдерживаемая вложенная связь ' + label);
        return { connect: [], disconnect: [] };
      }
      ensure([
        'string', 'text', 'richtext', 'email', 'enumeration', 'json',
        'blocks', 'integer', 'biginteger', 'float', 'decimal', 'boolean',
        'date', 'time', 'datetime', 'uid', 'password'
      ].includes(def.type), 'Неизвестный тип поля ' + label + ': ' + def.type);
      return raw;
    }

    function normalizeComponent(uid, raw, label, forWrite = false) {
      if (raw == null) return null;
      const component = components.get(uid);
      ensure(component?.attributes, 'Нет схемы компонента ' + uid);
      const result = {};
      if (forWrite) {
        ensure(Number.isSafeInteger(raw.id) && raw.id > 0, 'Нет id компонента ' + label);
        result.id = raw.id;
      }
      for (const [name, def] of Object.entries(component.attributes)) {
        if (system.has(name)) continue;
        result[name] = normalizeField(def, raw[name], label + '.' + name, forWrite);
      }
      return result;
    }

    function fields(row, uid = UID) {
      const schema = schemas.get(uid);
      ensure(schema?.attributes, 'Нет схемы ' + uid);
      const result = {};
      for (const [name, def] of Object.entries(schema.attributes)) {
        if (system.has(name) || def.type === 'relation') continue;
        result[name] = normalizeField(def, row[name], name);
      }
      return result;
    }

    function publishPayload(row, uid = UID) {
      const schema = schemas.get(uid);
      ensure(schema?.attributes, 'Нет схемы ' + uid);
      const payload = {};
      for (const [name, def] of Object.entries(schema.attributes)) {
        if (system.has(name)) continue;
        payload[name] = def.type === 'relation'
          ? { connect: [], disconnect: [] }
          : normalizeField(def, row[name], name, true);
      }
      return payload;
    }

    async function schemaCheck() {
      const [types, parts] = await Promise.all([
        request('GET', '/content-manager/content-types'),
        request('GET', '/content-manager/components')
      ]);
      ensure(Array.isArray(types?.data) && Array.isArray(parts?.data),
        'Не удалось прочитать схемы CMS');
      for (const type of types.data) schemas.set(type.uid, type);
      for (const part of parts.data) components.set(part.uid, part);
      categorySchema = schemas.get(UID);
      ensure(categorySchema?.attributes, 'Нет схемы Category');
      contentSchema(categorySchema, components);
      const expected = {
        parent: ['manyToOne', 'inversedBy', 'categories'],
        categories: ['oneToMany', 'mappedBy', 'parent'],
        product: ['manyToMany', 'mappedBy', 'categories'],
        products: ['oneToMany', 'mappedBy', 'category'],
        brand: ['manyToOne', 'inversedBy', 'categories'],
        top_brands: ['oneToMany', 'mappedBy', 'category']
      };
      for (const [field, [relation, side, opposite]] of Object.entries(expected)) {
        const def = categorySchema.attributes[field];
        ensure(def?.type === 'relation' && def.target === TARGET_UID[field] &&
          def.relation === relation && def[side] === opposite,
          'Изменилась схема Category.' + field);
      }
      const productSchema = schemas.get(PRODUCT_UID)?.attributes;
      const brandSchema = schemas.get(BRAND_UID)?.attributes;
      ensure(productSchema?.category?.relation === 'manyToOne' &&
        productSchema.category.target === UID &&
        productSchema.category.inversedBy === 'products' &&
        productSchema.categories?.inversedBy === 'product' &&
        brandSchema?.category?.relation === 'manyToOne' &&
        brandSchema.category.target === UID &&
        brandSchema.category.inversedBy === 'top_brands' &&
        brandSchema.categories?.mappedBy === 'brand',
        'Изменилась обратная схема Product/Brand');
    }

    function checkIntegrity(stage, uid, id, relation, beforeRU, afterRU, beforeKK, afterKK) {
      let differences = [];
      for (const [locale, before, after] of [
        ['ru', beforeRU, afterRU],
        ['kk', beforeKK, afterKK]
      ]) {
        if (same(before, after)) continue;
        if (before == null || after == null) {
          differences.push({ locale, field: '$record', before, after });
          continue;
        }
        for (const field of [...new Set([...Object.keys(before), ...Object.keys(after)])].sort()) {
          if (!same(before[field], after[field])) differences.push({
            locale, field,
            before: Object.hasOwn(before, field) ? before[field] : { missing: true },
            after: Object.hasOwn(after, field) ? after[field] : { missing: true }
          });
        }
      }
      const ignored = differences.filter(item => INTEGRITY_IGNORE[uid]?.has(item.field));
      if (ignored.length) {
        const warning = { stage, uid, documentId: id, relation, categoryId,
          capturedAt: new Date().toISOString(), differences: ignored };
        report.ignoredIntegrityDiffs.push(warning);
        console.warn(TAG, 'Игнорируемые изменения полей', warning);
        differences = differences.filter(item => !INTEGRITY_IGNORE[uid]?.has(item.field));
      }
      if (!differences.length) return;
      const diagnostic = {
        stage, uid, documentId: id, relation, categoryId,
        capturedAt: new Date().toISOString(), differences
      };
      report.integrityDiffs.push(diagnostic);
      console.error(TAG, 'Расхождения целостности', diagnostic);
      console.table(differences.map(({ locale, field, before, after }) => ({
        locale, field, before: JSON.stringify(before), after: JSON.stringify(after)
      })));
      const fieldsList = differences.map(item => item.locale + '.' + item.field).join(', ');
      throw Error('После ' + stage + ' изменились поля ' + uid + '/' + id + ': ' + fieldsList);
    }

    function downloadIntegrity() {
      if (!report.integrityDiffs.length) return;
      const data = {
        categoryId, status: report.status, pending: report.pending,
        differences: report.integrityDiffs, ignoredDifferences: report.ignoredIntegrityDiffs,
        errors: report.errors
      };
      const href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json;charset=utf-8'
      }));
      const link = document.createElement('a');
      link.href = href;
      link.download = 'category-relations-integrity-' + categoryId + '.json';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(href), 1000);
    }

    async function snapshot(uid, id, relationFields = []) {
      const result = {};
      for (const locale of ['ru', 'kk']) {
        for (const status of ['draft', 'published']) {
          const row = await detail(uid, id, locale, status, true);
          const key = locale + '/' + status;
          if (!row) {
            result[key] = null;
            continue;
          }
          const relationIds = {};
          for (const field of relationFields)
            relationIds[field] = idsOf(await links(uid, id, field, locale, row, status));
          result[key] = { row, fields: fields(row, uid), relations: relationIds };
        }
      }
      return result;
    }

    function verifySnapshot(stage, uid, id, relation, before, after) {
      for (const status of ['draft', 'published']) {
        const ru = 'ru/' + status, kk = 'kk/' + status;
        checkIntegrity(stage + ' ' + status, uid, id, relation,
          before[ru]?.fields ?? null, after[ru]?.fields ?? null,
          before[kk]?.fields ?? null, after[kk]?.fields ?? null);
      }
    }

    async function prepareChanges(root, desired) {
      const delta = {}, affected = new Map();
      for (const field of FIELDS) {
        const current = names(root.kkLinks[field]);
        const connect = [], disconnect = root.kkLinks[field]
          .filter(row => !desired[field].includes(row.documentId));
        for (const id of desired[field].filter(id => !current.has(id))) {
          const row = await target(TARGET_UID[field], id);
          ensure(row, 'KK target исчез: ' + field + '/' + id);
          connect.push({ ...row, isTemporary: true });
        }
        delta[field] = { connect, disconnect };
        for (const row of [...connect, ...disconnect]) {
          const uid = TARGET_UID[field], id = row.documentId;
          ensure(uid !== UID || id !== categoryId, 'Category не может ссылаться на себя');
          const key = uid + '/' + id;
          if (!affected.has(key)) affected.set(key, { uid, id, fields: [] });
          affected.get(key).fields.push(field);
        }
      }
      return { delta, affected: [...affected.values()] };
    }

    async function captureTargets(affected) {
      for (const item of affected) {
        item.before = await snapshot(item.uid, item.id);
        ensure(item.before['kk/draft'], 'KK target исчез: ' + item.uid + '/' + item.id);
      }
    }

    function expectedPublishedFields(before, after, content) {
      const expected = { ...before['kk/draft'].fields, ...content };
      const actual = after['kk/published']?.fields;
      const previousKey = before['kk/published']?.fields.key;
      const ruKey = before['ru/published']?.fields.key;
      if (expected.key === null && typeof actual?.key === 'string' && actual.key.trim()) {
        if (previousKey === actual.key || (previousKey == null && ruKey === actual.key))
          expected.key = actual.key;
      }
      return expected;
    }

    async function verifyPublishedLinks(actual, desired) {
      const missingVersions = new Map();
      for (const field of FIELDS) {
        const have = actual[field];
        const want = desired[field];
        ensure(Array.isArray(have) && have.every(id => want.includes(id)),
          'Лишние KK published связи: ' + field);
        for (const id of want.filter(id => !have.includes(id))) {
          const uid = TARGET_UID[field], key = uid + '/' + id;
          if (!missingVersions.has(key))
            missingVersions.set(key, !(await detail(uid, id, 'kk', 'published', true)));
          ensure(missingVersions.get(key),
            'Отсутствует связь с опубликованной KK записью: ' + field + '/' + id);
          report.unpublishedRelations.push({ field, documentId: id });
        }
      }
      if (report.unpublishedRelations.length) {
        console.log(TAG, 'Связи с неопубликованными KK записями сохранены в Draft:',
          report.unpublishedRelations.length);
        console.table(report.unpublishedRelations);
      }
    }

    async function publishCategory(root, desired, delta, affected, content) {
      stopCheck();
      const before = await snapshot(UID, categoryId, FIELDS);
      for (const locale of ['ru', 'kk']) {
        const draft = before[locale + '/draft'];
        ensure(draft && same(draft.fields, fields(root[locale])) &&
          FIELDS.every(field => same(draft.relations[field], idsOf(root[locale + 'Links'][field]))),
          'Category изменилась после расчёта плана: ' + locale);
      }
      const kk = before['kk/draft'];
      const payload = { ...publishPayload(kk.row), ...delta, ...content };
      const path = '/content-manager/collection-types/' + UID + '/' +
        encodeURIComponent(categoryId) + '/actions/publish?locale=kk';
      report.pending = { stage: 'publish', uid: UID, id: categoryId, expected: desired, content };
      await request('POST', path, payload);
      const after = await snapshot(UID, categoryId, FIELDS);
      checkIntegrity('Publish draft', UID, categoryId, FIELDS,
        before['ru/draft'].fields, after['ru/draft']?.fields ?? null,
        { ...kk.fields, ...content }, after['kk/draft']?.fields ?? null);
      checkIntegrity('Publish published', UID, categoryId, FIELDS,
        before['ru/published']?.fields ?? null, after['ru/published']?.fields ?? null,
        expectedPublishedFields(before, after, content), after['kk/published']?.fields ?? null);
      ensure(after['kk/published']?.row.publishedAt &&
        after['kk/published'].row.publishedAt !== before['kk/published']?.row.publishedAt,
        'Не удалось подтвердить новую KK Published версию');
      for (const status of ['draft', 'published']) {
        const ru = 'ru/' + status, key = 'kk/' + status;
        ensure(same(before[ru]?.relations ?? null, after[ru]?.relations ?? null),
          'Изменились RU ' + status + ' связи Category');
        if (status === 'draft') {
          for (const field of FIELDS)
            ensure(same(after[key]?.relations[field], desired[field]),
              'Итоговая KK draft связь не совпала: ' + field);
        } else {
          await verifyPublishedLinks(after[key].relations, desired);
        }
      }
      for (const item of affected) {
        const actual = await snapshot(item.uid, item.id);
        verifySnapshot('Publish Category', item.uid, item.id, item.fields, item.before, actual);
      }
      for (const field of FIELDS) {
        const { connect, disconnect } = delta[field];
        if (connect.length || disconnect.length)
          report.operations.push({
            uid: UID, documentId: categoryId, field,
            connect: connect.length, disconnect: disconnect.length, verified: true
          });
      }
      report.updatedFields = Object.keys(content);
      report.published.push({ uid: UID, documentId: categoryId });
      report.pending = null;
      console.log(TAG, 'Опубликована и проверена KK Category', categoryId,
        'связанных записей проверено:', affected.length);
    }

    function outputSkips() {
      report.skipped.sort((a, b) =>
        a.field.localeCompare(b.field) || a.documentId.localeCompare(b.documentId));
      if (!report.skipped.length) {
        console.log(TAG, 'Пропущенных связей без KK-локали: 0');
        return;
      }
      console.warn(TAG, 'Пропущены связи без KK-локали: ' + report.skipped.length);
      console.table(report.skipped);
      const columns = ['field', 'documentId', 'reason'];
      const csv = '\uFEFF' + columns.join(';') + '\n' +
        report.skipped.map(row => columns.map(key =>
          '"' + String(row[key]).replace(/"/g, '""') + '"').join(';')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const href = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = href;
      link.download = 'category-relations-missing-kk.csv';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(href), 1000);
    }

    try {
      stopCheck();
      await schemaCheck();
      const root = await rootSnapshot();
      const content = contentDelta(root.ru, root.kk, components);

      const desired = {};
      for (const field of FIELDS) {
        desired[field] = [];
        const targetUid = TARGET_UID[field];
        const current = names(root.kkLinks[field]);
        if (field === 'products') {
          ensure(root.ruLinks.products.length === 0,
            'RU Category.products не пусто: сначала требуется восстановить legacy-нормализацию RU');
        }
        for (const item of field === 'products' ? [] : root.ruLinks[field]) {
          if (current.has(item.documentId)) {
            desired[field].push(item.documentId);
            continue;
          }
          const match = await target(targetUid, item.documentId);
          if (match) desired[field].push(item.documentId);
          else skip(field, item.documentId);
        }
        desired[field] = sortUnique(desired[field]);
        const old = idsOf(root.kkLinks[field]);
        report.plan[field] = {
          ru: root.ruLinks[field].length,
          kk: old.length,
          add: desired[field].filter(id => !old.includes(id)).length,
          disconnect: old.filter(id => !desired[field].includes(id)).length
        };
      }

      console.table(Object.entries(report.plan).map(([field, values]) => ({
        field, ...values
      })));
      if (report.skipped.length) console.table(report.skipped);

      const changes = Object.values(report.plan)
        .reduce((total, item) => total + item.add + item.disconnect, 0) + Object.keys(content).length;
      const existingPublication = await detail(UID, categoryId, 'kk', 'published', true);
      if (!changes && existingPublication && root.kk.status !== 'modified') {
        report.status = report.skipped.length ? 'partial' : 'completed';
      } else if (!bulk && !confirm(
        'Category ' + categoryId + '\n' +
        'RU → KK: ' + FIELDS.join(', ') + '\n' +
        'Добавить: ' + Object.values(report.plan).reduce((n, v) => n + v.add, 0) +
        ', удалить лишних: ' +
        Object.values(report.plan).reduce((n, v) => n + v.disconnect, 0) +
        '\nПропустить без KK: ' + report.skipped.length +
        '\nПоля: ' + (Object.keys(content).join(', ') || 'нет изменений') +
        '\nИзменится только KK Category, без отдельной публикации Product и Brand.' +
        '\nОпубликовать KK Category?'
      )) {
        report.status = 'cancelled';
      } else {
        const { delta, affected } = await prepareChanges(root, desired);
        await captureTargets(affected);
        await publishCategory(root, desired, delta, affected, content);
        report.status = report.skipped.length ? 'partial' : 'completed';
      }
    } catch (error) {
      report.status = 'stopped';
      report.errors.push(error.message);
      console.error(TAG, 'ОСТАНОВЛЕНО:', error.message, 'documentId:', categoryId);
    } finally {
      report.finishedAt = new Date().toISOString();
      try { downloadIntegrity(); }
      catch (error) { console.error(TAG, 'Ошибка экспорта диагностики:', error.message); }
      if (!bulk) {
        try { outputSkips(); }
        catch (error) { console.error(TAG, 'Ошибка экспорта CSV:', error.message); }
      }
      console.log(TAG, 'Итог:', report.status, report.counters,
        'пропущено:', report.skipped.length, 'опубликовано:', report.published.length);
      console.log(TAG, 'Детали: window.categoryRelationsReport');
    }
    return report;
  }

  function summarize(report) {
    const totals = report.operations.reduce((sum, op) => ({
      added: sum.added + op.connect, removed: sum.removed + op.disconnect
    }), { added: 0, removed: 0 });
    return {
      documentId: report.categoryId, status: report.status,
      ...totals, skipped: report.skipped.length, published: report.published.length,
      updatedFields: report.updatedFields.join(', '),
      comment: [
        ...report.errors,
        ...report.ignoredIntegrityDiffs.flatMap(item => item.differences.map(diff =>
          'Игнорировано ' + item.stage + ' ' + item.uid + '/' + item.documentId + ' ' +
          diff.locale + '.' + diff.field + ': ' + JSON.stringify(diff.before) + ' → ' + JSON.stringify(diff.after))),
        ...(report.unpublishedRelations.length ? ['Связи с неопубликованными KK записями: ' + report.unpublishedRelations.length] : []),
        ...report.skipped.map(item => item.field + '/' + item.documentId + ': ' + item.reason),
        ...(report.pending ? ['Неподтверждённая операция: ' + JSON.stringify(report.pending)] : [])
      ].join(' | ') || (totals.added || totals.removed || report.updatedFields.length ? 'Данные обновлены' : 'Изменений нет')
    };
  }

  function downloadResults(batch) {
    const columns = ['documentId', 'status', 'added', 'removed', 'skipped', 'published', 'comment', 'updatedFields'];
    const cell = value => {
      let text = String(value ?? '');
      if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
      return '"' + text.replace(/"/g, '""') + '"';
    };
    const csv = '\uFEFF' + columns.join(';') + '\n' +
      batch.rows.map(row => columns.map(key => cell(row[key])).join(';')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'category-relations-results.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function fatalReport(report) {
    return !!report.pending || (report.status === 'stopped' && (
      report.counters.PUT > 0 || report.counters.POST > 0 ||
      report.errors.some(message =>
        /HTTP (401|403|429|5\d\d)\b|network |Нет Admin jwtToken|схем[аы]|Не удалось прочитать схемы|Некорректный JSON/i.test(message))
    ));
  }

  async function runBatch(ids, onProgress) {
    const batch = {
      startedAt: new Date().toISOString(), finishedAt: null, status: 'running',
      rows: ids.map(documentId => ({ documentId, status: 'pending' })), reports: []
    };
    window.categoryRelationsBatchReport = batch;
    try {
      for (let i = 0; i < ids.length; i++) {
        if (window.categoryRelationsStop === true) {
          batch.status = 'stopped';
          break;
        }
        onProgress(batch, i, ids[i]);
        const report = await normalize(ids[i], true);
        batch.reports.push(report);
        batch.rows[i] = summarize(report);
        if (fatalReport(report)) {
          batch.status = 'stopped';
          break;
        }
        onProgress(batch, i + 1, '');
        if (i + 1 < ids.length)
          await new Promise(resolve => setTimeout(resolve, 350));
      }
      if (batch.status === 'running')
        batch.status = batch.rows.some(row => row.status !== 'completed') ? 'partial' : 'completed';
    } finally {
      batch.finishedAt = new Date().toISOString();
      if (batch.status === 'running') batch.status = 'stopped';
      onProgress(batch, batch.reports.length, '');
      try { downloadResults(batch); }
      catch (error) { console.error(TAG, 'Ошибка экспорта CSV:', error.message); }
      console.log(TAG, 'Массовый отчёт: window.categoryRelationsBatchReport');
    }
    return batch;
  }

  async function scanCategories(render, report) {
    const CATEGORY_LIMIT = 5;
    const REQUEST_LIMIT = 10;
    let components, failure = null, active = 0;
    const queue = [];

    function fail(error) {
      if (!failure) failure = error;
    }

    async function parallel(promises) {
      const results = await Promise.allSettled(promises.map(promise =>
        Promise.resolve(promise).catch(error => {
          fail(error);
          throw error;
        })));
      const rejected = results.find(result => result.status === 'rejected');
      if (rejected) throw failure || rejected.reason;
      return results.map(result => result.value);
    }

    async function acquire() {
      if (active < REQUEST_LIMIT) active++;
      else await new Promise(resolve => queue.push(resolve));
    }

    function release() {
      const next = queue.shift();
      if (next) next();
      else active--;
    }
    function ensure(value, message) {
      if (!value) throw Error(message);
    }

    function guard() {
      if (failure) throw failure;
      if (window.categoryRelationsStop === true) throw Error('Остановлено пользователем');
    }

    function token() {
      let value = localStorage.getItem('jwtToken');
      try { value = JSON.parse(value); } catch {}
      ensure(typeof value === 'string' && value.trim(), 'Нет Admin jwtToken');
      return value.trim().replace(/^Bearer\s+/i, '');
    }

    async function get(path, optional = false) {
      guard();
      await acquire();
      try {
        guard();
        report.requests++;
        const response = await fetch(path, {
          method: 'GET', cache: 'no-store', credentials: 'include',
          headers: { Authorization: 'Bearer ' + token(), Accept: 'application/json' }
        });
        if (optional && response.status === 404) return null;
        ensure(response.ok, 'HTTP ' + response.status + ': ' + path);
        return await response.json();
      } catch (error) {
        fail(error);
        throw error;
      } finally {
        release();
      }
    }

    async function readPages(path, params, validate, expectedCount = null, onPage = () => {}) {
      const rows = [], seen = new Set();
      let total = null, pageCount = null;
      for (let page = 1; page <= 10000; page++) {
        const qs = new URLSearchParams({
          ...params, page: String(page), pageSize: String(PAGE_SIZE)
        });
        const data = await get(path + '?' + qs);
        const p = data?.pagination;
        ensure(Array.isArray(data?.results) &&
          Number.isSafeInteger(p?.total) && p.total >= 0 &&
          Number.isSafeInteger(p?.pageCount) && p.pageCount >= 0 &&
          (p.page == null || Number(p.page) === page), 'Неверная пагинация: ' + path);
        if (total === null) {
          total = p.total;
          pageCount = p.pageCount;
        }
        ensure(p.total === total && p.pageCount === pageCount,
          'Пагинация изменилась: ' + path);
        for (const row of data.results) {
          const id = validate(row);
          ensure(/^[a-zA-Z0-9]+$/.test(id || '') && !seen.has(id),
            'Дубль или неверный documentId: ' + path);
          seen.add(id);
          rows.push(id);
        }
        onPage(rows.length, total);
        if (page >= pageCount) break;
        ensure(data.results.length > 0 && page < 10000, 'Неполная пагинация: ' + path);
      }
      ensure(rows.length === total && (expectedCount === null || expectedCount === total),
        'Неполный набор данных: ' + path);
      return rows;
    }

    async function listCategories(render) {
      let previousId = 0;
      return readPages('/content-manager/collection-types/' + UID, {
        locale: 'ru', status: 'draft', sort: 'id:ASC'
      }, raw => {
        const row = raw?.attributes && !raw.documentId
          ? { ...raw.attributes, id: raw.id } : raw;
        ensure(row?.locale === 'ru' && Number.isSafeInteger(row.id) && row.id > previousId,
          'Неверная локаль или порядок RU Category');
        previousId = row.id;
        return row.documentId;
      }, null, (loaded, total) => render('Чтение RU: ' + loaded + '/' + total, '', { loaded, total }));
    }

    async function detail(id, locale) {
      const data = await get('/content-manager/collection-types/' + UID + '/' +
        encodeURIComponent(id) + '?locale=' + locale + '&status=draft', locale === 'kk');
      if (data === null && locale === 'kk') return null;
      const row = data?.data;
      if (locale === 'kk' && (!row || !Object.keys(row).length)) return null;
      ensure(row?.documentId === id && row.locale === locale,
        'Неверная Category: ' + id + '/' + locale);
      for (const field of FIELDS)
        ensure(Number.isSafeInteger(row[field]?.count) && row[field].count >= 0,
          'Нет точного count: ' + id + '/' + locale + '/' + field);
      return row;
    }

    async function links(id, field, locale, count) {
      if (count === 0) return [];
      return readPages('/content-manager/relations/' + UID + '/' +
        encodeURIComponent(id) + '/' + field, { locale, status: 'draft' }, row => {
        ensure(Number.isSafeInteger(row?.id) && row.id > 0 &&
          (!row.locale || row.locale === locale), 'Неверная relation: ' + id + '/' + field);
        return row.documentId;
      }, count);
    }

    function diff(ru, kk) {
      const source = new Set(ru), target = new Set(kk);
      return {
        connect: ru.filter(id => !target.has(id)).sort(),
        disconnect: kk.filter(id => !source.has(id)).sort()
      };
    }

    async function inspect(id) {
      const [ru, kk] = await parallel([detail(id, 'ru'), detail(id, 'kk')]);
      if (!kk) return { blocked: 'Отсутствует KK Category' };
      if (ru.products.count > 0) return { blocked: 'RU products не пусто' };
      let content;
      try { content = contentDelta(ru, kk, components); }
      catch (error) { return { blocked: error.message }; }
      const current = contentOf(kk, components);
      const changes = Object.fromEntries(Object.keys(content).map(name => [name, {
        kind: 'content', before: current[name], after: content[name]
      }]));
      const deltas = await parallel(FIELDS.map(async field => {
        guard();
        const [source, target] = await parallel([
          links(id, field, 'ru', ru[field].count),
          links(id, field, 'kk', kk[field].count)
        ]);
        return diff(source, target);
      }));
      for (const [index, field] of FIELDS.entries()) {
        const delta = deltas[index];
        if (delta.connect.length || delta.disconnect.length) changes[field] = delta;
      }
      return { changes };
    }

    async function scan(render) {
      const ids = await listCategories(render);
      report.total = ids.length;
      render('Проверка Category');
      const positions = new Map(ids.map((id, index) => [id, index]));
      let cursor = 0;
      async function worker() {
        while (cursor < ids.length) {
          guard();
          const id = ids[cursor++];
          try {
            const result = await inspect(id);
            guard();
            if (result.blocked) report.blocked.push({ documentId: id, reason: result.blocked });
            else if (Object.keys(result.changes).length)
              report.differences.push({ documentId: id, fields: result.changes });
            else report.matched++;
            report.checked++;
            render('Проверка Category', id);
          } catch (error) {
            fail(error);
            throw error;
          }
        }
      }
      try {
        await parallel(Array.from({ length: Math.min(CATEGORY_LIMIT, ids.length) }, () => worker()));
      } finally {
        const byPosition = (a, b) => positions.get(a.documentId) - positions.get(b.documentId);
        report.differences.sort(byPosition);
        report.blocked.sort(byPosition);
      }
      guard();
      ensure(report.checked === report.total, 'Обход не завершён');
      report.status = 'completed';
    }


    const [types, parts] = await parallel([
      get('/content-manager/content-types'), get('/content-manager/components')
    ]);
    ensure(Array.isArray(types?.data) && Array.isArray(parts?.data), 'Не удалось прочитать схемы CMS');
    components = new Map(parts.data.map(part => [part.uid, part]));
    contentSchema(types.data.find(type => type.uid === UID), components);
    await scan(render);
    return report;
  }

  function newScanReport() {
    return {
      status: 'running', total: 0, checked: 0, matched: 0,
      differences: [], blocked: [], requests: 0, errors: []
    };
  }

  function exportAudit(report, name, config = false) {
    const columns = ['documentId', 'status', 'reason'];
    if (config) columns.push('fields');
    const rows = [
      ...report.differences.map(item => ({
        documentId: item.documentId, status: 'difference',
        reason: Object.entries(item.fields).map(([field, delta]) =>
          delta.kind === 'content' ? field + ': обновить' :
            field + ': +' + delta.connect.length + ' / -' + delta.disconnect.length).join(' | '),
        fields: JSON.stringify(item.fields)
      })),
      ...report.blocked.map(item => ({ ...item, status: 'blocked' }))
    ];
    const cell = value => {
      let text = String(value ?? '');
      if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
      return '"' + text.replace(/"/g, '""') + '"';
    };
    const content = '\uFEFF' + columns.join(';') + '\n' +
      rows.map(row => columns.map(key => cell(row[key])).join(';')).join('\n');
    const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const workflow = {
    status: 'running', stage: 'config', startedAt: new Date().toISOString(),
    finishedAt: null, config: newScanReport(), batch: null, audit: null, errors: []
  };
  window.categoryRelationsWorkflowReport = workflow;
  window.categoryRelationsConfigReport = workflow.config;
  window.categoryRelationsBatchReport = null;
  let ui, stop, save, auditSave, configSave, ready;
  let lastLog = -Infinity, lastPhase = '';

  function render(phase, done, total, detail = '') {
    ui.phase.textContent = phase;
    ui.setProgress(done, total);
    ui.detail.textContent = designSystem.formatToolProgress(done, total) +
      (detail ? '\n' + detail : '');
    const now = performance.now();
    if (phase !== lastPhase || now - lastLog >= 5000) {
      console.log(TAG, phase, { done, total, detail });
      lastPhase = phase;
      lastLog = now;
    }
  }

  async function runScan(report, label) {
    try {
      await scanCategories((phase, id, reading) => {
        render(label + ' · ' + (reading ? 'Чтение RU' : 'Проверка данных'),
          reading ? reading.loaded : report.checked,
          reading ? reading.total : report.total,
          'Расхождения: ' + report.differences.length + ' · Исключения: ' + report.blocked.length);
      }, report);
      console.log(TAG, label, report);
    } catch (error) {
      report.status = window.categoryRelationsStop === true ? 'stopped' : 'error';
      report.errors.push(error.message);
      throw error;
    }
  }

  function renderBatch(batch, done) {
    workflow.batch = batch;
    render('Синхронизация RU → KK', done, batch.rows.length,
      'Успешно: ' + batch.rows.filter(row => row.status === 'completed').length +
      ' · Исключения: ' + batch.rows.filter(row => ['partial', 'stopped'].includes(row.status)).length +
      (window.categoryRelationsStop === true ? ' · Остановка после текущей записи…' : ''));
  }

  function finishSummary() {
    const config = workflow.config, audit = workflow.audit, batch = workflow.batch;
    const checked = audit?.status === 'completed' ? audit : config;
    const detail = [
      'К синхронизации: ' + config.differences.length,
      ...(batch ? ['Обработано: ' + batch.reports.length + ' · Успешно: ' +
        batch.rows.filter(row => row.status === 'completed').length] : []),
      ...(audit?.status === 'completed' ? ['Осталось расхождений: ' + audit.differences.length] : []),
      'Исключения проверки: ' + checked.blocked.length,
      ...(workflow.errors.length ? ['Ошибка. Подробнее в Console'] : []),
      ...(batch && audit?.status !== 'completed' ? ['Итоговый аудит не завершён'] : [])
    ].join('\n');
    const labels = {
      completed: 'Синхронизация завершена',
      partial: 'Завершено с исключениями',
      stopped: 'Остановлено',
      cancelled: 'Отменено',
      error: 'Ошибка. Подробнее в Console'
    };
    render(labels[workflow.status] || 'Итог', checked.checked, checked.total, detail);
  }

  function saveConfig() {
    exportAudit(workflow.config, 'category-relations-config.csv', true);
  }

  function waitForReady() {
    workflow.stage = 'confirmation';
    const config = workflow.config;
    const stopAction = stop.onclick;
    render('Конфиг готов', config.checked, config.total,
      'К синхронизации: ' + config.differences.length +
      ' · Исключения: ' + config.blocked.length +
      '\nПросмотрите скачанный CSV и нажмите «Готово».');
    stop.textContent = 'Отмена';
    ready.hidden = false;
    return new Promise(resolve => {
      const finish = confirmed => {
        ready.hidden = true;
        ready.onclick = null;
        stop.onclick = stopAction;
        stop.textContent = 'Остановить';
        ui.dialog.removeEventListener('cancel', cancel);
        resolve(confirmed);
      };
      const cancel = () => finish(false);
      ready.onclick = () => finish(true);
      stop.onclick = cancel;
      ui.dialog.addEventListener('cancel', cancel);
    });
  }

  function auditReport() {
    return workflow.audit?.status === 'completed' ? workflow.audit : workflow.config;
  }

  function saveAudit() {
    const report = auditReport();
    exportAudit(report, report === workflow.audit ? 'category-relations-audit.csv' : 'category-relations-config-review.csv');
  }

  try {
    ui = designSystem.createToolStatus('sync/categories.js');
    stop = ui.button('Остановить');
    configSave = ui.button('Скачать конфиг');
    ready = ui.button('Готово');
    ready.classList.add('tm-ds-button-primary');
    configSave.hidden = ready.hidden = true;
    configSave.onclick = saveConfig;
    save = ui.button('Скачать отчёт CSV');
    auditSave = ui.button('Скачать исключения');
    save.hidden = auditSave.hidden = true;
    stop.onclick = () => {
      window.categoryRelationsStop = true;
      stop.disabled = true;
      stop.textContent = 'Остановка…';
    };
    save.onclick = () => { if (workflow.batch) downloadResults(workflow.batch); };
    auditSave.onclick = saveAudit;
    ui.open();
    await runScan(workflow.config, 'Конфигурация');
    configSave.hidden = false;
    saveConfig();
    const ids = workflow.config.differences.map(item => item.documentId);
    if (window.categoryRelationsStop === true) {
      workflow.status = 'stopped';
    } else if (!ids.length) {
      workflow.status = workflow.config.blocked.length ? 'partial' : 'completed';
    } else if (!await waitForReady()) {
      workflow.status = 'cancelled';
    } else {
      workflow.stage = 'sync';
      workflow.batch = await runBatch(ids, renderBatch);
      if (workflow.batch.status === 'stopped' || window.categoryRelationsStop === true) {
        workflow.status = 'stopped';
      } else {
        workflow.stage = 'audit';
        workflow.audit = newScanReport();
        await runScan(workflow.audit, 'Итоговый аудит');
        workflow.status = workflow.batch.status === 'completed' &&
          !workflow.audit.differences.length && !workflow.audit.blocked.length ? 'completed' : 'partial';
      }
    }
  } catch (error) {
    workflow.status = window.categoryRelationsStop === true ? 'stopped' : 'error';
    workflow.errors.push(error.message);
    console.error(TAG, error);
  } finally {
    workflow.finishedAt = new Date().toISOString();
    if (workflow.status === 'running') workflow.status = 'error';
    try {
      if (ui && stop) {
        finishSummary();
        save.hidden = !workflow.batch;
        const report = auditReport();
        if (ready) ready.hidden = true;
        auditSave.hidden = report !== workflow.audit || report.status !== 'completed' ||
          (!report.differences.length && !report.blocked.length);
        if (!auditSave.hidden) {
          try { saveAudit(); }
          catch (error) { console.error(TAG, 'Ошибка экспорта аудита:', error.message); }
        }
      }
    } finally {
      window[RUN_KEY] = false;
      if (ui && stop) ui.finish(stop);
    }
    console.log(TAG, 'Workflow', workflow);
  }
})();
