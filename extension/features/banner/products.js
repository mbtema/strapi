(function bannerProducts() {
    'use strict';

    const { api, dom, design } = window.__tm ?? {};
    const feature = 'features/banner/products';
    if (!api || !dom || !design) return console.warn('[Баннер] Недоступны общие сервисы');
    if (dom.has(feature)) return;

    const uid = 'api::banner.banner';
    const collections = '/content-manager/collection-types/';
    const field = 'main input[name="products"][role="combobox"]';
    let running = false;
    const slot = document.createElement('div');
    slot.setAttribute('data-tm-ds', '');
    slot.setAttribute('data-tm-banner-products', '');
    slot.style.marginBlock = '4px';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tm-ds-button';
    button.textContent = 'Перенести из RU и опубликовать KK';
    button.title = 'Заменит товары по списку RU, включая пустой список, и опубликует весь черновик KK';
    slot.append(button);

    function current() {
        const params = new URLSearchParams(location.search);
        if (params.get('plugins[i18n][locale]') !== 'kk' || ![null, 'draft'].includes(params.get('status'))) return;
        const id = decodeURIComponent(location.pathname).match(/^\/admin\/content-manager\/collection-types\/api::banner\.banner\/([a-z0-9]+)\/?$/i)?.[1];
        if (!id || ['create', 'configuration', 'configurations'].includes(id)) return;
        if (document.querySelector('[role="tab"][aria-selected="true"][aria-controls$="-content-published"]')) return;
        const input = document.querySelector(field);
        const label = input?.labels?.[0];
        if (label && !input.disabled && input.getAttribute('aria-disabled') !== 'true') return { id, input, label };
    }

    function mount() {
        const ctx = current();
        if (!ctx) return slot.remove();
        if (ctx.label.nextElementSibling !== slot) ctx.label.after(slot);
    }

    function check(value, message) {
        if (!value) throw Error(message);
    }

    function products(rows, locale, published = false) {
        const map = new Map(), ids = new Set();
        for (const row of rows) {
            const { id, documentId } = row;
            check(row.locale === locale && (published ? !!row.publishedAt : row.publishedAt === null) &&
                Number.isSafeInteger(id) && id > 0 && typeof documentId === 'string' &&
                /^[a-z0-9]+$/i.test(documentId) && !map.has(documentId) && !ids.has(id),
                'Проверьте версию или дубль товара ' + documentId + ' (' + locale + ')');
            map.set(documentId, row);
            ids.add(id);
        }
        return map;
    }

    async function read(id, locale, guard, publication) {
        const query = '?locale=' + locale + '&status=' + (publication ? 'published' : 'draft');
        const data = publication ?? (await api.get(collections + uid + '/' + id + query, { guard })).data;
        const count = data?.products?.count;
        check(data?.documentId === id && data.locale === locale && (publication ? !!data.publishedAt : data.publishedAt === null) &&
            Number.isSafeInteger(count) && count >= 0, 'Проверьте версию баннера ' + locale);
        const rows = count ? await api.getAll('/content-manager/relations/' + uid + '/' + id + '/products' + query,
            { pageSize: 100, allowMissingPage: true, guard }) : [];
        check(rows.length === count, 'Количество связей изменилось, проверьте ' + locale);
        return { items: products(rows.reverse(), locale, !!publication), status: data.status };
    }

    async function resolve(missing, guard) {
        const rows = [];
        for (let i = 0; i < missing.length; i += 50) {
            const batch = missing.slice(i, i + 50);
            const filter = batch.map((id, n) => '&filters[documentId][$in][' + n + ']=' + id).join('');
            rows.push(...await api.getAll(collections + 'api::product.product?locale=kk&status=draft' + filter,
                { pageSize: batch.length, allowMissingPage: true, guard }));
        }
        const targets = products(rows, 'kk');
        const absent = missing.filter(id => !targets.has(id));
        check(!absent.length, 'Нет KK у товаров (' + absent.length + '): ' + absent.slice(0, 3).join(', '));
        check(targets.size === missing.length, 'Получены посторонние товары KK');
        return missing.map(id => targets.get(id));
    }

    function same(a, b) {
        return a.length === b.length && a.every((p, i) => p.documentId === b[i].documentId && p.id === b[i].id);
    }

    function clean() {
        const saves = [...document.querySelectorAll('main button')].filter(b => /^(Save|Сохранить)$/i.test(b.textContent.trim()));
        check(saves.length === 1 && saves[0].disabled, 'Сначала сохраните правки в карточке KK');
    }

    async function run() {
        const ctx = current();
        if (running || !ctx) return;
        const { id, input } = ctx;
        const url = location.href;
        const guard = () => {
            check(location.href === url && current()?.input === input, 'Карточка изменилась');
            clean();
        };
        running = true;
        button.disabled = true;
        const title = button.textContent;
        let sent = false;
        try {
            guard();
            button.textContent = 'Сравниваю товары…';
            const [{ items: ru }, { items: kk, status }] = await Promise.all(
                ['ru', 'kk'].map(locale => read(id, locale, guard))
            );
            const missing = [...ru.keys()].filter(key => !kk.has(key));
            const targets = new Map(kk);
            for (const p of await resolve(missing, guard)) targets.set(p.documentId, p);
            const expected = [...ru.keys()].map(key => targets.get(key));
            guard();
            if (same([...kk.values()], expected) && status === 'published') {
                design.showToast('Товары уже совпадают, баннер KK опубликован');
                return;
            }
            const unavailable = expected.filter(p => !['modified', 'published'].includes(p.status));
            check(!unavailable.length, 'Проверьте публикацию товаров KK (' + unavailable.length + '): ' +
                unavailable.slice(0, 3).map(p => p.documentId).join(', '));
            const set = expected.map(({ id, documentId }) => ({ id, documentId, locale: 'kk', isTemporary: true }));
            button.textContent = 'Публикую KK…';
            sent = true;
            const result = await api.post(collections + uid + '/' + id + '/actions/publish?locale=kk',
                { products: { set } }, { guard });
            check(result?.data?.documentId === id && result.data.locale === 'kk' && result.data.publishedAt,
                'Нет подтверждения публикации KK');
            button.textContent = 'Проверяю результат…';
            const [source, draft, published] = await Promise.all([
                read(id, 'ru', guard), read(id, 'kk', guard), read(id, 'kk', guard, result.data)
            ]);
            check(same([...ru.values()], [...source.items.values()]), 'Изменились товары RU');
            check(same(expected, [...draft.items.values()]), 'Не совпали товары в черновике KK');
            const keys = [...published.items.keys()];
            check(keys.length === expected.length && expected.every((p, i) => p.documentId === keys[i]),
                'Не совпали опубликованные товары KK');
            guard();
            location.reload();
        } catch (error) {
            console.warn('[Баннер] Перенос товаров', id, error);
            design.showToast((sent ? 'Проверьте результат публикации KK. ' : '') + error.message, 'error');
        } finally {
            button.textContent = title;
            button.disabled = running = false;
        }
    }

    button.addEventListener('click', run);
    dom.subscribe(feature, mount, {
        attributes: ['aria-selected', 'disabled', 'aria-disabled', 'name', 'id', 'for'],
        events: ['popstate', 'pageshow']
    });
})();
