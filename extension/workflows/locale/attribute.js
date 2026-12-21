(async () => {
  'use strict';
  if (!navigator.locks) throw new Error('Web Locks недоступен');
  await navigator.locks.request('tmProductLocaleSyncerPilot', {ifAvailable:true}, async lock => {
  if (!lock) throw new Error('Syncer уже запущен в другой вкладке');
  const uid = 'api::attribute.attribute';
  const base = '/content-manager/collection-types';
  const journal = 'tmAttributeLocalePilotPendingV1';
  const controlKey = 'attribute-control-verified';
  const controlLimit = 50;
  const externalPending = () => ['tmProductLocalePendingV2','tmProductLocalePilotPendingV1','tmAttributeSyncPending'].some(key=>localStorage.getItem(key)) || window.__tmAttributeSyncRunning;
  const token = window.__tm?.api?.getToken() || '';
  const pendingKey = 'tmAttributeLocalePendingV1';
  const runId = new Date().toISOString();
  const assert = (ok, message) => { if (!ok) throw new Error(message); };
  const block = message => { throw Object.assign(new Error(message), { blocked: true }); };
  assert(token, 'JWT не найден');
  assert(location.hostname === 'strapi.monamie.kz', 'Открой Strapi MonAmie');
  assert(location.pathname.startsWith('/admin'), 'Открой Strapi Admin');
  assert(!window.attributeLocaleSyncerRunning && !externalPending(), 'Другой Syncer или незавершённая операция');
  window.attributeLocaleSyncerRunning = true;
  window.attributeLocaleSyncerStop = false;
  const report = window.attributeLocaleSyncerReport = {
    startedAt: new Date().toISOString(), stage: 'preflight', requests: 0,
    populatedRelations: 0, relationFallbacks: 0,
    runId, plan: [], results: [], dependencyRows: [], allowedChangeRows: [], recovery: null, benchmark: [], retries: 0, counters: {GET:0,PUT:0,POST:0}, audit: null, finalAudit: null, relationCountWarnings: []
  };
  const stopped = () => window.attributeLocaleSyncerStop;
  const system = new Set(['id','documentId','locale','createdAt','updatedAt','createdBy','updatedBy','publishedAt','publishedBy','localizations','status','__pivot']);
  const booleanOrNull = v => v === null || typeof v === 'boolean';
  const allowed = (f,a,b) => f === 'price' || (f === 'label_new' && booleanOrNull(a) && booleanOrNull(b));
  const canonical = v => Array.isArray(v) ? v.map(canonical) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canonical(v[k])])) : v;
  const equal = (a,b) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
  const saveFile = (name, content, type) => {
    const url = URL.createObjectURL(new Blob([content], {type}));
    const a = document.createElement('a'); a.href = url; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  let db, ui, stopButton, startButton, exportButton, backupButton, scan={ru:0,kk:0,ruTotal:0,kkTotal:0}, phase='Config', syncStart=0;
  let lane='list', active=0;
  const onWave = entry => {
    report.benchmark.push({phase,lane,...entry});
  };
  const statuses=new Set(['draft','published','modified']);
  function counts(){
    const c={created:0,published:0,success:0,blocked:0,skipped:0,errors:0,allowedChanges:0,unpublishedDependencies:0};
    for(const r of report.results){
      c.created+=r.created||0;c.published+=r.published||0;c.allowedChanges+=r.allowedChanges||0;c.unpublishedDependencies+=r.unpublishedDependencies||0;
      if(['success','blocked','skipped'].includes(r.status))c[r.status]++;else if(r.status!=='stopped')c.errors++;
    }
    return c;
  }
  let lastLog=-Infinity,lastLogPhase='';
  function render(message=''){
    if(!ui)return;
    const done=report.results.length,total=report.plan.length,scanning=phase==='Config'||phase==='Verify',recovery=phase==='Recovery';
    const processed=scanning?scan.ru+scan.kk:recovery?0:done;
    const planned=scanning?scan.ruTotal+scan.kkTotal:recovery?1:total;
    const terminal=phase==='Завершено';
    const labels={Config:'Чтение Attribute RU и KK',Verify:'Финальная проверка',Recovery:'Проверка предыдущей операции','Config готов':'Готово к запуску',Syncer:'Нормализация Attribute KK'};
    const outcomes={success:'Завершено',control_verified:'Контрольная партия завершена',partial:'Завершено с исключениями',pending:'Остановлено. Требуется проверка',error:'Ошибка. Подробнее в Console',stopped:'Остановлено',cancelled:'Отменено'};
    ui.phase.textContent=terminal?(outcomes[report.stage]||'Завершено'):(labels[phase]||phase);
    ui.setProgress(processed,planned);
    ui.detail.textContent=phase==='Config готов'
      ? (report.control?'Контрольная партия: ':'К обработке: ')+total+' (создание: '+report.plan.filter(r=>r.action==='create_and_publish').length+', публикация: '+report.plan.filter(r=>r.action==='publish_only').length+')'+(report.control?' из '+report.totalCandidates:'')
      : window.__tm.design.formatToolProgress(processed,planned);
    if(terminal){
      const c=counts();
      if(c.errors||c.blocked||c.skipped)ui.detail.textContent+=' · Успешно: '+c.success+' · Исключено: '+(c.blocked+c.skipped)+' · Ошибки: '+c.errors;
    }
    const now=performance.now();
    if(terminal||phase!==lastLogPhase||now-lastLog>=5000){
      console.log('[Attribute Locale]',phase,message||report.stage,{
        scan:{...scan},audit:report.audit,finalAudit:report.finalAudit,done,total,counts:counts(),
        requests:{...report.counters},retries:report.retries,concurrency:window.__tm.api.policy.max,
        recordsPerMinute:syncStart?done/Math.max(.001,(Date.now()-syncStart)/60000):null,
        recovery:report.recovery,error:report.error
      });
      lastLog=now;lastLogPhase=phase;
    }
  }
  function openDB(){
    return new Promise((resolve,reject)=>{
      const req=indexedDB.open('tmAttributeLocaleV1',1);
      req.onupgradeneeded=()=>{
        const store=req.result.createObjectStore('records',{keyPath:['runId','documentId']});
        store.createIndex('run','runId');
        store.createIndex('stage','stage');
        req.result.createObjectStore('runs',{keyPath:'runId'});
      };
      req.onerror=()=>reject(req.error);
      req.onblocked=()=>reject(new Error('IndexedDB заблокирована'));
      req.onsuccess=()=>resolve(req.result);
    });
  }
  function dbWrite(store,value){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(store,'readwrite',{durability:'strict'});
      tx.oncomplete=()=>resolve();
      tx.onerror=tx.onabort=()=>reject(tx.error||new Error('Ошибка checkpoint'));
      tx.objectStore(store).put(value);
    });
  }
  function dbRead(store,key){
    return new Promise((resolve,reject)=>{
      const req=db.transaction(store,'readonly').objectStore(store).get(key);
      req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
    });
  }
  async function persist(d){await dbWrite('records',{...d,runId});}
  async function checkpoint(){
    const {auditRows,finalRows,benchmark,...summary}=report;
    await dbWrite('runs',{...summary,benchmarkCount:benchmark.length});
  }
  function csv(name,columns,rows){
    const lines=[columns.join(';'),...rows.map(r=>columns.map(k=>'"'+String(r[k]??'').replace(/"/g,'""')+'"').join(';'))];
    saveFile(name,'\uFEFF'+lines.join('\r\n'),'text/csv;charset=utf-8');
  }
  function exportReport(){
    const prefix='attribute-locale-'+runId.replace(/[:.]/g,'-');
    csv(prefix+'-results.csv',['documentId','action','status','created','published','allowedChanges','unpublishedDependencies','reason'],report.results);
    csv(prefix+'-blocked.csv',['documentId','action','reason'],report.results.filter(r=>['blocked','pending','error'].includes(r.status)));
    csv(prefix+'-dependencies.csv',['attributeDocumentId','field','target','documentId','locale'],report.dependencyRows);
    csv(prefix+'-benchmark.csv',['phase','lane','wave','batchSize','requests','success','failed','transientFailed','avgMs','wallMs','throughput'],report.benchmark);
    if(report.auditRows)csv(prefix+'-config.csv',['documentId','ruStatus','kkStatus','action'],report.auditRows);
    if(report.finalRows)csv(prefix+'-audit.csv',['documentId','ruStatus','kkStatus','action'],report.finalRows);
    const {auditRows,finalRows,...summary}=report;
    saveFile(prefix+'-report.json',JSON.stringify(summary,null,2),'application/json');
  }
  async function exportBackup(){
    try{
      const pointer=localStorage.getItem(pendingKey);
      if(pointer){
        const p=JSON.parse(pointer),record=await dbRead('records',[p.runId,p.documentId]);
        assert(record,'Нет снимка незавершённой записи');
        saveFile('attribute-locale-pending-'+p.documentId+'.json',JSON.stringify(record,null,2),'application/json');
      }else if(localStorage.getItem(journal)){
        const p=JSON.parse(localStorage.getItem(journal));
        const pilotDB=await new Promise((resolve,reject)=>{const req=indexedDB.open('tmAttributeLocalePilotV1',1);req.onupgradeneeded=()=>req.transaction.abort();req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});
        try{
          const item=await new Promise((resolve,reject)=>{const req=pilotDB.transaction('records','readonly').objectStore('records').get(p.startedAt+'/'+p.documentId);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});
          assert(item?.record,'Нет снимка пилота');
          saveFile('attribute-locale-pilot-pending.json',JSON.stringify({pointer:p,record:item.record},null,2),'application/json');
        }finally{pilotDB.close();}
      }else{
        const requested=prompt('ID запуска для выгрузки снимков (ISO)',runId);
        if(!requested)return;
        const keys=await new Promise((resolve,reject)=>{
          const req=db.transaction('records','readonly').objectStore('records').index('run').getAllKeys(IDBKeyRange.only(requested));
          req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
        });
        assert(keys.length,'Снимки не найдены');
        for(let i=0;i<keys.length;i+=25){
          const records=await parallel(keys.slice(i,i+25),key=>dbRead('records',key));
          saveFile('attribute-locale-backup-'+requested.replace(/[:.]/g,'-')+'-'+(i/25+1)+'.json',JSON.stringify(records,null,2),'application/json');
        }
      }
    }catch(e){console.warn('[Attribute Locale]',e);render(e.message);}
  }
  async function parallel(items,fn){
    const settled=await Promise.allSettled(items.map(fn));
    const error=settled.find(x=>x.status==='rejected');
    if(error)throw error.reason;
    return settled.map(x=>x.value);
  }
  let schemas, fields, relFields;
  async function request(path,method='GET',body){
    assert(path.startsWith('/content-manager/'),'Запрещённый endpoint');
    if(method!=='GET'){
      assert((method==='PUT'&&/^\/content-manager\/collection-types\/api::attribute\.attribute\/[a-z0-9]+\?locale=kk$/.test(path))||(method==='POST'&&/^\/content-manager\/collection-types\/api::attribute\.attribute\/[a-z0-9]+\/actions\/publish\?locale=kk$/.test(path)),'Запрещённая запись');
      assert(!externalPending() && !localStorage.getItem(journal),'Другая незавершённая операция');
      const p=JSON.parse(localStorage.getItem(pendingKey)||'null');
      assert(p?.runId===runId&&path.includes('/'+p.documentId+(method==='PUT'?'?':'/'))&&p.stage===(method==='PUT'?'create_pending':'publish_pending'),'Нет подтверждённого checkpoint');
      assert(active===0,'GET ещё выполняются');
    }
    if(method==='GET')active++;
    try {
      const response=await window.__tm.api.fetch(path,{method,...(body===undefined?{}:{body:JSON.stringify(body)})},{
        timeoutMs:60000,
        onAttempt:()=>{report.requests++;report.counters[method]++;},
        onRetry:()=>report.retries++,
        onWave
      });
      const raw=await response.text();
      let json;try{json=JSON.parse(raw);}catch{json=null;}
      assert(response.ok,method+' HTTP '+response.status+': '+path+' '+raw.slice(0,400));
      assert(json!==null,method+' HTTP '+response.status+': не JSON '+path);
      return {json,http:response.status};
    } finally {if(method==='GET')active--;}
  }
  const localized = type => schemas[type]?.pluginOptions?.i18n?.localized === true || schemas[type]?.isLocalized === true;
  const draftPublish = type => schemas[type]?.options?.draftAndPublish === true;
  async function detail(type,id,locale,status,populate=[]) {
    const query=populate.map(f=>'&populate['+encodeURIComponent(f)+']=true').join('');
    const {json} = await request(`${base}/${type}/${encodeURIComponent(id)}?locale=${locale}&status=${status}${query}`);
    const d = json.data;
    if (d && typeof d === 'object' && !Array.isArray(d) && Object.keys(d).length === 0) return null;
    assert(d?.documentId === id && (localized(type) ? d.locale === locale : d.locale == null) && Number.isInteger(d.id) && d.id>0 && (!draftPublish(type) || (status === 'draft' ? d.publishedAt === null : typeof d.publishedAt === 'string' && !!d.publishedAt)), `Неподтверждённая версия ${type}/${id}/${locale}/${status}`);
    return d;
  }
  async function links(type,id,field,locale,status,count) {
    assert(Number.isInteger(count) && count >= 0, `Нет count ${type}/${id}/${field}`);
    const rows = []; let pages = 1, total = count;
    if (!count) return rows;
    for await (const {data: json, page} of window.__tm.api.pages(async (page, size) => (await request(`/content-manager/relations/${type}/${id}/${field}?locale=${locale}&status=${status}&page=${page}&pageSize=${size}`)).json, {pageSize:window.__tm.api.pagination.relationPageSize})) {
      const p = json.pagination;
      const knownMismatch = type===uid && field==='product' && locale==='ru' && status==='draft' && count===2 && p?.total===1;
      assert(Array.isArray(json.results) && p?.page === page && (p.total === count || knownMismatch) && Number.isInteger(p.pageCount) && p.pageCount >= 1 && (page === 1 || (pages === p.pageCount && total === p.total)), `Пагинация ${id}/${field}/${locale}/${status}: count=${count}, total=${p?.total}, page=${p?.page}, pageCount=${p?.pageCount}`);
      pages = p.pageCount;
      total = p.total;
      for (const r of json.results) {
        const target=schemas[type].attributes[field].target;
        assert(Number.isInteger(r.id) && r.id>0 && typeof r.documentId === 'string' && r.documentId && (localized(target)?r.locale===locale:r.locale==null), `Некорректная relation ${id}/${field}`);
        rows.push({id:r.id, documentId:r.documentId, locale:r.locale??null});
      }
    }
    assert(rows.length === total && new Set(rows.map(r=>r.documentId)).size === total, `Неполные relations ${id}/${field}`);
    if(count!==total){
      const warning={documentId:id,field,locale,status,count,total};
      if(!report.relationCountWarnings.some(w=>equal(w,warning))){
        report.relationCountWarnings.push(warning);
        console.warn('[Attribute Locale] Расхождение счётчиков relation',warning);
      }
    }
    return rows;
  }
  function media(v) {
    if (v === null) return null;
    const arr = Array.isArray(v) ? v : [v];
    assert(arr.every(x => Number.isInteger(x?.id)), 'Некорректный Media');
    return Array.isArray(v) ? arr.map(x=>x.id) : v.id;
  }
  function values(d,attrs,keys) {
    const out = {};
    for (const f of keys) {
      assert(Object.hasOwn(d,f), `Не прочитано ${d.documentId}/${f}`);
      out[f] = attrs[f].type === 'media' ? media(d[f]) : d[f];
    }
    return out;
  }
  function identity(d) {
    return {id:d.id, documentId:d.documentId, locale:d.locale, createdAt:d.createdAt, createdBy:d.createdBy, publishedAt:d.publishedAt, ...(Object.hasOwn(d,'publishedBy') ? {publishedBy:d.publishedBy} : {})};
  }
  const sorted = rows => [...rows].sort((a,b)=>a.documentId.localeCompare(b.documentId));
  async function snapshotLinks(id,locale,status,d) {
    const counts=new Map(relFields.map(f=>{
      const count=d[f]?.count;
      assert(Number.isInteger(count)&&count>=0,`Нет count ${uid}/${id}/${f}`);
      return [f,count];
    }));
    const candidates=[...counts].filter(([f,count])=>count>0&&!(f==='product'&&locale==='ru'&&status==='draft'));
    const pages=candidates.reduce((sum,[,count])=>sum+Math.ceil(count/window.__tm.api.pagination.relationPageSize),0);
    const expanded=pages>1?await detail(uid,id,locale,status,candidates.map(([f])=>f)):null;
    if(expanded)assert(expanded.id===d.id&&expanded.updatedAt===d.updatedAt,`Версия изменилась ${id}/${locale}/${status}`);
    const selected=new Set(candidates.map(([f])=>f));
    return Object.fromEntries(await parallel(relFields,async f=>{
      const count=counts.get(f);
      if(!count)return [f,[]];
      if(expanded&&selected.has(f)){
        const raw=expanded[f];
        const value=raw&&typeof raw==='object'&&Object.hasOwn(raw,'data')?raw.data:raw;
        const rows=value===null?[]:Array.isArray(value)?value:[value];
        const def=schemas[uid].attributes[f],target=schemas[def.target];
        if(target&&rows.length===count&&
          (!['oneToOne','manyToOne'].includes(def.relation)||count<=1)&&
          rows.every(r=>Number.isInteger(r?.id)&&r.id>0&&typeof r.documentId==='string'&&r.documentId&&
            (localized(def.target)?r.locale===locale:r.locale==null)&&Object.hasOwn(r,'publishedAt')&&
            (target.options?.draftAndPublish!==true||(status==='draft'?r.publishedAt===null:typeof r.publishedAt==='string'&&!!r.publishedAt)))&&
          new Set(rows.map(r=>r.documentId)).size===count){
          report.populatedRelations++;
          return [f,rows.map(r=>({id:r.id,documentId:r.documentId,locale:r.locale??null}))];
        }
        report.relationFallbacks++;
      }
      return [f,await links(uid,id,f,locale,status,count)];
    }));
  }
  async function snapshot(id,locale,status) {
    const d = await detail(uid,id,locale,status);
    if (!d) return null;
    assert(Object.keys(d).every(f=>system.has(f) || Object.hasOwn(schemas[uid].attributes,f)), `Неизвестное поле Attribute ${id}/${locale}/${status}`);
    const relations = await snapshotLinks(id,locale,status,d);
    return {data:d, fields:values(d,schemas[uid].attributes,fields), identity:identity(d), relations};
  }
  async function root(id) {
    return Object.fromEntries(await parallel([['ruDraft','ru','draft'],['ruPublished','ru','published'],['kkDraft','kk','draft'],['kkPublished','kk','published']],async ([key,locale,status])=>[key,await snapshot(id,locale,status)]));
  }
  function sameFields(a,b,where,changes,strict=false) {
    assert(a && b, `Нет данных ${where}`);
    for (const f of new Set([...Object.keys(a),...Object.keys(b)])) {
      if (equal(a[f],b[f]) && Object.hasOwn(a,f) === Object.hasOwn(b,f)) continue;
      if ((!strict || f === 'price') && Object.hasOwn(a,f) && Object.hasOwn(b,f) && allowed(f,a[f],b[f])) { changes.push({where,field:f,before:a[f],after:b[f]}); continue; }
      throw new Error(`Integrity ${where}/${f}: ${JSON.stringify(a[f])?.slice(0,160)} → ${JSON.stringify(b[f])?.slice(0,160)}`);
    }
  }
  function sameRoot(a,b,where,changes,strict=false) {
    assert(Boolean(a) === Boolean(b), `Изменилась версия ${where}`);
    if (!a) return;
    assert(equal(a.identity,b.identity), `Изменилась identity ${where}`);
    sameFields(a.fields,b.fields,where,changes,strict);
    for (const f of relFields) {
      assert(a.data[f]?.count === b.data[f]?.count, `Изменился count ${where}/${f}: ${a.data[f]?.count} → ${b.data[f]?.count}`);
      assert(equal(sorted(a.relations[f]),sorted(b.relations[f])), `Изменилась relation ${where}/${f}`);
    }
  }
  function protectRU(a,b,changes) {
    sameRoot(a.ruDraft,b.ruDraft,'ruDraft',changes);
    sameRoot(a.ruPublished,b.ruPublished,'ruPublished',changes);
  }
  function guardContent(r,source,changes) {
    for (const [key,s] of Object.entries(r)) {
      if (!s) continue;
      for (const f of fields) {
        const attr=schemas[uid].attributes[f];
        if (attr.pluginOptions?.i18n?.localized!==true && key.startsWith('ru') && !equal(s.fields[f],source.fields[f])) {
          if (allowed(f,s.fields[f],source.fields[f])) changes.push({where:'shared/'+key,field:f,before:s.fields[f],after:source.fields[f]});
          else block(`Общее поле различается ${key}/${f}`);
        }
      }
    }
  }
  function payload(s,create) {
    const p = {};
    for (const f of fields) if (create || s.data[f] !== null) p[f] = s.data[f];
    if (create) p.localizations = [];
    else for (const f of relFields) p[f] = {connect:[],disconnect:[]};
    return p;
  }
  async function preflight(id,action,expectedRU,changes) {
    const r=await root(id);
    if(r.kkPublished)throw Object.assign(new Error('KK уже Published'),{skipped:true});
    if(!r.ruDraft)block('Нет RU Draft');
    if(r.ruDraft.data.status!==expectedRU)block('Статус RU изменился после Config');
    if(Boolean(r.ruPublished)!==(expectedRU!=='draft'))block('Наличие RU Published не соответствует статусу');
    if(action==='create_and_publish'&&r.kkDraft)block('KK уже существует, повторить Config');
    if(action==='publish_only'&&(!r.kkDraft||r.kkDraft.data.status!=='draft'))block('Нет KK Draft без Published');
    guardContent(r,r.kkDraft??r.ruDraft,changes);
    return {r};
  }
  async function expectedPublishedLinks(draft,deps){
    const reads=new Map();
    return Object.fromEntries(await parallel(relFields,async f=>{
      const type=schemas[uid].attributes[f].target;
      const rows=await parallel(draft.relations[f],async rel=>{
        if(!draftPublish(type))return rel;
        const key=JSON.stringify([type,rel.documentId]);
        if(!reads.has(key))reads.set(key,detail(type,rel.documentId,'kk','published'));
        const target=await reads.get(key);
        if(!target){deps.push({field:f,target:type,documentId:rel.documentId,locale:rel.locale});return null;}
        return {id:target.id,documentId:target.documentId,locale:target.locale??null};
      });
      return [f,sorted(rows.filter(Boolean))];
    }));
  }
  function verifyPublished(draft,published,expected,changes){
    assert(published&&published.identity.id!==draft.identity.id&&published.data.status==='published','KK Published не подтверждена');
    sameFields(draft.fields,published.fields,'kkPublished',changes);
    for(const f of relFields)assert(equal(sorted(expected[f]),sorted(published.relations[f])),`KK Published relation ${f} не соответствует опубликованным targets`);
  }
  async function pending(d,stage,extra={}){
    d.stage=stage;Object.assign(d,extra);
    await persist(d);
    localStorage.setItem(pendingKey,JSON.stringify({runId,documentId:d.documentId,action:d.action,stage}));
  }
  function verifyCreate(before,after,changes){
    protectRU(before,after,changes);
    assert(!before.kkDraft&&!before.kkPublished&&after.kkDraft?.data.status==='draft'&&!after.kkPublished,'KK Draft не создан корректно');
    sameFields(before.ruDraft.fields,after.kkDraft.fields,'newKKDraft',changes);
    assert(relFields.every(f=>after.kkDraft.relations[f].length===0),'Неожиданные relations при создании KK');
  }
  function verifyPublish(before,after,expected,changes){
    assert(!before.kkPublished&&before.kkDraft?.data.status==='draft','Не подтверждён исходный KK Draft');
    protectRU(before,after,changes);
    sameRoot(before.kkDraft,after.kkDraft,'kkDraft',changes);
    verifyPublished(before.kkDraft,after.kkPublished,expected,changes);
  }
  async function run(row){
    const {documentId:id,action}=row;
    const d={documentId:id,action,stage:'preflight',allowedChanges:[],unpublishedDependencies:[]};
    let wrote=false;
    try{
      assert(!localStorage.getItem(pendingKey)&&!localStorage.getItem(journal)&&!externalPending(),'Есть незавершённая операция');
      const pre=await preflight(id,action,row.ruStatus,d.allowedChanges);
      d.before=pre;
      let current=pre.r;
      if(stopped()){d.stage='stopped';return d;}
      if(action==='create_and_publish'){
        const body=payload(current.ruDraft,true);
        await pending(d,'create_pending',{createPayload:body});wrote=true;
        d.createHttp=(await request(`${base}/${uid}/${id}?locale=kk`,'PUT',body)).http;
        await persist(d);
        const after=await root(id);
        d.afterCreate={r:after};
        verifyCreate(current,after,d.allowedChanges);
        current=after;
        await pending(d,'create_verified',{afterCreate:d.afterCreate});
      }
      guardContent(current,current.kkDraft,d.allowedChanges);
      const expected=await expectedPublishedLinks(current.kkDraft,d.unpublishedDependencies);
      if(stopped()&&!wrote){d.stage='stopped';return d;}
      d.beforePublish={r:current,expectedPublishedLinks:expected};
      const body=payload(current.kkDraft,false);
      await pending(d,'publish_pending',{publishPayload:body});wrote=true;
      d.publishHttp=(await request(`${base}/${uid}/${id}/actions/publish?locale=kk`,'POST',body)).http;
      await persist(d);
      const after=await root(id);
      d.after={r:after};
      verifyPublish(current,after,expected,d.allowedChanges);
      d.stage='success';
      await persist(d);
      localStorage.removeItem(pendingKey);
    }catch(e){
      d.error=e.message;
      d.stage=wrote||localStorage.getItem(pendingKey)?'pending':e.skipped?'skipped':e.blocked?'blocked':'error';
      if(wrote){try{d.afterError=await root(id);}catch(err){d.readError=err.message;}}
      await persist(d);
    }
    return d;
  }
  async function recoverPending(){
    const raw=localStorage.getItem(pendingKey);
    if(!raw)return;
    const p=JSON.parse(raw);
    assert(typeof p.runId==='string'&&/^[a-z0-9]+$/.test(p.documentId||''),'Некорректный pending');
    const d=await dbRead('records',[p.runId,p.documentId]);
    assert(d&&d.runId===p.runId&&d.documentId===p.documentId&&p.action===d.action,'Не подтверждён pending');
    phase='Recovery';lane='detail';render(p.documentId);
    const changes=[];
    let stage,saved;
    const published=p.stage==='publish_pending'||Boolean(d.beforePublish);
    if(published){
      assert(d.publishHttp===200&&d.beforePublish?.r&&d.beforePublish?.expectedPublishedLinks,'Publish не подтверждён; требуется ручная проверка');
      assert(['publish_pending','pending','success','recovered_publish'].includes(d.stage),'Не подтверждён этап Publish');
      if(d.action==='create_and_publish'){
        assert(d.createHttp===200&&d.before?.r&&d.afterCreate?.r,'Не подтверждён этап Save');
        verifyCreate(d.before.r,d.afterCreate.r,changes);
        for(const key of ['ruDraft','ruPublished','kkDraft','kkPublished'])sameRoot(d.afterCreate.r[key],d.beforePublish.r[key],'recovery/beforePublish/'+key,changes);
      }
      saved=d.after?.r??d.afterError;
      if(saved)verifyPublish(d.beforePublish.r,saved,d.beforePublish.expectedPublishedLinks,changes);
      stage='recovered_publish';
    }else{
      assert(d.action==='create_and_publish'&&d.createHttp===200&&d.before?.r&&!d.beforePublish&&!d.publishPayload&&!d.publishHttp,'Save не подтверждён; требуется ручная проверка');
      assert(['create_pending','create_verified','pending'].includes(p.stage)&&['create_pending','create_verified','pending','recovered_create'].includes(d.stage),'Не подтверждён этап Save');
      saved=d.afterCreate?.r??d.afterError;
      if(saved)verifyCreate(d.before.r,saved,changes);
      stage='recovered_create';
    }
    const live=await root(p.documentId);
    if(published)verifyPublish(d.beforePublish.r,live,d.beforePublish.expectedPublishedLinks,changes);
    else{verifyCreate(d.before.r,live,changes);guardContent(live,live.kkDraft,changes);}
    if(saved)for(const key of ['ruDraft','ruPublished','kkDraft','kkPublished'])sameRoot(saved[key],live[key],'recovery/'+key,changes,true);
    assert(!stopped(),'Recovery остановлено; журнал сохранён');
    const recovery={documentId:p.documentId,previousRunId:p.runId,stage,verifiedAt:new Date().toISOString(),allowedChanges:changes,unpublishedDependencies:d.unpublishedDependencies??[]};
    await dbWrite('records',{...d,stage,recovery:{...recovery,live}});
    localStorage.removeItem(pendingKey);
    report.recovery=recovery;
    report.allowedChangeRows.push(...changes.map(c=>({documentId:p.documentId,...c})));
    report.dependencyRows.push(...recovery.unpublishedDependencies.map(dep=>({attributeDocumentId:p.documentId,...dep})));
    console.info('[Attribute Locale] Pending verified; no PUT/POST',recovery);
    phase='Config';lane='list';
  }
  async function list(locale){
    const map=new Map();
    let total=null,pages=null,lastId=0;
    const read=async page=>{
      const params=new URLSearchParams({locale,status:'draft',page:String(page),pageSize:String(window.__tm.api.pagination.collectionPageSize),sort:'id:ASC'});
      const {json}=await request(base+'/'+uid+'?'+params),p=json.pagination;
      assert(Array.isArray(json.results)&&p?.page===page&&Number.isInteger(p.total)&&p.total>=0&&Number.isInteger(p.pageCount)&&p.pageCount>=0,'Некорректная пагинация '+locale);
      return {rows:json.results,p};
    };
    function consume({rows,p},page){
      if(total===null){total=p.total;pages=p.pageCount;scan[locale+'Total']=total;}
      assert(p.total===total&&p.pageCount===pages,'Изменилось количество '+locale);
      assert(rows.length>0||total===0,'Пустая страница '+locale+'/'+page);
      for(const row of rows){
        assert(/^[a-z0-9]+$/.test(row.documentId||'')&&row.locale===locale&&Number.isInteger(row.id)&&row.id>lastId&&statuses.has(row.status)&&!map.has(row.documentId),'Некорректная запись или сортировка '+locale+'/'+page);
        lastId=row.id;map.set(row.documentId,row.status);
      }
      scan[locale]=map.size;render();
    }
    for await (const {data, page} of window.__tm.api.pages(async page => {
      const {rows,p}=await read(page);
      return {results:rows,pagination:p};
    }, {pageSize:window.__tm.api.pagination.collectionPageSize,parallel:true,guard:()=>{if(stopped())throw Object.assign(new Error('Остановлено'),{stopped:true});}})) {
      consume({rows:data.results,p:data.pagination},page);
    }
    assert(map.size===total,'Неполная выгрузка '+locale);
    return map;
  }
  async function audit(){
    assert(!active,'Нельзя менять режим чтения при активных GET');
    lane='list';
    scan={ru:0,kk:0,ruTotal:0,kkTotal:0};
    const [ru,kk]=await parallel(['ru','kk'],list);
    const rows=[],plan=[],summary={ru:ru.size,kk:kk.size,missing:0,draft:0,published:0,modified:0,orphans:0};
    for(const [documentId,ruStatus] of ru){
      const kkStatus=kk.get(documentId)||'missing';summary[kkStatus]++;
      const action=kkStatus==='missing'?'create_and_publish':kkStatus==='draft'?'publish_only':'skip';
      const row={documentId,ruStatus,kkStatus,action};rows.push(row);if(action!=='skip')plan.push(row);
    }
    for(const [documentId,kkStatus] of kk)if(!ru.has(documentId)){summary.orphans++;rows.push({documentId,ruStatus:'missing',kkStatus,action:'review'});}
    assert(summary.ru===summary.missing+summary.draft+summary.published+summary.modified&&summary.kk===summary.draft+summary.published+summary.modified+summary.orphans,'Некорректные счётчики Config');
    return {rows,plan,summary};
  }
  try{
    assert(window.__tm?.design?.createToolStatus&&window.__tm?.design?.formatToolProgress,'Design System недоступна. Выполните forceUpdate()');
    ui=window.__tm.design.createToolStatus('locale/attribute.js');
    ui.open();
    stopButton=ui.button('Остановить');
    startButton=ui.button('Запустить');startButton.hidden=true;
    exportButton=ui.button('Отчёты');exportButton.hidden=true;exportButton.onclick=exportReport;
    backupButton=ui.button('Снимки');backupButton.hidden=true;backupButton.onclick=exportBackup;
    stopButton.onclick=()=>{window.attributeLocaleSyncerStop=true;stopButton.disabled=true;stopButton.textContent='Остановка…';};
    db=await openDB();
    {
      const unfinished=await parallel(['create_pending','create_verified','publish_pending','pending'],stage=>new Promise((resolve,reject)=>{
        const req=db.transaction('records','readonly').objectStore('records').index('stage').getAllKeys(IDBKeyRange.only(stage));
        req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
      }));
      const keys=unfinished.flat();
      assert(keys.length<=1,'Несколько незавершённых записей. Требуется ручная проверка журнала.');
      const key=keys[0];
      if(key&&localStorage.getItem(pendingKey)){
        const p=JSON.parse(localStorage.getItem(pendingKey));
        assert(equal(key,[p.runId,p.documentId]),'Pending не совпадает с журналом');
      }
      if(key&&!localStorage.getItem(pendingKey)){
        const record=await dbRead('records',key);
        localStorage.setItem(pendingKey,JSON.stringify({runId:record.runId,documentId:record.documentId,action:record.action,stage:record.stage}));
      }
    }
    assert(!localStorage.getItem(journal),'Есть незавершённая запись пилота. Скачайте снимок; не очищайте журнал.');
    const {json}=await request('/content-manager/content-types');
    schemas=Object.fromEntries(json.data.map(s=>[s.uid,s]));
    const attrs=schemas[uid]?.attributes;
    assert(attrs?.name && attrs.label_new?.type==='boolean' && localized(uid) && draftPublish(uid),'Схема Attribute изменилась');
    const business=Object.keys(attrs).filter(f=>!system.has(f));
    relFields=business.filter(f=>attrs[f].type==='relation');
    fields=business.filter(f=>attrs[f].type!=='relation');
    assert(equal([...relFields].sort(),['product','shade','volume','color_variant1C','filtry'].sort())&&relFields.every(f=>schemas[attrs[f].target]?.attributes),'Схема relations Attribute изменилась');
    assert(fields.every(f=>['string','text','richtext','email','integer','biginteger','float','decimal','boolean','enumeration','uid','date','datetime','time','json','blocks','media'].includes(attrs[f].type)), 'Неизвестный тип поля Attribute');
    await recoverPending();
    if(stopped()){report.stage='stopped';return;}
    const config=await audit();
    report.audit=config.summary;report.auditRows=config.rows;
    const verified=await dbRead('runs',controlKey);
    report.control=!verified?.verifiedAt;
    if(report.control){
      const missing=config.plan.filter(r=>r.action==='create_and_publish').slice(0,25);
      const draft=config.plan.filter(r=>r.action==='publish_only').slice(0,25);
      const chosen=new Set([...missing,...draft].map(r=>r.documentId));
      report.plan=[...missing,...draft,...config.plan.filter(r=>!chosen.has(r.documentId))].slice(0,controlLimit);
    }else report.plan=config.plan;
    report.totalCandidates=config.plan.length;
    report.stage='ready';await checkpoint();
    phase='Config готов';render('Только KK; изменения label_new и price допустимы; новые KK без relations. Связанные записи не публикуются.');
    if(stopped()){report.stage='stopped';return;}
    if(!report.plan.length){report.stage='success';report.finalAudit=report.audit;report.finalRows=report.auditRows;return;}
    const accepted=await new Promise(resolve=>{
      startButton.hidden=false;startButton.textContent='Запустить · '+report.plan.length;
      startButton.onclick=()=>resolve(true);
      stopButton.onclick=()=>{window.attributeLocaleSyncerStop=true;resolve(false);};
    });
    startButton.hidden=true;
    if(!accepted){report.stage='cancelled';return;}
    stopButton.onclick=()=>{window.attributeLocaleSyncerStop=true;stopButton.disabled=true;stopButton.textContent='Остановка после текущего предложения…';};
    report.stage='running';phase='Syncer';lane='detail';syncStart=Date.now();
    for(const [i,row] of report.plan.entries()){
      if(stopped()){report.stage='stopped';break;}
      render((i+1)+'/'+report.plan.length+' · '+row.documentId);
      const d=await run(row);
      const result={documentId:d.documentId,action:d.action,status:d.stage,created:d.createHttp===200?1:0,published:d.publishHttp===200?1:0,allowedChanges:d.allowedChanges.length,unpublishedDependencies:d.unpublishedDependencies.length,reason:d.error??''};
      report.results.push(result);
      report.dependencyRows.push(...d.unpublishedDependencies.map(dep=>({attributeDocumentId:row.documentId,...dep})));
      report.allowedChangeRows.push(...d.allowedChanges.map(change=>({documentId:row.documentId,...change})));
      await checkpoint();
      if(d.stage==='blocked'||d.stage==='skipped'){console.warn('[Attribute Locale]',result);continue;}
      if(d.stage!=='success'){report.stage=d.stage;report.error=d.error;break;}
    }
    if(report.stage==='running'){
      if(stopped()){report.stage='stopped';return;}
      phase='Verify';render();
      const final=await audit();
      report.finalAudit=final.summary;report.finalRows=final.rows;
      const map=new Map(final.rows.map(r=>[r.documentId,r]));
      for(const row of report.results.filter(r=>r.status==='success')){
        const item=map.get(row.documentId);
        assert(item&&item.ruStatus!=='missing'&&['published','modified'].includes(item.kkStatus),'Финальный аудит: '+row.documentId);
      }
      if(report.control&&report.results.length===report.plan.length&&report.results.every(r=>r.status==='success')){
        await dbWrite('runs',{runId:controlKey,verifiedAt:new Date().toISOString(),sourceRunId:runId,count:report.results.length});
        report.stage='control_verified';
      }else report.stage=final.plan.length?'partial':'success';
    }
  }catch(e){
    report.stage=e.stopped?'stopped':'error';report.error=e.message;console.error('[Attribute Locale]',e);
  }finally{
    report.finishedAt=new Date().toISOString();
    report.apiPolicy={...window.__tm.api.policy};
    if(db){try{await checkpoint();}catch(e){report.stage='error';report.error='Checkpoint: '+e.message;}}
    console.log('[Attribute Locale]',report.stage,counts(),report.finalAudit);
    if(ui?.dialog.open&&stopButton&&exportButton&&startButton&&backupButton){
      phase='Завершено';render();
      exportButton.hidden=false;startButton.hidden=true;backupButton.hidden=!db&&!localStorage.getItem(journal);
      await new Promise(resolve=>{
        ui.finish(stopButton);
        stopButton.onclick=()=>{ui.close();resolve();};
        ui.dialog.addEventListener('close',resolve,{once:true});
      });
    }
    if(ui?.dialog.open)ui.close();
    if(db)db.close();
    window.attributeLocaleSyncerRunning=false;
  }
  });
})();
