navigator.locks.request('tmProductLocaleSyncerPilot', {ifAvailable:true}, async lock => {
  if (!lock) throw new Error('Syncer уже запущен в другой вкладке');
  const uid = 'api::product.product';
  const attributeUid = 'api::attribute.attribute';
  const base = '/content-manager/collection-types';
  const journal = 'tmProductLocalePilotPendingV1';
  const token = localStorage.getItem('jwtToken')?.replace(/^"|"$/g, '');
  const limit = 25;
  const mediaQuota = 5;
  const statusQuota = 5;
  const mediaScanLimit = 250;
  const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
  const assert = (ok, message) => { if (!ok) throw new Error(message); };
  const block = message => { throw Object.assign(new Error(message), { blocked: true }); };
  assert(token, 'JWT не найден');
  assert(location.hostname === 'strapi.monamie.kz', 'Открой Strapi MonAmie');
  assert(!localStorage.getItem(journal), `Есть незавершённая запись: ${journal}. Нужна проверка, не очищай журнал.`);
  assert(!window.productLocaleSyncerRunning, 'Syncer уже запущен');
  window.productLocaleSyncerRunning = true;
  window.productLocaleSyncerStop = false;
  const report = window.productLocaleSyncerReport = {
    startedAt: new Date().toISOString(), stage: 'preflight', requests: 0,
    plan: [], results: [], details: [], preflight: []
  };
  const stopped = () => window.productLocaleSyncerStop;
  const system = new Set(['id','documentId','locale','createdAt','updatedAt','createdBy','updatedBy','publishedAt','publishedBy','localizations','status']);
  const allowed = (f,a,b) => (f === 'InStock' && a === null && b === false) || (f === 'bitrix_id' && Number.isInteger(a) && b === null);
  const canonical = v => Array.isArray(v) ? v.map(canonical) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canonical(v[k])])) : v;
  const equal = (a,b) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
  const saveFile = (name, content, type) => {
    const url = URL.createObjectURL(new Blob([content], {type}));
    const a = document.createElement('a'); a.href = url; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const file = () => new Promise((resolve,reject) => {
    const input = document.createElement('input'); input.type = 'file'; input.accept = '.csv';
    input.onchange = () => resolve(input.files[0]); input.oncancel = () => reject(new Error('Файл не выбран')); input.click();
  });
  let schemas, fields, relFields;
  async function request(path, method = 'GET', body) {
    report.requests++;
    const response = await fetch(path, {method, cache:'no-store', headers:{Authorization:`Bearer ${token}`, 'Content-Type':'application/json'}, ...(body === undefined ? {} : {body:JSON.stringify(body)})});
    const text = await response.text();
    let json;
    try { json = JSON.parse(text); } catch { throw new Error(`${method} HTTP ${response.status}: не JSON ${path}`); }
    assert(response.ok, `${method} HTTP ${response.status}: ${path} ${text.slice(0,400)}`);
    return {json, http:response.status};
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
    const relations = {};
    for (const f of relFields) relations[f] = await links(uid,id,f,locale,status,d[f]?.count);
    return {data:d, fields:values(d,schemas[uid].attributes,fields), identity:identity(d), relations};
  }
  async function root(id) {
    const out = {};
    for (const [key,locale,status] of [['ruDraft','ru','draft'],['ruPublished','ru','published'],['kkDraft','kk','draft'],['kkPublished','kk','published']]) out[key] = await snapshot(id,locale,status);
    return out;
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
    const out = {};
    for (const s of specs) {
      const d = await detail(s.type,s.id,s.locale,s.status);
      if (!d) { out[s.key] = null; continue; }
      const attrs = schemas[s.type].attributes;
      const keys = Object.keys(d).filter(f => !system.has(f) && attrs[f] && !(attrs[f].type === 'relation' && attrs[f].target === uid));
      const product = s.type === attributeUid ? await links(s.type,s.id,'product',s.locale,s.status,d.product?.count) : null;
      out[s.key] = {identity:identity(d), fields:values(d,attrs,keys), product};
    }
    return out;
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
  function sameTargets(a,b,newPublished=null,draft=null) {
    assert(equal(Object.keys(a).sort(),Object.keys(b).sort()), 'Изменился список проверяемых targets');
    const expectedAttributes = new Set((draft?.relations.attributes ?? []).map(x=>keyFor(attributeUid,x,'published')));
    for (const k of Object.keys(a)) {
      if (!a[k] || !b[k]) { assert(a[k] === b[k], `Изменилась доступность target ${k}`); continue; }
      assert(equal(a[k].identity,b[k].identity) && equal(a[k].fields,b[k].fields), `Изменились данные target ${k}`);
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
    if (!r.ruDraft) block('Нет RU Draft');
    if (r.ruDraft.data.status !== expectedRU) block('Статус RU изменился после Config');
    if (Boolean(r.ruPublished) !== (expectedRU !== 'draft')) block('Наличие RU Published не соответствует статусу');
    if (r.kkPublished) block('KK уже Published');
    if (action === 'create_and_publish' && r.kkDraft) block('KK уже существует');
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
  function pending(d,stage,extra={}) {
    d.stage = stage;
    localStorage.setItem(journal, JSON.stringify({documentId:d.documentId,action:d.action,stage,before:d.before,allowedChanges:d.allowedChanges,...extra}));
  }
  async function run(row) {
    const {documentId:id,action} = row;
    const d = {documentId:id,action,stage:'preflight',allowedChanges:[],unpublishedDependencies:[]};
    report.details.push(d);
    let wrote = false;
    try {
      const pre = await preflight(id,action,row.ruStatus);
      d.before = pre;
      let current = pre.r, t = pre.t, specs = pre.specs;
      if (stopped()) { d.stage='stopped'; return d; }
      assert(!localStorage.getItem(journal), 'Есть незавершённая запись');
      if (action === 'create_and_publish') {
        const body = payload(current.ruDraft,true);
        pending(d,'create_pending',{payload:body}); wrote = true;
        d.createHttp = (await request(`${base}/${uid}/${id}?locale=kk`,'PUT',body)).http;
        const after = await root(id);
        const afterTargets = await targets(specs);
        d.afterCreate = {r:after,t:afterTargets};
        protectRU(pre.r,after,d.allowedChanges);
        assert(after.kkDraft && after.kkDraft.data.status === 'draft' && !after.kkPublished, 'KK Draft не создан корректно');
        sameFields(pre.r.ruDraft.fields,after.kkDraft.fields,'newKKDraft',d.allowedChanges);
        assert(relFields.every(f=>after.kkDraft.relations[f].length===0), 'Неожиданные relations при создании KK');
        sameTargets(pre.t,afterTargets);
        validateLinks(after,afterTargets);
        current=after; t=afterTargets;
        pending(d,'create_verified',{afterCreate:d.afterCreate});
      }
      const fresh = await root(id);
      const freshTargets = await targets(specs);
      for (const k of Object.keys(current)) sameRoot(current[k],fresh[k],`beforePublish/${k}`,d.allowedChanges,true);
      sameTargets(t,freshTargets);
      guardContent(fresh,fresh.kkDraft);
      d.beforePublish = {r:fresh,t:freshTargets};
      const body = payload(fresh.kkDraft,false);
      pending(d,'publish_pending',{beforePublish:d.beforePublish,payload:body}); wrote=true;
      d.publishHttp=(await request(`${base}/${uid}/${id}/actions/publish?locale=kk`,'POST',body)).http;
      const after=await root(id), afterTargets=await targets(specs);
      d.after={r:after,t:afterTargets};
      protectRU(fresh,after,d.allowedChanges);
      sameRoot(fresh.kkDraft,after.kkDraft,'kkDraft',d.allowedChanges);
      verifyPublished(fresh.kkDraft,after.kkPublished,freshTargets,d.allowedChanges,d.unpublishedDependencies);
      sameTargets(freshTargets,afterTargets,after.kkPublished,fresh.kkDraft);
      validateLinks(after,afterTargets);
      d.stage='success';
      localStorage.removeItem(journal);
    } catch (e) {
      d.error=e.message;
      d.stage=wrote ? 'pending' : e.blocked ? 'blocked' : 'error';
      if (wrote) { try { d.afterError = await root(id); } catch (err) { d.readError=err.message; } }
    }
    return d;
  }
  try {
    const csv = (await (await file()).text()).replace(/^\uFEFF/,'').trim().split(/\r?\n/);
    const split = s => s.split(';').map(v=>v.trim().replace(/^"|"$/g,''));
    const head=split(csv.shift());
    assert(equal(head,['documentId','ruStatus','kkStatus','action']), 'Нужен product-locale-audit.csv');
    const rows=csv.filter(Boolean).map(line=>Object.fromEntries(split(line).map((v,i)=>[head[i],v])));
    assert(rows.every(r=>/^[a-z0-9]+$/.test(r.documentId)) && new Set(rows.map(r=>r.documentId)).size===rows.length,'Некорректные documentId или дубли');
    const {json}=await request('/content-manager/content-types');
    schemas=Object.fromEntries(json.data.map(s=>[s.uid,s]));
    const attrs=schemas[uid]?.attributes;
    assert(attrs?.name && attrs?.attributes?.target===attributeUid && attrs.attributes.mappedBy==='product','Схема Product изменилась');
    const business=Object.keys(attrs).filter(f=>!system.has(f));
    relFields=business.filter(f=>attrs[f].type==='relation');
    fields=business.filter(f=>attrs[f].type!=='relation');
    assert(fields.every(f=>['string','text','richtext','integer','biginteger','float','decimal','boolean','enumeration','uid','date','datetime','time','json','media','component','dynamiczone'].includes(attrs[f].type)), 'Неизвестный тип поля Product');
    const selectedIds = new Set();
    const rejectedIds = new Set();
    const mediaFields = fields.filter(f=>attrs[f].type==='media');
    const hasMedia = d => mediaFields.some(f=>Array.isArray(d[f]) ? d[f].length>0 : d[f]!==null && d[f]!==undefined);
    const eligible = rows.filter(r=>['create_and_publish','publish_only'].includes(r.action) && ['published','modified','draft'].includes(r.ruStatus));
    async function select(row,requireMedia=false) {
      if (stopped() || selectedIds.has(row.documentId) || rejectedIds.has(row.documentId)) return false;
      try {
        if (requireMedia) {
          const source=await detail(uid,row.documentId,row.action==='create_and_publish'?'ru':'kk','draft');
          if (!source || !hasMedia(source)) return false;
        }
        const p=await preflight(row.documentId,row.action,row.ruStatus);
        const source=p.r.kkDraft ?? p.r.ruDraft;
        const media=hasMedia(source.data);
        if (requireMedia && !media) return false;
        const relations=Object.values(source.relations).reduce((n,links)=>n+links.length,0);
        report.plan.push({...row,media,relations,ruPublished:!!p.r.ruPublished});
        selectedIds.add(row.documentId);
        console.log('PLAN',report.plan.length,row.action,row.ruStatus,row.documentId,{media,relations});
        return true;
      } catch(e) {
        if (!e.blocked) throw e;
        rejectedIds.add(row.documentId);
        report.preflight.push({...row,reason:e.message});
        console.warn('SKIP',row.documentId,e.message);
        return false;
      } finally { await pause(100); }
    }
    for (const action of ['create_and_publish','publish_only']) {
      const candidates=eligible.filter(r=>r.action===action);
      const count=()=>report.plan.filter(r=>r.action===action).length;
      for (const status of ['draft','modified']) {
        let selected=0;
        for (const row of candidates.filter(r=>r.ruStatus===status)) {
          if (selected>=statusQuota || count()>=limit || stopped()) break;
          if (await select(row)) selected++;
        }
      }
      let scanned=0;
      const mediaCount=()=>report.plan.filter(r=>r.action===action && r.media).length;
      for (const row of candidates.filter(r=>r.ruStatus==='published')) {
        if (mediaCount()>=mediaQuota || scanned>=mediaScanLimit || count()>=limit || stopped()) break;
        if (selectedIds.has(row.documentId) || rejectedIds.has(row.documentId)) continue;
        scanned++;
        if (scanned%25===0) console.log('MEDIA SCAN',action,scanned,mediaScanLimit);
        await select(row,true);
      }
      for (const row of candidates) {
        if (count()>=limit || stopped()) break;
        await select(row);
      }
      assert(stopped() || count()===limit, `Не найдено ${limit} безопасных кандидатов ${action}`);
    }
    if (stopped()) { report.stage='stopped'; return; }
    report.coverage=Object.fromEntries(['create_and_publish','publish_only'].map(action=>{
      const batch=report.plan.filter(r=>r.action===action);
      return [action,{total:batch.length,media:batch.filter(r=>r.media).length,relations:batch.filter(r=>r.relations>0).length,ruDraft:batch.filter(r=>r.ruStatus==='draft').length,ruModified:batch.filter(r=>r.ruStatus==='modified').length,ruPublished:batch.filter(r=>r.ruStatus==='published').length}];
    }));
    console.table(report.plan);
    console.table(report.coverage);
    const summary=Object.entries(report.coverage).map(([action,c])=>`${action}: ${c.total}, Media: ${c.media}, RU Draft: ${c.ruDraft}, RU Modified: ${c.ruModified}`).join('\n');
    if (!confirm(`Публиковать ${report.plan.length} Product KK?\n${summary}\nAttribute не изменяем.\nНепустые компоненты исключены.`)) { report.stage='cancelled'; return; }
    report.stage='running';
    for (const [i,row] of report.plan.entries()) {
      if (stopped()) { report.stage='stopped'; break; }
      console.log(`START ${i+1}/${report.plan.length}`,row.documentId,row.action);
      const d=await run(row);
      const result={documentId:d.documentId,action:d.action,status:d.stage,created:d.createHttp===200?1:0,published:d.publishHttp===200?1:0,allowedChanges:d.allowedChanges.length,unpublishedDependencies:d.unpublishedDependencies.length,reason:d.error??''};
      report.results.push(result);
      console.table([result]);
      if (d.stage!=='success') { report.stage=d.stage; console.error('STOP',d.error ?? d.stage); break; }
      await pause(350);
    }
    if (report.stage==='running') report.stage=report.results.length===report.plan.length?'success':'stopped';
  } catch(e) { report.stage='error'; report.error=e.message; console.error('STOP',e.message); }
  finally {
    report.finishedAt=new Date().toISOString();
    const columns=['documentId','action','status','created','published','allowedChanges','unpublishedDependencies','reason'];
    const lines=[columns.join(';'),...report.results.map(r=>columns.map(k=>'"'+String(r[k]??'').replace(/"/g,'""')+'"').join(';'))];
    saveFile('product-locale-syncer-50-results.csv','\uFEFF'+lines.join('\r\n'),'text/csv;charset=utf-8');
    saveFile('product-locale-syncer-50-report.json',JSON.stringify(report,null,2),'application/json');
    console.table(report.results);
    console.log('SYNCER',report.stage,{planned:report.plan.length,processed:report.results.length,requests:report.requests,error:report.error,pending:!!localStorage.getItem(journal)});
    window.productLocaleSyncerRunning=false;
  }
});
