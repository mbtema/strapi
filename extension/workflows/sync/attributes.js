(async () => {
  'use strict';

  const TAG = '[attributeSync]';
  const UID = 'api::attribute.attribute';
  const PAGE_SIZE = 100;
  const RUN_KEY = '__tmAttributeSyncRunning';
  const JOURNAL_KEY = 'tmAttributeSyncPending';
  const SYSTEM = new Set([
    'id', 'documentId', 'locale', 'status', 'createdAt', 'updatedAt',
    'publishedAt', 'createdBy', 'updatedBy', 'localizations', '__pivot'
  ]);
  const EXCLUDED = new Set(['price', 'label_sales', 'isInStock', 'key']);
  const SCALARS = new Set([
    'string', 'text', 'richtext', 'email', 'enumeration', 'json', 'blocks',
    'integer', 'biginteger', 'float', 'decimal', 'boolean', 'date',
    'time', 'datetime', 'uid'
  ]);

  const CONFIG_RUN_KEY = '__tmAttributeConfigRunning';
  const designSystem = window.__tmStrapiDesignSystem;
  if (window[RUN_KEY] || window[CONFIG_RUN_KEY]) return;
  if (!designSystem?.createToolStatus || !designSystem?.formatToolProgress) throw Error('Обновите расширения через forceUpdate()');
  window[RUN_KEY] = window[CONFIG_RUN_KEY] = true;
  delete window.attributeSyncStop;
  let schemaPromise = null;

  function ensure(value, message) {
    if (!value) throw Error(message);
  }


  function token() {
    let value = localStorage.getItem('jwtToken');
    try { value = JSON.parse(value); } catch {}
    ensure(typeof value === 'string' && value.trim(), 'Нет Admin jwtToken');
    return value.trim().replace(/^Bearer\s+/i, '');
  }


  function own(value, key) {
    return Object.prototype.hasOwnProperty.call(value, key);
  }

  function unwrap(raw) {
    return raw?.attributes && !raw.documentId
      ? { ...raw.attributes, id: raw.id } : raw;
  }

  function validDocumentId(value) {
    return typeof value === 'string' && /^[a-z0-9]+$/i.test(value);
  }


  function singleRelation(def) {
    return ['oneToOne', 'manyToOne', 'oneWay'].includes(def.relation);
  }

  function knownProductCount(field, locale, status, count) {
    return field === 'product' && locale === 'ru' && status === 'draft' && count === 2;
  }

  function inlineLinks(raw, present, field, def, locale, status) {
    if (!present || raw === undefined) return { ids: null, count: null };
    const value = raw && typeof raw === 'object' && own(raw, 'data') ? raw.data : raw;
    if (value === null) return { ids: [], count: 0 };
    if (value && !Array.isArray(value) && typeof value === 'object' && own(value, 'count')) {
      ensure(Number.isSafeInteger(value.count) && value.count >= 0, 'Неверный count: ' + field);
      if (singleRelation(def)) ensure(value.count <= 1 || knownProductCount(field, locale, status, value.count), 'Несколько to-one связей: ' + field);
      return { ids: value.count === 0 ? [] : null, count: value.count };
    }
    const items = Array.isArray(value) ? value : [value];
    const ids = items.map(item => unwrap(item)?.documentId);
    if (!ids.every(validDocumentId)) return { ids: null, count: null };
    ensure(new Set(ids).size === ids.length, 'Дубли связей: ' + field);
    if (singleRelation(def)) ensure(ids.length <= 1, 'Несколько to-one связей: ' + field);
    return { ids, count: ids.length };
  }

  function mediaValue(raw, def) {
    const value = raw && typeof raw === 'object' && own(raw, 'data') ? raw.data : raw;
    if (value === null) return def.multiple ? [] : null;
    const idOf = item => Number.isSafeInteger(item) ? item : item?.id;
    if (def.multiple) {
      if (!Array.isArray(value)) return undefined;
      const ids = value.map(idOf);
      return ids.every(id => Number.isSafeInteger(id) && id > 0) ? ids : undefined;
    }
    const id = idOf(value);
    return Number.isSafeInteger(id) && id > 0 ? id : undefined;
  }

  function canonical(value) {
    if (Array.isArray(value)) return value.map(canonical);
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
    }
    return value;
  }

  function readValue(raw, def) {
    if (raw === undefined) return undefined;
    if (def.type === 'media') return mediaValue(raw, def);
    return canonical(raw);
  }


  function same(a, b) {
    return JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
  }

  async function normalize(attributeId, bulk = false, recoveryOnly = false) {
    const report = {
      attributeId, status: 'running', startedAt: new Date().toISOString(),
      finishedAt: null, plan: {}, skipped: [], operations: [], published: [],
      errors: [], integrityDiffs: [], ignoredIntegrityDiffs: [], unpublishedRelations: [], relationCountWarnings: [],
      clearings: [], protectedChanges: [], backup: null,
      counters: { GET: 0, PUT: 0, POST: 0, retries: 0 }, pending: null
    };
    window.attributeSyncReport = report;
    let fields, schemas;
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


    async function detail(uid, id, locale, status = 'draft', optional = false) {
      const data = await request('GET', entryPath(uid, id, locale, status), undefined, optional);
      if (data === null) return null;
      const row = data?.data;
      if (optional && (!row || !Object.keys(row).length)) return null;
      const dictionary = schemas.get(uid)?.pluginOptions?.i18n?.localized !== true &&
        schemas.get(uid)?.isLocalized !== true && uid !== UID;
      ensure(row?.documentId === id && (row.locale === locale || (dictionary && row.locale === null)) &&
        Number.isSafeInteger(row.id) && row.id > 0,
        'Неверная версия ' + uid + '/' + id + '/' + locale + '/' + status);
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
          Number(pagination?.page) === page && Number.isSafeInteger(pagination?.total) && pagination.total >= 0 &&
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
        ensure(page < 10000 && data.results.length > 0, 'Пустая промежуточная страница ' + field);
      }
      const knownMismatch = uid === UID && knownProductCount(field, locale, status, count) && total === 1;
      ensure(result.length === total && (count == null || result.length === count || knownMismatch),
        'Неполный набор связей ' + field + '/' + id + '/' + locale + '/' + status + ': count=' + count + ', total=' + total);
      if (knownMismatch) {
        const warning = { documentId: id, field, locale, status, count, total, productDocumentId: result[0].documentId };
        if (!report.relationCountWarnings.some(item => same(item, warning))) {
          report.relationCountWarnings.push(warning);
          console.warn(TAG, 'Расхождение счётчиков relation', warning);
        }
      }
      return result.sort((a, b) => a.documentId.localeCompare(b.documentId));
    }


    async function schemaCheck() {
      if (!schemaPromise) {
        schemaPromise = request('GET', '/content-manager/content-types').then(data => {
          ensure(Array.isArray(data?.data), 'Не удалось прочитать схемы CMS');
          return new Map(data.data.map(type => [type.uid, type]));
        }).catch(error => { schemaPromise = null; throw error; });
      }
      schemas = await schemaPromise;
      const schema = schemas.get(UID);
      ensure(schema?.attributes, 'Нет схемы Attribute');
      fields = Object.entries(schema.attributes).filter(([name]) =>
        !SYSTEM.has(name) && !EXCLUDED.has(name));
      for (const name of ['product', 'shade', 'volume', 'color_variant1C', 'filtry'])
        ensure(fields.some(([field, def]) => field === name && def.type === 'relation'),
          'Изменилась схема Attribute.' + name);
      for (const [name, def] of fields)
        ensure(SCALARS.has(def.type) || def.type === 'media' ||
          (def.type === 'relation' && schemas.has(def.target) &&
          ['oneToOne', 'manyToOne', 'oneToMany', 'manyToMany', 'oneWay', 'manyWay'].includes(def.relation)),
          'Неподдерживаемый тип Attribute.' + name + ': ' + def.type);
    }

    const ids = rows => rows.map(row => row.documentId).sort();
    async function snapshot(locale, status = 'draft') {
      const row = await detail(UID, attributeId, locale, status, true);
      if (!row) return null;
      const values = {}, links = {};
      for (const [name, def] of fields) {
        if (def.type !== 'relation') {
          const value = readValue(row[name], def);
          ensure(value !== undefined, 'Не удалось прочитать ' + locale + '/' + name);
          values[name] = value;
          continue;
        }
        const info = inlineLinks(row[name], own(row, name), name, def, locale, status);
        links[name] = await relations(UID, attributeId, name, locale, info.count, status);
        ensure(!singleRelation(def) || links[name].length <= 1, 'Несколько to-one связей: ' + name);
      }
      const protectedValues = {};
      for (const name of EXCLUDED) {
        if (!own(schemas.get(UID).attributes, name)) continue;
        ensure(own(row, name) && row[name] !== undefined, 'Нет защищённого поля ' + name);
        protectedValues[name] = canonical(row[name]);
      }
      return { row, values, links, protectedValues };
    }

    function content(snap) {
      return snap ? { values: snap.values, relations: Object.fromEntries(
        Object.entries(snap.links).map(([name, rows]) => [name, ids(rows)])) } : null;
    }

    function differences(expected, actual, path = '') {
      if (same(expected, actual)) return [];
      if (expected && actual && typeof expected === 'object' && typeof actual === 'object' &&
          !Array.isArray(expected) && !Array.isArray(actual)) {
        return [...new Set([...Object.keys(expected), ...Object.keys(actual)])].sort()
          .flatMap(key => differences(expected[key], actual[key], path ? path + '.' + key : key));
      }
      return [{ field: path || '$record',
        before: expected === undefined ? { missing: true } : expected,
        after: actual === undefined ? { missing: true } : actual }];
    }

    function verify(stage, expected, actual, protectedPrefix = null) {
      const changes = differences(expected, actual);
      const warnings = changes.filter(item => protectedPrefix !== null &&
        [...EXCLUDED].some(name => item.field === protectedPrefix + name) &&
        item.before !== undefined && item.after !== undefined &&
        !(item.before && typeof item.before === 'object') &&
        !(item.after && typeof item.after === 'object'));
      if (warnings.length) {
        report.ignoredIntegrityDiffs.push({ stage, differences: warnings });
        console.warn(TAG, 'Возможное изменение исключённых полей внешним механизмом:', stage, warnings);
      }
      const blocking = changes.filter(item => !warnings.includes(item));
      if (!blocking.length) return;
      report.integrityDiffs.push({ stage, expected, actual, differences: blocking });
      console.table(blocking);
      throw Error('Нарушение целостности: ' + stage + ': ' + blocking.map(item => item.field).join(', '));
    }

    function verifyFull(stage, expected, actual) {
      verify(stage, expected, actual, 'protected.');
    }

    function protectedValues(snap) {
      return snap ? snap.protectedValues : null;
    }

    function fullContent(snap) {
      return snap ? { ...content(snap), protected: protectedValues(snap) } : null;
    }

    function verifyProtected(stage, before, after) {
      verify(stage + ' защищённые поля', protectedValues(before), protectedValues(after), '');
    }

    function recoveryBackup(backup) {
      const result = { ...backup };
      for (const version of ['ru', 'kk', 'ruPublished', 'kkPublished']) {
        const snap = backup[version];
        if (!snap) continue;
        const values = { ...snap.values }, protectedValues = { ...snap.protected };
        for (const name of EXCLUDED) {
          if (!own(values, name)) continue;
          ensure(!own(protectedValues, name) || same(protectedValues[name], values[name]),
            'Противоречивый снимок исключённого поля: ' + version + '/' + name);
          protectedValues[name] = values[name];
          delete values[name];
        }
        result[version] = { ...snap, values, protected: protectedValues };
      }
      return result;
    }

    function targetValues(uid, row) {
      if (!row) return null;
      const attributes = schemas.get(uid)?.attributes;
      ensure(attributes, 'Нет схемы связанной записи ' + uid);
      const values = {};
      for (const [name, def] of Object.entries(attributes)) {
        if (SYSTEM.has(name) || def.type === 'relation') continue;
        ensure(own(row, name) && row[name] !== undefined, 'Нет поля связанной записи ' + uid + '/' + name);
        const value = def.type === 'media' ? mediaValue(row[name], def) : canonical(row[name]);
        ensure(value !== undefined, 'Неполное поле связанной записи ' + uid + '/' + name);
        values[name] = value;
      }
      return values;
    }

    async function captureTargets(delta) {
      const result = [];
      const seen = new Set();
      for (const [name, def] of fields.filter(([, def]) => def.type === 'relation')) {
        for (const item of [...delta[name].connect, ...delta[name].disconnect]) {
          const key = def.target + '/' + item.documentId;
          if (seen.has(key)) continue;
          seen.add(key);
          const snapshots = {};
          const draft = await detail(def.target, item.documentId, 'kk', 'draft', true);
          ensure(draft, 'Нет связанной записи ' + key);
          const locales = draft.locale === null ? ['kk'] : ['ru', 'kk'];
          for (const locale of locales) {
            for (const status of ['draft', 'published']) {
              const row = locale === 'kk' && status === 'draft' ? draft :
                await detail(def.target, item.documentId, locale, status, true);
              snapshots[locale + '/' + status] = targetValues(def.target, row);
            }
          }
          result.push({ uid: def.target, documentId: item.documentId, snapshots });
        }
      }
      return result;
    }

    async function verifyTargets(stage, targets) {
      for (const target of targets) {
        for (const [version, before] of Object.entries(target.snapshots)) {
          const [locale, status] = version.split('/');
          const row = await detail(target.uid, target.documentId, locale, status, true);
          verify(stage + ' ' + target.uid + '/' + target.documentId + '/' + version,
            before, targetValues(target.uid, row));
        }
      }
    }

    function journal(stage) {
      ensure(report.backup, 'Нет резервного снимка');
      localStorage.setItem(JOURNAL_KEY, JSON.stringify({
        documentId: attributeId, stage, capturedAt: report.startedAt,
        backup: report.backup, plan: report.plan, pending: report.pending
      }));
    }

    function downloadIntegrity() {
      const saved = localStorage.getItem(JOURNAL_KEY);
      let recovery = null;
      try { recovery = saved ? JSON.parse(saved) : null; } catch {}
      const href = URL.createObjectURL(new Blob([JSON.stringify({
        documentId: attributeId, status: report.status, backup: report.backup,
        pending: report.pending, integrityDiffs: report.integrityDiffs, warnings: report.ignoredIntegrityDiffs, errors: report.errors,
        plan: report.plan, recovery
      }, null, 2)], { type: 'application/json;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = href;
      link.download = 'attribute-sync-integrity-' + attributeId + '.json';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(href), 1000);
    }

    async function plan(ru, kk) {
      const patch = {}, delta = {}, desired = {};
      for (const [name, def] of fields) {
        if (def.type !== 'relation') {
          if (!same(ru.values[name], kk.values[name])) patch[name] = ru.values[name];
          continue;
        }
        const want = ids(ru.links[name]), have = ids(kk.links[name]);
        desired[name] = want;
        const connect = [], disconnect = kk.links[name].filter(row => !want.includes(row.documentId));
        for (const id of want.filter(id => !have.includes(id))) {
          const target = await detail(def.target, id, 'kk', 'draft', true);
          if (!target) report.skipped.push({ field: name, documentId: id, reason: 'Нет целевой записи KK' });
          else connect.push({ id: target.id, documentId: id,
            ...(target.locale === 'kk' ? { locale: 'kk' } : {}), isTemporary: true });
        }
        delta[name] = { connect, disconnect: disconnect.map(({id, documentId}) => ({id, documentId})) };
      }
      return { patch, delta, desired };
    }

    async function verifyPublished(snap, expected) {
      ensure(snap?.row.publishedAt, 'Нет KK Published');
      verify('KK Published fields', expected.values, snap.values);
      for (const [name, def] of fields.filter(([, def]) => def.type === 'relation')) {
        const want = expected.relations[name], have = ids(snap.links[name]);
        ensure(have.every(id => want.includes(id)), 'Лишние Published связи: ' + name);
        for (const id of want.filter(id => !have.includes(id))) {
          ensure(!(await detail(def.target, id, 'kk', 'published', true)),
            'Отсутствует Published связь: ' + name + '/' + id);
          report.unpublishedRelations.push({ field: name, documentId: id });
        }
      }
    }

    try {
      await schemaCheck();
      const unfinished = localStorage.getItem(JOURNAL_KEY);
      ensure(!recoveryOnly || unfinished, 'Журнал операции изменился. Запустите workflow повторно.');
      if (unfinished) {
        const saved = JSON.parse(unfinished);
        ensure(saved.documentId === attributeId && !bulk,
          'Есть неподтверждённая операция. Откройте Attribute ' + saved.documentId + ' и запустите синхронизацию текущей записи для проверки.');
        ensure(saved.stage === 'publish' && saved.backup?.ru && saved.backup?.kk && Array.isArray(saved.backup.targets),
          'Неподтверждённая операция требует ручной проверки: ' + saved.stage);
        const backup = recoveryBackup(saved.backup);
        report.backup = backup;
        report.plan = saved.plan || {};
        report.pending = saved.pending;
        const [ru, ruPublished, kk, kkPublished] = await Promise.all([
          snapshot('ru'), snapshot('ru', 'published'), snapshot('kk'), snapshot('kk', 'published')
        ]);
        const expected = { values: backup.ru.values, relations: backup.ru.relations };
        verifyFull('Восстановление RU Draft', backup.ru, fullContent(ru));
        verifyFull('Восстановление RU Published', backup.ruPublished, fullContent(ruPublished));
        verify('Восстановление KK Draft', expected, content(kk));
        verify('Восстановление KK Draft защищённые поля', backup.kk.protected, protectedValues(kk), '');
        verify('Восстановление KK Published защищённые поля', backup.kk.protected, protectedValues(kkPublished), '');
        await verifyPublished(kkPublished, expected);
        await verifyTargets('Восстановление', backup.targets);
        if (!confirm('Предыдущая публикация ' + attributeId + ' проверена. Снять блокировку? Новых записей в CMS не будет.')) {
          report.status = 'cancelled'; return report;
        }
        localStorage.removeItem(JOURNAL_KEY);
        report.pending = null;
        report.recovered = true;
        report.status = report.unpublishedRelations.length ? 'partial' : 'completed';
        return report;
      }
      const [ru, kk] = await Promise.all([snapshot('ru'), snapshot('kk')]);
      if (!ru || !kk) {
        report.skipped.push({ field: '$record', documentId: attributeId, reason: 'Нет одной из локалей' });
        report.status = 'partial';
        return report;
      }
      const initial = await plan(ru, kk);
      const expected = content(ru), previous = content(kk);
      for (const name of Object.keys(initial.patch))
        report.plan[name] = { ru: ru.values[name], kk: kk.values[name] };
      for (const [name, change] of Object.entries(initial.delta))
        if (!same(expected.relations[name], previous.relations[name]))
          report.plan[name] = { ru: expected.relations[name], kk: previous.relations[name],
            add: change.connect.length, disconnect: change.disconnect.length };
      console.table(Object.entries(report.plan).map(([field, change]) => ({
        field, RU: JSON.stringify(change.ru), KK: JSON.stringify(change.kk)
      })));
      if (report.skipped.length) { report.status = 'partial'; return report; }
      const empty = value => value === null || value === '' || (Array.isArray(value) && !value.length);
      report.clearings = Object.entries(report.plan).filter(([, change]) => empty(change.ru) && !empty(change.kk))
        .map(([field, change]) => ({ field, before: change.kk, after: change.ru }));
      if (!Object.keys(report.plan).length) { report.status = 'completed'; return report; }
      if (!bulk && !confirm('Attribute ' + attributeId + ': ' + Object.keys(report.plan).length +
        ' полей отличаются.' + (report.clearings.length ? '\nОчистка KK по RU: ' + report.clearings.map(item => item.field).join(', ') : '') +
        '\nОбновить и опубликовать KK?')) {
        report.status = 'cancelled';
        return report;
      }
      const [ruPub, kkPub, freshRU, freshKK] = await Promise.all([
        snapshot('ru', 'published'), snapshot('kk', 'published'), snapshot('ru'), snapshot('kk')
      ]);
      verify('RU перед записью', expected, content(freshRU));
      verify('KK перед записью', previous, content(freshKK));
      verifyProtected('RU перед записью', ru, freshRU);
      verifyProtected('KK перед записью', kk, freshKK);
      report.before = { ru: expected, kk: previous, ruPublished: content(ruPub), kkPublished: content(kkPub) };
      const currentPlan = await plan(freshRU, freshKK);
      ensure(!report.skipped.length, 'Целевая связь исчезла перед записью');
      if (window.attributeSyncStop === true) { report.status = 'cancelled'; return report; }
      const affected = await captureTargets(currentPlan.delta);
      report.backup = { ru: fullContent(freshRU), kk: fullContent(freshKK),
        ruPublished: fullContent(ruPub), kkPublished: fullContent(kkPub), targets: affected };
      const [lastRU, lastKK, lastRUPub, lastKKPub] = await Promise.all([
        snapshot('ru'), snapshot('kk'), snapshot('ru', 'published'), snapshot('kk', 'published')
      ]);
      verifyFull('RU перед Save', report.backup.ru, fullContent(lastRU));
      verifyFull('KK перед Save', report.backup.kk, fullContent(lastKK));
      verifyFull('RU Published перед Save', report.backup.ruPublished, fullContent(lastRUPub));
      verifyFull('KK Published перед Save', report.backup.kkPublished, fullContent(lastKKPub));
      if (window.attributeSyncStop === true) { report.status = 'cancelled'; return report; }
      const path = '/content-manager/collection-types/' + UID + '/' + encodeURIComponent(attributeId);
      if (Object.keys(currentPlan.patch).length) {
        for (const name of EXCLUDED) ensure(!own(currentPlan.patch, name), name + ' исключён');
        report.pending = { stage: 'save', documentId: attributeId, fields: Object.keys(currentPlan.patch) };
        journal('save');
        await request('PUT', path + '?locale=kk', currentPlan.patch);
        const saved = await snapshot('kk');
        verify('KK после Save', { values: expected.values, relations: previous.relations }, content(saved));
        verifyProtected('KK после Save', freshKK, saved);
        verifyFull('RU Draft после Save', report.backup.ru, fullContent(await snapshot('ru')));
        verifyFull('RU Published после Save', report.backup.ruPublished, fullContent(await snapshot('ru', 'published')));
        verifyFull('KK Published после Save', report.backup.kkPublished, fullContent(await snapshot('kk', 'published')));
        await verifyTargets('Save', affected);
        report.operations.push({ field: '$fields', connect: 0, disconnect: 0, fields: Object.keys(currentPlan.patch) });
      }
      const [beforePublishRU, beforePublishKK] = await Promise.all([snapshot('ru'), snapshot('kk')]);
      verify('RU перед Publish', expected, content(beforePublishRU));
      verify('KK перед Publish', { values: expected.values, relations: previous.relations }, content(beforePublishKK));
      verifyProtected('RU перед Publish', freshRU, beforePublishRU);
      verifyProtected('KK перед Publish', freshKK, beforePublishKK);
      verifyFull('RU Published перед Publish', report.backup.ruPublished, fullContent(await snapshot('ru', 'published')));
      verifyFull('KK Published перед Publish', report.backup.kkPublished, fullContent(await snapshot('kk', 'published')));
      await verifyTargets('Перед Publish', affected);
      const final = await plan(beforePublishRU, beforePublishKK);
      verify('Relation delta перед Publish', currentPlan.delta, final.delta);
      ensure(!report.skipped.length && !Object.keys(final.patch).length, 'План изменился перед Publish');
      const payload = { ...beforePublishKK.values, ...final.delta };
      for (const name of EXCLUDED) ensure(!own(payload, name), name + ' исключён');
      report.pending = { stage: 'publish', documentId: attributeId, fields: Object.keys(report.plan) };
      journal('publish');
      await request('POST', path + '/actions/publish?locale=kk', payload);
      const [afterRU, afterRUPub, afterKK, afterKKPub] = await Promise.all([
        snapshot('ru'), snapshot('ru', 'published'), snapshot('kk'), snapshot('kk', 'published')
      ]);
      verifyFull('RU Draft после Publish', report.backup.ru, fullContent(afterRU));
      verifyFull('RU Published после Publish', report.backup.ruPublished, fullContent(afterRUPub));
      verify('KK Draft после Publish', expected, content(afterKK));
      verifyProtected('KK Draft после Publish', beforePublishKK, afterKK);
      verifyProtected('KK Published после Publish', beforePublishKK, afterKKPub);
      await verifyPublished(afterKKPub, expected);
      await verifyTargets('Publish', affected);
      ensure(afterKKPub.row.publishedAt !== kkPub?.row.publishedAt,
        'Не подтверждена новая версия KK Published');
      for (const [field, change] of Object.entries(final.delta))
        if (change.connect.length || change.disconnect.length)
          report.operations.push({ field, connect: change.connect.length, disconnect: change.disconnect.length });
      report.published.push({ documentId: attributeId });
      localStorage.removeItem(JOURNAL_KEY);
      report.pending = null;
      report.status = report.unpublishedRelations.length ? 'partial' : 'completed';
    } catch (error) {
      report.status = 'stopped';
      report.errors.push(error.message);
      console.error(TAG, attributeId, error);
    } finally {
      report.finishedAt = new Date().toISOString();
      if (report.integrityDiffs.length || report.pending) {
        try { downloadIntegrity(); }
        catch (error) { console.error(TAG, 'Ошибка экспорта диагностики:', error.message); }
      }
      console.log(TAG, report.status, report);
    }
    return report;
  }

  function summarize(report) {
    const totals = report.operations.reduce((sum, op) => ({
      added: sum.added + op.connect, removed: sum.removed + op.disconnect
    }), { added: 0, removed: 0 });
    return {
      documentId: report.attributeId, status: report.status,
      changedFields: Object.keys(report.plan).length,
      warnings: report.ignoredIntegrityDiffs.reduce((n, item) => n + item.differences.length, 0),
      integrityErrors: report.integrityDiffs.length, clearedFields: report.clearings.length,
      ...totals, skipped: report.skipped.length, published: report.published.length,
      comment: [
        ...report.errors,
        ...report.clearings.map(item => 'Очистка по RU: ' + item.field),
        ...report.ignoredIntegrityDiffs.flatMap(item => item.differences.map(diff =>
          'Предупреждение: ' + item.stage + ' ' + diff.field + ': ' + JSON.stringify(diff.before) + ' → ' + JSON.stringify(diff.after))),
        ...(report.unpublishedRelations.length ? ['Связи с неопубликованными KK записями: ' + report.unpublishedRelations.length] : []),
        ...report.skipped.map(item => item.field + '/' + item.documentId + ': ' + item.reason),
        ...(report.pending ? ['Неподтверждённая операция: ' + JSON.stringify(report.pending)] : []),
        ...(report.recovered ? ['Предыдущая публикация проверена, блокировка снята'] : [])
      ].filter(Boolean).join(' | ') || (Object.keys(report.plan).length ? 'Обновлено' : 'Изменений нет')
    };
  }

  function downloadResults(batch) {
    const columns = ['documentId', 'status', 'changedFields', 'warnings', 'integrityErrors', 'clearedFields', 'added', 'removed', 'skipped', 'published', 'comment'];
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
    link.download = 'attribute-sync-results.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function fatalReport(report) {
    return report.status === 'stopped' || !!report.pending;
  }

  async function runBatch(ids, onProgress) {
    const batch = {
      startedAt: new Date().toISOString(), finishedAt: null, status: 'running',
      rows: ids.map(documentId => ({ documentId, status: 'pending' })), reports: []
    };
    window.attributeSyncBatchReport = batch;
    let pilotPassed = false;
    try {
      for (let i = 0; i < ids.length; i++) {
        if (window.attributeSyncStop === true) {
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
        if (report.published.length && !pilotPassed) {
          pilotPassed = true;
          if (i + 1 < ids.length && !confirm('Контрольная запись опубликована и проверена. Продолжить остальные ' + (ids.length - i - 1) + '?')) {
            batch.status = 'stopped';
            break;
          }
        }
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
      console.log(TAG, 'Массовый отчёт: window.attributeSyncBatchReport');
    }
    return batch;
  }

  function newScanReport() {
    return {
    status: 'running', total: 0, checked: 0, matched: 0,
    ruTotal: 0, kkTotal: 0, pairs: 0, ruOnly: 0, kkOnly: 0, relationFallbacks: 0, detailFallbacks: 0,
    sourceLocale: 'ru', targetLocale: 'kk',
    comparedFields: [], excludedFields: [...EXCLUDED], fieldDifferences: Object.create(null),
    differences: [], blocked: [], requests: 0, errors: []
  };
  }

  async function scanAttributes(render, report) {
    let fields = [];
    const CONCURRENCY = 3;
    function ensure(value, message) {
      if (!value) throw Error(message);
    }

    function guard() {
      if (window.attributeSyncStop === true) throw Error('Остановлено пользователем');
    }

    function token() {
      let value = localStorage.getItem('jwtToken');
      try { value = JSON.parse(value); } catch {}
      ensure(typeof value === 'string' && value.trim(), 'Нет Admin jwtToken');
      return value.trim().replace(/^Bearer\s+/i, '');
    }

    async function get(path) {
      guard();
      report.requests++;
      const response = await fetch(path, {
        method: 'GET', cache: 'no-store', credentials: 'include',
        headers: { Authorization: 'Bearer ' + token(), Accept: 'application/json' }
      });
      ensure(response.ok, 'HTTP ' + response.status + ': ' + path);
      return response.json();
    }

    function own(value, key) {
      return Object.prototype.hasOwnProperty.call(value, key);
    }

    function unwrap(raw) {
      return raw?.attributes && !raw.documentId
        ? { ...raw.attributes, id: raw.id } : raw;
    }

    function validDocumentId(value) {
      return typeof value === 'string' && /^[a-z0-9]+$/i.test(value);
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
          Number(p.page) === page, 'Неверная пагинация: ' + path);
        if (total === null) {
          total = p.total;
          pageCount = p.pageCount;
        }
        ensure(p.total === total && p.pageCount === pageCount &&
          data.results.length <= PAGE_SIZE &&
          (page >= pageCount || data.results.length > 0),
          'Неполная или изменившаяся пагинация: ' + path);
        for (const raw of data.results) {
          const row = validate(unwrap(raw));
          const id = typeof row === 'string' ? row : row.documentId;
          ensure(validDocumentId(id) && !seen.has(id),
            'Дубль или неверный documentId: ' + path);
          seen.add(id);
          rows.push(row);
        }
        onPage(rows.length, total);
        if (page >= pageCount) break;
        ensure(page < 10000, 'Превышен лимит страниц: ' + path);
      }
      ensure(rows.length === total && (expectedCount === null || expectedCount === total),
        'Неполный набор данных: ' + path);
      return rows;
    }

    async function readSchema() {
      const data = await get('/content-manager/content-types');
      ensure(Array.isArray(data?.data), 'Не удалось прочитать схему CMS');
      const schema = data.data.find(type => type.uid === UID);
      ensure(schema?.attributes && typeof schema.attributes === 'object', 'Нет схемы Attribute');
      fields = Object.entries(schema.attributes).filter(([name]) => !SYSTEM.has(name) && !EXCLUDED.has(name));
      ensure(fields.length > 0, 'Пустая схема Attribute');
      for (const name of ['product', 'shade', 'volume', 'color_variant1C', 'filtry']) {
        ensure(fields.some(([field, def]) => field === name && def.type === 'relation'),
          'Изменилась схема Attribute.' + name);
      }
      for (const [name, def] of fields) {
        ensure(SCALARS.has(def.type) || def.type === 'media' ||
          (def.type === 'relation' && typeof def.target === 'string' &&
            ['oneToOne', 'manyToOne', 'oneToMany', 'manyToMany', 'oneWay', 'manyWay'].includes(def.relation)),
          'Неподдерживаемый тип Attribute.' + name + ': ' + def.type);
      }
      report.comparedFields = fields.map(([name, def]) => ({ name, type: def.type }));
    }

    function singleRelation(def) {
      return ['oneToOne', 'manyToOne', 'oneWay'].includes(def.relation);
    }

    function inlineLinks(raw, present, field, def) {
      if (!present || raw === undefined) return { ids: null, count: null };
      const value = raw && typeof raw === 'object' && own(raw, 'data') ? raw.data : raw;
      if (value === null) return { ids: [], count: 0 };
      if (value && !Array.isArray(value) && typeof value === 'object' && own(value, 'count')) {
        ensure(Number.isSafeInteger(value.count) && value.count >= 0, 'Неверный count: ' + field);
        if (singleRelation(def)) ensure(value.count <= 1, 'Несколько to-one связей: ' + field);
        return { ids: value.count === 0 ? [] : null, count: value.count };
      }
      const items = Array.isArray(value) ? value : [value];
      const ids = items.map(item => unwrap(item)?.documentId);
      if (!ids.every(validDocumentId)) return { ids: null, count: null };
      ensure(new Set(ids).size === ids.length, 'Дубли связей: ' + field);
      if (singleRelation(def)) ensure(ids.length <= 1, 'Несколько to-one связей: ' + field);
      return { ids, count: ids.length };
    }

    function mediaValue(raw, def) {
      const value = raw && typeof raw === 'object' && own(raw, 'data') ? raw.data : raw;
      if (value === null) return def.multiple ? [] : null;
      const idOf = item => Number.isSafeInteger(item) ? item : item?.id;
      if (def.multiple) {
        if (!Array.isArray(value)) return undefined;
        const ids = value.map(idOf);
        return ids.every(id => Number.isSafeInteger(id) && id > 0) ? ids : undefined;
      }
      const id = idOf(value);
      return Number.isSafeInteger(id) && id > 0 ? id : undefined;
    }

    function canonical(value) {
      if (Array.isArray(value)) return value.map(canonical);
      if (value && typeof value === 'object') {
        return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
      }
      return value;
    }

    function readValue(raw, def) {
      if (raw === undefined) return undefined;
      if (def.type === 'media') return mediaValue(raw, def);
      return canonical(raw);
    }

    function parseRecord(row) {
      const relations = Object.create(null), values = Object.create(null), missing = [];
      for (const [name, def] of fields) {
        if (def.type === 'relation') {
          relations[name] = inlineLinks(row[name], own(row, name), name, def);
        } else {
          const value = own(row, name) ? readValue(row[name], def) : undefined;
          if (value === undefined) missing.push(name);
          else values[name] = value;
        }
      }
      return { documentId: row.documentId, relations, values, missing };
    }

    async function listAttributes(locale, render) {
      let previousId = 0;
      const params = { locale, status: 'draft', sort: 'id:ASC' };
      for (const [name, def] of fields) {
        if (def.type === 'relation') params['populate[' + name + '][fields][0]'] = 'documentId';
        if (def.type === 'media') params['populate[' + name + '][fields][0]'] = 'id';
      }
      return readPages('/content-manager/collection-types/' + UID, params, row => {
        ensure(row?.locale === locale && Number.isSafeInteger(row.id) && row.id > previousId,
          'Неверная локаль или порядок ' + locale + ' Attribute');
        previousId = row.id;
        ensure(validDocumentId(row.documentId), 'Нет documentId Attribute');
        return parseRecord(row);
      }, null, (loaded, total) => {
        report[locale + 'Total'] = loaded;
        render('Чтение ' + locale.toUpperCase() + ': ' + loaded + '/' + total, '', { loaded, total });
      });
    }

    async function fillMissing(row, locale) {
      if (!row.missing.length) return;
      report.detailFallbacks++;
      const data = await get('/content-manager/collection-types/' + UID + '/' +
        encodeURIComponent(row.documentId) + '?locale=' + locale + '&status=draft');
      const detail = unwrap(data?.data);
      ensure(detail?.documentId === row.documentId && detail.locale === locale,
        'Неверная карточка: ' + row.documentId + '/' + locale);
      for (const name of row.missing) {
        const def = fields.find(([field]) => field === name)[1];
        const value = own(detail, name) ? readValue(detail[name], def) : undefined;
        ensure(value !== undefined, 'Не удалось прочитать ' + row.documentId + '/' + locale + '/' + name);
        row.values[name] = value;
      }
      row.missing = [];
    }

    async function links(row, field, locale, def) {
      const value = row.relations[field];
      if (value.ids !== null) return value.ids;
      report.relationFallbacks++;
      const ids = await readPages('/content-manager/relations/' + UID + '/' +
        encodeURIComponent(row.documentId) + '/' + field, { locale, status: 'draft' }, item => {
        ensure(Number.isSafeInteger(item?.id) && item.id > 0 &&
          validDocumentId(item.documentId), 'Неверная relation: ' + row.documentId + '/' + field);
        return item.documentId;
      }, value.count);
      if (singleRelation(def)) ensure(ids.length <= 1, 'Несколько to-one связей: ' + field);
      return ids;
    }

    function diff(ru, kk) {
      const source = new Set(ru), target = new Set(kk);
      return {
        connect: ru.filter(id => !target.has(id)).sort(),
        disconnect: kk.filter(id => !source.has(id)).sort()
      };
    }

    async function inspect(ru, kk) {
      await fillMissing(ru, 'ru');
      await fillMissing(kk, 'kk');
      const changes = Object.create(null);
      for (const [field, def] of fields) {
        guard();
        if (def.type === 'relation') {
          const source = await links(ru, field, 'ru', def);
          const target = await links(kk, field, 'kk', def);
          const delta = diff(source, target);
          if (delta.connect.length || delta.disconnect.length) changes[field] = delta;
        } else {
          const source = ru.values[field], target = kk.values[field];
          ensure(source !== undefined && target !== undefined,
            'Неполные данные: ' + ru.documentId + '/' + field);
          if (JSON.stringify(source) !== JSON.stringify(target)) {
            changes[field] = { ru: source, kk: target };
          }
        }
      }
      return changes;
    }

    async function scan(render) {
      render('Чтение схемы Attribute');
      await readSchema();
      const ru = await listAttributes('ru', render);
      const kk = await listAttributes('kk', render);
      const kkById = new Map(kk.map(row => [row.documentId, row]));
      const ruIds = new Set(ru.map(row => row.documentId));
      const pairs = [];
      for (const row of ru) {
        const target = kkById.get(row.documentId);
        if (target) pairs.push([row, target]);
        else {
          report.ruOnly++;
          report.blocked.push({ documentId: row.documentId, reason: 'Отсутствует KK Attribute' });
        }
      }
      for (const row of kk) {
        if (!ruIds.has(row.documentId)) {
          report.kkOnly++;
          report.blocked.push({ documentId: row.documentId, reason: 'Отсутствует RU Attribute' });
        }
      }
      report.total = pairs.length;
      report.pairs = pairs.length;
      render('Сравнение RU / KK');
      let cursor = 0, failure = null;
      async function worker() {
        try {
          while (!failure && cursor < pairs.length) {
            guard();
            const [source, target] = pairs[cursor++];
            const fields = await inspect(source, target);
            guard();
            if (Object.keys(fields).length) {
              report.differences.push({ documentId: source.documentId, fields });
              for (const name of Object.keys(fields)) {
                report.fieldDifferences[name] = (report.fieldDifferences[name] || 0) + 1;
              }
            } else report.matched++;
            report.checked++;
            render('Сравнение RU / KK', source.documentId);
          }
        } catch (error) {
          failure ||= error;
        }
      }
      await Promise.all(Array.from({ length: Math.min(CONCURRENCY, pairs.length) }, worker));
      if (failure) throw failure;
      guard();
      ensure(report.checked === report.total &&
        report.matched + report.differences.length === report.total &&
        report.ruOnly + report.pairs === report.ruTotal &&
        report.kkOnly + report.pairs === report.kkTotal, 'Обход не завершён');
      report.differences.sort((a, b) => a.documentId.localeCompare(b.documentId));
      report.blocked.sort((a, b) => a.documentId.localeCompare(b.documentId));
      report.status = 'completed';
    }
    await scan(render);
    return report;
  }

  function exportScan(report, name) {
    const columns = ['documentId', 'status', 'reason', 'fields'];
    const rows = [
      ...report.differences.map(item => ({
        documentId: item.documentId, status: 'difference',
        reason: Object.keys(item.fields).join(', '), fields: JSON.stringify(item.fields)
      })),
      ...report.blocked.map(item => ({ ...item, status: 'blocked' }))
    ];
    const cell = value => {
      let text = String(value ?? '');
      if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
      return '"' + text.replace(/"/g, '""') + '"';
    };
    const csv = '\uFEFF' + columns.join(';') + '\n' +
      rows.map(row => columns.map(key => cell(row[key])).join(';')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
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
  window.attributeSyncWorkflowReport = workflow;
  window.attributeConfigReport = workflow.config;
  window.attributeSyncBatchReport = null;
  let ui, stop, configSave, ready, save, auditSave;
  let lastLog = -Infinity, lastPhase = '';

  function render(phase, done, total, detail = '') {
    ui.phase.textContent = phase;
    ui.setProgress(done, total);
    ui.detail.textContent = designSystem.formatToolProgress(done, total) + (detail ? '\n' + detail : '');
    const now = performance.now();
    if (phase !== lastPhase || now - lastLog >= 5000) {
      console.log(TAG, phase, { done, total, detail });
      lastPhase = phase;
      lastLog = now;
    }
  }

  async function runScan(report, label) {
    try {
      await scanAttributes((phase, id, reading) => {
        render(label + ' · ' + (reading ? phase.split(':')[0] : phase),
          reading ? reading.loaded : report.checked,
          reading ? reading.total : report.total,
          'Расхождения: ' + report.differences.length + ' · Исключения: ' + report.blocked.length);
      }, report);
      console.log(TAG, label, report);
    } catch (error) {
      report.status = window.attributeSyncStop === true ? 'stopped' : 'error';
      report.errors.push(error.message);
      throw error;
    }
  }

  function renderBatch(batch, done) {
    workflow.batch = batch;
    render('Синхронизация RU → KK', done, batch.rows.length,
      'Успешно: ' + batch.rows.filter(row => row.status === 'completed').length +
      ' · Исключения: ' + batch.rows.filter(row => ['partial', 'stopped'].includes(row.status)).length +
      (window.attributeSyncStop === true ? ' · Остановка после текущей записи…' : ''));
  }

  function saveConfig() {
    exportScan(workflow.config, 'attribute-config.csv');
  }

  function saveAudit() {
    exportScan(workflow.audit, 'attribute-audit.csv');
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

  async function recover(raw) {
    workflow.stage = 'recovery';
    const saved = JSON.parse(raw);
    ensure(validDocumentId(saved.documentId), 'Некорректный журнал Attribute');
    ensure(location.pathname === '/admin/content-manager/collection-types/' + UID + '/' + saved.documentId,
      'Есть неподтверждённая операция. Откройте Attribute ' + saved.documentId + ' и повторно запустите sync/attributes.js.');
    ensure(saved.stage === 'publish', 'Неподтверждённая операция требует ручной проверки: ' + saved.stage);
    render('Проверка предыдущей публикации', 0, 1, saved.documentId);
    stop.disabled = true;
    const report = await normalize(saved.documentId, false, true);
    workflow.batch = { status: report.status, rows: [summarize(report)], reports: [report] };
    window.attributeSyncBatchReport = workflow.batch;
    workflow.status = report.status;
    downloadResults(workflow.batch);
  }

  function finishSummary() {
    const config = workflow.config, audit = workflow.audit, batch = workflow.batch;
    const checked = audit?.status === 'completed' ? audit : config;
    const recovery = workflow.stage === 'recovery';
    const labels = {
      completed: recovery ? 'Предыдущая публикация проверена' : 'Синхронизация завершена',
      partial: 'Завершено с исключениями',
      stopped: 'Остановлено',
      cancelled: 'Отменено',
      error: 'Ошибка. Подробнее в Console'
    };
    const detail = [
      ...(!recovery ? ['К синхронизации: ' + config.differences.length] : []),
      ...(batch ? ['Обработано: ' + batch.reports.length + ' · Успешно: ' +
        batch.rows.filter(row => row.status === 'completed').length] : []),
      ...(audit?.status === 'completed' ? ['Осталось расхождений: ' + audit.differences.length] : []),
      ...(!recovery ? ['Исключения проверки: ' + checked.blocked.length] : []),
      ...(workflow.errors.length ? [workflow.errors.join('\n')] : []),
      ...(!recovery && batch && audit?.status !== 'completed' ? ['Итоговый аудит не завершён'] : [])
    ].join('\n');
    render(labels[workflow.status] || 'Итог', recovery ? (batch?.reports.length || 0) : checked.checked,
      recovery ? 1 : checked.total, detail);
  }

  try {
    ui = designSystem.createToolStatus('sync/attributes.js');
    stop = ui.button('Остановить');
    configSave = ui.button('Скачать конфиг');
    ready = ui.button('Готово');
    ready.classList.add('tm-ds-button-primary');
    save = ui.button('Скачать отчёт CSV');
    auditSave = ui.button('Скачать аудит');
    configSave.hidden = ready.hidden = save.hidden = auditSave.hidden = true;
    stop.onclick = () => {
      window.attributeSyncStop = true;
      stop.disabled = true;
      stop.textContent = 'Остановка…';
    };
    configSave.onclick = saveConfig;
    save.onclick = () => { if (workflow.batch) downloadResults(workflow.batch); };
    auditSave.onclick = saveAudit;
    ui.open();
    const pending = localStorage.getItem(JOURNAL_KEY);
    if (pending) {
      await recover(pending);
    } else {
      await runScan(workflow.config, 'Конфигурация');
      configSave.hidden = false;
      saveConfig();
      const ids = workflow.config.differences.map(item => item.documentId);
      if (window.attributeSyncStop === true) {
        workflow.status = 'stopped';
      } else if (!ids.length) {
        workflow.status = workflow.config.blocked.length ? 'partial' : 'completed';
      } else if (!await waitForReady()) {
        workflow.status = 'cancelled';
      } else {
        ensure(!localStorage.getItem(JOURNAL_KEY), 'Появилась неподтверждённая операция Attribute');
        workflow.stage = 'sync';
        workflow.batch = await runBatch(ids, renderBatch);
        if (workflow.batch.status === 'stopped' || window.attributeSyncStop === true) {
          workflow.status = 'stopped';
        } else {
          workflow.stage = 'audit';
          workflow.audit = newScanReport();
          await runScan(workflow.audit, 'Итоговый аудит');
          auditSave.hidden = false;
          saveAudit();
          workflow.status = workflow.batch.status === 'completed' &&
            !workflow.audit.differences.length && !workflow.audit.blocked.length ? 'completed' : 'partial';
        }
      }
    }
  } catch (error) {
    workflow.status = window.attributeSyncStop === true ? 'stopped' : 'error';
    workflow.errors.push(error.message);
    console.error(TAG, error);
  } finally {
    workflow.finishedAt = new Date().toISOString();
    if (workflow.status === 'running') workflow.status = 'error';
    try {
      if (ui && stop) {
        ready.hidden = true;
        save.hidden = !workflow.batch;
        finishSummary();
      }
    } finally {
      window[RUN_KEY] = window[CONFIG_RUN_KEY] = false;
      if (ui && stop) ui.finish(stop);
    }
    console.log(TAG, 'Workflow', workflow);
  }
})();
