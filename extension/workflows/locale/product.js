(async () => {
  'use strict';
  const api = window.__tm.api;
  const ui = window.__tm.design.createToolProgress('locale/product.js');
  const base = '/content-manager/collection-types/api::product.product';
  const report = {status:'running', requests:0, ru:0, kk:0, skipped:0, created:0, published:0, failed:0, pending:0, plan:[], results:[], orphans:[]};
  window.productLocaleSyncerReport = report;
  const started = performance.now();
  const options = {onAttempt: () => report.requests++};
  const ensure = (ok, message) => { if (!ok) throw Error(message); };
  const guard = () => ensure(!ui.st.stop, 'Остановлено');
  const unwrap = v => v?.data ?? v;
  const valid = v => typeof v === 'string' && /^[a-zA-Z0-9]+$/.test(v);
  const url = (id, locale, suffix = '') => base + '/' + encodeURIComponent(id) + suffix + '?locale=' + locale;
  async function scan(locale) {
    const rows = new Map();
    let total, pages, prev = 0;
    for (let page = 1; pages === undefined || page <= pages; page++) {
      guard();
      const q = new URLSearchParams({locale,status:'draft',page,pageSize:1000,sort:'id:ASC',populate:'false'});
      ['id','documentId','locale','publishedAt','updatedAt'].forEach((f,i) => q.set('fields['+i+']',f));
      const data = await api.get(base+'?'+q, options);
      const p = api.pageInfo(data,page,1000);
      if (pages === undefined) {
        total = p.total; pages = p.pageCount;
        ui.phase('Конфигурация: '+locale,Math.max(1,pages));
      }
      ensure(total === p.total && pages === p.pageCount,'Изменилась выборка '+locale);
      for (const row of p.rows) {
        ensure(valid(row.documentId) && row.locale === locale && row.publishedAt === null &&
          Number.isSafeInteger(row.id) && row.id > prev && !rows.has(row.documentId) &&
          ['draft','published','modified'].includes(row.status),'Некорректная запись '+locale);
        prev = row.id; rows.set(row.documentId,row.status);
      }
      ui.step();
    }
    guard(); ensure(rows.size === total,'Неполная выборка '+locale);
    return rows;
  }
  async function schema() {
    const {data} = await api.get('/content-manager/init',options);
    const root = data.contentTypes.find(x => x.uid === 'api::product.product');
    ensure(root?.attributes?.name,'Схема Product недоступна');
    return {root,components:new Map(data.components.map(x => [x.uid,x]))};
  }
  function fill(source,schema,components) {
    const body = {};
    for (const [key,def] of Object.entries(schema.attributes)) {
      if (['id','documentId','locale','createdAt','updatedAt','createdBy','updatedBy','publishedAt','publishedBy','localizations','status','strapi_stage','strapi_assignee'].includes(key) || ['relation','password'].includes(def.type)) continue;
      ensure(Object.hasOwn(source,key),'Не прочитано поле '+key);
      const value = source[key];
      const component = (uid,row) => {
        const schema = components.get(uid);
        ensure(schema?.attributes,'Не найдена схема '+uid);
        return fill(row,schema,components);
      };
      if (def.type === 'component') {
        body[key] = def.repeatable ? (value ?? []).map(row => component(def.component,row)) : value == null ? null : component(def.component,value);
      } else if (def.type === 'dynamiczone') {
        body[key] = (value ?? []).map(row => ({...component(row.__component,row),__component:row.__component}));
      } else if (def.type === 'media') {
        const id = row => { ensure(Number.isSafeInteger(row?.id),'Некорректный Media'); return row.id; };
        body[key] = value == null ? null : Array.isArray(value) ? value.map(id) : id(value);
      } else body[key] = value;
    }
    return body;
  }
  function verify(data,id,published) {
    const row = unwrap(data);
    ensure(row?.documentId === id && row.locale === 'kk' && Number.isSafeInteger(row.id) && row.id > 0 &&
      (published ? typeof row.publishedAt === 'string' && !!row.publishedAt : row.publishedAt === null),
      'Ответ API не подтверждает '+(published?'Publish':'Save'));
  }
  async function process(plan,fields) {
    const id = plan.documentId;
    const result = {...plan,created:false,published:false,stage:'read',error:''};
    try {
      if (plan.action === 'create_and_publish') {
        const source = unwrap(await api.get(url(id,'ru')+'&status=draft',options));
        ensure(source?.documentId === id && source.locale === 'ru' && source.publishedAt === null,'Некорректный RU Draft');
        const body = fill(source,fields.root,fields.components);
        if (ui.st.stop) return {...result,stage:'stopped'};
        result.stage = 'create';
        verify(await api.request(url(id,'kk'),{method:'PUT',body:JSON.stringify(body)},options),id,false);
        result.created = true;
      }
      if (ui.st.stop) return {...result,stage:'stopped'};
      result.stage = 'publish';
      verify(await api.post(url(id,'kk','/actions/publish'),{},options),id,true);
      result.published = true; result.stage = 'success';
    } catch (error) { result.error = error.message || String(error); }
    return result;
  }
  function download(name,headers,rows) {
    if (!rows.length) return;
    const quote = v => '"'+String(v ?? '').replace(/"/g,'""')+'"';
    const csv = [headers.join(';'),...rows.map(r => headers.map(k => quote(r[k])).join(';'))].join('\r\n');
    const href = URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));
    const a = Object.assign(document.createElement('a'),{href,download:name});
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(href),1000);
  }
  try {
    ui.phase('Конфигурация',1);
    const ru = await scan('ru'), kk = await scan('kk');
    report.ru = ru.size; report.kk = kk.size;
    for (const [documentId,status] of kk) if (!ru.has(documentId)) report.orphans.push({documentId,status});
    for (const documentId of ru.keys()) {
      const status = kk.get(documentId);
      if (!status || status === 'draft') report.plan.push({documentId,action:status?'publish_only':'create_and_publish'});
      else report.skipped++;
    }
    report.pending = report.plan.length;
    const fields = report.plan.some(r => r.action === 'create_and_publish') ? await schema() : [];
    guard();
    if (report.plan.length) {
      ui.phase('Создание / Публикация',report.plan.length);
      for (const plan of report.plan) {
        if (ui.st.stop) break;
        const result = await process(plan,fields);
        report.results.push(result);
        if (result.created) report.created++;
        if (result.stage === 'stopped') break;
        report.pending--;
        if (result.published) report.published++;
        else { report.failed++; ui.st.failed++; }
        ui.step();
      }
    }
    ui.phase('Отчёт',1);
    download('productLocale-errors.csv',['documentId','action','stage','created','error'],report.results.filter(r => r.error));
    download('productLocale-orphans.csv',['documentId','status'],report.orphans);
    report.status = ui.st.stop ? 'stopped' : report.failed ? 'completed-with-issues' : report.plan.length ? 'completed' : 'no-changes';
    ui.step();
    ui.finish(ui.st.stop?'Остановлено':report.failed?'Завершено с ошибками':report.plan.length?'Завершено':'Изменений нет');
  } catch (error) {
    report.status = ui.st.stop?'stopped':'error'; report.error = error.message;
    if (!ui.st.stop) ui.st.failed++;
    ui.finish(ui.st.stop?'Остановлено':'Ошибка: '+error.message);
    console.error(error);
  } finally {
    report.elapsedMs = Math.round(performance.now()-started);
    console.log('[Product Locale]',report);
    if (!ui.finished) ui.finish('Завершено');
  }
})();
