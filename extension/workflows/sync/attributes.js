(async () => {
  'use strict';
  const api = window.__tm.api;
  const ui = window.__tm.design.createToolProgress('sync/attributes.js');
  const UID = 'api::attribute.attribute';
  const base = '/content-manager/collection-types/';
  const pageSize = api.pagination.maxPageSize;
  const productBatchSize = 100;
  const SYSTEM = new Set([
    'id', 'documentId', 'locale', 'status', 'createdAt', 'updatedAt',
    'publishedAt', 'createdBy', 'updatedBy', 'localizations', '__pivot'
  ]);
  const EXCLUDED = new Set(['price', 'label_sales', 'isInStock', 'key', 'bitrix_id', 'isGift']);
  const IGNORED = new Set(['filtry']);
  const VALUES = {
    name: 'string', barcode: 'string', preview_picture: 'media',
    preview_text: 'string', detail_picture: 'media', detail_text: 'text', xml_id: 'string',
    product_number: 'string', code_1c: 'string', discount: 'decimal', label_new: 'boolean',
    label_hit: 'boolean', home_new_priority: 'integer', home_hit_priority: 'integer',
    label_exclusive: 'boolean', shareUrl: 'string', newFrom1C: 'boolean', color_info: 'string',
    name_web: 'string', ArTryOn: 'string', isArTryOnAvailable: 'boolean', arTexture: 'enumeration',
    arType: 'enumeration', arSupportsIntensity: 'boolean', active: 'boolean', shopwareId: 'string'
  };
  const RELATIONS = {
    product: ['product', true], shade: ['shade', false], volume: ['volume', false],
    color_variant1C: ['color-variant', false]
  };
  const SYNC_FIELDS = new Set([...Object.keys(VALUES), ...Object.keys(RELATIONS)]);

  function contract(schema, schemas) {
    const attrs = schema?.attributes;
    ensure(attrs && schema.pluginOptions?.i18n?.localized === true && schema.options?.draftAndPublish === true, 'Изменилась схема Attribute');
    for (const name of [...SYNC_FIELDS, ...EXCLUDED]) ensure(own(attrs, name), 'Нет поля Attribute.' + name);
    const unknown = Object.keys(attrs).filter(name => !SYSTEM.has(name) && !SYNC_FIELDS.has(name) && !EXCLUDED.has(name) && !IGNORED.has(name));
    ensure(!unknown.length, 'Новые поля Attribute требуют согласования: ' + unknown.join(', '));
    for (const [name, type] of Object.entries({ ...VALUES })) {
      ensure(attrs[name].type === type, 'Изменился тип Attribute.' + name);
      if (type === 'media') ensure(attrs[name].multiple === false, 'Изменилась кардинальность Attribute.' + name);
    }
    for (const [name, [target, localized]] of Object.entries(RELATIONS)) {
      const uid = 'api::' + target + '.' + target;
      const schema = schemas.get(uid);
      ensure(attrs[name].type === 'relation' && attrs[name].relation === 'manyToOne' && attrs[name].target === uid &&
        schema && (schema.pluginOptions?.i18n?.localized === true || schema.isLocalized === true) === localized,
        'Изменилась схема связи Attribute.' + name);
    }
    return Object.entries(attrs).filter(([name]) => SYNC_FIELDS.has(name));
  }


  const report = {status:'running',stage:'config',requests:0,GET:0,POST:0,retries:0,ru:0,kk:0,matched:0,failed:0,published:0,pending:0,plan:[],results:[]};
  window.attributeSyncWorkflowReport = report;
  delete window.attributeSyncStop;
  const started = performance.now();
  const own = (v,k) => Object.prototype.hasOwnProperty.call(v,k);
  const ensure = (ok,message) => { if (!ok) throw Error(message); };
  const valid = v => typeof v === 'string' && /^[a-z0-9]+$/i.test(v);
  const stopped = () => ui.st.stop || window.attributeSyncStop === true;
  const guard = () => ensure(!stopped(),'Остановлено');
  const options = method => ({onAttempt:()=>{report.requests++;report[method]++;},onRetry:()=>report.retries++});
  const get = path => api.get(path,options('GET'));
  function link(value,field,locale) {
    if (Array.isArray(value)) {
      ensure(value.length <= 1,'Несколько связей '+field);
      value = value[0] ?? null;
    }
    if (value === null) return null;
    ensure(valid(value?.documentId) && Number.isSafeInteger(value.id) && value.id > 0 &&
      value.locale === (RELATIONS[field][1] ? locale : null) && value.publishedAt === null,
      'Некорректная связь '+field);
    return {id:value.id,documentId:value.documentId,locale:value.locale};
  }
  function normalize(row,locale) {
    const values = {}, links = {};
    for (const [field,type] of Object.entries(VALUES)) {
      ensure(own(row,field) && row[field] !== undefined,'Нет поля '+field);
      const value = row[field];
      if (type === 'media') {
        const id = value === null ? null : value?.id;
        ensure(id === null || Number.isSafeInteger(id) && id > 0,'Некорректное media '+field);
        values[field] = id;
      } else {
        ensure(value === null || (type === 'boolean' ? typeof value === 'boolean' :
          type === 'integer' ? Number.isSafeInteger(value) :
          type === 'decimal' ? (typeof value === 'number' || typeof value === 'string' && value.trim() !== '') && Number.isFinite(Number(value)) :
          typeof value === 'string'),'Некорректное значение '+field);
        values[field] = value;
      }
    }
    for (const field of Object.keys(RELATIONS)) links[field] = link(row[field],field,locale);
    return {values,links};
  }
  function issue(documentId,error) {
    report.failed++;
    report.results.push({documentId,status:'error',changedFields:'',error:String(error.message ?? error)});
  }
  async function scan(locale) {
    const rows = new Map();
    let previous = 0;
    for await (const p of api.pages((page,size)=>{
      guard();
      const q = new URLSearchParams({locale,status:'draft',page,pageSize:size,sort:'id:ASC'});
      for (const field of [...Object.keys(RELATIONS),'preview_picture','detail_picture']) q.set('populate['+field+']','true');
      return get(base+UID+'?'+q);
    },{pageSize,key:r=>r.documentId})) {
      if (p.page === 1) ui.phase('Конфигурация: '+locale,Math.max(1,p.pageCount));
      for (const row of p.rows) {
        ensure(valid(row.documentId) && row.locale === locale && row.publishedAt === null &&
          Number.isSafeInteger(row.id) && row.id > previous,'Некорректная выборка '+locale);
        previous = row.id;
        try { rows.set(row.documentId,normalize(row,locale)); }
        catch (error) { rows.set(row.documentId,{error:error.message}); }
      }
      report[locale] = rows.size;
      ui.step();
    }
    return rows;
  }
  function changes(ru,kk) {
    const payload = {}, relations = {};
    for (const [field,type] of Object.entries(VALUES)) {
      const a = ru.values[field], b = kk.values[field];
      if (a === b || type === 'decimal' && a !== null && b !== null && Number(a) === Number(b)) continue;
      payload[field] = a;
    }
    for (const field of Object.keys(RELATIONS)) {
      const a = ru.links[field], b = kk.links[field];
      if (a?.documentId !== b?.documentId) relations[field] = {source:a,target:b};
    }
    return {payload,relations};
  }
  async function resolveProducts(ids,products) {
    for (let offset=0;offset<ids.length;offset+=productBatchSize) {
      guard();
      const batch = ids.slice(offset,offset+productBatchSize);
      const expected = new Set(batch);
      const q = new URLSearchParams({locale:'kk',status:'draft',populate:'false',sort:'id:ASC'});
      batch.forEach((id,i)=>q.set('filters[documentId][$in]['+i+']',id));
      for await (const p of api.pages((page,size)=>{
        q.set('page',page); q.set('pageSize',size);
        return get(base+'api::product.product?'+q);
      },{pageSize:productBatchSize,key:r=>r.documentId})) {
        for (const row of p.rows) {
          ensure(expected.has(row.documentId),'Неожиданный Product в выборке');
          products.set(row.documentId,link(row,'product','kk'));
        }
      }
      ui.step();
    }
  }
  function download() {
    const headers = ['documentId','status','changedFields','error'];
    const quote = v => {
      let t = String(v ?? '');
      if (/^[=+\-@\t\r]/.test(t)) t = "'"+t;
      return '"'+t.replace(/"/g,'""')+'"';
    };
    const rows = [...report.results,...report.plan.slice(report.processed ?? 0).map(p=>({documentId:p.documentId,status:'pending',changedFields:Object.keys(p.payload).join(', ')}))];
    if (report.error) rows.push({status:'config-error',error:report.error});
    const csv = [headers.join(';'),...rows.map(r=>headers.map(k=>quote(r[k])).join(';'))].join('\r\n');
    const href = URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));
    const a = Object.assign(document.createElement('a'),{href,download:'attribute-sync-results.csv'});
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(href),1000);
  }
  try {
    ui.phase('Конфигурация: схема',1);
    const schema = await get('/content-manager/content-types');
    ensure(Array.isArray(schema?.data),'Не прочитана схема CMS');
    const schemas = new Map(schema.data.map(x=>[x.uid,x]));
    contract(schemas.get(UID),schemas);
    ui.step();
    const ru = await scan('ru'), kk = await scan('kk');
    const products = new Map();
    for (const row of kk.values()) {
      const p = row.links?.product;
      if (p) {
        ensure(!products.has(p.documentId) || products.get(p.documentId).id === p.id,'Разные KK ID Product '+p.documentId);
        products.set(p.documentId,p);
      }
    }
    const candidates = [], missing = new Set();
    for (const [documentId,a] of ru) {
      const b = kk.get(documentId);
      if (!b || a.error || b.error) {
        issue(documentId,!b?'Отсутствует KK Attribute':a.error || b.error);
        continue;
      }
      const delta = changes(a,b);
      if (!Object.keys(delta.payload).length && !Object.keys(delta.relations).length) { report.matched++; continue; }
      candidates.push({documentId,...delta});
      const p = delta.relations.product?.source;
      if (p && !products.has(p.documentId)) missing.add(p.documentId);
    }
    for (const id of kk.keys()) if (!ru.has(id)) issue(id,'Отсутствует RU Attribute');
    if (missing.size) {
      ui.phase('Конфигурация: KK Product',Math.ceil(missing.size/productBatchSize));
      await resolveProducts([...missing],products);
    }
    for (const item of candidates) {
      const {documentId,payload,relations} = item;
      try {
        for (const [field,{source,target}] of Object.entries(relations)) {
          const localized = RELATIONS[field][1];
          const resolved = source && localized ? products.get(source.documentId) : source;
          ensure(!source || resolved,'Отсутствует KK Product '+source?.documentId);
          payload[field] = {
            connect:resolved?[{id:resolved.id,documentId:resolved.documentId,isTemporary:true,...(localized?{locale:'kk'}:{})}]:[],
            disconnect:target?[{id:target.id,documentId:target.documentId}]:[]
          };
        }
        report.plan.push({documentId,payload});
      } catch (error) { issue(documentId,error); }
    }
    report.pending = report.plan.length;
    guard();
    report.stage = 'sync';
    ui.phase('Синхронизация RU → KK',Math.max(1,report.plan.length));
    for (const item of report.plan) {
      if (stopped()) break;
      const result = {documentId:item.documentId,status:'published',changedFields:Object.keys(item.payload).join(', '),error:''};
      try {
        const response = await api.post(base+UID+'/'+encodeURIComponent(item.documentId)+'/actions/publish?locale=kk',item.payload,options('POST'));
        const row = response?.data;
        ensure(row?.documentId === item.documentId && row.locale === 'kk' && Number.isSafeInteger(row.id) && row.id > 0 &&
          typeof row.publishedAt === 'string' && !!row.publishedAt,'Ответ API не подтверждает Publish');
        report.published++;
      } catch (error) {
        result.status = 'error'; result.error = error.message || String(error);
        report.failed++; ui.st.failed++;
      }
      report.results.push(result);
      report.processed = (report.processed ?? 0)+1;
      report.pending--;
      ui.step();
    }
    report.status = stopped()?'stopped':report.failed?'completed-with-issues':report.plan.length?'completed':'no-changes';
  } catch (error) {
    report.status = stopped()?'stopped':'error';
    report.error = error.message || String(error);
    console.error('[Attribute Sync]',error);
  } finally {
    report.stage = 'report';
    report.elapsedMs = Math.round(performance.now()-started);
    ui.phase('Отчёт',1);
    try { download(); }
    catch (error) { report.exportError = error.message; console.error(error); }
    ui.step();
    ui.finish('Обновлено: '+report.published+' · Без изменений: '+report.matched+' · Ошибки: '+report.failed+' · Осталось: '+report.pending+(report.error?' · '+report.error:''));
    console.log('[Attribute Sync]',report);
  }
})();
