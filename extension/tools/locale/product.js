(async () => {
  'use strict';
  if (!navigator.locks) throw new Error('Web Locks недоступен');
  await navigator.locks.request('tmProductLocaleSyncerPilot', {ifAvailable:true}, async lock => {
  if (!lock) throw new Error('Syncer уже запущен в другой вкладке');
  const uid = 'api::product.product';
  const attributeUid = 'api::attribute.attribute';
  const base = '/content-manager/collection-types';
  const journal = 'tmProductLocalePilotPendingV1';
  const token = localStorage.getItem('jwtToken')?.replace(/^"|"$/g, '');
  const pendingKey = 'tmProductLocalePendingV2';
  const runId = new Date().toISOString();
  const nativeFetch = window.fetch.bind(window);
  const assert = (ok, message) => { if (!ok) throw new Error(message); };
  const block = message => { throw Object.assign(new Error(message), { blocked: true }); };
  assert(token, 'JWT не найден');
  assert(location.hostname === 'strapi.monamie.kz', 'Открой Strapi MonAmie');
  assert(location.pathname.startsWith('/admin'), 'Открой Strapi Admin');
  assert(!window.productLocaleSyncerRunning, 'Syncer уже запущен');
  window.productLocaleSyncerRunning = true;
  window.productLocaleSyncerStop = false;
  const report = window.productLocaleSyncerReport = {
    startedAt: new Date().toISOString(), stage: 'preflight', requests: 0,
    runId, plan: [], results: [], dependencyRows: [], allowedChangeRows: [], recovery: null, benchmark: [], retries: 0, counters: {GET:0,PUT:0,POST:0}, audit: null, finalAudit: null
  };
  const stopped = () => window.productLocaleSyncerStop;
  const system = new Set(['id','documentId','locale','createdAt','updatedAt','createdBy','updatedBy','publishedAt','publishedBy','localizations','status']);
  const stock = v => v === null || typeof v === 'boolean';
  const allowed = (f,a,b) => (f === 'InStock' && stock(a) && stock(b)) || (f === 'bitrix_id' && Number.isInteger(a) && b === null);
  const canonical = v => Array.isArray(v) ? v.map(canonical) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canonical(v[k])])) : v;
  const equal = (a,b) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
  const saveFile = (name, content, type) => {
    const url = URL.createObjectURL(new Blob([content], {type}));
    const a = document.createElement('a'); a.href = url; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  let db, ui, stopButton, startButton, exportButton, backupButton, scan={ru:0,kk:0,ruTotal:0,kkTotal:0}, phase='Config', syncStart=0;
  const adaptive={min:5,start:10,max:40,step:5,growAfterSuccesses:20,minThroughputGainRatio:.03,underperformingLevelsBeforeLock:2};
  function tuningState(){return {current:adaptive.start,bestConcurrency:adaptive.start,bestThroughput:0,underperforming:0,locked:false,stageRequests:0,stageWallMs:0};}
  const tuning={list:tuningState(),detail:tuningState()};
  let lane='list',active=0,cooldown=0,wake=null;
  const queue=[];
  const currentTuning=()=>tuning[lane];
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
    const labels={Config:'Чтение Product RU и KK',Verify:'Финальная проверка',Recovery:'Проверка предыдущей операции','Config готов':'Готово к запуску',Syncer:'Нормализация Product KK'};
    const outcomes={success:'Завершено',partial:'Завершено с исключениями',pending:'Остановлено. Требуется проверка',error:'Ошибка. Подробнее в Console',stopped:'Остановлено',cancelled:'Отменено'};
    ui.phase.textContent=terminal?(outcomes[report.stage]||'Завершено'):(labels[phase]||phase);
    ui.setProgress(processed,planned);
    ui.detail.textContent=phase==='Config готов'
      ? 'К обработке: '+total+' (создание: '+report.audit.missing+', публикация: '+report.audit.draft+')'
      : window.__tmStrapiDesignSystem.formatToolProgress(processed,planned);
    if(terminal){
      const c=counts();
      if(c.errors||c.blocked||c.skipped)ui.detail.textContent+=' · Успешно: '+c.success+' · Исключено: '+(c.blocked+c.skipped)+' · Ошибки: '+c.errors;
    }
    const now=performance.now();
    if(terminal||phase!==lastLogPhase||now-lastLog>=5000){
      console.log('[Product Locale]',phase,message||report.stage,{
        scan:{...scan},audit:report.audit,finalAudit:report.finalAudit,done,total,counts:counts(),
        requests:{...report.counters},retries:report.retries,concurrency:currentTuning().current,
        bestConcurrency:currentTuning().bestConcurrency,bestThroughput:currentTuning().bestThroughput,
        recordsPerMinute:syncStart?done/Math.max(.001,(Date.now()-syncStart)/60000):null,
        recovery:report.recovery,error:report.error
      });
      lastLog=now;lastLogPhase=phase;
    }
  }
  function openDB(){
    return new Promise((resolve,reject)=>{
      const req=indexedDB.open('tmProductLocaleV2',1);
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
    await dbWrite('runs',{...summary,tuning,benchmarkCount:benchmark.length});
  }
  function csv(name,columns,rows){
    const lines=[columns.join(';'),...rows.map(r=>columns.map(k=>'"'+String(r[k]??'').replace(/"/g,'""')+'"').join(';'))];
    saveFile(name,'\uFEFF'+lines.join('\r\n'),'text/csv;charset=utf-8');
  }
  function exportReport(){
    const prefix='product-locale-'+runId.replace(/[:.]/g,'-');
    csv(prefix+'-results.csv',['documentId','action','status','created','published','allowedChanges','unpublishedDependencies','reason'],report.results);
    csv(prefix+'-blocked.csv',['documentId','action','reason'],report.results.filter(r=>['blocked','pending','error'].includes(r.status)));
    csv(prefix+'-dependencies.csv',['productDocumentId','field','target','documentId','locale'],report.dependencyRows);
    csv(prefix+'-benchmark.csv',['phase','lane','wave','concurrency','requests','success','failed','transientFailed','avgMs','wallMs','throughput','stageThroughput','bestConcurrency','bestThroughput','tuningAction','nextConcurrency'],report.benchmark);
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
        saveFile('product-locale-pending-'+p.documentId+'.json',JSON.stringify(record,null,2),'application/json');
      }else if(localStorage.getItem(journal)){
        saveFile('product-locale-pilot-pending.json',localStorage.getItem(journal),'application/json');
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
          saveFile('product-locale-backup-'+requested.replace(/[:.]/g,'-')+'-'+(i/25+1)+'.json',JSON.stringify(records,null,2),'application/json');
        }
      }
    }catch(e){console.warn('[Product Locale]',e);render(e.message);}
  }
  function resetStage(state){state.stageRequests=0;state.stageWallMs=0;}
  function evaluate(state){
    if(state.locked||state.stageRequests<adaptive.growAfterSuccesses||state.stageWallMs<=0)return {action:'',stageThroughput:null};
    const stageThroughput=state.stageRequests/(state.stageWallMs/1000);
    let action='';
    if(!state.bestThroughput||stageThroughput>=state.bestThroughput*(1+adaptive.minThroughputGainRatio)){
      action=state.bestThroughput?'new-best':'baseline';
      state.bestThroughput=stageThroughput;state.bestConcurrency=state.current;state.underperforming=0;
    }else{
      state.underperforming++;
      action='probe-next';
    }
    if(state.underperforming>=adaptive.underperformingLevelsBeforeLock||state.current>=adaptive.max){
      state.current=state.bestConcurrency;state.locked=true;action='lock-best';
    }else state.current=Math.min(adaptive.max,state.current+adaptive.step);
    resetStage(state);
    return {action,stageThroughput};
  }
  function backoff(state,retryMs){
    state.current=Math.max(adaptive.min,Math.floor(state.current/2));
    state.bestConcurrency=state.current;state.bestThroughput=0;state.underperforming=0;state.locked=false;resetStage(state);
    cooldown=Math.max(cooldown,Date.now()+Math.max(1000,retryMs));
  }
  function retryAfter(response){
    const raw=response?.headers?.get('Retry-After');
    const ms=raw?(Number.isFinite(Number(raw))?Number(raw)*1000:Date.parse(raw)-Date.now()):1000;
    return Number.isFinite(ms)?ms:1000;
  }
  function pump(){
    if(active||!queue.length||wake!==null)return;
    wake=setTimeout(()=>{
      wake=null;
      if(active||!queue.length)return;
      if(Date.now()<cooldown){pump();return;}
      void wave();
    },Math.max(0,cooldown-Date.now()));
  }
  async function wave(){
    const state=currentTuning(),configured=state.current,batch=queue.splice(0,configured),started=performance.now(),waveLane=lane,wavePhase=phase;
    active=batch.length;
    const settled=await Promise.all(batch.map(async job=>{
      const start=performance.now();
      try{
        const value=await job.fn(),response=value.response;
        return {job,value,ok:response.ok&&value.json!==null,transient:response.status===429||response.status>=500,retryMs:retryAfter(response),duration:performance.now()-start};
      }catch(error){
        return {job,error,ok:false,transient:true,retryMs:1000,duration:performance.now()-start};
      }
    }));
    const wallMs=Math.max(1,performance.now()-started),success=settled.filter(x=>x.ok).length,failed=batch.length-success,transient=settled.filter(x=>x.transient);
    let evaluation={action:'',stageThroughput:null};
    if(transient.length){backoff(state,Math.max(...transient.map(x=>x.retryMs)));evaluation.action='backoff-transient';}
    else if(failed){resetStage(state);evaluation.action='hold-on-error';}
    else if(!state.locked&&batch.length===configured){state.stageRequests+=success;state.stageWallMs+=wallMs;evaluation=evaluate(state);}
    const entry={phase:wavePhase,lane:waveLane,wave:report.benchmark.length+1,concurrency:batch.length,requests:batch.length,success,failed,transientFailed:transient.length,avgMs:Math.round(settled.reduce((n,x)=>n+x.duration,0)/batch.length),wallMs:Math.round(wallMs),throughput:Number((batch.length/(wallMs/1000)).toFixed(2)),stageThroughput:evaluation.stageThroughput===null?null:Number(evaluation.stageThroughput.toFixed(2)),bestConcurrency:state.bestConcurrency,bestThroughput:state.bestThroughput?Number(state.bestThroughput.toFixed(2)):null,tuningAction:evaluation.action,nextConcurrency:state.current};
    report.benchmark.push(entry);
    if(evaluation.action)console.info('[Product Locale] Adaptive GET',entry);
    active=0;
    for(const x of settled){if(x.error)x.job.reject(x.error);else x.job.resolve(x.value);}
    pump();
  }
  function scheduled(fn){return new Promise((resolve,reject)=>{queue.push({fn,resolve,reject});pump();});}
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
      assert((method==='PUT'&&/^\/content-manager\/collection-types\/api::product\.product\/[a-z0-9]+\?locale=kk$/.test(path))||(method==='POST'&&/^\/content-manager\/collection-types\/api::product\.product\/[a-z0-9]+\/actions\/publish\?locale=kk$/.test(path)),'Запрещённая запись');
      const p=JSON.parse(localStorage.getItem(pendingKey)||'null');
      assert(p?.runId===runId&&path.includes('/'+p.documentId+(method==='PUT'?'?':'/'))&&p.stage===(method==='PUT'?'create_pending':'publish_pending'),'Нет подтверждённого checkpoint');
      assert(active===0&&queue.length===0,'GET ещё выполняются');
    }
    const attempt=async()=>{
      report.requests++;report.counters[method]++;
      let response;
      try{response=await nativeFetch(path,{method,cache:'no-store',credentials:'same-origin',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})});}
      catch(e){throw e;}
      const raw=await response.text();
      let json;try{json=JSON.parse(raw);}catch{json=null;}
      return {response,raw,json};
    };
    for(let n=1;n<=(method==='GET'?3:1);n++){
      let result;
      try{result=method==='GET'?await scheduled(attempt):await attempt();}
      catch(e){if(method!=='GET'||n===3)throw e;report.retries++;continue;}
      const {response,raw,json}=result;
      if(method==='GET'&&(response.status===429||response.status>=500)&&n<3){report.retries++;continue;}
      assert(response.ok,method+' HTTP '+response.status+': '+path+' '+raw.slice(0,400));
      assert(json!==null,method+' HTTP '+response.status+': не JSON '+path);
      return {json,http:response.status};
    }
  }
  async function detail(type,id,locale,status) {
    const {json} = await request(`${base}/${type}/${encodeURIComponent(id)}?locale=${locale}&status=${status}`);
    const d = json.data;
    if (d && typeof d === 'object' && !Array.isArray(d) && Object.keys(d).length === 0) return null;
    assert(d?.documentId === id && d.locale === locale && Number.isInteger(d.id) && (status === 'draft' ? d.publishedAt === null : typeof d.publishedAt === 'string' && !!d.publishedAt), `Неподтверждённая версия ${type}/${id}/${locale}/${status}`);
    return d;
  }
  async function links(type,id,field,locale,status,count) {
    assert(Number.isInteger(count) && count >= 0, `Нет count ${type}/${id}/${field}`);
    const rows = []; let pages = 1;
    if (!count) return rows;
    for (let page=1; page<=pages; page++) {
      const {json} = await request(`/content-manager/relations/${type}/${id}/${field}?locale=${locale}&status=${status}&page=${page}&pageSize=100`);
      const p = json.pagination;
      assert(Array.isArray(json.results) && p?.page === page && p.total === count && Number.isInteger(p.pageCount) && p.pageCount >= 1 && (page === 1 || pages === p.pageCount), `Пагинация ${id}/${field}`);
      pages = p.pageCount;
      for (const r of json.results) {
        assert(Number.isInteger(r.id) && typeof r.documentId === 'string' && r.documentId && r.locale === locale, `Некорректная relation ${id}/${field}`);
        rows.push({id:r.id, documentId:r.documentId, locale:r.locale});
      }
    }
    assert(rows.length === count && new Set(rows.map(r=>r.documentId)).size === count, `Неполные relations ${id}/${field}`);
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
  async function snapshot(id,locale,status) {
    const d = await detail(uid,id,locale,status);
    if (!d) return null;
    assert(Object.keys(d).every(f=>system.has(f) || Object.hasOwn(schemas[uid].attributes,f)), `Неизвестное поле Product ${id}/${locale}/${status}`);
    const relations = Object.fromEntries(await parallel(relFields,async f=>[f,await links(uid,id,f,locale,status,d[f]?.count)]));
    return {data:d, fields:values(d,schemas[uid].attributes,fields), identity:identity(d), relations};
  }
  async function root(id) {
    return Object.fromEntries(await parallel([['ruDraft','ru','draft'],['ruPublished','ru','published'],['kkDraft','kk','draft'],['kkPublished','kk','published']],async ([key,locale,status])=>[key,await snapshot(id,locale,status)]));
  }
  function targetSpecs(r) {
    const map = new Map();
    const add = (type,rel,status) => {
      const s = schemas[type];
      assert(s?.pluginOptions?.i18n?.localized === true && s.options?.draftAndPublish === true, `Непроверенный тип target: ${type}`);
      const spec = {type,id:rel.documentId,locale:rel.locale,status};
      const key = [type,rel.documentId,rel.locale,status].join('|');
      if (!map.has(key)) map.set(key,{...spec,key});
      return key;
    };
    for (const [key,snap] of Object.entries(r)) {
      if (!snap) continue;
      const status = key.endsWith('Published') ? 'published' : 'draft';
      for (const f of relFields) for (const rel of snap.relations[f]) {
        const type = schemas[uid].attributes[f].target;
        add(type,rel,status);
        if (key === 'kkDraft') add(type,rel,'published');
      }
    }
    return [...map.values()];
  }
  const keyFor = (type,rel,status) => [type,rel.documentId,rel.locale,status].join('|');
  async function targets(specs) {
    return Object.fromEntries(await parallel(specs,async s=>{
      const d = await detail(s.type,s.id,s.locale,s.status);
      if (!d) return [s.key,null];
      const attrs = schemas[s.type].attributes;
      const keys = Object.keys(d).filter(f => !system.has(f) && attrs[f] && !(attrs[f].type === 'relation' && attrs[f].target === uid));
      const product = s.type === attributeUid ? await links(s.type,s.id,'product',s.locale,s.status,d.product?.count) : null;
      return [s.key,{identity:identity(d),fields:values(d,attrs,keys),product}];
    }));
  }
  function validateLinks(r,t) {
    for (const [key,snap] of Object.entries(r)) {
      if (!snap) continue;
      const status = key.endsWith('Published') ? 'published' : 'draft';
      for (const f of relFields) for (const rel of snap.relations[f]) {
        const type = schemas[uid].attributes[f].target;
        const target = t[keyFor(type,rel,status)];
        assert(target?.identity.id === rel.id, `Target не подтверждён ${key}/${f}/${rel.documentId}`);
        if (type === attributeUid && f === 'attributes') {
          assert(equal(target.product,[{id:snap.identity.id, documentId:snap.identity.documentId, locale:snap.identity.locale}]), `Обратная связь Attribute.product не совпадает: ${rel.documentId}/${key}`);
        }
      }
    }
  }
  function sameFields(a,b,where,changes,strict=false) {
    assert(a && b, `Нет данных ${where}`);
    for (const f of new Set([...Object.keys(a),...Object.keys(b)])) {
      if (equal(a[f],b[f]) && Object.hasOwn(a,f) === Object.hasOwn(b,f)) continue;
      if (!strict && allowed(f,a[f],b[f])) { changes.push({where,field:f,before:a[f],after:b[f]}); continue; }
      throw new Error(`Integrity ${where}/${f}: ${JSON.stringify(a[f])?.slice(0,160)} → ${JSON.stringify(b[f])?.slice(0,160)}`);
    }
  }
  function sameRoot(a,b,where,changes,strict=false) {
    assert(Boolean(a) === Boolean(b), `Изменилась версия ${where}`);
    if (!a) return;
    assert(equal(a.identity,b.identity), `Изменилась identity ${where}`);
    sameFields(a.fields,b.fields,where,changes,strict);
    for (const f of relFields) assert(equal(sorted(a.relations[f]),sorted(b.relations[f])), `Изменилась relation ${where}/${f}`);
  }
  function protectRU(a,b,changes) {
    sameRoot(a.ruDraft,b.ruDraft,'ruDraft',changes);
    sameRoot(a.ruPublished,b.ruPublished,'ruPublished',changes);
  }
  function brandSliderChanges(key,a,b,newPublished,draft,changes){
    if(!newPublished||!draft||!changes)return false;
    const [type,id,locale,status]=key.split('|');
    if(type!=='api::brand.brand'||locale!=='kk'||status!=='draft')return false;
    if(!draft.relations.brand?.some(r=>r.documentId===id&&r.locale==='kk')||!newPublished.relations.brand?.some(r=>r.documentId===id&&r.locale==='kk'))return false;
    const before=a.dynamic,after=b.dynamic;
    if(!Array.isArray(before)||!Array.isArray(after)||before.length!==after.length)return false;
    const found=[];
    const normalized=after.map((component,i)=>{
      const old=before[i];
      if(old?.__component!=='sections.brand-zone-products-sliders'||component?.__component!==old.__component||!Number.isInteger(old.id)||component.id!==old.id)return component;
      const x=old.products,y=component.products;
      if(!x||!y||!Number.isInteger(x.count)||x.count<0||y.count!==x.count+1||!equal({...x,count:y.count},y))return component;
      found.push({where:key,field:'dynamic['+i+'].products.count',componentId:old.id,before:x.count,after:y.count});
      return {...component,products:{...y,count:x.count}};
    });
    if(!found.length||!equal(a,{...b,dynamic:normalized}))return false;
    changes.push(...found);
    return true;
  }
  function sameTargets(a,b,newPublished=null,draft=null,changes=null) {
    assert(equal(Object.keys(a).sort(),Object.keys(b).sort()), 'Изменился список проверяемых targets');
    const expectedAttributes = new Set((draft?.relations.attributes ?? []).map(x=>keyFor(attributeUid,x,'published')));
    for (const k of Object.keys(a)) {
      if (!a[k] || !b[k]) { assert(a[k] === b[k], `Изменилась доступность target ${k}`); continue; }
      assert(equal(a[k].identity,b[k].identity) && (equal(a[k].fields,b[k].fields) || brandSliderChanges(k,a[k].fields,b[k].fields,newPublished,draft,changes)), `Изменились данные target ${k}`);
      const expected = newPublished && expectedAttributes.has(k) ? [{id:newPublished.identity.id,documentId:newPublished.identity.documentId,locale:'kk'}] : a[k].product;
      assert(equal(expected,b[k].product), `Изменилась обратная связь target ${k}`);
    }
  }
  function guardContent(r,source) {
    for (const [key,s] of Object.entries(r)) {
      if (!s) continue;
      for (const f of fields) {
        const attr = schemas[uid].attributes[f];
        if (['component','dynamiczone'].includes(attr.type) && s.data[f] !== null && !(Array.isArray(s.data[f]) && !s.data[f].length)) block(`Непустой компонент ${key}/${f}`);
        if (attr.required && (s.data[f] === null || s.data[f] === '')) block(`Required ${key}/${f}`);
        if (attr.pluginOptions?.i18n?.localized !== true && key.startsWith('ru') && !equal(s.fields[f],source.fields[f]) && !allowed(f,s.fields[f],source.fields[f])) block(`Общее поле различается ${key}/${f}`);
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
  async function preflight(id,action,expectedRU) {
    const r = await root(id);
    if (r.kkPublished) throw Object.assign(new Error('KK уже Published'),{skipped:true});
    if (!r.ruDraft) block('Нет RU Draft');
    if (r.ruDraft.data.status !== expectedRU) block('Статус RU изменился после Config');
    if (Boolean(r.ruPublished) !== (expectedRU !== 'draft')) block('Наличие RU Published не соответствует статусу');
    if (action === 'create_and_publish' && r.kkDraft) block('KK уже существует, повторить Config');
    if (action === 'publish_only' && (!r.kkDraft || r.kkDraft.data.status !== 'draft')) block('Нет KK Draft без Published');
    guardContent(r,r.kkDraft ?? r.ruDraft);
    const specs = targetSpecs(r), t = await targets(specs);
    validateLinks(r,t);
    for (const rel of r.kkDraft?.relations.attributes ?? []) {
      const target = t[keyFor(attributeUid,rel,'published')];
      if (target?.product?.length) block(`Published Attribute уже связан с Product: ${rel.documentId}`);
    }
    return {r,specs,t};
  }
  function verifyPublished(draft,published,t,changes,deps) {
    assert(published && published.identity.id !== draft.identity.id && published.data.status === 'published', 'KK Published не подтверждена');
    sameFields(draft.fields,published.fields,'kkPublished',changes);
    for (const f of relFields) {
      const expected = [];
      const type = schemas[uid].attributes[f].target;
      for (const rel of draft.relations[f]) {
        const target = t[keyFor(type,rel,'published')];
        if (target === null) { deps.push({field:f,target:type,documentId:rel.documentId,locale:rel.locale}); continue; }
        assert(target, `Не проверен Published target ${rel.documentId}`);
        expected.push({id:target.identity.id,documentId:rel.documentId,locale:rel.locale});
      }
      assert(equal(sorted(expected),sorted(published.relations[f])), `KK Published relation ${f} не соответствует опубликованным targets`);
    }
  }
  async function pending(d,stage,extra={}){
    d.stage=stage;Object.assign(d,extra);
    await persist(d);
    localStorage.setItem(pendingKey,JSON.stringify({runId,documentId:d.documentId,action:d.action,stage}));
  }
  async function run(row) {
    const {documentId:id,action} = row;
    const d = {documentId:id,action,stage:'preflight',allowedChanges:[],unpublishedDependencies:[]};
    assert(!localStorage.getItem(pendingKey)&&!localStorage.getItem(journal),'Есть незавершённая запись');
    let wrote = false;
    try {
      const pre = await preflight(id,action,row.ruStatus);
      d.before = pre;
      let current = pre.r, t = pre.t, specs = pre.specs;
      if (stopped()) { d.stage='stopped'; return d; }
      assert(!localStorage.getItem(pendingKey)&&!localStorage.getItem(journal),'Есть незавершённая запись');
      if (action === 'create_and_publish') {
        const body = payload(current.ruDraft,true);
        await pending(d,'create_pending',{createPayload:body}); wrote = true;
        d.createHttp = (await request(`${base}/${uid}/${id}?locale=kk`,'PUT',body)).http;
        const [after,afterTargets]=await parallel([()=>root(id),()=>targets(specs)],fn=>fn());
        d.afterCreate = {r:after,t:afterTargets};
        protectRU(pre.r,after,d.allowedChanges);
        assert(after.kkDraft && after.kkDraft.data.status === 'draft' && !after.kkPublished, 'KK Draft не создан корректно');
        sameFields(pre.r.ruDraft.fields,after.kkDraft.fields,'newKKDraft',d.allowedChanges);
        assert(relFields.every(f=>after.kkDraft.relations[f].length===0), 'Неожиданные relations при создании KK');
        sameTargets(pre.t,afterTargets);
        validateLinks(after,afterTargets);
        current=after; t=afterTargets;
        await pending(d,'create_verified',{afterCreate:d.afterCreate});
      }
      const fresh=current,freshTargets=t;
      guardContent(fresh,fresh.kkDraft);
      d.beforePublish={r:fresh,t:freshTargets};
      const body = payload(fresh.kkDraft,false);
      await pending(d,'publish_pending',{beforePublish:d.beforePublish,publishPayload:body}); wrote=true;
      d.publishHttp=(await request(`${base}/${uid}/${id}/actions/publish?locale=kk`,'POST',body)).http;
      const [after,afterTargets]=await parallel([()=>root(id),()=>targets(specs)],fn=>fn());
      d.after={r:after,t:afterTargets};
      protectRU(fresh,after,d.allowedChanges);
      sameRoot(fresh.kkDraft,after.kkDraft,'kkDraft',d.allowedChanges);
      verifyPublished(fresh.kkDraft,after.kkPublished,freshTargets,d.allowedChanges,d.unpublishedDependencies);
      sameTargets(freshTargets,afterTargets,after.kkPublished,fresh.kkDraft,d.allowedChanges);
      validateLinks(after,afterTargets);
      d.stage='success';
      await persist(d);
      localStorage.removeItem(pendingKey);
    } catch (e) {
      d.error=e.message;
      d.stage=wrote||localStorage.getItem(pendingKey)?'pending':e.skipped?'skipped':e.blocked?'blocked':'error';
      if (wrote) { try { d.afterError = await root(id); } catch (err) { d.readError=err.message; } }
      await persist(d);
    }
    return d;
  }
  async function recoverPublished(pointer,record){
    assert(record.action==='publish_only'&&['pending','recovered_publish'].includes(record.stage)&&record.publishHttp===200&&record.beforePublish?.r&&record.beforePublish?.t&&record.after?.r&&record.after?.t&&record.before?.specs,'Не подтверждена завершённая публикация');
    assert(/^Изменились данные target api::brand\.brand\|[a-z0-9]+\|kk\|draft$/.test(record.error||''),'Причина pending требует ручной проверки');
    const before=record.beforePublish,saved=record.after,specs=record.before.specs,changes=[],deps=[];
    assert(!before.r.kkPublished&&before.r.kkDraft?.data.status==='draft'&&saved.r.kkPublished,'Не подтверждены исходная и опубликованная версии KK');
    assert(equal(record.before.r,before.r)&&equal(record.before.t,before.t)&&equal(targetSpecs(before.r),specs),'Исходный снимок не соответствует pending');
    const verify=(r,t,allowedChanges,dependencies)=>{
      protectRU(before.r,r,allowedChanges);
      sameRoot(before.r.kkDraft,r.kkDraft,'kkDraft',allowedChanges);
      verifyPublished(before.r.kkDraft,r.kkPublished,before.t,allowedChanges,dependencies);
      sameTargets(before.t,t,r.kkPublished,before.r.kkDraft,allowedChanges);
      validateLinks(r,t);
    };
    verify(saved.r,saved.t,changes,deps);
    assert(changes.some(c=>c.field.endsWith('.products.count')&&c.where.startsWith('api::brand.brand|')),'Изменение слайдера не подтверждено');
    phase='Recovery';lane='detail';render(pointer.documentId);
    const [live,liveTargets]=await parallel([()=>root(pointer.documentId),()=>targets(specs)],fn=>fn());
    const liveChanges=[],liveDeps=[];
    verify(live,liveTargets,liveChanges,liveDeps);
    for(const key of ['ruDraft','ruPublished','kkDraft','kkPublished'])sameRoot(saved.r[key],live[key],'recovery/'+key,liveChanges);
    sameTargets(saved.t,liveTargets);
    assert(equal(deps,liveDeps),'Изменились зависимости после публикации');
    assert(!stopped(),'Recovery остановлено; журнал сохранён');
    const recovery={documentId:pointer.documentId,previousRunId:pointer.runId,stage:'verified_publish',verifiedAt:new Date().toISOString(),allowedChanges:changes,liveAllowedChanges:liveChanges,unpublishedDependencies:deps};
    await dbWrite('records',{...record,stage:'recovered_publish',recovery:{...recovery,live:{r:live,t:liveTargets}}});
    localStorage.removeItem(pendingKey);
    report.recovery=recovery;
    report.allowedChangeRows.push(...changes.map(c=>({documentId:pointer.documentId,...c})));
    report.dependencyRows.push(...deps.map(dep=>({productDocumentId:pointer.documentId,...dep})));
    console.info('[Product Locale] Published pending verified; no PUT/POST',recovery);
    phase='Config';lane='list';
  }
  async function recoverPending(){
    const raw=localStorage.getItem(pendingKey);
    if(!raw)return;
    const pointer=JSON.parse(raw);
    const record=await dbRead('records',[pointer.runId,pointer.documentId]);
    assert(record&&record.runId===pointer.runId&&record.documentId===pointer.documentId&&pointer.action===record.action,'Не подтверждён pending');
    if(pointer.stage==='publish_pending'){
      await recoverPublished(pointer,record);
      return;
    }
    assert(record.action==='create_and_publish','Не подтверждён этап создания');
    assert(['create_pending','create_verified'].includes(pointer.stage)&&['pending','create_verified','recovered_create'].includes(record.stage)&&record.createHttp===200&&record.before?.r&&record.afterCreate?.r&&!record.beforePublish&&!record.publishPayload&&!record.publishHttp,'Автоматическое recovery возможно только после подтверждённого PUT без попытки Publish');
    assert(['create_verified','recovered_create'].includes(record.stage)||/^Integrity ruDraft\/InStock:/.test(record.error||''),'Причина pending требует ручной проверки');
    phase='Recovery';lane='detail';render(pointer.documentId);
    const before=record.before,created=record.afterCreate,changes=[];
    const verifyCreate=(r,t,where)=>{
      assert(!before.r.kkDraft&&!before.r.kkPublished&&r.kkDraft&&r.kkDraft.data.status==='draft'&&!r.kkPublished,'Не подтверждена созданная KK Draft '+where);
      protectRU(before.r,r,changes);
      sameFields(before.r.ruDraft.fields,r.kkDraft.fields,where+'/newKKDraft',changes);
      assert(relFields.every(f=>r.kkDraft.relations[f].length===0),'Неожиданные relations '+where);
      sameTargets(before.t,t);validateLinks(r,t);
      guardContent(r,r.kkDraft);
    };
    verifyCreate(created.r,created.t,'saved');
    assert(equal(targetSpecs(created.r),before.specs),'Изменились specs после PUT');
    const [live,liveTargets]=await parallel([()=>root(pointer.documentId),()=>targets(before.specs)],fn=>fn());
    verifyCreate(live,liveTargets,'live');
    for(const key of ['ruDraft','ruPublished','kkDraft','kkPublished'])sameRoot(created.r[key],live[key],'recovery/'+key,changes);
    sameTargets(created.t,liveTargets);
    assert(!stopped(),'Recovery остановлено; журнал сохранён');
    const recovery={documentId:pointer.documentId,previousRunId:pointer.runId,stage:'verified_create',verifiedAt:new Date().toISOString(),allowedChanges:changes};
    await dbWrite('records',{...record,stage:'recovered_create',recovery:{...recovery,live:{r:live,t:liveTargets}}});
    localStorage.removeItem(pendingKey);
    report.recovery=recovery;
    console.info('[Product Locale] Pending verified; no PUT/POST',recovery);
    phase='Config';lane='list';
  }
  async function list(locale){
    const map=new Map();
    let total=null,pages=null,lastId=0;
    const read=async page=>{
      const params=new URLSearchParams({locale,status:'draft',page:String(page),pageSize:'100',sort:'id:ASC'});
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
    consume(await read(1),1);
    for(let p=2;p<=pages;){
      if(stopped())throw Object.assign(new Error('Остановлено'),{stopped:true});
      const batch=Array.from({length:Math.min(currentTuning().current,pages-p+1)},(_,i)=>p+i);
      p+=batch.length;
      const results=await parallel(batch,read);
      results.forEach((r,i)=>consume(r,batch[i]));
    }
    assert(map.size===total,'Неполная выгрузка '+locale);
    return map;
  }
  async function audit(){
    assert(!active&&!queue.length,'Нельзя менять режим чтения при активных GET');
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
    assert(window.__tmStrapiDesignSystem?.createToolStatus&&window.__tmStrapiDesignSystem?.formatToolProgress,'Design System недоступна. Выполните forceUpdate()');
    ui=window.__tmStrapiDesignSystem.createToolStatus('locale/product.js');
    ui.open();
    stopButton=ui.button('Остановить');
    startButton=ui.button('Запустить');startButton.hidden=true;
    exportButton=ui.button('Отчёты');exportButton.hidden=true;exportButton.onclick=exportReport;
    backupButton=ui.button('Снимки');backupButton.hidden=true;backupButton.onclick=exportBackup;
    stopButton.onclick=()=>{window.productLocaleSyncerStop=true;stopButton.disabled=true;stopButton.textContent='Остановка…';};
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
    assert(attrs?.name && attrs?.attributes?.target===attributeUid && attrs.attributes.mappedBy==='product','Схема Product изменилась');
    const business=Object.keys(attrs).filter(f=>!system.has(f));
    relFields=business.filter(f=>attrs[f].type==='relation');
    fields=business.filter(f=>attrs[f].type!=='relation');
    assert(fields.every(f=>['string','text','richtext','integer','biginteger','float','decimal','boolean','enumeration','uid','date','datetime','time','json','media','component','dynamiczone'].includes(attrs[f].type)), 'Неизвестный тип поля Product');
    await recoverPending();
    if(stopped()){report.stage='stopped';return;}
    const config=await audit();
    report.audit=config.summary;report.auditRows=config.rows;report.plan=config.plan;
    report.stage='ready';await checkpoint();
    phase='Config готов';render('Проверьте объём. Только KK; bitrix_id может обнулиться, InStock может измениться. Связанные записи не публикуются.');
    if(stopped()){report.stage='stopped';return;}
    if(!report.plan.length){report.stage='success';report.finalAudit=report.audit;report.finalRows=report.auditRows;return;}
    const accepted=await new Promise(resolve=>{
      startButton.hidden=false;startButton.textContent='Запустить · '+report.plan.length;
      startButton.onclick=()=>resolve(true);
      stopButton.onclick=()=>{window.productLocaleSyncerStop=true;resolve(false);};
    });
    startButton.hidden=true;
    if(!accepted){report.stage='cancelled';return;}
    stopButton.onclick=()=>{window.productLocaleSyncerStop=true;stopButton.disabled=true;stopButton.textContent='Остановка после текущего товара…';};
    report.stage='running';phase='Syncer';lane='detail';syncStart=Date.now();
    for(const [i,row] of report.plan.entries()){
      if(stopped()){report.stage='stopped';break;}
      render((i+1)+'/'+report.plan.length+' · '+row.documentId);
      const d=await run(row);
      const result={documentId:d.documentId,action:d.action,status:d.stage,created:d.createHttp===200?1:0,published:d.publishHttp===200?1:0,allowedChanges:d.allowedChanges.length,unpublishedDependencies:d.unpublishedDependencies.length,reason:d.error??''};
      report.results.push(result);
      report.dependencyRows.push(...d.unpublishedDependencies.map(dep=>({productDocumentId:row.documentId,...dep})));
      report.allowedChangeRows.push(...d.allowedChanges.map(change=>({documentId:row.documentId,...change})));
      await checkpoint();
      if(d.stage==='blocked'||d.stage==='skipped'){console.warn('[Product Locale]',result);continue;}
      if(d.stage!=='success'){report.stage=d.stage;report.error=d.error;break;}
    }
    if(report.stage==='running'){
      phase='Verify';render();
      const final=await audit();
      report.finalAudit=final.summary;report.finalRows=final.rows;
      const map=new Map(final.rows.map(r=>[r.documentId,r]));
      for(const row of report.results.filter(r=>r.status==='success')){
        const item=map.get(row.documentId);
        assert(item&&item.ruStatus!=='missing'&&['published','modified'].includes(item.kkStatus),'Финальный аудит: '+row.documentId);
      }
      report.stage=final.plan.length?'partial':'success';
    }
  }catch(e){
    report.stage=e.stopped?'stopped':'error';report.error=e.message;console.error('[Product Locale]',e);
  }finally{
    report.finishedAt=new Date().toISOString();
    report.adaptive={...adaptive,states:tuning};
    if(db){try{await checkpoint();}catch(e){report.stage='error';report.error='Checkpoint: '+e.message;}}
    console.log('[Product Locale]',report.stage,counts(),report.finalAudit);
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
    window.productLocaleSyncerRunning=false;
  }
  });
})();
