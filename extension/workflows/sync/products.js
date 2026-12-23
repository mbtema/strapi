(async () => {
  'use strict';
  const api = window.__tm.api;
  const ui = window.__tm.design.createToolProgress('sync/products.js');
  const UID = 'api::product.product';
  const base = '/content-manager/collection-types/';
  const pageSize = api.pagination.maxPageSize;
  const targetBatchSize = 100;
  const SYSTEM = new Set([
    'id', 'documentId', 'locale', 'status', 'createdAt', 'updatedAt',
    'publishedAt', 'createdBy', 'updatedBy', 'localizations', '__pivot'
  ]);
  const EXCLUDED = new Set(['preview_text', 'gallery', 'category', 'shareUrl', 'key', 'InStock', 'code', 'code_1c', 'xml_id', 'bitrix_id', 'sort', 'relatedProductsSlider']);
  const PRESERVED = new Set(['name1', 'name2', 'detail_text', 'composition', 'seo_name', 'seo_description']);
  const VALUES = {
    name: 'string', active: 'boolean', newFrom1C: 'boolean', effect: 'enumeration',
    is_hypoallergenic: 'boolean', spf_value: 'integer',
    detail_picture: 'media', preview_picture: 'media', pictures: 'media'
  };
  const RELATIONS = {
    attributes: ['attribute', 'oneToMany'], brand: ['brand', 'manyToOne'], categories: ['category', 'manyToMany'],
    fragrance_group: ['fragrance-group', 'oneToMany'], fragrance_concentration: ['fragrance-concentration', 'oneToOne'],
    skin_types: ['skin-type', 'oneToMany'], product_effects: ['product-effect', 'oneToMany'],
    product_form: ['product-form', 'oneToOne'], hair_types: ['hair-type', 'oneToMany'],
    usage_time: ['product-usage-time', 'oneToOne'], ingredients: ['ingredient', 'oneToMany'],
    product_segment: ['product-segment', 'oneToOne'], age_group: ['product-age-group', 'oneToOne'],
    shade_groups: ['shade-group', 'oneToMany'], release_form: ['product-release-form', 'oneToOne'],
    finish: ['product-finish', 'oneToMany'], coverage: ['product-coverage', 'oneToOne'],
    product_features: ['product-feature', 'oneToMany']
  };
  const SYNC_FIELDS = new Set([...Object.keys(VALUES), ...Object.keys(RELATIONS)]);
  function contract(schema, schemas) {
    const attrs = schema?.attributes;
    ensure(attrs && schema.pluginOptions?.i18n?.localized === true && schema.options?.draftAndPublish === true, 'Изменилась схема Product');
    for (const name of [...SYNC_FIELDS, ...PRESERVED, ...EXCLUDED]) ensure(own(attrs, name), 'Нет поля Product.' + name);
    const unknown = Object.keys(attrs).filter(name => !SYSTEM.has(name) && !SYNC_FIELDS.has(name) && !PRESERVED.has(name) && !EXCLUDED.has(name));
    ensure(!unknown.length, 'Новые поля Product требуют согласования: ' + unknown.join(', '));
    for (const [name, type] of Object.entries(VALUES)) {
      ensure(attrs[name].type === type, 'Изменился тип Product.' + name);
      if (type === 'media') ensure(attrs[name].multiple === (name === 'pictures'), 'Изменилась кардинальность Product.' + name);
    }
    for (const [name, [target, relation]] of Object.entries(RELATIONS)) {
      const uid = 'api::' + target + '.' + target;
      ensure(attrs[name].type === 'relation' && attrs[name].relation === relation && attrs[name].target === uid &&
        schemas.get(uid)?.pluginOptions?.i18n?.localized === true, 'Изменилась схема связи Product.' + name);
    }
    for (const name of PRESERVED) ensure(['string', 'text', 'richtext'].includes(attrs[name].type), 'Изменился тип защищённого поля Product.' + name);
    return Object.entries(attrs).filter(([name]) => SYNC_FIELDS.has(name));
  }

  const report = {status:'running',stage:'config',requests:0,GET:0,POST:0,retries:0,ru:0,kk:0,matched:0,failed:0,published:0,pending:0,plan:[],results:[]};
  window.productSyncWorkflowReport = report;
  delete window.productSyncStop;
  const started = performance.now();
  const own = (v,k) => Object.prototype.hasOwnProperty.call(v,k);
  const ensure = (ok,message) => { if (!ok) throw Error(message); };
  const valid = v => typeof v === 'string' && /^[a-z0-9]+$/i.test(v);
  const stopped = () => ui.st.stop || window.productSyncStop === true;
  const guard = () => ensure(!stopped(),'Остановлено');
  const options = method => ({onAttempt:()=>{report.requests++;report[method]++;},onRetry:()=>report.retries++});
  const get = path => api.get(path,options('GET'));
  const targetUid = field => { const name = RELATIONS[field][0]; return 'api::'+name+'.'+name; };
  const single = field => ['oneToOne','manyToOne'].includes(RELATIONS[field][1]);
  function link(value,field,locale) {
    ensure(valid(value?.documentId) && Number.isSafeInteger(value.id) && value.id > 0 &&
      value.locale === locale && value.publishedAt === null,'Некорректная связь '+field);
    return {id:value.id,documentId:value.documentId,locale};
  }
  function normalize(row,locale) {
    const values = {}, links = {};
    for (const [field,type] of Object.entries(VALUES)) {
      ensure(own(row,field) && row[field] !== undefined,'Нет поля '+field);
      const value = row[field];
      if (type === 'media') {
        const items = value === null ? [] : field === 'pictures' ? value : [value];
        ensure(Array.isArray(items) && items.every(x=>Number.isSafeInteger(x?.id) && x.id>0),'Некорректное media '+field);
        values[field] = field === 'pictures' ? items.map(x=>x.id) : items[0]?.id ?? null;
      } else {
        ensure(value === null || (type === 'boolean' ? typeof value === 'boolean' :
          type === 'integer' ? Number.isSafeInteger(value) : typeof value === 'string'),'Некорректное значение '+field);
        values[field] = value;
      }
    }
    for (const field of Object.keys(RELATIONS)) {
      const raw = row[field];
      ensure(raw === null || Array.isArray(raw) || single(field) && typeof raw === 'object','Некорректный формат '+field);
      const items = raw === null ? [] : Array.isArray(raw) ? raw : [raw];
      ensure(!single(field) || items.length<=1,'Несколько связей '+field);
      links[field] = items.map(x=>link(x,field,locale));
      ensure(new Set(links[field].map(x=>x.documentId)).size===items.length,'Дубли связей '+field);
    }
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
      for (const field of [...Object.keys(RELATIONS),'preview_picture','detail_picture','pictures']) q.set('populate['+field+']','true');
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
    for (const field of Object.keys(VALUES)) {
      if (JSON.stringify(ru.values[field]) !== JSON.stringify(kk.values[field])) payload[field]=ru.values[field];
    }
    for (const field of Object.keys(RELATIONS)) {
      const a=ru.links[field], b=kk.links[field];
      const want=new Set(a.map(x=>x.documentId)), have=new Set(b.map(x=>x.documentId));
      const connect=a.filter(x=>!have.has(x.documentId)), disconnect=b.filter(x=>!want.has(x.documentId));
      if(connect.length || disconnect.length) relations[field]={connect,disconnect};
    }
    return {payload,relations};
  }
  async function resolveTargets(uid,ids,index) {
    for(let offset=0;offset<ids.length;offset+=targetBatchSize) {
      guard();
      const batch=ids.slice(offset,offset+targetBatchSize), expected=new Set(batch);
      const q=new URLSearchParams({locale:'kk',status:'draft',populate:'false',sort:'id:ASC'});
      batch.forEach((id,i)=>q.set('filters[documentId][$in]['+i+']',id));
      for await(const p of api.pages((page,size)=>{
        guard(); q.set('page',page); q.set('pageSize',size);
        return get(base+uid+'?'+q);
      },{pageSize:targetBatchSize,key:r=>r.documentId})) {
        for(const row of p.rows) {
          ensure(expected.has(row.documentId),'Неожиданная запись '+uid);
          index.set(row.documentId,link(row,uid,'kk'));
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
    const a = Object.assign(document.createElement('a'),{href,download:'product-sync-results.csv'});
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
    const indexes=new Map(Object.keys(RELATIONS).map(field=>[targetUid(field),new Map()]));
    for(const row of kk.values()) {
      for(const [field,items] of Object.entries(row.links ?? {})) {
        const index=indexes.get(targetUid(field));
        for(const item of items) {
          ensure(!index.has(item.documentId) || index.get(item.documentId).id===item.id,'Разные KK ID '+item.documentId);
          index.set(item.documentId,item);
        }
      }
    }
    const candidates=[], missing=new Map();
    for(const [documentId,a] of ru) {
      const b=kk.get(documentId);
      if(!b || a.error || b.error) { issue(documentId,!b?'Отсутствует KK Product':a.error || b.error); continue; }
      const delta=changes(a,b);
      if(!Object.keys(delta.payload).length && !Object.keys(delta.relations).length) {report.matched++;continue;}
      candidates.push({documentId,...delta});
      for(const [field,{connect}] of Object.entries(delta.relations)) {
        const uid=targetUid(field);
        for(const item of connect) if(!indexes.get(uid).has(item.documentId)) {
          if(!missing.has(uid)) missing.set(uid,new Set());
          missing.get(uid).add(item.documentId);
        }
      }
    }
    for(const id of kk.keys()) if(!ru.has(id)) issue(id,'Отсутствует RU Product');
    for(const [uid,ids] of missing) {
      ui.phase('Конфигурация: KK '+uid,Math.ceil(ids.size/targetBatchSize));
      await resolveTargets(uid,[...ids],indexes.get(uid));
    }
    for(const {documentId,payload,relations} of candidates) {
      try {
        for(const [field,{connect,disconnect}] of Object.entries(relations)) {
          const index=indexes.get(targetUid(field));
          payload[field]={
            connect:connect.map(item=>{
              const resolved=index.get(item.documentId);
              ensure(resolved,'Отсутствует KK '+field+'/'+item.documentId);
              return {...resolved,isTemporary:true};
            }),
            disconnect:disconnect.map(({id,documentId})=>({id,documentId}))
          };
        }
        report.plan.push({documentId,payload});
      } catch(error) {issue(documentId,error);}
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
    console.error('[Product Sync]',error);
  } finally {
    report.stage = 'report';
    report.elapsedMs = Math.round(performance.now()-started);
    ui.phase('Отчёт',1);
    try { download(); }
    catch (error) { report.exportError = error.message; console.error(error); }
    ui.step();
    ui.finish('Обновлено: '+report.published+' · Без изменений: '+report.matched+' · Ошибки: '+report.failed+' · Осталось: '+report.pending+(report.error?' · '+report.error:''));
    console.log('[Product Sync]',report);
  }
})();
