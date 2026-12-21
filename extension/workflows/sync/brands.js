(async () => {
  'use strict';
  const UID = 'api::brand.brand';
  const TAG = '[brandSync]';
  const RUN = '__tmBrandSyncRunning';
  const JOURNAL = 'tmBrandSyncPending';
  const JOURNALS = [JOURNAL, 'tmProductSyncPending', 'tmAttributeSyncPending', 'tmProductLocalePendingV2', 'tmAttributeLocalePendingV1'];
  const SYSTEM = new Set(['id', 'documentId', 'locale', 'status', 'createdAt', 'updatedAt', 'publishedAt', 'createdBy', 'updatedBy', 'localizations', '__pivot']);
  const SHARED = {name:'string', bitrix_id:'integer', xml_id:'string', code_1c:'string', code:'string', custom:'boolean', isNew:'boolean', preview_picture:'media', banner:'component'};
  const VALUES = {title:'string', preview_text:'string', slug:'uid', key:'uid', active:'boolean', showProducts:'boolean', showDiscountOnProductCard:'boolean', detail_picture:'media', pictures:'media', dynamic:'dynamiczone', brandPage:'component', productPageBrand:'component'};
  const RELATIONS = {
    products:['api::product.product','oneToMany','mappedBy','brand'],
    categories:['api::category.category','oneToMany','mappedBy','brand'],
    category:['api::category.category','manyToOne','inversedBy','top_brands'],
    brand_country:['api::brand-country.brand-country','oneToOne'],
    filter_profile_app:['api::brand-filter-profile.brand-filter-profile','manyToOne','inversedBy','brends_filters'],
    brandStyle:['api::brand-style.brand-style','manyToOne','inversedBy','brands']
  };
  const PARTS = {
    'sections.brand-zone-banners':'image deeplink products key title hideProductsAfter',
    'sections.brand-zone-products-sliders':'title deeplink products key hideProductsAfter',
    'sections.brand-zone-extended-banner':'image deeplink productGroups key hideProductsAfter title',
    'sections.product-groups':'title products key image deeplink',
    'brand-page.image-block':'key image paddingTop paddingBottom backgroundColor divider deeplink hideProductsAfter marginTop marginBottom title',
    'brand-page.divider':'color height position',
    'brand-page.html-text-block':'key html backgroundColor textColor linkColor paddingTop paddingBottom collapsedLines expandButtonText hideProductsAfter marginTop marginBottom',
    'brand-page.banner-slider':'key items showPagination autoScroll hideProductsAfter title',
    'brand-page.banner-slider-item':'key image deeplink',
    'brand-page.image-slider':'key items hideProductsAfter marginTop marginBottom title',
    'brand-page.image-slider-item':'key image caption deeplink',
    'brand-page.category-links':'key items backgroundColor textColor paddingTop paddingBottom hideProductsAfter',
    'brand-page.category-link-item':'key title image deeplink',
    'brand-page.brand-zone-title':'key title titleColor productsCountColor backgroundColor',
    'brand-page.group-block':'key hideProductsAfter groupItem',
    'brand-page.items':'kind imageBlock htmlTextBlock bannerSlider imageSlider categoryLinks brandZoneTitle',
    'brand-page.settings':'backgroundColor filterCounterColor filterCounterTextColor header footer showMenu tabs productsPerSection menuIconColor',
    'brand-page.tabs':'key items textColor selectedTextColor backgroundColor',
    'brand-page.tab-item':'key title deeplink isSelected marginTop marginBottom',
    'product-page.brand-settings':'header footer aboutBrand aboutBrandTitle'
  };
  const DZ = ['sections.brand-zone-banners','sections.brand-zone-products-sliders','sections.brand-zone-extended-banner','brand-page.image-block','brand-page.html-text-block','brand-page.banner-slider','brand-page.image-slider','brand-page.category-links','brand-page.brand-zone-title','brand-page.group-block'];
  const COMPONENT_EDGES = {
    'sections.brand-zone-extended-banner.productGroups':['sections.product-groups',true],
    'brand-page.image-block.divider':['brand-page.divider',false],
    'brand-page.banner-slider.items':['brand-page.banner-slider-item',true],
    'brand-page.image-slider.items':['brand-page.image-slider-item',true],
    'brand-page.category-links.items':['brand-page.category-link-item',true],
    'brand-page.group-block.groupItem':['brand-page.items',true],
    'brand-page.items.imageBlock':['brand-page.image-block',false],
    'brand-page.items.htmlTextBlock':['brand-page.html-text-block',false],
    'brand-page.items.bannerSlider':['brand-page.banner-slider',false],
    'brand-page.items.imageSlider':['brand-page.image-slider',false],
    'brand-page.items.categoryLinks':['brand-page.category-links',false],
    'brand-page.items.brandZoneTitle':['brand-page.brand-zone-title',false],
    'brand-page.settings.header':['brand-page.image-block',false],
    'brand-page.settings.footer':['brand-page.image-block',false],
    'brand-page.settings.tabs':['brand-page.tabs',false],
    'brand-page.tabs.items':['brand-page.tab-item',true],
    'product-page.brand-settings.header':['brand-page.image-block',false],
    'product-page.brand-settings.footer':['brand-page.image-block',false],
    'product-page.brand-settings.aboutBrand':['brand-page.html-text-block',false]
  };
  const NESTED_RELATIONS = new Set(['sections.brand-zone-banners.products','sections.brand-zone-products-sliders.products','sections.product-groups.products']);
  const MEDIA_FIELDS = new Set(['sections.brand-zone-banners.image','sections.brand-zone-extended-banner.image','sections.product-groups.image','brand-page.image-block.image','brand-page.banner-slider-item.image','brand-page.image-slider-item.image','brand-page.category-link-item.image']);
  const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
  const validId = id => Number.isSafeInteger(id) && id > 0;
  const validDoc = id => typeof id === 'string' && /^[a-z0-9]+$/i.test(id);
  const stable = v => JSON.stringify(v, (_,x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])) : x);
  const same = (a,b) => stable(a) === stable(b);
  const sorted = a => [...a].sort();
  const docs = a => a.map(x=>x.documentId);
  const isSingle = def => ['oneToOne','manyToOne','oneWay'].includes(def.relation);
  const scalarTypes = new Set(['string','text','richtext','uid','enumeration','integer','boolean']);
  const fields = ['brand_country','dynamic','brandPage','productPageBrand'];
  const protectedFields = [...Object.keys(SHARED),...Object.keys(VALUES),...Object.keys(RELATIONS),'description'].filter(k=>!fields.includes(k));
  const versions = ['ru/draft','ru/published','kk/draft','kk/published'];
  const sleep = ms => new Promise(resolve=>setTimeout(resolve,ms));
  class Blocked extends Error {}
  class Stopped extends Error {}
  function ensure(ok,message) { if (!ok) throw Error(message); }
  function requireRecord(ok,message) { if (!ok) throw new Blocked(message); }
  function verify(label,expected,actual) {
    if (!same(expected,actual)) {
      const e=Error('Нарушение целостности: '+label);
      e.integrity={label,expected,actual};
      throw e;
    }
  }
  function attributes(schema) {
    ensure(schema?.attributes,'Нет схемы '+schema?.uid);
    return Object.entries(schema.attributes).filter(([k])=>!SYSTEM.has(k));
  }
  function localized(schema) { return schema?.pluginOptions?.i18n?.localized===true || schema?.isLocalized===true; }
  function schemaContract(types,parts) {
    const root=types.get(UID);
    ensure(localized(root)&&root.options?.draftAndPublish===true,'Изменилась локализация/Draft & Publish Brand');
    const attrs=root.attributes;
    const expected=[...Object.keys(SHARED),...Object.keys(VALUES),...Object.keys(RELATIONS),'description'];
    ensure(same(sorted(attributes(root).map(([k])=>k)),sorted(expected)),'Изменился набор полей Brand');
    for(const [name,type] of Object.entries({...SHARED,...VALUES,description:'richtext'})) {
      ensure(attrs[name]?.type===type,'Изменился тип Brand.'+name);
      if(fields.includes(name)) ensure(attrs[name].pluginOptions?.i18n?.localized!==false,'Поле стало общим: Brand.'+name);
    }
    ensure(attrs.detail_picture.multiple===false&&attrs.pictures.multiple===true,'Изменилась кардинальность медиа Brand');
    ensure(attrs.brandPage.component==='brand-page.settings'&&attrs.brandPage.repeatable===false&&attrs.productPageBrand.component==='product-page.brand-settings'&&attrs.productPageBrand.repeatable===false,'Изменились компоненты Brand');
    ensure(same(sorted(attrs.dynamic.components),sorted(DZ)),'Изменились типы Dynamic Zone Brand');
    for(const [name,[target,relation,side,opposite]] of Object.entries(RELATIONS)) {
      const def=attrs[name], schema=types.get(target);
      ensure(def?.type==='relation'&&def.target===target&&def.relation===relation&&(!side||def[side]===opposite),'Изменилась связь Brand.'+name);
      ensure(schema?.options?.draftAndPublish===true&&localized(schema)===(name!=='brandStyle'),'Изменилась целевая схема '+target);
      if(opposite) {
        const reverse=schema.attributes?.[opposite];
        ensure(reverse?.target===UID&&reverse[side==='mappedBy'?'inversedBy':'mappedBy']===name,'Изменилась обратная связь '+target+'.'+opposite);
      }
    }
    for(const [uid,keys] of Object.entries(PARTS)) {
      const schema=parts.get(uid);
      ensure(schema&&same(sorted(attributes(schema).map(([k])=>k)),sorted(keys.split(' '))),'Изменилась схема компонента '+uid);
      for(const [key,def] of attributes(schema)) {
        const path=uid+'.'+key, edge=COMPONENT_EDGES[path];
        if(edge) ensure(def.type==='component'&&def.component===edge[0]&&!!def.repeatable===edge[1],'Изменилась вложенность '+path);
        else if(NESTED_RELATIONS.has(path)) ensure(def.type==='relation'&&def.target==='api::product.product'&&def.relation==='oneToMany'&&!def.mappedBy&&!def.inversedBy,'Изменилась связь '+path);
        else if(MEDIA_FIELDS.has(path)) ensure(def.type==='media'&&def.multiple===false,'Изменилась media схема '+path);
        else ensure(scalarTypes.has(def.type),'Неизвестный тип '+path+': '+def.type);
      }
    }
    return root;
  }
  function media(raw,def,label,strict) {
    if(raw===null) {
      requireRecord(!strict||!def.required,'Обязательное медиа пустое: '+label);
      return def.multiple?[]:null;
    }
    const id=x=>Number.isSafeInteger(x)?x:x?.id;
    if(def.multiple) {
      requireRecord(Array.isArray(raw)&&raw.every(x=>validId(id(x)))&&new Set(raw.map(id)).size===raw.length,'Некорректный media list: '+label);
      requireRecord(!strict||!def.required||raw.length>0,'Обязательное медиа пустое: '+label);
      return raw.map(id);
    }
    requireRecord(validId(id(raw)),'Некорректное media id: '+label);
    return id(raw);
  }
  function scalar(raw,def,label,strict) {
    requireRecord(raw!==undefined,'Нет поля '+label);
    if(raw===null) {
      requireRecord(!strict||!def.required,'Обязательное поле пустое: '+label);
      return null;
    }
    if(def.type==='boolean') requireRecord(typeof raw==='boolean','Некорректный boolean: '+label);
    else if(def.type==='integer') {
      requireRecord(Number.isSafeInteger(raw),'Некорректный integer: '+label);
      if(strict) requireRecord((def.min==null||raw>=def.min)&&(def.max==null||raw<=def.max),'Вне диапазона: '+label);
    } else {
      requireRecord(typeof raw==='string','Некорректная строка: '+label);
      if(strict) {
        requireRecord(!def.required||raw.trim().length>0,'Обязательная строка пустая: '+label);
        if(def.type==='enumeration') requireRecord(def.enum?.includes(raw),'Неизвестное значение: '+label);
        if(def.regex&&raw) requireRecord(new RegExp(def.regex).test(raw),'Неверный формат: '+label);
      }
    }
    return raw;
  }
  function countOf(raw,label) {
    if(raw===null) return 0;
    if(Array.isArray(raw)) return raw.length;
    if(raw&&validDoc(raw.documentId)) return 1;
    requireRecord(Number.isSafeInteger(raw?.count)&&raw.count>=0,'Нет count связи: '+label);
    return raw.count;
  }
  function protectedContent(raw,def,parts,label) {
    requireRecord(raw!==undefined,'Нет защищённого поля '+label);
    if(raw===null) return null;
    if(def.type==='media') return media(raw,def,label,false);
    if(def.type==='relation') return countOf(raw,label);
    if(def.type==='component'||def.type==='dynamiczone') {
      const part=v=>Object.fromEntries([...(def.type==='dynamiczone'?[['__component',v.__component]]:[]),...attributes(parts.get(def.type==='dynamiczone'?v.__component:def.component)).map(([k,d])=>[k,protectedContent(v[k],d,parts,label+'.'+k)])]);
      return def.repeatable||def.type==='dynamiczone'?raw.map(part):part(raw);
    }
    return raw;
  }
  function makeEngine(api,types,parts,report) {
    const root=schemaContract(types,parts);
    const attrs=root.attributes;
    const path=(uid,id,locale,status)=>'/content-manager/collection-types/'+uid+'/'+encodeURIComponent(id)+'?'+new URLSearchParams({...((localized(types.get(uid)))?{locale}:{}),status});
    const brandPath=id=>'/content-manager/collection-types/'+UID+'/'+encodeURIComponent(id);
    async function detail(uid,id,locale,status,optional=false) {
      const res=await api.get(path(uid,id,locale,status),{allow404:optional});
      if(res===null&&optional) return null;
      const row=res?.data;
      if(optional&&(!row||Object.keys(row).length===0)) return null;
      ensure(row?.documentId===id&&validId(row.id)&&(localized(types.get(uid))?row.locale===locale:row.locale==null),'Неверная версия '+uid+'/'+id+'/'+locale+'/'+status);
      ensure(status==='published'?typeof row.publishedAt==='string'&&row.publishedAt.length>0:row.publishedAt===null,'Неверный статус '+uid+'/'+id+'/'+locale+'/'+status);
      return row;
    }
    async function relationRows(uid,id,field,def,locale,status,count,nested=false) {
      requireRecord(!isSingle(def)||count<=1,'Несколько связей to-one: '+uid+'.'+field);
      if(count===0&&!nested) return [];
      const read=async(size,previousTotal=null)=>{
        const result=[],seen=new Map(),seenIds=new Set();
        let total=null;
        for await(const p of api.pages(page=>api.get('/content-manager/relations/'+uid+'/'+encodeURIComponent(id)+'/'+field+'?'+new URLSearchParams({locale,status,page:String(page),pageSize:String(size)})),{pageSize:size})) {
          if(total===null) total=p.total;
          ensure(previousTotal===null||p.total===previousTotal,'Изменилось число связей при повторном чтении '+uid+'.'+field);
          for(const item of p.rows) {
            requireRecord(validDoc(item.documentId)&&validId(item.id),'Некорректная связь '+uid+'.'+field);
            requireRecord(localized(types.get(def.target))?item.locale===locale:item.locale==null,'Связь другой локали '+uid+'.'+field+'/'+item.documentId);
            requireRecord(nested|| (status==='draft'?item.publishedAt===null:!!item.publishedAt),'Связь неверной версии '+uid+'.'+field+'/'+item.documentId);
            if(nested) requireRecord(item.publishedAt===null,'Вложенная Draft связь с Published записью '+uid+'.'+field);
            if(seen.has(item.documentId)) {
              const old=seen.get(item.documentId);
              if(size===api.pagination.relationPageSize&&old.id===item.id&&old.page!==p.page) {
                report.paginationFallbacks.push({uid,id,field,locale,status,from:api.pagination.relationPageSize,to:97,total});
                return read(97,total);
              }
              throw new Blocked('Дубли связей '+uid+'.'+field+'/'+item.documentId);
            }
            requireRecord(!seenIds.has(item.id),'Повтор numeric id '+uid+'.'+field);
            seen.set(item.documentId,{id:item.id,page:p.page});
            seenIds.add(item.id);
            result.push({id:item.id,documentId:item.documentId,locale:item.locale??null});
          }
        }
        requireRecord((nested||result.length===count)&&result.length===(total??0),'Неполный список связей '+uid+'/'+id+'/'+field+': '+result.length+'/'+count);
        return nested?result.reverse():result.sort((a,b)=>a.documentId.localeCompare(b.documentId));
      };
      return read(api.pagination.relationPageSize);
    }
    function publicQuery(locale) {
      const p=new URLSearchParams({locale,status:'published'});
      ['title','locale','publishedAt'].forEach((f,i)=>p.set('fields['+i+']',f));
      for(const uid of ['sections.brand-zone-banners','sections.brand-zone-products-sliders']) {
        const pre='populate[dynamic][on]['+uid+'][populate][products][fields]';
        ['name','locale','publishedAt'].forEach((f,i)=>p.set(pre+'['+i+']',f));
      }
      const pre='populate[dynamic][on][sections.brand-zone-extended-banner][populate][productGroups][populate][products][fields]';
      ['name','locale','publishedAt'].forEach((f,i)=>p.set(pre+'['+i+']',f));
      return p;
    }
    async function snapshot(id,locale,status,strict=false,protect=false) {
      const row=await detail(UID,id,locale,status,true);
      if(!row) return null;
      const values={},links={},componentIds={},componentsSeen=new Set();
      let publicPromise;
      async function publicRelations(component,field,def,label,count) {
        if(!publicPromise) publicPromise=api.get('/api/brands/'+encodeURIComponent(id)+'?'+publicQuery(locale)).then(response=>{
          const value=response?.data;
          requireRecord(value?.documentId===id&&value.locale===locale&&value.id===row.id&&!!value.publishedAt&&Array.isArray(value.dynamic),'Public API не подтвердил Published Brand '+locale+'/'+id);
          return value;
        }).catch(error=>{throw new Blocked('Не удалось проверить Published вложенные связи: '+error.message);});
        const data=await publicPromise;
        const segments=label.split('.');
        const ownerPath=segments.slice(0,-1);
        const rootPath=ownerPath.slice(0,2).join('.');
        const rootComponent=row.dynamic?.[Number(ownerPath[1])];
        requireRecord(ownerPath[0]==='dynamic'&&validId(rootComponent?.id),'Неизвестный путь Published связи '+label);
        const parents=data.dynamic.filter(x=>x?.id===rootComponent.id&&x.__component===rootComponent.__component);
        requireRecord(parents.length===1,'Public API: отсутствует или дублируется компонент '+rootPath);
        let item=parents[0];
        if(ownerPath.length===4&&ownerPath[2]==='productGroups') {
          const groups=item.productGroups;
          requireRecord(Array.isArray(groups),'Public API: нет productGroups '+label);
          const matches=groups.filter(x=>x?.id===component.id);
          requireRecord(matches.length===1,'Public API: отсутствует или дублируется productGroups '+label);
          item=matches[0];
        } else requireRecord(ownerPath.length===2,'Неизвестная вложенность Published связи '+label);
        requireRecord(item?.id===component.id&&Array.isArray(item[field]),'Public API: несовпадение компонента '+label);
        const result=item[field].map(x=>({id:x.id,documentId:x.documentId,locale:x.locale}));
        requireRecord(result.every(x=>validId(x.id)&&validDoc(x.documentId)&&x.locale===locale)&&item[field].every(x=>!!x.publishedAt)&&new Set(docs(result)).size===result.length,'Public API: неверные версии связей '+label);
        requireRecord(result.length===count,'Public API: count не совпал '+label+' '+result.length+'/'+count);
        return result;
      }
      async function part(uid,raw,label,dynamic=false) {
        requireRecord(raw&&typeof raw==='object'&&!Array.isArray(raw)&&validId(raw.id),'Нет ID компонента '+label);
        requireRecord(!componentsSeen.has(uid+'/'+raw.id),'Дубли компонента '+uid+'/'+raw.id);
        componentsSeen.add(uid+'/'+raw.id);
        componentIds[label]=raw.id;
        const obj=dynamic?{__component:uid}:{};
        for(const [name,def] of attributes(parts.get(uid))) obj[name]=await value(def,raw[name],label+'.'+name,uid,raw);
        if(strict&&uid==='brand-page.items') {
          const variants=['imageBlock','htmlTextBlock','bannerSlider','imageSlider','categoryLinks','brandZoneTitle'];
          requireRecord(variants.includes(obj.kind)&&obj[obj.kind]!==null&&variants.filter(k=>k!==obj.kind).every(k=>obj[k]===null),'Некорректный kind/вложенность '+label);
        }
        return obj;
      }
      async function value(def,raw,label,owner,ownerRow) {
        requireRecord(raw!==undefined,'Нет поля '+label);
        if(def.type==='media') return media(raw,def,label,strict);
        if(def.type==='relation') {
          const count=countOf(raw,label);
          const nested=owner!==UID;
          const rows=nested&&status==='published'?await publicRelations(ownerRow,label.split('.').pop(),def,label,count):await relationRows(owner,nested?ownerRow.id:id,label.split('.').pop(),def,locale,status,count,nested);
          links[label]={rows,def,owner};
          return docs(rows);
        }
        if(def.type==='component'||def.type==='dynamiczone') {
          const multiple=def.type==='dynamiczone'||def.repeatable===true;
          if(raw===null) {
            requireRecord(!strict||!def.required,'Обязательный компонент пустой: '+label);
            return multiple?[]:null;
          }
          if(multiple) {
            requireRecord(Array.isArray(raw),'Не массив компонентов: '+label);
            if(strict) requireRecord(raw.length>=(def.min??(def.required?1:0))&&(def.max==null||raw.length<=def.max),'Кардинальность компонента '+label);
            const items=[];
            for(let i=0;i<raw.length;i++) {
              const uid=def.type==='dynamiczone'?raw[i]?.__component:def.component;
              requireRecord(def.type!=='dynamiczone'||def.components.includes(uid),'Неизвестный тип Dynamic Zone '+label);
              items.push(await part(uid,raw[i],label+'.'+i,def.type==='dynamiczone'));
            }
            return items;
          }
          return part(def.component,raw,label);
        }
        return scalar(raw,def,label,strict);
      }
      for(const name of fields) values[name]=await value(attrs[name],row[name],name,UID,row);
      const protectedValues={};
      for(const name of protect?protectedFields:[]) {
        const def=attrs[name];
        if(def.type==='relation') protectedValues[name]=docs(await relationRows(UID,id,name,def,locale,status,countOf(row[name],name)));
        else protectedValues[name]=protectedContent(row[name],def,parts,name);
      }
      requireRecord(own(row,'description')&&(row.description===null||typeof row.description==='string'),'Нет защищённого description '+locale+'/'+id);
      return {id:row.id,documentId:id,locale,status,updatedAt:row.updatedAt,publishedAt:row.publishedAt,title:row.title,values,description:row.description,protectedValues,links,componentIds};
    }
    const logical=s=>s?{values:s.values,description:s.description,protectedValues:s.protectedValues}:null;
    const fingerprint=s=>s?{...logical(s),id:s.id,updatedAt:s.updatedAt,publishedAt:s.publishedAt,componentIds:s.componentIds,links:Object.fromEntries(Object.entries(s.links).map(([k,v])=>[k,v.rows]))}:null;
    async function capture(id) {
      const out={};
      for(const key of versions) {
        const [locale,status]=key.split('/');
        out[key]=await snapshot(id,locale,status,key==='ru/draft',true);
      }
      return out;
    }
    const logicalCapture=s=>Object.fromEntries(versions.map(k=>[k,logical(s[k])]));
    const fullCapture=s=>Object.fromEntries(versions.map(k=>[k,fingerprint(s[k])]));
    function differences(source,target) { return fields.filter(name=>!same(source.values[name],target.values[name])); }
    function relevantLinks(source,target,changed) {
      const items=new Map();
      const add=(snap,label,link)=>{
        if(!changed.includes(label.split('.')[0])) return;
        for(const row of link.rows) {
          const key=link.def.target+'/'+row.documentId;
          if(!items.has(key)) items.set(key,{uid:link.def.target,id:row.documentId,want:false,have:false,inverse:new Map()});
          const item=items.get(key);
          item[snap===source?'want':'have']=true;
          if(link.owner===UID) {
            const inverse=link.def.mappedBy||link.def.inversedBy;
            if(inverse) {
              if(!item.inverse.has(inverse)) item.inverse.set(inverse,{want:false,have:false});
              item.inverse.get(inverse)[snap===source?'want':'have']=true;
            }
          }
        }
      };
      for(const snap of [source,target]) for(const [label,link] of Object.entries(snap.links)) add(snap,label,link);
      return [...items.values()];
    }
    async function targets(source,target,changed) {
      const items=relevantLinks(source,target,changed),map=new Map();
      for(const item of items) {
        const draft=await detail(item.uid,item.id,'kk','draft',true);
        const published=await detail(item.uid,item.id,'kk','published',true);
        requireRecord(draft,'Нет целевой Draft записи KK '+item.uid+'/'+item.id);
        if(item.want) requireRecord(published,'Нет целевой Published записи KK '+item.uid+'/'+item.id);
        for(const [field,delta] of item.inverse) {
          if(!delta.want||delta.have) continue;
          const def=types.get(item.uid).attributes[field];
          if(isSingle(def)) {
            const rows=await relationRows(item.uid,item.id,field,def,'kk','draft',countOf(draft[field],item.uid+'.'+field));
            requireRecord(rows.every(x=>x.documentId===source.documentId),'Обратная связь принадлежит другой записи: '+item.uid+'/'+item.id+'/'+field);
          }
        }
        map.set(item.uid+'/'+item.id,{...item,draft,published});
      }
      return map;
    }
    function relationRef(row,temporary=false) {
      return {id:row.id,documentId:row.documentId,...(row.locale==='kk'?{locale:'kk'}:{}),...(temporary?{isTemporary:true}:{})};
    }
    function payload(source,target,changed,targetsMap,publish=false) {
      function targetRef(uid,id) {
        const item=targetsMap.get(uid+'/'+id);
        requireRecord(item?.draft,'Нет разрешённой целевой связи '+uid+'/'+id);
        return relationRef(item.draft,true);
      }
      function part(uid,value,label,dynamic=false) {
        const obj=dynamic?{__component:uid}:{};
        if(publish) {
          ensure(validId(target.componentIds[label]),'Нет сохранённого KK component id '+label);
          obj.id=target.componentIds[label];
        }
        for(const [name,def] of attributes(parts.get(uid))) obj[name]=convert(def,value[name],label+'.'+name);
        return obj;
      }
      function convert(def,value,label) {
        if(def.type==='relation') {
          if(publish) return {connect:[],disconnect:[]};
          if(label.includes('.')) return {set:value.map(id=>targetRef(def.target,id))};
          const have=target.links[label].rows;
          return {connect:value.filter(id=>!docs(have).includes(id)).map(id=>targetRef(def.target,id)),disconnect:have.filter(row=>!value.includes(row.documentId)).map(row=>relationRef(row))};
        }
        if(value===null) return null;
        if(def.type==='dynamiczone') return value.map((v,i)=>part(v.__component,v,label+'.'+i,true));
        if(def.type==='component') return def.repeatable?value.map((v,i)=>part(def.component,v,label+'.'+i)):part(def.component,value,label);
        return value;
      }
      const out={};
      for(const name of changed) out[name]=convert(attrs[name],source.values[name],name);
      ensure(Object.keys(out).every(name=>fields.includes(name)),'Поля вне scope Brand');
      return out;
    }
    function targetContent(uid,row,inverse) {
      if(!row) return null;
      function clean(def,value,label) {
        requireRecord(value!==undefined,'Нет поля target '+label);
        if(value===null) return null;
        if(def.type==='media') return media(value,def,label,false);
        if(def.type==='relation') return countOf(value,label);
        if(def.type==='component'||def.type==='dynamiczone') {
          const part=(v,key)=>Object.fromEntries([...(def.type==='dynamiczone'?[['__component',v.__component]]:[]),...attributes(parts.get(key)).map(([name,d])=>[name,clean(d,v[name],label+'.'+name)])]);
          return def.repeatable||def.type==='dynamiczone'?value.map(v=>part(v,def.type==='dynamiczone'?v.__component:def.component)):part(value,def.component);
        }
        return value;
      }
      return Object.fromEntries(attributes(types.get(uid)).filter(([name])=>!inverse.has(name)).map(([name,def])=>[name,clean(def,row[name],uid+'.'+name)]));
    }
    async function captureTargets(map) {
      const result=[];
      for(const item of map.values()) {
        if(item.want===item.have&&[...item.inverse.values()].every(delta=>delta.want===delta.have)) continue;
        const inverse=new Set([...item.inverse].filter(([,delta])=>delta.want!==delta.have).map(([field])=>field)),snap={};
        const langs=localized(types.get(item.uid))?['ru','kk']:['kk'];
        for(const locale of langs) for(const status of ['draft','published']) {
          const key=locale+'/'+status;
          const row=locale==='kk'?item[status]:await detail(item.uid,item.id,locale,status,true);
          snap[key]=targetContent(item.uid,row,locale==='kk'?inverse:new Set());
        }
        result.push({uid:item.uid,id:item.id,inverse:[...inverse],snap});
      }
      return result;
    }
    async function verifyTargets(backup) {
      for(const item of backup) for(const [key,expected] of Object.entries(item.snap)) {
        const [locale,status]=key.split('/');
        const row=await detail(item.uid,item.id,locale,status,true);
        verify('target '+item.uid+'/'+item.id+'/'+key,expected,targetContent(item.uid,row,locale==='kk'?new Set(item.inverse):new Set()));
      }
    }
    return {snapshot,capture,logical,logicalCapture,fullCapture,differences,targets,payload,captureTargets,verifyTargets,detail,brandPath};
  }
  function csv(rows) {
    const keys=['documentId','title','status','fields','reason','published'];
    const cell=v=>'"'+String(v??'').replace(/"/g,'""').replace(/^[=+\-@\t\r]/,m=>"'"+m)+'"';
    return '\ufeff'+[keys.join(','),...rows.map(row=>keys.map(k=>cell(Array.isArray(row[k])?row[k].join(';'):row[k])).join(','))].join('\r\n');
  }
  function download(name,text,type) {
    const url=URL.createObjectURL(new Blob([text],{type}));
    const a=document.createElement('a');
    a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  const exportCSV=(name,rows)=>download(name,csv(rows),'text/csv;charset=utf-8');
  const exportJSON=(name,value)=>download(name,JSON.stringify(value,null,2),'application/json;charset=utf-8');
  const api=window.__tm?.api,ds=window.__tm?.design;
  if(window[RUN]) return;
  ensure(api?.getAll&&ds?.createToolStatus,'Обновите расширения через forceUpdate()');
  window[RUN]=true;
  window.brandSyncStop=false;
  const report={status:'running',stage:'config',startedAt:new Date().toISOString(),config:[],results:[],paginationFallbacks:[],errors:[],pending:null};
  window.brandSyncWorkflowReport=report;
  let ui,stop,ready,saveConfig,saveResults,engine,configExported=false;
  const render=(phase,done,total,detail='')=>{
    ui.phase.textContent=phase;
    ui.setProgress(done,total);
    ui.detail.textContent=ds.formatToolProgress(done,total)+(detail?'\n'+detail:'');
  };
  const guard=()=>{if(window.brandSyncStop) throw new Stopped('Остановлено пользователем');};
  const lockCheck=()=>{for(const key of JOURNALS) ensure(!localStorage.getItem(key),'Есть незавершённая операция: '+key);};
  const rowFor=(id,title,status,fields=[],reason='',published=false)=>({documentId:id,title,status,fields,reason,published});
  function waitReady(count,total) {
    report.stage='confirmation';
    render('Конфиг готов',total,total,'К синхронизации: '+count+'\nПросмотрите CSV и нажмите «Готово».');
    stop.textContent='Отмена';ready.hidden=false;
    return new Promise(resolve=>{
      const finish=ok=>{
        ready.hidden=true;ready.onclick=null;stop.textContent='Остановить';stop.onclick=stopAction;
        ui.dialog.removeEventListener('cancel',cancel);resolve(ok);
      };
      const cancel=()=>finish(false);
      ready.onclick=()=>finish(true);stop.onclick=cancel;
      ui.dialog.addEventListener('cancel',cancel);
    });
  }
  function stopAction() { window.brandSyncStop=true;stop.disabled=true;stop.textContent='Остановка…'; }
  function journal(saved,stage) {
    saved.stage=stage;report.pending={documentId:saved.documentId,stage};
    const data=JSON.stringify(saved);
    localStorage.setItem(JOURNAL,data);
    ensure(localStorage.getItem(JOURNAL)===data,'Не удалось сохранить журнал');
  }
  async function recover(raw) {
    report.stage='recovery';
    const saved=JSON.parse(raw);
    ensure(validDoc(saved.documentId)&&saved.stage==='publish'&&saved.contract===2&&saved.backup&&saved.expected&&Array.isArray(saved.targets),'Незавершённый Save требует ручной диагностики');
    render('Проверка незавершённой публикации',0,1,saved.documentId);
    stop.disabled=true;
    const now=await engine.capture(saved.documentId),logical=engine.logicalCapture(now);
    verify('Recovery RU Draft',saved.backup['ru/draft'],logical['ru/draft']);
    verify('Recovery RU Published',saved.backup['ru/published'],logical['ru/published']);
    verify('Recovery KK Draft',saved.expected,logical['kk/draft']);
    verify('Recovery KK Published',saved.expected,logical['kk/published']);
    ensure(now['kk/published']?.publishedAt&&now['kk/published'].publishedAt!==saved.oldPublishedAt,'Не подтверждена новая публикация');
    await engine.verifyTargets(saved.targets);
    if(!confirm('Предыдущая публикация проверена. Снять блокировку без записи в CMS?')) {report.status='cancelled';return;}
    ensure(localStorage.getItem(JOURNAL)===raw,'Журнал изменился');
    localStorage.removeItem(JOURNAL);
    report.results.push(rowFor(saved.documentId,saved.title,'recovered',saved.fields,'Публикация проверена',true));
    report.status='completed';
  }
  async function sync(id,title) {
    let saved=null,writeStarted=false;
    try {
      guard();lockCheck();
      const before=await engine.capture(id);
      const source=before['ru/draft'],target=before['kk/draft'];
      requireRecord(source,'Нет RU Draft');requireRecord(target,'Нет KK Draft');
      const changed=engine.differences(source,target);
      if(!changed.length) return rowFor(id,title,'clean');
      const map=await engine.targets(source,target,changed);
      const targetBackup=await engine.captureTargets(map);
      const backup=engine.logicalCapture(before),fp=engine.fullCapture(before);
      const expected={values:source.values,description:target.description,protectedValues:target.protectedValues};
      const body=engine.payload(source,target,changed,map);
      const fresh=await engine.capture(id);
      verify('Перед Save',fp,engine.fullCapture(fresh));
      await engine.verifyTargets(targetBackup);
      const latestMap=await engine.targets(fresh['ru/draft'],fresh['kk/draft'],changed);
      verify('Payload перед Save',body,engine.payload(fresh['ru/draft'],fresh['kk/draft'],changed,latestMap));
      guard();lockCheck();
      saved={contract:2,documentId:id,title,fields:changed,backup,expected,targets:targetBackup,oldPublishedAt:before['kk/published']?.publishedAt??null,capturedAt:new Date().toISOString(),body,stage:'save'};
      journal(saved,'save');
      writeStarted=true;
      await api.put(engine.brandPath(id)+'?locale=kk',body);
      const afterSave=await engine.capture(id),a=engine.logicalCapture(afterSave);
      verify('RU Draft после Save',backup['ru/draft'],a['ru/draft']);
      verify('RU Published после Save',backup['ru/published'],a['ru/published']);
      verify('KK Draft после Save',expected,a['kk/draft']);
      verify('KK Published после Save',backup['kk/published'],a['kk/published']);
      await engine.verifyTargets(targetBackup);
      const beforePublish=await engine.capture(id);
      verify('Перед Publish',engine.fullCapture(afterSave),engine.fullCapture(beforePublish));
      await engine.verifyTargets(targetBackup);
      const publishBody=engine.payload(beforePublish['kk/draft'],beforePublish['kk/draft'],fields,new Map(),true);
      saved.publishBody=publishBody;
      journal(saved,'publish');
      await api.post(engine.brandPath(id)+'/actions/publish?locale=kk',publishBody);
      const after=await engine.capture(id),b=engine.logicalCapture(after);
      verify('RU Draft после Publish',backup['ru/draft'],b['ru/draft']);
      verify('RU Published после Publish',backup['ru/published'],b['ru/published']);
      verify('KK Draft после Publish',expected,b['kk/draft']);
      verify('KK Published после Publish',expected,b['kk/published']);
      ensure(after['kk/published']?.publishedAt&&after['kk/published'].publishedAt!==saved.oldPublishedAt,'Не подтверждена новая KK Published версия');
      await engine.verifyTargets(targetBackup);
      localStorage.removeItem(JOURNAL);report.pending=null;
      return rowFor(id,title,'completed',changed,'',true);
    } catch(error) {
      if(!writeStarted&&error instanceof Blocked) return rowFor(id,title,'blocked',[],error.message);
      if(!writeStarted&&error instanceof Stopped) throw error;
      report.errors.push({documentId:id,stage:saved?.stage??'preflight',message:error.message,integrity:error.integrity??null});
      if(writeStarted||error.integrity) exportJSON('brand-sync-integrity-'+id+'.json',{saved,error:error.message,integrity:error.integrity??null,pending:report.pending});
      throw error;
    }
  }
  try {
    ui=ds.createToolStatus('sync/brands.js');
    stop=ui.button('Остановить');ready=ui.button('Готово');
    ready.classList.add('tm-ds-button-primary');
    saveConfig=ui.button('Скачать конфиг');saveResults=ui.button('Скачать отчёт CSV');
    ready.hidden=saveConfig.hidden=saveResults.hidden=true;
    stop.onclick=stopAction;saveConfig.onclick=()=>exportCSV('brand-config.csv',report.config);
    saveResults.onclick=()=>exportCSV('brand-sync-results.csv',report.results);
    ui.open();
    for(const key of JOURNALS.filter(k=>k!==JOURNAL)) ensure(!localStorage.getItem(key),'Есть незавершённая операция: '+key);
    const [types,parts]=await Promise.all([api.get('/content-manager/content-types'),api.get('/content-manager/components')]);
    ensure(Array.isArray(types?.data)&&Array.isArray(parts?.data),'Не удалось прочитать схемы CMS');
    engine=makeEngine(api,new Map(types.data.map(x=>[x.uid,x])),new Map(parts.data.map(x=>[x.uid,x])),report);
    const pending=localStorage.getItem(JOURNAL);
    if(pending) {
      try {await recover(pending);}
      catch(error) {exportJSON('brand-sync-recovery.json',{journal:JSON.parse(pending),error:error.message,integrity:error.integrity??null});throw error;}
    } else {
      render('Конфигурация · чтение RU Draft',0,0);
      const rows=await api.getAll('/content-manager/collection-types/'+UID+'?locale=ru&status=draft&sort=id:ASC',{pageSize:api.pagination.collectionPageSize,parallel:false,guard,onPage:(done,total)=>render('Чтение RU Draft',done,total)});
      ensure(rows.every(x=>validDoc(x.documentId)&&validId(x.id)&&x.locale==='ru'&&x.publishedAt===null),'Неверный список RU Draft');
      const candidates=[];
      for(let i=0;i<rows.length;i++) {
        guard();
        const row=rows[i],id=row.documentId,title=row.title??row.name??id;
        render('Конфигурация · сравнение',i,rows.length,title+' · К синхронизации: '+candidates.length);
        try {
          const ru=await engine.snapshot(id,'ru','draft',true),kk=await engine.snapshot(id,'kk','draft');
          requireRecord(ru,'Нет RU Draft');requireRecord(kk,'Нет KK Draft');
          const changed=engine.differences(ru,kk);
          if(changed.length) {
            report.config.push(rowFor(id,title,'candidate',changed));
            candidates.push({id,title,nested:changed.includes('dynamic')&&Object.values(ru.links).some(link=>link.owner!==UID&&link.rows.length>0)});
          } else report.config.push(rowFor(id,title,'clean'));
        } catch(error) {
          if(!(error instanceof Blocked)) throw error;
          report.config.push(rowFor(id,title,'blocked',[],error.message));
        }
      }
      saveConfig.hidden=false;exportCSV('brand-config.csv',report.config);configExported=true;
      if(!candidates.length) {
        report.results=report.config.map(row=>({...row}));
        report.status=report.config.some(x=>x.status==='blocked')?'partial':'completed';
      }
      else if(!await waitReady(candidates.length,rows.length)) report.status='cancelled';
      else {
        report.stage='sync';
        candidates.sort((a,b)=>Number(b.nested)-Number(a.nested));
        report.results=candidates.map(x=>rowFor(x.id,x.title,'pending'));
        let pilot=false;
        for(let i=0;i<candidates.length;i++) {
          guard();
          const {id,title}=candidates[i];
          render('Синхронизация RU → KK',i,candidates.length,title);
          try {report.results[i]=await sync(id,title);}
          catch(error) {report.results[i]=rowFor(id,title,'stopped',[],error.message);throw error;}
          render('Синхронизация RU → KK',i+1,candidates.length,title);
          if(report.results[i].published&&!pilot) {
            pilot=true;
            if(i+1<candidates.length&&!confirm('Контрольный бренд '+title+' сохранён, опубликован и проверен. Продолжить остальные '+(candidates.length-i-1)+'?')) {
              report.status='stopped';break;
            }
          }
          if(i+1<candidates.length) await sleep(350);
        }
        if(report.status==='running') report.status=report.config.some(x=>x.status==='blocked')||report.results.some(x=>!['completed','clean'].includes(x.status))?'partial':'completed';
      }
    }
  } catch(error) {
    report.status=error instanceof Stopped||window.brandSyncStop?'stopped':'error';
    report.errors.push({stage:report.stage,message:error.message,integrity:error.integrity??null});
    console.error(TAG,error);
  } finally {
    report.finishedAt=new Date().toISOString();
    try {
      if(report.config.length) {saveConfig.hidden=false;if(!configExported) exportCSV('brand-config.csv',report.config);}
      if(report.results.length) {saveResults.hidden=false;exportCSV('brand-sync-results.csv',report.results);}
      if(ui&&stop) {
        ready.hidden=true;
        const rows=report.results;
        render({completed:'Синхронизация завершена',partial:'Завершено с исключениями',cancelled:'Отменено',stopped:'Остановлено',error:'Ошибка · запись остановлена'}[report.status]??report.status,report.stage==='sync'?rows.filter(x=>x.status!=='pending').length:report.config.length,report.stage==='sync'?rows.length:report.config.length,'К синхронизации: '+report.config.filter(x=>x.status==='candidate').length+' · Опубликовано: '+rows.filter(x=>x.published).length+' · Исключения: '+(report.config.filter(x=>x.status==='blocked').length+rows.filter(x=>x.status==='blocked').length)+(report.errors.length?'\n'+report.errors.at(-1).message:''));
        ui.finish(stop);
      }
    } finally {window[RUN]=false;console.log(TAG,report);}
  }
})();
