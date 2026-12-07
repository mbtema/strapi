(() => {
  'use strict';
  if (window.__tmBitrix) return;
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
  window.__tmBitrix = Object.freeze({ parseProductUrl, readProductCard });
})();
