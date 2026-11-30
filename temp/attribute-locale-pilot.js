(async () => {
  'use strict';
  const UID = 'api::attribute.attribute';
  const PRODUCT = 'api::product.product';
  const BASE = '/content-manager/collection-types';
  const KEY = 'tmAttributeLocalePilotPendingV1';
  const token = localStorage.getItem('jwtToken')?.replace(/^"|"$/g, '');
  const fallback = [
    ['eaxea820533dg3lyr69cjjd1', 'published', 'create_and_publish'],
    ['edvoqpz040r5z0w2lf32g4w7', 'published', 'create_and_publish'],
    ['ftmraof1tep6wddnwx1bwhfh', 'published', 'create_and_publish'],
    ['ia5lfjjng124hgqybp6vwra2', 'published', 'create_and_publish'],
    ['dzz65eol4afnhg6wy0y0ybji', 'published', 'create_and_publish'],
    ['zstl4zihmhlh8b0ybqhzoq1g', 'modified', 'publish_only'],
    ['wwe15yqcshybtzn7i2vhuy02', 'draft', 'publish_only'],
    ['at2kecjm5vn6p25xbi7yjh6x', 'draft', 'publish_only'],
    ['oqyktpairtqpjm5zsfeq4x3a', 'draft', 'publish_only'],
    ['tkml1eahtyamjgtsmu2y0v06', 'published', 'publish_only']
  ].map(([documentId, ruStatus, action]) => ({documentId, ruStatus, action}));
  const plan = structuredClone(window.attributeLocalePilotCandidates ?? fallback);
  const assert = (ok, message) => { if (!ok) throw Error(message); };
  assert(token, 'Нет JWT');
  assert(location.hostname === 'strapi.monamie.kz' && location.pathname.startsWith('/admin'), 'Открой Strapi Admin');
  assert(navigator.locks, 'Web Locks недоступен');
  assert(Array.isArray(plan) && plan.length === 10, 'Нет Config');
  assert(plan.every(r => /^[a-z0-9]+$/.test(r.documentId) && ['draft','published','modified'].includes(r.ruStatus)), 'Неверный Config');
  assert(new Set(plan.map(r => r.documentId)).size === 10, 'Дубли Config');
  assert(plan.filter(r => r.action === 'create_and_publish').length === 5 && plan.filter(r => r.action === 'publish_only').length === 5, 'Неверный состав Config');
  await navigator.locks.request('tmProductLocaleSyncerPilot', {ifAvailable:true}, async lock => {
    assert(lock, 'Другой locale Syncer запущен');
    for (const key of [KEY,'tmAttributeSyncPending','tmProductLocalePendingV2','tmProductLocalePilotPendingV1']) {
      assert(!localStorage.getItem(key), `Pending: ${key}`);
    }
    assert(!window.__tmAttributeSyncRunning, 'Attribute Syncer запущен');
    const report = window.attributeLocalePilotReport = {
      startedAt:new Date().toISOString(), status:'config', plan,
      counters:{GET:0,PUT:0,POST:0}, records:[], allowedChanges:[]
    };
    window.attributeLocalePilotStop = false;
    const system = new Set(['id','documentId','locale','status','createdAt','updatedAt','publishedAt','createdBy','updatedBy','publishedBy','localizations','__pivot']);
    const canonical = v => Array.isArray(v) ? v.map(canonical) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k,canonical(v[k])])) : v;
    const equal = (a,b) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
    let currentId = null;
    let currentRecord = null;
    function verify(a,b,path,allowLabel = false) {
      if (equal(a,b)) return;
      if (allowLabel && path.endsWith('/label_new') && [true,false,null].includes(a) && [true,false,null].includes(b)) {
        const change = {documentId:currentId, field:path, before:a, after:b};
        report.allowedChanges.push(change);
        if (currentRecord) currentRecord.allowedChanges.push(change);
        return;
      }
      if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
        for (const key of new Set([...Object.keys(a),...Object.keys(b)])) {
          assert(Object.hasOwn(a,key) && Object.hasOwn(b,key), `Integrity ${path}/${key}: отсутствует поле`);
          verify(a[key],b[key],`${path}/${key}`,allowLabel);
        }
        return;
      }
      throw Error(`Integrity ${path}: ${JSON.stringify(a)?.slice(0,180)} → ${JSON.stringify(b)?.slice(0,180)}`);
    }
    let active = 0;
    const queue = [];
    function pump() {
      while (active < 10 && queue.length) {
        const job = queue.shift();
        active++;
        Promise.resolve().then(job.fn).then(job.resolve,job.reject).finally(() => { active--; pump(); });
      }
    }
    function request(path,method = 'GET',body) {
      const fn = async () => {
        report.counters[method]++;
        const r = await fetch(path,{
          method,cache:'no-store',credentials:'include',
          headers:{Authorization:`Bearer ${token}`,Accept:'application/json',...(body === undefined ? {} : {'Content-Type':'application/json'})},
          ...(body === undefined ? {} : {body:JSON.stringify(body)}),
          signal:AbortSignal.timeout(60000)
        });
        const raw = await r.text();
        assert(r.ok,`${method} HTTP ${r.status}: ${raw.slice(0,200)}`);
        return JSON.parse(raw);
      };
      if (method !== 'GET') return fn();
      return new Promise((resolve,reject) => { queue.push({fn,resolve,reject}); pump(); });
    }
    let schemas, db;
    const versions = [['ruDraft','ru','draft'],['ruPublished','ru','published'],['kkDraft','kk','draft'],['kkPublished','kk','published']];
    const localized = type => schemas[type]?.pluginOptions?.i18n?.localized === true || schemas[type]?.isLocalized === true;
    const dp = type => schemas[type]?.options?.draftAndPublish === true;
    const fields = type => Object.entries(schemas[type].attributes).filter(([name]) => !system.has(name));
    const relations = type => fields(type).filter(([,def]) => def.type === 'relation');
    const relationKey = row => JSON.stringify([row.documentId,row.locale ?? null]);
    const sort = rows => [...rows].sort((a,b) => a.documentId.localeCompare(b.documentId) || (a.locale ?? '').localeCompare(b.locale ?? '') || a.id-b.id);
    function validRelationLocale(type,target,locale,actual) {
      if (!localized(target)) return actual == null;
      return localized(type) ? actual === locale : ['ru','kk'].includes(actual);
    }
    async function detail(type,id,locale,status) {
      const {data} = await request(`${BASE}/${type}/${id}?locale=${locale}&status=${status}`);
      assert(data && typeof data === 'object' && !Array.isArray(data),`Нет data ${type}/${id}`);
      if (!Object.keys(data).length) return null;
      assert(data.documentId === id && Number.isInteger(data.id) && (localized(type) ? data.locale === locale : data.locale == null),`Неверная версия ${type}/${id}/${locale}/${status}`);
      if (dp(type)) assert(status === 'draft' ? data.publishedAt === null : Boolean(data.publishedAt),`Неверный publishedAt ${type}/${id}/${status}`);
      return data;
    }
    async function links(type,id,field,locale,status,count) {
      assert(Number.isInteger(count) && count >= 0,`Нет count ${type}/${field}`);
      if (!count) return [];
      const target = schemas[type].attributes[field].target;
      const rows = [];
      let pages = 1;
      for (let page = 1; page <= pages; page++) {
        const data = await request(`/content-manager/relations/${type}/${id}/${field}?locale=${locale}&status=${status}&page=${page}&pageSize=100`);
        const p = data.pagination;
        assert(Array.isArray(data.results) && p?.page === page && p.total === count && Number.isInteger(p.pageCount) && p.pageCount >= 1 && (page === 1 || p.pageCount === pages),`Пагинация ${type}/${id}/${field}`);
        pages = p.pageCount;
        for (const row of data.results) {
          assert(typeof row.documentId === 'string' && row.documentId && Number.isInteger(row.id) && row.id > 0 && validRelationLocale(type,target,locale,row.locale),`Некорректная relation ${type}/${id}/${field}/${locale}/${status}: ${JSON.stringify({id:row.id,documentId:row.documentId,locale:row.locale})}`);
          rows.push({id:row.id,documentId:row.documentId,locale:row.locale ?? null});
        }
      }
      assert(rows.length === count && new Set(rows.map(relationKey)).size === count && new Set(rows.map(r => r.id)).size === count,`Неполная или дублированная relation ${type}/${id}/${field}/${locale}/${status}`);
      return sort(rows);
    }
    async function snapshot(type,id,locale,status) {
      const row = await detail(type,id,locale,status);
      if (!row) return null;
      const values = {};
      for (const [name,def] of fields(type)) {
        if (def.type === 'relation') continue;
        assert(Object.hasOwn(row,name),`Нет поля ${type}/${name}`);
        const v = row[name];
        if (def.type === 'media' && v !== null) {
          const arr = Array.isArray(v) ? v : [v];
          assert(arr.every(x => Number.isInteger(x?.id)),`Media ${name}`);
          values[name] = Array.isArray(v) ? arr.map(x => x.id) : v.id;
        } else values[name] = v;
      }
      return {row,identity:{id:row.id,documentId:row.documentId,locale:row.locale ?? null,createdAt:row.createdAt,createdBy:row.createdBy,publishedAt:row.publishedAt},values,
        links:Object.fromEntries(await Promise.all(relations(type).map(async ([field]) => [field,await links(type,id,field,locale,status,row[field]?.count)])))};
    }
    async function root(id) {
      return Object.fromEntries(await Promise.all(versions.map(async ([key,locale,status]) => [key,await snapshot(UID,id,locale,status)])));
    }
    function content(s) {
      return s ? {identity:s.identity,values:s.values,links:s.links} : null;
    }
    function protectAttribute(a,b,path) {
      if (!a || !b) return verify(content(a),content(b),path);
      verify(a.identity,b.identity,`${path}/identity`);
      verify(a.values,b.values,`${path}/values`,true);
      verify(a.links,b.links,`${path}/links`);
    }
    function protectRU(a,b) {
      for (const key of ['ruDraft','ruPublished']) protectAttribute(a[key],b[key],key);
    }
    const keyOf = (type,id,locale,status) => [type,id,localized(type) ? locale : 'shared',dp(type) ? status : 'draft'].join('|');
    function targetSpecs(r) {
      const result = new Map();
      for (const snap of Object.values(r)) {
        if (!snap) continue;
        for (const [field,def] of relations(UID)) {
          for (const link of snap.links[field]) {
            for (const locale of localized(def.target) ? ['ru','kk'] : ['kk']) {
              for (const status of dp(def.target) ? ['draft','published'] : ['draft']) {
                const key = keyOf(def.target,link.documentId,locale,status);
                result.set(key,{key,type:def.target,id:link.documentId,locale,status});
              }
            }
          }
        }
      }
      return [...result.values()];
    }
    async function targets(specs) {
      return Object.fromEntries(await Promise.all(specs.map(async s => [s.key,await snapshot(s.type,s.id,s.locale,s.status)])));
    }
    function validate(r,t) {
      for (const [key,locale,status] of versions) {
        const s = r[key];
        if (!s) continue;
        for (const [field,def] of relations(UID)) {
          for (const link of s.links[field]) {
            const target = t[keyOf(def.target,link.documentId,locale,status)];
            assert(target?.identity.id === link.id,`Target ${key}/${field}/${link.documentId}`);
            if (field === 'product') assert(target.links.attributes?.some(x => x.documentId === s.identity.documentId && x.id === s.identity.id && x.locale === locale),`Inverse Product.attributes ${key}`);
          }
        }
      }
    }
    function protectTargets(a,b,published = null) {
      for (const [key,snap] of Object.entries(a)) {
        const expected = structuredClone(content(snap));
        const [type,id,locale,status] = key.split('|');
        if (expected && published && type === PRODUCT && locale === 'kk' && status === 'published' && published.links.product.some(x => x.documentId === id)) {
          assert(Array.isArray(expected.links.attributes),'Нет Product.attributes');
          assert(!expected.links.attributes.some(x => x.documentId === published.identity.documentId),'Attribute уже присутствует в Published Product');
          expected.links.attributes = sort([...expected.links.attributes,{id:published.identity.id,documentId:published.identity.documentId,locale:'kk'}]);
        }
        verify(expected,content(b[key]),`Target/${key}`);
      }
    }
    function guardShared(r,source) {
      for (const key of ['ruDraft','ruPublished']) {
        if (!r[key]) continue;
        for (const [name,def] of fields(UID)) {
          if (def.type === 'relation' || def.pluginOptions?.i18n?.localized === true) continue;
          verify(r[key].values[name],source.values[name],`Shared/${key}/${name}`,name === 'label_new');
        }
      }
    }
    function payload(s,create) {
      const body = {};
      for (const [name,def] of fields(UID)) {
        if (def.type === 'relation') {
          if (!create) body[name] = {connect:[],disconnect:[]};
        } else if (create || s.row[name] !== null) body[name] = s.row[name];
      }
      if (create) body.localizations = [];
      return body;
    }
    function verifyPublished(draft,published,t,record) {
      assert(published?.row.status === 'published' && published.identity.id !== draft.identity.id,'Нет KK Published');
      verify(draft.values,published.values,'Published fields',true);
      for (const [field,def] of relations(UID)) {
        const expected = [];
        for (const link of draft.links[field]) {
          const target = t[keyOf(def.target,link.documentId,'kk','published')];
          if (target === null) {
            assert(dp(def.target),`Нет справочника ${field}/${link.documentId}`);
            record.unpublishedDependencies.push({field,documentId:link.documentId});
            continue;
          }
          assert(target,`Не проверен target ${field}`);
          expected.push({id:target.identity.id,documentId:target.identity.documentId,locale:target.identity.locale});
        }
        verify(sort(expected),published.links[field],`Published/${field}`);
      }
    }
    async function persist(record) {
      await new Promise((resolve,reject) => {
        const tx = db.transaction('records','readwrite');
        tx.objectStore('records').put({key:`${report.startedAt}/${record.documentId}`,record});
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
    }
    async function pending(record,stage) {
      record.stage = stage;
      await persist(record);
      localStorage.setItem(KEY,JSON.stringify({startedAt:report.startedAt,documentId:record.documentId,stage}));
    }
    function download(name,data,type) {
      const url = URL.createObjectURL(new Blob([data],{type}));
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url),1000);
    }
    function checkConfig(row,r) {
      assert(r.ruDraft?.row.status === row.ruStatus,`RU изменился ${row.documentId}`);
      assert(Boolean(r.ruPublished) === (row.ruStatus !== 'draft'),`RU Published не соответствует Config ${row.documentId}`);
      assert(!r.kkPublished,`KK уже Published ${row.documentId}`);
      assert(row.action === 'create_and_publish' ? !r.kkDraft : r.kkDraft?.row.status === 'draft',`KK изменился ${row.documentId}`);
    }
    try {
      const schema = await request('/content-manager/content-types');
      assert(Array.isArray(schema.data),'Нет схем CMS');
      schemas = Object.fromEntries(schema.data.map(s => [s.uid,s]));
      assert(localized(UID) && dp(UID),'Схема Attribute изменилась');
      verify(relations(UID).map(([name]) => name).sort(),['product','shade','volume','color_variant1C','filtry'].sort(),'Schema relations');
      const supported = new Set(['string','text','richtext','email','enumeration','json','blocks','integer','biginteger','float','decimal','boolean','date','time','datetime','uid','media','relation']);
      for (const [name,def] of fields(UID)) {
        assert(supported.has(def.type),`Непроверенное поле ${name}`);
        if (def.type === 'relation') assert(schemas[def.target]?.attributes,`Нет схемы target ${name}`);
      }
      assert(schemas[UID].attributes.label_new?.type === 'boolean','Схема label_new изменилась');
      db = await new Promise((resolve,reject) => {
        const req = indexedDB.open('tmAttributeLocalePilotV1',1);
        req.onupgradeneeded = () => req.result.createObjectStore('records',{keyPath:'key'});
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      for (const row of plan) {
        currentId = row.documentId;
        const r = await root(row.documentId);
        checkConfig(row,r);
        guardShared(r,r.kkDraft ?? r.ruDraft);
      }
      console.table(plan);
      if (!confirm('Создать 5 KK и опубликовать 10 Attribute? Изменения label_new не блокируют пилот.')) {
        report.status = 'cancelled';
        return;
      }
      report.status = 'running';
      for (const [index,row] of plan.entries()) {
        if (window.attributeLocalePilotStop) { report.status = 'stopped'; break; }
        const id = row.documentId;
        currentId = id;
        const record = {documentId:id,action:row.action,stage:'preflight',unpublishedDependencies:[],allowedChanges:[]};
        currentRecord = record;
        report.records.push(record);
        try {
          let current = await root(id);
          checkConfig(row,current);
          guardShared(current,current.kkDraft ?? current.ruDraft);
          const specs = targetSpecs(current);
          let t = await targets(specs);
          record.before = {root:current,targets:t};
          validate(current,t);
          if (window.attributeLocalePilotStop) { record.stage = 'stopped'; report.status = 'stopped'; break; }
          assert(!localStorage.getItem(KEY),'Есть незавершённый пилот');
          if (row.action === 'create_and_publish') {
            record.createPayload = payload(current.ruDraft,true);
            await pending(record,'create_pending');
            record.createResponse = await request(`${BASE}/${UID}/${id}?locale=kk`,'PUT',record.createPayload);
            const [after,next] = await Promise.all([root(id),targets(specs)]);
            record.afterCreate = {root:after,targets:next};
            protectRU(current,after);
            assert(after.kkDraft?.row.status === 'draft' && !after.kkPublished,'KK Draft не создан');
            verify(current.ruDraft.values,after.kkDraft.values,'Created fields',true);
            assert(Object.values(after.kkDraft.links).every(x => x.length === 0),'При создании появились relations');
            protectTargets(t,next);
            validate(after,next);
            current = after;
            t = next;
            await pending(record,'create_verified');
          }
          guardShared(current,current.kkDraft);
          record.beforePublish = {root:current,targets:t};
          record.publishPayload = payload(current.kkDraft,false);
          await pending(record,'publish_pending');
          record.publishResponse = await request(`${BASE}/${UID}/${id}/actions/publish?locale=kk`,'POST',record.publishPayload);
          const [after,next] = await Promise.all([root(id),targets(specs)]);
          record.after = {root:after,targets:next};
          protectRU(current,after);
          protectAttribute(current.kkDraft,after.kkDraft,'KK Draft');
          verifyPublished(current.kkDraft,after.kkPublished,t,record);
          protectTargets(t,next,after.kkPublished);
          validate(after,next);
          record.stage = 'success';
          await persist(record);
          localStorage.removeItem(KEY);
          console.log(`Attribute ${index+1}/10`,id,'OK');
        } catch (error) {
          record.error = error.message;
          record.stage = localStorage.getItem(KEY) ? 'pending' : 'error';
          report.status = record.stage;
          report.error = error.message;
          await persist(record);
          console.error('STOP',id,error);
          break;
        } finally { currentRecord = null; }
      }
      if (report.status === 'running') report.status = 'completed';
    } catch (error) {
      report.status = 'error';
      report.error = error.message;
      report.failedDocumentId = currentId;
      console.error(error);
    } finally {
      report.finishedAt = new Date().toISOString();
      const results = report.records.map(r => ({documentId:r.documentId,action:r.action,status:r.stage,dependencies:r.unpublishedDependencies.length,allowedChanges:r.allowedChanges.length,error:r.error ?? ''}));
      console.table(results);
      console.log('Attribute Locale Pilot',{status:report.status,success:results.filter(r => r.status === 'success').length,counters:report.counters,allowedChanges:report.allowedChanges,error:report.error});
      download('attribute-locale-pilot-report.json',JSON.stringify(report,null,2),'application/json');
      download('attribute-locale-pilot-results.csv','\uFEFF'+['documentId;action;status;dependencies;allowedChanges;error',...results.map(r => Object.values(r).map(v => `"${String(v).replaceAll('"','""')}"`).join(';'))].join('\r\n'),'text/csv;charset=utf-8');
      db?.close();
    }
  });
})();
