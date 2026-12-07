(async () => {
  'use strict';
  function createCleanup(request, locale) {
  const uid = 'home.product-slider';
  const url = '/content-manager/single-types/api::home-page.home-page?status=draft&locale=' + locale;
  const known = new Set(['home.main-banners','home.highlights-slider','home.product-slider','home.promotion-banners-slider','home.brand-zone-slider','home.gift-cards-slider','home.useful-information-slider','home.product-grid']);
  const clone = v => JSON.parse(JSON.stringify(v));
  const stable = v => JSON.stringify(v, (_, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(k => [k,x[k]])) : x);
  const ids = items => items.map(p => p.id);
  const identity = p => p && Number.isInteger(p.id) && p.id > 0 && typeof p.documentId === 'string' && p.documentId.length > 0;
  const validate = (items, label) => {
    if (!Array.isArray(items) || items.some(p => !identity(p) || p.locale !== locale || (p.publishedAt !== null && typeof p.publishedAt !== 'string')) || new Set(ids(items)).size !== items.length) throw Error('Некорректные связи: ' + label);
  };
  async function read() {
    const {data} = await request(url);
    if (!data || data.locale !== locale || data.publishedAt !== null || !data.documentId || !data.updatedAt || !Array.isArray(data.sections)) throw Error('Некорректный ответ Home page Draft');
    if (data.sections.some(s => !known.has(s.__component) || !Number.isInteger(s.id)) || new Set(data.sections.map(s => s.__component + ':' + s.id)).size !== data.sections.length) throw Error('Неизвестный компонент или изменившаяся структура Home page');
    return data;
  }
  async function relations(id, size = 100) {
    const all = [], seen = new Map();
    let total, pages;
    for (let page = 1; page <= (pages ?? 1); page++) {
      const r = await request('/content-manager/relations/' + uid + '/' + id + '/products?status=draft&locale=' + locale + '&pageSize=' + size + '&page=' + page);
      const p = r.pagination;
      if (!p || !Array.isArray(r.results) || !Number.isInteger(p.total) || p.total < 0 || p.page !== page || p.pageSize !== size || !Number.isInteger(p.pageCount) || p.pageCount < 0 || (p.total ? p.pageCount !== Math.ceil(p.total / size) : p.pageCount > 1)) throw Error('Некорректная пагинация: ' + id);
      if (page === 1) { total = p.total; pages = p.pageCount; }
      if (p.total !== total || p.pageCount !== pages || r.results.length !== Math.min(size, Math.max(0, total - (page - 1) * size))) throw Error('Связи изменились во время чтения: ' + id);
      for (const row of r.results) {
        if (!identity(row) || row.locale !== locale || row.publishedAt !== null) throw Error('Неожиданная версия или локаль: ' + id);
        if (seen.has(row.documentId)) {
          const old = seen.get(row.documentId);
          if (size === 100 && old.page !== page && old.id === row.id) {
            console.warn('[relationCleanup] Повторное чтение pageSize=97', id);
            return relations(id, 97);
          }
          throw Error('Дубликат в Content Manager relations: ' + id);
        }
        seen.set(row.documentId, {id:row.id,page});
        all.push(row);
      }
    }
    if (all.length !== total || new Set(ids(all)).size !== total) throw Error('Получены не все связи: ' + id);
    return all;
  }
  async function inspect(data, progress = () => {}) {
    const sliders = data.sections.filter(s => s.__component === uid);
    const plans = [];
    for (const s of sliders) {
      if (s.mode !== 'manual') plans.push({id:s.id,title:s.title,status:'skipped',reason:'Режим не manual'});
      else {
        validate(s.products, s.title);
        const actual = await relations(s.id);
        const map = new Map(actual.map(p => [p.id,p]));
        const keep = s.products.filter(p => map.has(p.id));
        if (keep.length !== actual.length || keep.some(p => p.documentId !== map.get(p.id).documentId || p.publishedAt !== null)) throw Error('Списки Draft не совпадают: ' + s.title);
        const remove = s.products.filter(p => !map.has(p.id));
        if (remove.some(p => !p.publishedAt)) throw Error('Лишняя связь не в Published: ' + s.title);
        const docs = new Set(keep.map(p => p.documentId));
        plans.push({id:s.id,title:s.title,status:remove.length?'candidate':'clean',before:s.products.length,keep:keep.map(p => ({id:p.id,documentId:p.documentId,locale})),remove:remove.map(p => ({id:p.id,documentId:p.documentId,name:p.name,kind:docs.has(p.documentId)?'duplicate':'stale'}))});
      }
      progress(plans.length,sliders.length);
    }
    return plans;
  }
  function fingerprint(data) {
    return stable({id:data.id,documentId:data.documentId,locale:data.locale,updatedAt:data.updatedAt,sections:data.sections});
  }
  function makeBody(data, selected) {
    const sections = clone(data.sections);
    const map = new Map(selected.map(p => [p.id,p]));
    for (const s of sections) {
      for (const field of ['products','articles']) if (Object.prototype.hasOwnProperty.call(s,field)) s[field] = {connect:[],disconnect:[]};
      if (s.__component === uid && map.has(s.id)) s.products = {set:map.get(s.id).keep};
    }
    return {sections};
  }
  function verify(before, after, selected) {
    if (before.id !== after.id || before.documentId !== after.documentId || before.locale !== after.locale || before.sections.length !== after.sections.length) throw Error('Нарушена структура Home page');
    const map = new Map(selected.map(p => [p.id,p]));
    for (let i=0;i<before.sections.length;i++) {
      const a=before.sections[i], b=after.sections[i];
      if (a.id !== b.id || a.__component !== b.__component) throw Error('Изменён порядок или ID компонентов');
      const plan=a.__component === uid ? map.get(a.id) : null;
      if (plan) {
        const {products:ap,...ar}=a, {products:bp,...br}=b;
        validate(bp,a.title);
        if (stable(ar)!==stable(br) || stable(bp.map(p=>({id:p.id,documentId:p.documentId,locale:p.locale})))!==stable(plan.keep) || bp.some(p=>p.publishedAt!==null)) throw Error('Не пройдена проверка: '+a.title);
      } else if (stable(a)!==stable(b)) throw Error('Изменился невыбранный компонент: '+a.__component+' #'+a.id);
    }
  }
  return {read,inspect,fingerprint,makeBody,verify,url};
}
  await (async function runCleanup(createCleanup) {
  const title='pusher/relationCleanup.js';
  const route=()=>{
    const q=new URLSearchParams(location.search);
    const locale=q.get('plugins[i18n][locale]');
    if (decodeURIComponent(location.pathname)!=='/admin/content-manager/single-types/api::home-page.home-page' || (q.get('status')||'draft')!=='draft' || !['ru','kk'].includes(locale)) throw Error('Откройте Home page → Draft, выберите RU или KK');
    return locale;
  };
  const checkForm=()=>{
    const save=[...document.querySelectorAll('button')].find(b=>['Save','Сохранить'].includes(b.textContent.trim())&&b.getClientRects().length);
    if(save&&!save.disabled&&save.getAttribute('aria-disabled')!=='true') throw Error('Сначала сохраните изменения в форме CMS');
  };
  let ui,close,apply,preview,report,writeStarted=false;
  try {
    const locale=route();
    checkForm();
    const token=window.__tmStrapiAuth?.getToken();
    if(!token) throw Error('Не найден Admin JWT');
    const ds=window.__tmStrapiDesignSystem;
    if(!ds?.createToolStatus) throw Error('Обновите расширения: forceUpdate()');
    ui=ds.createToolStatus(title);
    close=ui.button('Отмена');
    close.disabled=true;
    ui.open();
    report={locale,status:'reading',startedAt:new Date().toISOString(),plans:[]};
    window.relationCleanupReport=report;
    async function request(url,body) {
      const method=body===undefined?'GET':'PUT';
      const response=await fetch(url,{method,cache:'no-store',credentials:'include',headers:{Accept:'application/json',Authorization:'Bearer '+token,...(body===undefined?{}:{'Content-Type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)})});
      if(!response.ok) throw Error(method+' HTTP '+response.status+': '+(await response.text()).slice(0,500));
      return response.json();
    }
    const core=createCleanup(request,locale);
    const progress=(done,total)=>{
      ui.setProgress(done,total);
      ui.detail.textContent=ds.formatToolProgress(done,total);
      console.log('['+title+'] Проверка компонентов',{done,total});
    };
    ui.phase.textContent='Проверка связей · '+locale.toUpperCase();
    const before=await core.read();
    report.plans=await core.inspect(before,progress);
    const candidates=report.plans.filter(p=>p.status==='candidate');
    report.status='preview';
    console.table(report.plans.map(p=>({id:p.id,title:p.title,status:p.status,before:p.before,keep:p.keep?.length,remove:p.remove?.length,reason:p.reason})));
    if(!candidates.length) {
      report.status='clean';
      ui.phase.textContent='Очистка не требуется';
      ui.detail.textContent='Проверено: '+report.plans.filter(p=>p.status==='clean').length+' · Пропущено (не manual): '+report.plans.filter(p=>p.status==='skipped').length;
      return;
    }
    ui.phase.textContent='Предпросмотр очистки · '+locale.toUpperCase();
    ui.detail.textContent='Выберите компоненты. Сохранённые товары и их порядок останутся. Publish не выполняется.';
    preview=document.createElement('div');
    preview.style.cssText='display:grid;gap:8px;max-height:320px;overflow:auto;';
    ui.detail.after(preview);
    const choices=[];
    for(const p of candidates) {
      const block=document.createElement('div'),label=document.createElement('label'),checkbox=document.createElement('input');
      label.className='tm-ds-text';
      checkbox.type='checkbox';
      checkbox.checked=p.keep.length>0;
      label.append(checkbox,document.createTextNode(' '+p.title+' #'+p.id+': '+p.before+' → '+p.keep.length+' (−'+p.remove.length+')'));
      block.append(label);
      const details=document.createElement('details'),summary=document.createElement('summary'),list=document.createElement('ul');
      summary.textContent='Удаляемые связи ('+p.remove.length+')'+(p.keep.length?'':' · список будет пуст');
      details.append(summary);
      for(const item of p.remove) {
        const li=document.createElement('li');
        li.textContent=(item.name||item.documentId)+' · '+item.id+(item.kind==='duplicate'?' (дубль версии)':'');
        list.append(li);
      }
      details.append(list);
      block.append(details);
      preview.append(block);
      choices.push({checkbox,plan:p});
    }
    apply=ui.button('Очистить выбранные');
    const refresh=()=>{apply.disabled=!choices.some(c=>c.checkbox.checked);};
    choices.forEach(c=>c.checkbox.addEventListener('change',refresh));
    refresh();
    close.disabled=false;
    const selected=await new Promise(resolve=>{
      close.onclick=()=>resolve([]);
      apply.onclick=()=>resolve(choices.filter(c=>c.checkbox.checked).map(c=>c.plan));
    });
    apply.remove();
    close.disabled=true;
    preview.remove();
    if(!selected.length) {
      report.status='cancelled';
      ui.phase.textContent='Отменено';
      ui.detail.textContent='Данные не изменены';
      return;
    }
    report.selected=selected.map(p=>p.id);
    ui.phase.textContent='Повторная проверка перед записью';
    const current=await core.read();
    const refreshed=await core.inspect(current,progress);
    if(core.fingerprint(before)!==core.fingerprint(current)||JSON.stringify(report.plans)!==JSON.stringify(refreshed)) throw Error('Данные изменились после предпросмотра. Запустите инструмент повторно');
    if(route()!==locale) throw Error('Изменились страница или локаль');
    checkForm();
    report.backup=current;
    ui.phase.textContent='Очистка связей';
    ui.setProgress(0,1);
    ui.detail.textContent='Компонентов: '+selected.length+' · Связей: '+selected.reduce((n,p)=>n+p.remove.length,0);
    writeStarted=true;
    await request(core.url,core.makeBody(current,selected));
    ui.phase.textContent='Проверка результата';
    const after=await core.read();
    core.verify(current,after,selected);
    const final=await core.inspect(after);
    for(const p of selected) if(final.find(x=>x.id===p.id)?.status!=='clean') throw Error('Остались лишние связи: '+p.title);
    report.status='completed';
    report.result=final;
    report.removed=selected.reduce((n,p)=>n+p.remove.length,0);
    ui.setProgress(1,1);
    ui.phase.textContent='Очистка завершена';
    ui.detail.textContent='Компонентов: '+selected.length+' · Удалено связей: '+report.removed+'. Перезагрузите страницу перед Publish.';
    console.log('['+title+'] Готово',report);
  } catch(error) {
    if(report){report.status=writeStarted?'verification_required':'error';report.error=error.message;}
    console.error('['+title+']',error);
    if(ui){ui.phase.textContent='Ошибка';ui.detail.textContent=error.message+(writeStarted?'. Запись могла выполниться. Не повторяйте и не публикуйте до проверки.':'. Запись не выполнялась.');}
    else alert(error.message);
  } finally {
    if(report)report.finishedAt=new Date().toISOString();
    if(ui&&close){apply?.remove();preview?.remove();ui.finish(close);}
  }
})(createCleanup);
})();
