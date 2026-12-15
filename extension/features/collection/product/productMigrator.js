(function productMigrator() {
    'use strict';

    const { dom, design } = window.__tm ?? {};
    const ID = 'features/collection/product/productMigrator';
    const MIGRATOR_ATTR = 'data-tm-product-migrator';
    if (!dom || !design) {
        console.warn('[product-migrator] Общие сервисы недоступны');
        return;
    }
    if (dom.has(ID)) return;

    let running = false;

    function context() {
        const id = decodeURIComponent(location.pathname).match(/^\/admin\/content-manager\/collection-types\/api::product\.product\/([a-z0-9]+)\/?$/i)?.[1];
        const params = new URLSearchParams(location.search);
        return id && !['create', 'configuration', 'configurations'].includes(id.toLowerCase()) &&
            params.get('plugins[i18n][locale]') === 'ru' &&
            [null, 'draft'].includes(params.get('status')) ? id : null;
    }

    function apply() {
        const existing = [...document.querySelectorAll('[' + MIGRATOR_ATTR + ']')];
        const actions = context() && document.querySelector('main [data-tm-entry-actions="true"]');
        const publish = actions && [...actions.querySelectorAll(':scope > button')].find(button =>
            /^publish$/i.test(button.textContent.trim()));
        if (!publish) {
            existing.forEach(node => node.remove());
            return;
        }

        let root = existing.find(node => node.parentElement === actions);
        existing.filter(node => node !== root).forEach(node => node.remove());

        if (!root) {
            root = document.createElement('span');
            root.setAttribute(MIGRATOR_ATTR, '');
            root.setAttribute('data-tm-created', 'product-migrator');
            root.setAttribute('data-tm-ds', '');
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'tm-ds-button tm-ds-button-secondary';
            button.textContent = 'Migrator';
            button.title = 'Перенос товара из Bitrix';
            button.addEventListener('click', async () => {
                if (running || !context() || !document.contains(root) || root.parentElement !== actions ||
                    document.querySelector('main [data-tm-entry-actions="true"]') !== actions) return;
                if (document.querySelector('[data-tm-tool-dialog][open]')) {
                    design.showToast('Сначала закройте активное окно', 'warning');
                    return;
                }
                running = true;
                button.disabled = true;
                button.setAttribute('aria-busy', 'true');
                try {
                    await migrate();
                } catch (error) {
                    console.warn('[product-migrator]', error);
                    design.showToast('Не удалось запустить Product Migrator', 'error');
                } finally {
                    running = false;
                    apply();
                }
            });
            root.appendChild(button);
        }
        if (root.nextElementSibling !== publish || root.parentElement !== actions) actions.insertBefore(root, publish);
        const button = root.querySelector('button');
        if (button.disabled !== running) button.disabled = running;
        if (button.getAttribute('aria-busy') !== String(running)) button.setAttribute('aria-busy', String(running));
    }

    async function migrate() {
  function productCompare() {
  const fields=['name1','name2','detail_picture','preview_picture','pictures','active','detail_text','newFrom1C'];
  const textFields=new Set(['name1','name2','detail_text']);
  const mediaFields=new Set(['detail_picture','preview_picture','pictures']);
  const mediaId=v=>Number.isSafeInteger(v?.id)&&v.id>0;
  function validate(product,id) {
    if(!product||product.documentId!==id||product.locale!=='ru'||product.publishedAt!==null||typeof product.name!=='string') throw Error('Не подтверждена RU Draft карточка Strapi');
    for(const field of fields) {
      if(!Object.hasOwn(product,field)) throw Error('В ответе Strapi отсутствует '+field);
      const value=product[field];
      if(textFields.has(field)&&value!==null&&typeof value!=='string') throw Error('Неизвестный формат '+field);
      if((field==='active'||field==='newFrom1C')&&value!==null&&typeof value!=='boolean') throw Error('Неизвестный формат '+field);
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
      if(field==='newFrom1C') return {field,action:current===false?'keep':'sync',current,source:false};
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
    detail_text:()=>{const el=doc.querySelector('textarea[name="DETAIL_TEXT"]');if(!el)throw Error('DETAIL_TEXT не найден');return String(el.value??'').replace(/^\s*(?:<br\s*\/?>\s*)+/i,'');}
  };
  for(const field of model.fields) if(field!=='newFrom1C'&&(field==='active'||!model.filled(product,field))) source[field]=capture(readers[field]);
  return source;
}
  function categoryTools(request,id,report) {
  const uid='api::category.category', base='/content-manager/collection-types/'+uid;
  const valid=row=>Number.isSafeInteger(row?.id)&&row.id>0&&typeof row.documentId==='string'&&/^[a-z0-9]+$/i.test(row.documentId)&&row.locale==='ru';
  const ids=rows=>rows.map(r=>r.documentId).sort();
  function paths(doc) {
    const selects=doc.querySelectorAll('select[name^="IBLOCK_SECTION"]');
    if(selects.length!==1)throw Error('Не удалось однозначно определить список разделов Bitrix');
    const stack=[],selected=[],seen=new Set();
    for(const option of selects[0].options){
      if(option.value==='0')continue;
      const match=option.textContent.match(/^\s*((?:\.\s*)+)(.+?)\s*$/u);
      if(!match||!/^[1-9]\d*$/.test(option.value))throw Error('Неизвестный формат раздела Bitrix');
      const depth=(match[1].match(/\./g)||[]).length,name=match[2].trim();
      if(depth>stack.length+1||!name)throw Error('Нарушена вложенность разделов Bitrix');
      stack.length=depth-1;stack.push(name);
      if(option.selected){
        if(seen.has(option.value))throw Error('Дубликат выбранного раздела Bitrix');
        seen.add(option.value);
        selected.push({bitrixId:option.value,title:stack.join(' / ')});
      }
    }
    if(!selected.length)throw Error('В Bitrix нет выбранных разделов');
    return selected;
  }
  async function readRelations(product,status){
    const raw=product.categories;
    const inline=raw&&Object.hasOwn(raw,'data')?raw.data:raw;
    const count=inline===null?0:Array.isArray(inline)?inline.length:inline?.count;
    if(!Number.isSafeInteger(count)||count<0)throw Error('Не подтверждён count Product.categories');
    if(count===0)return [];
    async function readPages(size,previousTotal=null){
      let total=null,pages=null;
      const rows=[],seen=new Map();
      for await (const {data:result,page} of window.__tm.api.pages(page=>{
        const query=new URLSearchParams({locale:'ru',status,page:String(page),pageSize:String(size)});
        return request('/content-manager/relations/api::product.product/'+encodeURIComponent(id)+'/categories?'+query);
      },{pageSize:size})) {
        const p=result?.pagination;
        if(!Array.isArray(result?.results)||p?.page!==page||!Number.isSafeInteger(p.total)||p.total<0||!Number.isSafeInteger(p.pageCount)||p.pageCount<0)throw Error('Некорректная пагинация categories');
        if(total===null){total=p.total;pages=p.pageCount;if(previousTotal!==null&&total!==previousTotal)throw Error('Изменилось количество categories');}
        if(p.total!==total||p.pageCount!==pages||total!==count)throw Error('Несовпадение count и pagination.total categories');
        for(const row of result.results){
          if(!valid(row))throw Error('Некорректная RU-связь categories');
          const old=seen.get(row.documentId);
          if(old){
            if(size===100&&old.id===row.id&&old.page!==page){
              console.warn('[Product Migrator] Повторное чтение categories с pageSize=97');
              return readPages(97,total);
            }
            throw Error('Дубликат связи categories: '+row.documentId);
          }
          seen.set(row.documentId,{id:row.id,page});
          rows.push({id:row.id,documentId:row.documentId,locale:'ru',title:row.title||row.name||row.documentId});
        }
      }
      if(rows.length!==total||new Set(rows.map(r=>r.id)).size!==total)throw Error('Получены не все categories');
      return rows;
    }
    return readPages(100);
  }
  async function published(documentId){
    const result=await request(base+'/'+encodeURIComponent(documentId)+'?locale=ru&status=published',{optional:true});
    if(result===null||result.data===null)return null;
    const row=result.data;
    if(!row||!Object.keys(row).length)return null;
    if(!valid(row)||row.documentId!==documentId||!row.publishedAt)throw Error('Не подтверждена Published Category: '+documentId);
    return row;
  }
  async function resolve(sections){
    const result=[],seen=new Set();
    for(const section of sections){
      const query=new URLSearchParams({locale:'ru',page:'1',pageSize:'100','filters[title][$eq]':section.title});
      const data=await request(base+'?'+query);
      if(!Array.isArray(data?.results)||!Number.isSafeInteger(data.pagination?.total)||data.pagination.total!==data.results.length||data.pagination.page!==1||data.pagination.pageCount>1)throw Error('Неполный поиск Category: '+section.title);
      const matches=data.results.filter(row=>row.title===section.title&&row.custom===false);
      if(matches.length!==1)throw Error('Category: '+section.title+' · совпадений '+matches.length);
      const item=matches[0];
      if(!valid(item)||item.publishedAt!==null||seen.has(item.documentId))throw Error('Некорректная Draft Category: '+section.title);
      seen.add(item.documentId);
      const live=await published(item.documentId);
      if(!live||live.title!==section.title||live.custom!==false)throw Error('Нет соответствующей Published Category: '+section.title);
      result.push({id:item.id,documentId:item.documentId,locale:'ru',title:item.title,bitrixId:section.bitrixId});
    }
    return result;
  }
  function compare(current,targets,sections){
    const have=new Set(ids(current)),missing=targets.filter(row=>!have.has(row.documentId));
    return {field:'categories',action:missing.length?'connect':'keep',current,source:targets,missing,sections};
  }
  async function recheck(row){
    if(!row||row.action==='unavailable')throw Error('Не подтверждён план categories');
    const fresh=await resolve(row.sections);
    if(JSON.stringify(fresh)!==JSON.stringify(row.source))throw Error('Категории изменились после сравнения; запись отменена');
  }
  async function expectedPublished(rows,required){
    const result=[];
    report.unpublishedCategories=[];
    for(const documentId of rows){
      if(await published(documentId))result.push(documentId);
      else if(required.includes(documentId))throw Error('Целевая Category больше не опубликована: '+documentId);
      else report.unpublishedCategories.push(documentId);
    }
    return result.sort();
  }
  return {paths,resolve,readRelations,compare,recheck,expectedPublished,ids};
}
  function createTransfer(model,request,bitrix,id,report,guard,progress,categories){
  const path='/content-manager/collection-types/api::product.product/'+encodeURIComponent(id);
  const fields=[...model.fields,'categories'],media=new Set(['detail_picture','preview_picture','pictures']);
  function value(product,field){
    const v=product[field];
    return field==='categories'?categories.ids(v):field==='pictures'?(v??[]).map(x=>x.id):media.has(field)?v?.id??null:v;
  }
  function snapshot(product){
    if(typeof product.updatedAt!=='string'||!product.updatedAt)throw Error('Не подтверждён updatedAt товара');
    return JSON.stringify([product.id,product.name,product.updatedAt,...fields.map(f=>value(product,f))]);
  }
  async function read(status='draft'){
    const json=await request(path+'?locale=ru&status='+status);
    const data=json.data??json;
    if(status==='draft')model.validate(data,id);
    else {
      if(data?.documentId!==id||data.locale!=='ru'||!data.publishedAt||Number.isNaN(Date.parse(data.publishedAt)))throw Error('Не подтверждена опубликованная RU-версия');
      model.validate({...data,publishedAt:null},id);
    }
    return {...data,categories:await categories.readRelations(data,status)};
  }
  function verify(product,expected){
    for(const field of fields)if(JSON.stringify(value(product,field))!==JSON.stringify(expected[field]))throw Error('Не совпадает поле '+field);
  }
  async function apply(before,rows){
    const planned=rows.filter(r=>['fill','upload','sync','connect'].includes(r.action));
    if(!planned.length||rows.some(r=>r.action==='unavailable')||planned.some(r=>!fields.includes(r.field)))throw Error('Нет подтверждённого плана миграции');
    const expected=Object.fromEntries(fields.map(f=>[f,value(before,f)])),payload={},uploadedByUrl=new Map();
    const imageCount=planned.reduce((n,r)=>n+(r.action==='upload'?(r.field==='pictures'?r.source.length:1):0),0);
    let done=0;
    async function unchanged(){
      guard();
      if(snapshot(await read())!==snapshot(before))throw Error('Карточка изменилась после сравнения; запись отменена');
      guard();
    }
    const categoryRow=rows.find(r=>r.field==='categories');
    await unchanged();
    await categories.recheck(categoryRow);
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
      if(row.field==='categories'){
        payload.categories={connect:row.missing.map(({id,documentId,locale})=>({id,documentId,locale,isTemporary:true})),disconnect:[]};
        expected.categories=[...new Set([...expected.categories,...categories.ids(row.missing)])].sort();
        continue;
      }
      if(row.action!=='upload')payload[row.field]=row.source;
      else if(row.field==='pictures'){
        payload.pictures=[];
        for(const [index,image] of row.source.entries())payload.pictures.push(await upload(image.url,row.field,index+1));
      }else payload[row.field]=await upload(row.source,row.field,0);
      expected[row.field]=payload[row.field];
    }
    await categories.recheck(categoryRow);
    const publishedCategories=await categories.expectedPublished(expected.categories,categories.ids(categoryRow.source));
    await unchanged();
    report.payload=payload;
    report.writePhase='save';
    progress('Save',0,1,'Сохранение '+Object.keys(payload).length+' полей');
    await request(path+'?locale=ru',{method:'PUT',body:JSON.stringify(payload)});
    const saved=await read();
    verify(saved,expected);
    report.saved=true;
    progress('Save → Verify',1,1,'Все '+fields.length+' полей проверены');
    guard();
    const fresh=await read();
    if(snapshot(fresh)!==snapshot(saved))throw Error('Карточка изменилась перед Publish');
    guard();
    report.writePhase='publish';
    progress('Publish',0,1,'Публикация RU');
    await request(path+'/actions/publish?locale=ru',{method:'POST',body:'{}'});
    const published=await read('published');
    verify(published,{...expected,categories:publishedCategories});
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
    const bitrix=window.__tm.bitrix, ds=window.__tm.design;
    if(!bitrix?.readProductCard||!ds?.createToolStatus)throw Error('Выполните forceUpdate()');
    const token=window.__tm?.api?.getToken();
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
      const {optional,...fetchOptions}=options;
      return window.__tm.api.request(path,fetchOptions,{allow404:optional});
    };
    const guard=()=>{checkPage(id);checkForm();};
    const categories=categoryTools(request,id,report);
    const transfer=createTransfer(model,request,bitrix,id,report,guard,(phase,done,total,detail)=>{
      ui.phase.textContent=phase;
      ui.setProgress(done,total);
      ui.detail.textContent=detail;
    },categories);
    const product=await transfer.read();
    ui.setProgress(1,2);
    ui.phase.textContent='Read · Bitrix';
    const card=await bitrix.readProductCard(url);
    checkPage(id);
    ui.setProgress(2,2);
    ui.phase.textContent='Compare';
    const source=extract(card,product,model);
    const rows=model.compare(product,source);
    ui.phase.textContent='Compare · categories';
    try{
      const sections=categories.paths(card.doc);
      report.bitrixSections=sections;
      const targets=await categories.resolve(sections);
      rows.push(categories.compare(product.categories,targets,sections));
    }catch(error){
      rows.push({field:'categories',action:'unavailable',current:product.categories,reason:error.message});
    }
    checkPage(id);
    const changes=rows.filter(r=>['fill','upload','sync','connect'].includes(r.action)).length;
    const unavailable=rows.filter(r=>r.action==='unavailable').length;
    report.status='preview';
    report.bitrixId=card.id;
    report.strapiName=product.name;
    report.bitrixName=card.name;
    report.fields=rows;
    report.changes=changes;
    report.unavailable=unavailable;
    const labels={keep:'Сохранить',fill:'Заполнить',upload:'Загрузить',sync:'Синхронизировать',connect:'Добавить связи',empty:'Пусто в Bitrix',unavailable:'Не подтверждено'};
    const display=(value,field)=>{
      if(value===undefined)return '—';
      if(value===null||value===''||(Array.isArray(value)&&!value.length))return 'Пусто';
      if(typeof value==='boolean')return String(value);
      if(Array.isArray(value))return field==='categories'?value.map(x=>x.title||x.documentId).join('\n'):value.length+' изображений';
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
      detail.textContent='Strapi: '+display(row.current,row.field)+'\n'+(row.field==='newFrom1C'?'Целевое значение: ':'Bitrix: ')+display(row.source,row.field)+(row.reason?'\n'+row.reason:'')+(row.field==='categories'&&row.missing?'\nДобавить: '+row.missing.length+' · Существующие связи сохраняются.':row.action==='keep'&&!['active','newFrom1C'].includes(row.field)?'\nЗаполненное поле не сравнивается и не изменяется.':'');
      item.append(summary,detail);
      table.append(item);
    }
    console.table(rows.map(r=>({field:r.field,action:r.action,strapi:display(r.current,r.field),bitrix:r.field==='newFrom1C'?'—':display(r.source,r.field),target:r.field==='newFrom1C'?'false':undefined,reason:r.reason})));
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
    ui.detail.textContent='Изменено полей: '+result.changed.length+' / '+rows.length+'\nЗагружено Media: '+report.uploads.length+'\nRU опубликован и проверен.'+(report.unpublishedCategories?.length?'\nСохранённые Draft-категории без Published: '+report.unpublishedCategories.length:'');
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
    }

    const style = document.createElement('style');
    style.id = 'tm-product-migrator-style';
    style.textContent = `
            [${MIGRATOR_ATTR}] {
                display: inline-flex;
                flex: 0 0 auto;
            }
            [${MIGRATOR_ATTR}] > button {
                width: 128px;
                min-width: 128px;
                max-width: 128px;
                height: 32px;
                min-height: 32px;
                white-space: nowrap;
            }
    `;
    if (!document.getElementById(style.id)) document.head.appendChild(style);
    dom.subscribe(ID, apply, { events: ['popstate', 'pageshow'] });
})();
