(function () {
    'use strict';

    if (window.__tmBarcodeExtractor) return;

    let running = false;

    function getContext() {
        const match = location.pathname.match(/^\/admin\/content-manager\/collection-types\/api::product\.product\/([a-zA-Z0-9]+)\/?$/);
        if (!match || ['create', 'configuration', 'configurations'].includes(match[1])) return null;

        const locale = new URLSearchParams(location.search).get('plugins[i18n][locale]') || 'ru';
        return { documentId: match[1], locale, href: location.href };
    }

    async function get(url) {
        const token = window.__tmStrapiAuth?.getToken();
        if (!token) throw new Error('Нет авторизации Strapi');

        const response = await fetch(url, {
            method: 'GET',
            credentials: 'include',
            headers: { Accept: 'application/json', Authorization: 'Bearer ' + token }
        });

        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
    }

    async function run() {
        const context = getContext();
        if (!context || running) return null;

        running = true;
        try {
            const { documentId, locale, href } = context;
            const params = new URLSearchParams({ locale, status: 'draft', pageSize: '5', page: '1' });
            const relations = await get('/content-manager/relations/api::product.product/' + encodeURIComponent(documentId) + '/attributes?' + params);
            if (!Array.isArray(relations?.results)) throw new Error('Некорректный ответ attributes');

            const first = relations.results[0];
            if (!first) throw new Error('У товара нет attributes');
            if (!first.documentId || first.locale !== locale) throw new Error('Не удалось определить первый Attribute текущей локали');

            if (location.href !== href) return null;

            const query = new URLSearchParams({ locale, status: 'draft' });
            const detail = await get('/content-manager/collection-types/api::attribute.attribute/' + encodeURIComponent(first.documentId) + '?' + query);
            const attribute = detail?.data;
            if (attribute?.documentId !== first.documentId || attribute.locale !== locale) throw new Error('Ответ Attribute не соответствует первой связи');

            const barcode = typeof attribute.barcode === 'string' ? attribute.barcode.trim() : '';
            if (!barcode) throw new Error('У первого Attribute нет barcode');
            if (location.href !== href) return null;

            await navigator.clipboard.writeText(barcode);
            console.info('[barcodeExtractor] Штрихкод скопирован');
            try {
                if (!window.__tmStrapiDesignSystem?.showToast('Штрихкод скопирован: ' + barcode)) {
                    console.warn('[barcodeExtractor] Уведомление недоступно');
                }
            } catch (error) {
                console.warn('[barcodeExtractor] Не удалось показать уведомление:', error.message);
            }
            return barcode;
        } catch (error) {
            console.warn('[barcodeExtractor]', error.message);
            return null;
        } finally {
            running = false;
        }
    }

    document.addEventListener('keydown', event => {
        if (!event.altKey || event.ctrlKey || event.shiftKey || event.metaKey ||
            event.code !== 'KeyB' || event.repeat || event.isComposing || event.defaultPrevented ||
            !getContext() || document.querySelector('dialog[open], [role="dialog"][aria-modal="true"], [role="alertdialog"]')) return;

        event.preventDefault();
        event.stopPropagation();
        void run();
    }, true);

    window.__tmBarcodeExtractor = { run };
})();
