(async () => {
  'use strict';
  function productCompare() {
  const fields=['name1','name2','detail_picture','preview_picture','pictures','active','detail_text'];
  const textFields=new Set(['name1','name2','detail_text']);
  const mediaFields=new Set(['detail_picture','preview_picture','pictures']);
  const mediaId=v=>Number.isSafeInteger(v?.id)&&v.id>0;
  function validate(product,id) {
    if(!product||product.documentId!==id||product.locale!=='ru'||product.publishedAt!==null||typeof product.name!=='string') throw Error('Не подтверждена RU Draft карточка Strapi');
    for(const field of fields) {
      if(!Object.hasOwn(product,field)) throw Error('В ответе Strapi отсутствует '+field);
      const value=product[field];
      if(textFields.has(field)&&value!==null&&typeof value!=='string') throw Error('Неизвестный формат '+field);
      if(field==='active'&&value!==null&&typeof value!=='boolean') throw Error('Неизвестный формат active');
      if(mediaFields.has(field)&&value!==null&&(field==='pictures'?(!Array.isArray(value)||!value.every(mediaId)):!mediaId(value))) throw Error('Неизвестный формат '+field);
    }
    return product;
  }
  function filled(product,field) {
    const v=product[field];
    return textFields.has(field)?!!v?.trim():field==='pictures'?!!v?.length:v!=null;
  }
  function compare(product,source) {
    return fields.map(field=>{
      const current=product[field], existing=filled(product,field), item=source[field];
      if(field!=='active'&&existing) return {field,action:'keep',current,source:undefined};
      if(!item||item.error) return {field,action:'unavailable',current,reason:item?.error||'Поле источника не подтверждено'};
      const value=item.value;
      if(field==='active') return {field,action:typeof value!=='boolean'?'unavailable':current===value?'keep':'sync',current,source:value};
      const present=textFields.has(field)?typeof value==='string'&&!!value.trim():field==='pictures'?Array.isArray(value)&&value.length>0:!!value;
      return {field,action:present?(mediaFields.has(field)?'upload':'fill'):'empty',current,source:value};
    });
  }
  return {fields,validate,filled,compare};
}
  function extract(card,product,model) {
  const doc=card.doc;
  const scripts=[...doc.querySelectorAll('script')].map(s=>s.textContent??'');
  const inputs=[...doc.querySelectorAll('input[name], textarea[name]')];
  const capture=fn=>{try{return {value:fn()};}catch(error){return {error:error.message};}};
  const fail=(_code,message)=>{throw Error(message);};
  function isOriginalUrl(value) {
    let url;
    try { url = new URL(value, 'https://www.monamie.kz'); }
    catch { return ''; }
    if (url.origin !== 'https://www.monamie.kz' || url.protocol !== 'https:' ||
        url.username || url.password || url.search || url.hash ||
        !/^\/upload\/iblock\/(?!resize_cache\/)[^?#]+\.(?:jpe?g|png|webp|gif)$/i.test(url.pathname) ||
        /%2f|%5c/i.test(url.pathname)) return '';
    return url.href;
  }

  function mediaProperty(source, key) {
    const re = new RegExp("(?:['\"]" + key + "['\"]|\\b" + key +
      "\\b)\\s*:\\s*(?:'((?:\\\\.|[^'\\\\])*)'|\"((?:\\\\.|[^\"\\\\])*)\"|(\\d+))");
    const match = source.match(re);
    return match ? String(match[1] ?? match[2] ?? match[3])
      .replace(/\\u002f/gi, '/').replace(/\\\//g, '/')
      .replace(/\\(['"\\])/g, '$1') : null;
  }

  function mediaFromSources(sources, fileId) {
    for (const source of sources) {
      const objects = source.replace(/&quot;/g, '"').replace(/&amp;/g, '&')
        .match(/\{[^{}]{0,10000}\}/g) ?? [];
      for (const obj of objects) {
        if (mediaProperty(obj, 'fileId') !== String(fileId)) continue;
        const url = isOriginalUrl(mediaProperty(obj, 'real_url'));
        if (url) return url;
      }
    }
    return '';
  }

  function originalFromRow(row, field) {
    if (!row) return '';
    const urls = new Set([...row.querySelectorAll('a[href]')]
      .map(a => isOriginalUrl(a.getAttribute('href')))
      .filter(Boolean));
    if (urls.size > 1) fail('MEDIA_URL_INCOMPLETE',
      field + ': в одной строке Bitrix несколько оригинальных URL');
    return urls.size ? [...urls][0] : '';
  }


  function property(number) {
    const re=new RegExp('^PROP\\['+number+'\\]\\[');
    const nodes=inputs.filter(el=>re.test(el.getAttribute('name')??''));
    if(nodes.length!==1) throw Error('PROP['+number+']: полей найдено '+nodes.length);
    return String(nodes[0].value??'');
  }
  function single(field) {
    const row=doc.getElementById('tr_'+field);
    if(!row) throw Error(field+': строка не найдена');
    const node=row.querySelector('input[type="hidden"][name="'+field+'"]');
    const fileId=node?.value??'';
    const hints=[...row.querySelectorAll('img[src], a[href]')].some(el=>/\/upload\/(?:iblock|resize_cache)\//.test(el.getAttribute('src')??el.getAttribute('href')??''));
    if(!/^\d+$/.test(fileId)||fileId==='0') {
      if(hints) throw Error(field+': изображение есть, но File ID не получен');
      if(node && fileId && !/^\d+$/.test(fileId)) throw Error(field+': некорректный File ID');
      return '';
    }
    const url=mediaFromSources([row.outerHTML,...scripts.filter(s=>s.includes(fileId))],fileId)||originalFromRow(row,field);
    if(!url) throw Error(field+': File ID '+fileId+', оригинальный URL не подтверждён');
    return url;
  }
  function gallery() {
    const nodes=[...doc.querySelectorAll('input[name]')].filter(el=>/^PROP\[28\]\[\d+\]$/.test(el.getAttribute('name')??'')&&/^\d+$/.test(String(el.value))&&el.value!=='0');
    const sources=[...new Set(nodes.map(el=>el.closest('tr')).filter(Boolean))].map(el=>el.outerHTML);
    sources.push(...scripts.filter(s=>nodes.some(el=>s.includes(el.value))));
    const pictures=nodes.map((el,index)=>({order:index+1,fileId:el.value,url:mediaFromSources(sources,el.value)}));
    const missing=pictures.filter(x=>!x.url);
    if(missing.length) throw Error('pictures: оригиналы получены '+(pictures.length-missing.length)+'/'+pictures.length+'; File ID: '+missing.map(x=>x.fileId).join(', '));
    return pictures;
  }
  const source={};
  const readers={
    name1:()=>property(216),
    name2:()=>property(217),
    detail_picture:()=>single('DETAIL_PICTURE'),
    preview_picture:()=>single('PREVIEW_PICTURE'),
    pictures:gallery,
    active:()=>{const el=doc.querySelector('input[type="checkbox"][name="ACTIVE"]');if(!el)throw Error('ACTIVE не найден');return el.checked;},
    detail_text:()=>{const el=doc.querySelector('textarea[name="DETAIL_TEXT"]');if(!el)throw Error('DETAIL_TEXT не найден');return String(el.value??'');}
  };
  for(const field of model.fields) if(field==='active'||!model.filled(product,field)) source[field]=capture(readers[field]);
  return source;
}
  function createTransfer(model,request,bitrix,id,report,guard,progress){
  const path='/content-manager/collection-types/api::product.product/'+encodeURIComponent(id);
  const fields=model.fields,media=new Set(['detail_picture','preview_picture','pictures']);
  function value(product,field){
    const v=product[field];
    return field==='pictures'?(v??[]).map(x=>x.id):media.has(field)?v?.id??null:v;
  }
  function snapshot(product){
    if(typeof product.updatedAt!=='string'||!product.updatedAt)throw Error('Не подтверждён updatedAt товара');
    return JSON.stringify([product.id,product.name,product.updatedAt,...fields.map(f=>value(product,f))]);
  }
  async function read(status='draft'){
    const json=await request(path+'?locale=ru&status='+status);
    const data=json.data??json;
    if(status==='draft')return model.validate(data,id);
    if(data?.documentId!==id||data.locale!=='ru'||!data.publishedAt||Number.isNaN(Date.parse(data.publishedAt)))throw Error('Не подтверждена опубликованная RU-версия');
    model.validate({...data,publishedAt:null},id);
    return data;
  }
  function verify(product,expected){
    for(const field of fields)if(JSON.stringify(value(product,field))!==JSON.stringify(expected[field]))throw Error('Не совпадает поле '+field);
  }
  async function apply(before,rows){
    const planned=rows.filter(r=>['fill','upload','sync'].includes(r.action));
    if(!planned.length||rows.some(r=>r.action==='unavailable')||planned.some(r=>!fields.includes(r.field)))throw Error('Нет подтверждённого плана миграции');
    const expected=Object.fromEntries(fields.map(f=>[f,value(before,f)])),payload={},uploadedByUrl=new Map();
    const imageCount=planned.reduce((n,r)=>n+(r.action==='upload'?(r.field==='pictures'?r.source.length:1):0),0);
    let done=0;
    async function unchanged(){
      guard();
      if(snapshot(await read())!==snapshot(before))throw Error('Карточка изменилась после сравнения; запись отменена');
      guard();
    }
    await unchanged();
    async function upload(url,field,order){
      if(uploadedByUrl.has(url)){progress('Upload',++done,imageCount,field+' · повторное использование Media');return uploadedByUrl.get(url);}
      guard();
      progress('Upload',done,imageCount,field+' · получение оригинала');
      const blob=await bitrix.readProductImage(url);
      const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif'}[blob.type];
      if(!ext||!blob.size||blob.size>20*1024*1024)throw Error('Некорректный файл '+field);
      guard();
      const filename='bitrix-'+report.bitrixId+'-'+field+(order?'-'+String(order).padStart(2,'0'):'')+'-'+url.split('/').pop().replace(/\.[^.]+$/,'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,80)+'.'+ext;
      const form=new FormData();
      form.append('files',blob,filename);
      report.writePhase='upload';
      report.pendingUpload=filename;
      const result=await request('/upload',{method:'POST',body:form});
      const mediaId=Array.isArray(result)&&result.length===1?result[0]?.id:null;
      if(!Number.isSafeInteger(mediaId)||mediaId<=0)throw Error('Upload не вернул Media ID: '+filename);
      report.uploads.push({field,order,url,id:mediaId,filename});
      report.pendingUpload=null;
      uploadedByUrl.set(url,mediaId);
      progress('Upload',++done,imageCount,field+' · Media #'+mediaId);
      return mediaId;
    }
    for(const row of planned){
      if(row.action!=='upload')payload[row.field]=row.source;
      else if(row.field==='pictures'){
        payload.pictures=[];
        for(const [index,image] of row.source.entries())payload.pictures.push(await upload(image.url,row.field,index+1));
      }else payload[row.field]=await upload(row.source,row.field,0);
      expected[row.field]=payload[row.field];
    }
    await unchanged();
    report.payload=payload;
    report.writePhase='save';
    progress('Save',0,1,'Сохранение '+Object.keys(payload).length+' полей');
    await request(path+'?locale=ru',{method:'PUT',body:JSON.stringify(payload)});
    const saved=await read();
    verify(saved,expected);
    report.saved=true;
    progress('Save → Verify',1,1,'Все семь полей проверены');
    guard();
    const fresh=await read();
    if(snapshot(fresh)!==snapshot(saved))throw Error('Карточка изменилась перед Publish');
    guard();
    report.writePhase='publish';
    progress('Publish',0,1,'Публикация RU');
    await request(path+'/actions/publish?locale=ru',{method:'POST',body:'{}'});
    const published=await read('published');
    verify(published,expected);
    report.published=true;
    report.publishedAt=published.publishedAt;
    report.writePhase='complete';
    progress('Publish → Verify',1,1,'Опубликованные поля проверены');
    return {changed:Object.keys(payload),publishedAt:published.publishedAt};
  }
  return {read,apply,verify,snapshot};
}
  await (async function run(model,extract) {
  const route=()=>{
    const id=decodeURIComponent(location.pathname).match(/^\/admin\/content-manager\/collection-types\/api::product\.product\/([a-z0-9]+)\/?$/i)?.[1];
    const q=new URLSearchParams(location.search);
    if(!id||id==='create'||!['draft',null].includes(q.get('status')))throw Error('Откройте существующий Product → Draft');
    if(q.get('plugins[i18n][locale]')!=='ru')throw Error('Выберите локаль RU');
    return id;
  };
  const checkPage=expected=>{
    if(route()!==expected)throw Error('Открыт другой товар или локаль');
  };
  const checkForm=()=>{
    const save=[...document.querySelectorAll('main button')].find(b=>['Save','Сохранить'].includes(b.textContent.trim())&&b.getClientRects().length);
    if(save&&!save.disabled&&save.getAttribute('aria-disabled')!=='true')throw Error('Сначала сохраните изменения в форме CMS');
  };
  let ui,close,read,input,config,applyButton;
  const report={status:'config',startedAt:new Date().toISOString(),uploads:[],saved:false,published:false};
  window.productMigratorReport=report;
  try {
    const id=route();
    checkForm();
    const bitrix=window.__tmBitrix, ds=window.__tmStrapiDesignSystem;
    if(!bitrix?.readProductCard||!ds?.createToolStatus)throw Error('Выполните forceUpdate()');
    const token=window.__tmStrapiAuth?.getToken();
    if(!token)throw Error('Не найден Admin JWT');
    report.documentId=id;
    report.locale='ru';
    ui=ds.createToolStatus('Product Migrator');
    ui.phase.textContent='Config';
    ui.detail.textContent='Вставьте ссылку на соответствующий товар в Bitrix Admin. Сначала сравнение, затем подтверждение переноса и публикации.';
    ui.progress.hidden=true;
    config=document.createElement('div');
    config.className='tm-ds-launcher-field';
    config.style.cssText='display:flex;flex-direction:column;gap:var(--tm-ds-space2)';
    const label=document.createElement('label');
    label.textContent='URL Bitrix';
    label.htmlFor='tm-product-migrator-url';
    input=document.createElement('input');
    input.id=label.htmlFor;
    input.className='tm-ds-input';
    input.type='url';
    input.placeholder='https://www.monamie.kz/bitrix/admin/…';
    input.autocomplete='off';
    config.append(label,input);
    ui.detail.after(config);
    close=ui.button('Отмена');
    read=ui.button('Сравнить');
    read.classList.add('tm-ds-button-primary');
    read.disabled=true;
    const validateUrl=()=>{
      try{bitrix.parseProductUrl(input.value);read.disabled=false;input.removeAttribute('aria-invalid');return true;}
      catch{read.disabled=true;return false;}
    };
    input.addEventListener('input',validateUrl);
    ui.open();
    input.focus();
    const url=await new Promise(resolve=>{
      close.onclick=()=>resolve(null);
      read.onclick=()=>{if(validateUrl())resolve(input.value.trim());};
      input.addEventListener('keydown',event=>{if(event.key==='Enter'&&validateUrl()){event.preventDefault();resolve(input.value.trim());}});
    });
    if(!url){report.status='cancelled';ui.close();return;}
    config.remove();read.remove();close.disabled=true;
    checkPage(id);
    ui.progress.hidden=false;
    ui.setProgress(0,2);
    ui.phase.textContent='Read · Strapi';
    const request=async(path,options={})=>{
      const headers={Authorization:'Bearer '+token,Accept:'application/json'};
      if(typeof options.body==='string')headers['Content-Type']='application/json';
      const response=await fetch(path,{...options,headers,credentials:'include',cache:'no-store'});
      if(!response.ok)throw Error((options.method||'GET')+' '+path+' · HTTP '+response.status+' '+(await response.text()).slice(0,400));
      if(response.status===204)return null;
      return response.json();
    };
    const guard=()=>{checkPage(id);checkForm();};
    const transfer=createTransfer(model,request,bitrix,id,report,guard,(phase,done,total,detail)=>{
      ui.phase.textContent=phase;
      ui.setProgress(done,total);
      ui.detail.textContent=detail;
    });
    const product=await transfer.read();
    ui.setProgress(1,2);
    ui.phase.textContent='Read · Bitrix';
    const card=await bitrix.readProductCard(url);
    checkPage(id);
    ui.setProgress(2,2);
    ui.phase.textContent='Compare';
    const source=extract(card,product,model);
    const rows=model.compare(product,source);
    const changes=rows.filter(r=>['fill','upload','sync'].includes(r.action)).length;
    const unavailable=rows.filter(r=>r.action==='unavailable').length;
    report.status='preview';
    report.bitrixId=card.id;
    report.strapiName=product.name;
    report.bitrixName=card.name;
    report.fields=rows;
    report.changes=changes;
    report.unavailable=unavailable;
    const labels={keep:'Сохранить',fill:'Заполнить',upload:'Загрузить',sync:'Синхронизировать',empty:'Пусто в Bitrix',unavailable:'Не подтверждено'};
    const display=(value,field)=>{
      if(value===undefined)return '—';
      if(value===null||value===''||(Array.isArray(value)&&!value.length))return 'Пусто';
      if(typeof value==='boolean')return String(value);
      if(Array.isArray(value))return value.length+' изображений';
      if(typeof value==='object')return value.name||'Media #'+value.id;
      if(field==='detail_text')return value.trim()?value.length+' символов HTML':'Пусто';
      return value;
    };
    ui.phase.textContent='Сравнение завершено';
    ui.detail.textContent='Strapi: '+product.name+'\nBitrix: '+card.name+' (#'+card.id+')\nК переносу: '+changes+' / '+rows.length+' · Не подтверждено: '+unavailable+'\nДанные не изменены.';
    const table=document.createElement('div');
    table.style.cssText='display:grid;gap:var(--tm-ds-space2);max-height:45vh;overflow:auto';
    ui.detail.after(table);
    for(const row of rows) {
      const item=document.createElement('details');
      const summary=document.createElement('summary');
      summary.className='tm-ds-text';
      summary.textContent=row.field+' · '+labels[row.action];
      const detail=document.createElement('div');
      detail.className='tm-ds-meta';
      detail.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;padding:var(--tm-ds-space2)';
      detail.textContent='Strapi: '+display(row.current,row.field)+'\nBitrix: '+display(row.source,row.field)+(row.reason?'\n'+row.reason:'')+(row.action==='keep'&&row.field!=='active'?'\nЗаполненное поле не сравнивается и не изменяется.':'');
      item.append(summary,detail);
      table.append(item);
    }
    console.table(rows.map(r=>({field:r.field,action:r.action,strapi:display(r.current,r.field),bitrix:display(r.source,r.field),reason:r.reason})));
    console.info('[Product Migrator] Preview',report);
    if(!changes||unavailable){
      report.status=unavailable?'blocked':'unchanged';
      ui.detail.textContent+='\n'+(unavailable?'Перенос заблокирован: не все поля источника подтверждены.':'Изменений нет. Публикация не требуется.');
      return;
    }
    if(rows.some(r=>r.action==='upload')&&typeof window.__tmBitrixReadImage!=='function'){
      report.status='blocked';
      ui.detail.textContent+='\nОбновите Tampermonkey до версии 1.8.0 для переноса изображений.';
      return;
    }
    ui.detail.textContent+='\nБудет сохранён и опубликован текущий RU Draft целиком.';
    close.textContent='Отмена';
    close.disabled=false;
    applyButton=ui.button('Перенести и опубликовать');
    applyButton.classList.add('tm-ds-button-primary');
    const confirmed=await new Promise(resolve=>{
      close.onclick=()=>resolve(false);
      applyButton.onclick=()=>resolve(true);
    });
    applyButton.remove();
    close.disabled=true;
    if(!confirmed){report.status='cancelled';ui.close();return;}
    table.remove();
    report.status='running';
    const result=await transfer.apply(product,rows);
    report.status='completed';
    report.result=result;
    ui.phase.textContent='Миграция завершена';
    ui.detail.textContent='Изменено полей: '+result.changed.length+' / 7\nЗагружено Media: '+report.uploads.length+'\nRU опубликован и проверен.';
    close.textContent='Обновить карточку';
    close.disabled=false;
    close.onclick=()=>location.reload();
    console.info('[Product Migrator] Completed',report);
  } catch(error) {
    report.status=report.writePhase?'verification_required':'error';report.error=error.message;
    console.error('[Product Migrator]',error);
    if(ui){ui.phase.textContent='Ошибка';ui.detail.textContent=error.message+(report.writePhase?'\nЭтап: '+report.writePhase+'. Запись могла выполниться. Проверьте карточку и Media Library перед повтором.':'\nЗапись не выполнялась.');}
    else alert(error.message);
  } finally {
    report.finishedAt=new Date().toISOString();
    config?.remove();read?.remove();applyButton?.remove();
    if(ui?.dialog.open&&close&&report.status!=='completed')ui.finish(close);
  }
})(productCompare(), extract);
})();
