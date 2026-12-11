(() => {
  'use strict';
  const tm = window.__tm ??= {};
  if (tm.bitrix) return;
  function parseProductUrl(value) {
    let url;
    try { url = new URL(String(value).trim()); } catch { throw new Error('Вставьте полный URL карточки Bitrix Admin'); }
    const q = url.searchParams;
    const id = q.get('ID');
    if (url.origin !== 'https://www.monamie.kz' ||
        url.username || url.password || url.hash ||
        url.pathname !== '/bitrix/admin/iblock_element_edit.php' ||
        q.get('IBLOCK_ID') !== '1' || q.get('type') !== 'catalog' ||
        q.get('lang') !== 'ru' || !/^[1-9]\d{0,14}$/.test(id || '') ||
        ['ID','IBLOCK_ID','type','lang'].some(key => q.getAll(key).length !== 1)) {
      throw new Error('Нужна RU-карточка товара Bitrix Admin (IBLOCK_ID=1)');
    }
    return id;
  }
  async function readProductCard(value) {
    const id = parseProductUrl(value);
    if (typeof window.__tmBitrixReadProductCard !== 'function') {
      throw new Error('Обновите strapi-extensions в Tampermonkey до версии 1.7.0');
    }
    const html = await window.__tmBitrixReadProductCard(id);
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const name = doc.querySelector('input[name="NAME"]')?.value?.trim();
    const active = doc.querySelector('input[type="checkbox"][name="ACTIVE"]');
    const detailText = doc.querySelector('textarea[name="DETAIL_TEXT"]');
    if (!name || !active || !detailText) {
      throw new Error('Bitrix не вернул поля товара. Проверьте сессию и доступ к карточке');
    }
    const formId = doc.querySelector('input[type="hidden"][name="ID"]')?.value;
    if (formId && formId !== id) throw new Error('Bitrix вернул другой ID товара');
    return { id, name, doc };
  }
  async function readProductImage(url){
    if(typeof window.__tmBitrixReadImage!=='function')throw Error('Обновите strapi-extensions в Tampermonkey до версии 1.8.0');
    const {mime,base64}=JSON.parse(await window.__tmBitrixReadImage(url));
    if(!['image/jpeg','image/png','image/webp','image/gif'].includes(mime)||typeof base64!=='string'||base64.length>Math.ceil(20*1024*1024/3)*4)throw Error('Некорректный ответ Bitrix Media');
    const binary=atob(base64);
    if(!binary.length||binary.length>20*1024*1024)throw Error('Некорректный размер Bitrix Media');
    return new Blob([Uint8Array.from(binary,x=>x.charCodeAt(0))],{type:mime});
  }
  tm.bitrix = Object.freeze({ parseProductUrl, readProductCard, readProductImage });
})();
