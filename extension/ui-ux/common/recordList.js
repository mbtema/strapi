(function () {
    'use strict';

    const dom = window.__tm?.dom;
    if (!dom) {
        console.warn('[common/recordList] DOM-сервис недоступен. Выполните forceUpdate()');
        return;
    }

    const GLOBAL_KEY = '__tmRecordList';
    const LEGACY_SCROLLBAR_KEY = '__tmRecordListScrollbars';
    const STYLE_ID = 'tm-record-list-style';
    const CREATED_ATTR = 'data-tm-created';
    const MODIFIED_ATTR = 'data-tm-modified';

    const HIDDEN_ATTR = 'data-tm-record-list-scrollbars-hidden';
    const SHADOW_ATTR = 'data-tm-record-list-overflow-shadow';
    const SELECT_CELL_ATTR = 'data-tm-record-list-select-cell';
    const ACTIONS_ATTR = 'data-tm-record-list-select-actions';
    const LINK_ATTR = 'data-tm-record-list-row-link';
    const LINK_READY_ATTR = 'data-tm-record-list-row-link-ready';
    const COLUMN_HIDDEN_ATTR = 'data-tm-record-list-hidden-column';
    const LOCALES_CELL_ATTR = 'data-tm-record-list-locales-cell';
    const LOCALES_BUTTON_ATTR = 'data-tm-record-list-locales-button';
    const HAS_RU_ATTR = 'data-tm-record-list-has-ru';
    const HAS_KK_ATTR = 'data-tm-record-list-has-kk';
    const BARCODES_ATTR = 'data-tm-record-list-barcodes';
    const CREATED_DATE_ATTR = 'data-tm-record-list-created-date';
    const NAME_WRAP_ATTR = 'data-tm-record-list-name-wrap';
    const PRODUCT_COLUMN_ATTR = 'data-tm-record-list-product-column';
    const PRODUCT_UID = 'api::product.product';

    const HIDDEN_COLUMNS = new Set([
        'to be released in'
    ]);

    const TABLE_SELECTOR = 'table, [role="table"], [role="grid"]';
    const LIST_TABLE_SELECTOR = 'main#main-content table[role="grid"]';
    const LIST_PATH_RE = /^\/admin\/content-manager\/collection-types\/([^/]+)\/?$/;
    const OVERFLOW_RE = /^(auto|scroll|overlay)$/;

    let subscription;
    let destroyed = false;
    let mappingKey = '';
    let idToDocumentId = new Map();
    let idToBarcodes = new Map();
    let mappingPromise = null;

    function ensureStyle() {
        if (document.getElementById(STYLE_ID)) return;
        const style = document.createElement('style');
        style.id = STYLE_ID;

        style.textContent = `
            [${HIDDEN_ATTR}],
            main:has(${TABLE_SELECTOR}) {
                scrollbar-width: none !important;
                -ms-overflow-style: none !important;
            }

            [${HIDDEN_ATTR}]::-webkit-scrollbar,
            main:has(${TABLE_SELECTOR})::-webkit-scrollbar {
                width: 0 !important;
                height: 0 !important;
                display: none !important;
            }

            [${SHADOW_ATTR}]::before,
            [${SHADOW_ATTR}]::after {
                content: none !important;
                display: none !important;
                background: none !important;
                background-image: none !important;
                box-shadow: none !important;
                opacity: 0 !important;
                pointer-events: none !important;
            }

            th[${SELECT_CELL_ATTR}],
            td[${SELECT_CELL_ATTR}]:has([${LINK_ATTR}]) {
                width: 36px !important;
                min-width: 36px !important;
                max-width: 36px !important;
                padding-inline: var(--tm-ds-space1) !important;
                box-sizing: border-box !important;
            }

            th[${SELECT_CELL_ATTR}] :is(button[role="checkbox"], input[type="checkbox"]),
            td[${SELECT_CELL_ATTR}] [${ACTIONS_ATTR}]:has(> [${LINK_ATTR}]) > button[role="checkbox"] {
                display: none !important;
            }

            [${ACTIONS_ATTR}] {
                display: inline-flex !important;
                align-items: center !important;
                justify-content: flex-start !important;
                gap: 0 !important;
                width: max-content !important;
                min-width: 0 !important;
                white-space: nowrap !important;
            }

            [${LINK_ATTR}] {
                flex: 0 0 22px !important;
                width: 22px !important;
                height: 22px !important;
                margin: 0 !important;
                padding: 0 !important;
            }

            [${LINK_ATTR}] svg {
                fill: none !important;
                stroke: currentColor !important;
                stroke-width: 2 !important;
                stroke-linecap: round !important;
                stroke-linejoin: round !important;
            }

            [${LINK_ATTR}][${LINK_READY_ATTR}="false"] {
                opacity: 0.55 !important;
            }

            [${LINK_ATTR}]:not(:hover):not(:focus-visible) {
                color: transparent !important;
                background: transparent !important;
                border-color: transparent !important;
                box-shadow: none !important;
            }

            td:has(> [${BARCODES_ATTR}]) > button[aria-haspopup="menu"] {
                display: none !important;
            }

            [${BARCODES_ATTR}] {
                display: block;
                white-space: pre;
                user-select: text !important;
                cursor: text;
                font-size: var(--tm-ds-text-size);
                line-height: var(--tm-ds-text-line);
                font-variant-numeric: tabular-nums;
            }

            td:has(> [${CREATED_DATE_ATTR}]) {
                font-size: 0 !important;
            }

            td:has(> [${CREATED_DATE_ATTR}]) > :not([${CREATED_DATE_ATTR}]) {
                display: none !important;
            }

            [${CREATED_DATE_ATTR}] {
                font-size: var(--tm-ds-text-size);
                line-height: var(--tm-ds-text-line);
                white-space: nowrap;
                font-variant-numeric: tabular-nums;
                color: var(--tm-ds-neutral800);
            }

            td[${NAME_WRAP_ATTR}] {
                min-width: 240px !important;
            }

            td[${NAME_WRAP_ATTR}],
            td[${NAME_WRAP_ATTR}] :is(span, p, div) {
                white-space: normal !important;
                overflow-wrap: break-word !important;
                word-break: normal !important;
                text-overflow: clip !important;
                -webkit-line-clamp: unset !important;
                line-clamp: none !important;
            }

            [${PRODUCT_COLUMN_ATTR}] {
                box-sizing: border-box;
            }

            [${PRODUCT_COLUMN_ATTR}="name"] {
                width: 100% !important;
                min-width: 240px !important;
            }

            td[${PRODUCT_COLUMN_ATTR}="name"] :is(span, p, div) {
                max-width: 100% !important;
            }

            [${PRODUCT_COLUMN_ATTR}="detail_picture"],
            [${PRODUCT_COLUMN_ATTR}="attributes"],
            [${PRODUCT_COLUMN_ATTR}="brand"],
            [${PRODUCT_COLUMN_ATTR}="createdat"],
            [${PRODUCT_COLUMN_ATTR}="status"],
            [${PRODUCT_COLUMN_ATTR}="actions"] {
                width: var(--tm-product-column-width) !important;
                min-width: var(--tm-product-column-width) !important;
                max-width: var(--tm-product-column-width) !important;
                padding-inline: var(--tm-ds-space2) !important;
            }

            [${PRODUCT_COLUMN_ATTR}="detail_picture"] { --tm-product-column-width: 104px; }
            [${PRODUCT_COLUMN_ATTR}="attributes"] { --tm-product-column-width: 140px; }
            [${PRODUCT_COLUMN_ATTR}="brand"] { --tm-product-column-width: 180px; }
            [${PRODUCT_COLUMN_ATTR}="createdat"] { --tm-product-column-width: 110px; }
            [${PRODUCT_COLUMN_ATTR}="status"] { --tm-product-column-width: 110px; }
            [${PRODUCT_COLUMN_ATTR}="actions"] { --tm-product-column-width: 48px; }

            td[${PRODUCT_COLUMN_ATTR}="brand"] > span {
                max-width: calc(180px - 2 * var(--tm-ds-space2)) !important;
            }

            td[${PRODUCT_COLUMN_ATTR}="createdat"] > span:not([${CREATED_DATE_ATTR}]) {
                max-width: calc(110px - 2 * var(--tm-ds-space2)) !important;
            }

            td[${PRODUCT_COLUMN_ATTR}="actions"] {
                display: table-cell !important;
                vertical-align: middle;
                text-align: center;
            }

            [${COLUMN_HIDDEN_ATTR}] {
                display: none !important;
            }

            [${LOCALES_CELL_ATTR}] {
                width: 120px !important;
                min-width: 120px !important;
                max-width: 120px !important;
            }

            th[${LOCALES_CELL_ATTR}] {
                white-space: nowrap !important;
            }

            [${LOCALES_BUTTON_ATTR}] {
                display: inline-flex !important;
                align-items: center !important;
                width: auto !important;
                min-width: 0 !important;
                max-width: 112px !important;
                padding-left: 6px !important;
                padding-right: 6px !important;
                gap: 4px !important;
                white-space: nowrap !important;
                font-size: 0 !important;
            }

            [${LOCALES_BUTTON_ATTR}] span {
                font-size: 0 !important;
            }

            [${LOCALES_BUTTON_ATTR}]::before,
            [${LOCALES_BUTTON_ATTR}]::after {
                display: none;
                min-width: 28px;
                height: 20px;
                padding: 0 var(--tm-ds-space1);
            }

            [${LOCALES_BUTTON_ATTR}][${HAS_RU_ATTR}]::before {
                order: -2;
                content: 'RU';
                display: inline-flex;
            }

            [${LOCALES_BUTTON_ATTR}][${HAS_KK_ATTR}]::after {
                order: -1;
                content: 'KK';
                display: inline-flex;
            }
        `;
        (document.head || document.documentElement).appendChild(style);
    }

    function clearVisualMarkers() {
        document
            .querySelectorAll(`[${HIDDEN_ATTR}], [${SHADOW_ATTR}]`)
            .forEach(element => {
                element.removeAttribute(HIDDEN_ATTR);
                element.removeAttribute(SHADOW_ATTR);
            });
    }

    function normalize(value) {
        return String(value || '')
            .trim()
            .toLowerCase()
            .replace(/\s+/g, ' ');
    }

    function clearListDecorations() {
        document.querySelectorAll(`
            [${COLUMN_HIDDEN_ATTR}],
            [${LOCALES_CELL_ATTR}],
            [${LOCALES_BUTTON_ATTR}],
            [${HAS_RU_ATTR}],
            [${HAS_KK_ATTR}]
        `).forEach(element => {
            element.removeAttribute(COLUMN_HIDDEN_ATTR);
            element.removeAttribute(LOCALES_CELL_ATTR);
            element.removeAttribute(LOCALES_BUTTON_ATTR);
            element.removeAttribute('data-tm-ds-badge-pair');
            element.removeAttribute(HAS_RU_ATTR);
            element.removeAttribute(HAS_KK_ATTR);
        });
    }

    function decorateLocalesColumn(table, index) {
        table.querySelectorAll(`tr > *:nth-child(${index + 1})`).forEach(cell => {
            cell.setAttribute(LOCALES_CELL_ATTR, '');

            if (!(cell instanceof HTMLTableCellElement) || cell.tagName === 'TH') return;

            const button = cell.querySelector('button');
            if (!button) return;

            const text = normalize(button.textContent);
            const hasRu = /russian\s*\(ru\)|\bru\b/.test(text);
            const hasKk = /kazakh\s*\(kk\)|\bkk\b/.test(text);

            if (!hasRu && !hasKk) return;

            button.setAttribute(LOCALES_BUTTON_ATTR, '');
            button.setAttribute('data-tm-ds-badge-pair', '');
            if (hasRu) button.setAttribute(HAS_RU_ATTR, '');
            if (hasKk) button.setAttribute(HAS_KK_ATTR, '');
        });
    }

    function formatCreatedDate(value) {
        const months = ['January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'];
        const match = String(value).trim().match(/^(?:(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),\s*)?([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})(?:\s+(?:at\s+)?\d{1,2}:\d{2}(?::\d{2})?\s*(?:AM|PM)?)?$/i);
        if (!match) return '';
        const month = months.findIndex(name => name.toLowerCase() === match[1].toLowerCase()) + 1;
        const day = Number(match[2]);
        const year = Number(match[3]);
        if (!month || year < 1000 || day < 1 || day > new Date(Date.UTC(year, month, 0)).getUTCDate()) return '';
        return [String(day).padStart(2, '0'), String(month).padStart(2, '0'), match[3]].join('.');
    }

    function clearCreatedDates(keep = new Set()) {
        document.querySelectorAll(`[${CREATED_DATE_ATTR}]`).forEach(node => {
            if (!keep.has(node)) node.remove();
        });
    }

    function renderCreatedDates(table, context, headers) {
        const keep = new Set();
        const column = context.uid === PRODUCT_UID
            ? headers.findIndex(header => /^(?:createdat\s*)?(?:sort on createdat)$|^createdat$/.test(normalize(header.textContent)))
            : -1;

        if (column >= 0) {
            for (const row of table.querySelectorAll('tbody tr')) {
                const cell = row.children[column];
                if (!cell || cell.tagName !== 'TD') continue;
                const node = cell.querySelector(`:scope > [${CREATED_DATE_ATTR}]`);
                const native = [...cell.childNodes].filter(child => child !== node);
                if (native.some(child => child.nodeType === 1 &&
                    (child.matches('a, button, input, [role="button"]') || child.querySelector('a, button, input, [role="button"]')))) continue;
                const value = formatCreatedDate(native.map(child => child.textContent).join(' ').replace(/\s+/g, ' '));
                if (!value) continue;

                if (node) {
                    if (node.textContent !== value) node.textContent = value;
                    keep.add(node);
                } else {
                    const date = document.createElement('span');
                    date.setAttribute(CREATED_DATE_ATTR, '');
                    date.setAttribute(CREATED_ATTR, 'record-list');
                    date.textContent = value;
                    cell.appendChild(date);
                    keep.add(date);
                }
            }
        }

        clearCreatedDates(keep);
    }

    function clearNameWrap(keep = new Set()) {
        document.querySelectorAll(`[${NAME_WRAP_ATTR}]`).forEach(cell => {
            if (!keep.has(cell)) cell.removeAttribute(NAME_WRAP_ATTR);
        });
    }

    function applyNameWrap(table, context, headers) {
        const keep = new Set();
        const column = context.uid === PRODUCT_UID
            ? headers.findIndex(header => /^(?:name\s*)?sort on name$|^name$/.test(normalize(header.textContent)))
            : -1;

        if (column >= 0) {
            for (const row of table.querySelectorAll('tbody tr')) {
                const cell = row.children[column];
                if (cell?.tagName !== 'TD') continue;
                keep.add(cell);
                if (!cell.hasAttribute(NAME_WRAP_ATTR)) cell.setAttribute(NAME_WRAP_ATTR, '');
            }
        }

        clearNameWrap(keep);
    }

    function productColumnName(header) {
        return normalize(header.textContent).replace(/^(name|createdat|brand|attributes|detail_picture)\s*sort on \1$/, '$1')
            .replace(/^sort on (name|createdat|brand|attributes|detail_picture)$/, '$1');
    }

    function clearProductColumns(keep = new Map()) {
        document.querySelectorAll(`[${PRODUCT_COLUMN_ATTR}]`).forEach(cell => {
            if (!keep.has(cell)) cell.removeAttribute(PRODUCT_COLUMN_ATTR);
        });
    }

    function applyProductColumns(table, context, headers) {
        const keep = new Map();
        if (context.uid === PRODUCT_UID) {
            const supported = new Set(['name', 'detail_picture', 'attributes', 'brand', 'createdat', 'status']);
            const names = headers.map(productColumnName);
            const rows = [...table.querySelectorAll('tbody tr')];
            const actionCell = cell => cell?.tagName === 'TD' && [...cell.querySelectorAll('button')].some(button =>
                normalize(button.textContent) === 'row actions' ||
                normalize(button.getAttribute('aria-label')) === 'row actions'
            );
            const actionHeader = names.length > 1 &&
                ['', 'row actions', 'actions'].includes(names[names.length - 1]);
            const actionIndex = actionHeader ? names.length - 1 : names.length;
            const valid = names[0] === '' && names.includes('name') &&
                names.slice(1).every((name, index) => supported.has(name) || HIDDEN_COLUMNS.has(name) ||
                    name === 'available in' || (actionHeader && index + 1 === actionIndex)) &&
                rows.every(row => row.children.length === names.length ||
                    (!actionHeader && row.children.length === names.length + 1 && actionCell(row.children[actionIndex])));
            if (valid) {
                headers.forEach((header, index) => {
                    const name = names[index];
                    if (supported.has(name)) {
                        keep.set(header, name);
                        rows.forEach(row => {
                            const cell = row.children[index];
                            if (cell?.tagName === 'TD') keep.set(cell, name);
                        });
                    } else if (actionHeader && index === actionIndex) {
                        keep.set(header, 'actions');
                    }
                });
                rows.forEach(row => {
                    const cell = row.children[actionIndex];
                    if (actionCell(cell)) keep.set(cell, 'actions');
                });
            }
        }

        clearProductColumns(keep);
        keep.forEach((name, cell) => {
            if (cell.getAttribute(PRODUCT_COLUMN_ATTR) !== name) cell.setAttribute(PRODUCT_COLUMN_ATTR, name);
        });
    }

    function applyListDecorations() {
        clearListDecorations();

        const context = getListContext();
        const table = context && document.querySelector(LIST_TABLE_SELECTOR);
        if (!table) {
            clearCreatedDates();
            clearNameWrap();
            clearProductColumns();
            return;
        }

        const headers = [...table.querySelectorAll('thead th')];
        renderCreatedDates(table, context, headers);
        applyNameWrap(table, context, headers);
        applyProductColumns(table, context, headers);

        headers.forEach((header, index) => {
            const name = normalize(header.textContent);

            if (HIDDEN_COLUMNS.has(name)) {
                table.querySelectorAll(`tr > *:nth-child(${index + 1})`).forEach(cell => {
                    cell.setAttribute(COLUMN_HIDDEN_ATTR, '');
                });
                return;
            }

            if (name === 'available in') {
                decorateLocalesColumn(table, index);
            }
        });
    }

    function cleanupRowLinks() {
        document.querySelectorAll(`[${LINK_ATTR}], [data-tm-vimium-row-link]`).forEach(link => {
            const wrapper = link.closest(`[${ACTIONS_ATTR}]`);

            if (wrapper) {
                const checkbox = wrapper.querySelector('button[role="checkbox"]');
                const cell = wrapper.closest('td');

                if (checkbox && cell) {
                    checkbox.removeAttribute(MODIFIED_ATTR);
                    cell.insertBefore(checkbox, wrapper);
                }

                wrapper.remove();
            } else {
                link.remove();
            }
        });

        document.querySelectorAll(`[${SELECT_CELL_ATTR}]`).forEach(cell => {
            cell.removeAttribute(SELECT_CELL_ATTR);
        });
    }

    function mayScroll(element) {
        if (!(element instanceof HTMLElement)) return false;

        const style = getComputedStyle(element);

        return (
            OVERFLOW_RE.test(style.overflowX) ||
            OVERFLOW_RE.test(style.overflowY)
        );
    }

    function hasOverflowPseudo(element) {
        if (!(element instanceof HTMLElement)) return false;

        return ['::before', '::after'].some(pseudo => {
            const style = getComputedStyle(element, pseudo);
            const backgroundImage = style.backgroundImage || '';
            const boxShadow = style.boxShadow || 'none';

            return (
                backgroundImage.includes('gradient') ||
                boxShadow !== 'none'
            );
        });
    }

    function markAncestorChain(table) {
        let node = table.parentElement;
        let depth = 0;

        while (
            node &&
            node !== document.documentElement &&
            depth < 16
        ) {
            if (mayScroll(node)) {
                node.setAttribute(HIDDEN_ATTR, '');
            }

            if (hasOverflowPseudo(node)) {
                node.setAttribute(SHADOW_ATTR, '');
            }

            if (node === document.body || node.id === 'strapi') break;

            node = node.parentElement;
            depth++;
        }
    }

    function getListContext() {
        const match = location.pathname.match(LIST_PATH_RE);
        if (!match) return null;

        const uid = decodeURIComponent(match[1]);
        const params = new URLSearchParams(location.search);
        const key = `${uid}?${params.toString()}`;

        return { uid, params, key };
    }

    function getRows(json) {
        if (Array.isArray(json?.results)) return json.results;
        if (Array.isArray(json?.data)) return json.data;
        return [];
    }

    function extractBarcodes(item, locale) {
        if (item.locale !== locale || !Array.isArray(item.attributes)) return null;
        if (!item.attributes.every(attribute => attribute?.locale === locale &&
            typeof attribute.barcode === 'string' && attribute.barcode.trim() &&
            !/[\r\n]/.test(attribute.barcode))) return null;
        return item.attributes.map(attribute => attribute.barcode);
    }

    async function fetchCurrentPageMap(context, withBarcodes) {
        const base = `/content-manager/collection-types/${context.uid}?`;
        const map = new Map();
        const barcodes = new Map();
        const locale = context.params.get('plugins[i18n][locale]') || context.params.get('locale') || 'ru';

        try {
            let json;
            if (withBarcodes) {
                const params = new URLSearchParams(context.params);
                params.set('locale', locale);
                params.set('populate[attributes][fields][0]', 'documentId');
                params.set('populate[attributes][fields][1]', 'barcode');
                try {
                    json = await window.__tm.api.get(base + params, {attempts: 2});
                } catch (error) {
                    console.warn('[record-list] Не удалось загрузить штрихкоды; сохранён нативный список', error);
                }
            }

            if (!json) json = await window.__tm.api.get(base + context.params, {attempts: 2});

            let incomplete = 0;
            for (const item of getRows(json)) {
                if (item?.id == null || !item?.documentId) continue;
                const id = String(item.id);
                map.set(id, String(item.documentId));
                if (withBarcodes) {
                    const values = extractBarcodes(item, locale);
                    if (values !== null) barcodes.set(id, values);
                    else incomplete++;
                }
            }
            if (incomplete) console.warn('[record-list] Неподтверждённые штрихкоды; сохранён нативный список:', incomplete);
        } catch (error) {
            console.warn('[record-list] Не удалось получить documentId для текущей страницы; используется row.click fallback', error);
        }
        return {map, barcodes};
    }

    function resetCurrentPageMap() {
        mappingKey = '';
        mappingPromise = null;
        idToDocumentId = new Map();
        idToBarcodes = new Map();
    }

    function ensureCurrentPageMap(context, withBarcodes) {
        const key = context.key + (withBarcodes ? '|barcodes' : '');
        if (mappingKey === key && mappingPromise) return mappingPromise;

        resetCurrentPageMap();
        mappingKey = key;

        const pending = fetchCurrentPageMap(context, withBarcodes)
            .then(result => {
                if (!destroyed && mappingPromise === pending) {
                    idToDocumentId = result.map;
                    idToBarcodes = result.barcodes;
                }
                return result;
            });

        mappingPromise = pending;
        return pending;
    }

    function findIdColumnIndex(table) {
        const headers = [...table.querySelectorAll('thead th')];

        return headers.findIndex(header =>
            String(header.textContent || '').trim().toLowerCase() === 'id'
        );
    }

    function getRowId(row, idColumnIndex) {
        if (idColumnIndex >= 0) {
            const cell = row.children[idColumnIndex];
            const value = String(cell?.textContent || '').trim();
            if (value) return value;
        }

        const checkbox = row.querySelector(':scope > td:first-child button[role="checkbox"][aria-label]');
        const label = checkbox?.getAttribute('aria-label') || '';
        const match = label.match(/\b(\d+)\s*$/);

        return match?.[1] || '';
    }

    function getBarcodesColumn(table, context) {
        if (context.uid !== PRODUCT_UID) return -1;
        return [...table.querySelectorAll('thead th')].findIndex(header =>
            normalize(header.textContent) === 'attributes'
        );
    }

    function clearBarcodes() {
        document.querySelectorAll(`[${BARCODES_ATTR}]`).forEach(node => node.remove());
    }

    function stopRowNavigation(event) {
        event.stopPropagation();
    }

    function renderBarcodes(table, context, column) {
        const keep = new Set();
        if (column >= 0 && context.uid === PRODUCT_UID) {
            const idColumn = findIdColumnIndex(table);
            for (const row of table.querySelectorAll('tbody tr')) {
                const cell = row.children[column];
                if (!cell) continue;
                const values = idToBarcodes.get(getRowId(row, idColumn));
                const native = cell.querySelector(':scope > button[aria-haspopup="menu"]');
                const count = normalize(native?.textContent).match(/^(\d+) items?$/);
                if (!values?.length || !count || Number(count[1]) !== values.length) continue;

                let node = cell.querySelector(`:scope > [${BARCODES_ATTR}]`);
                const value = values.join('\n');
                if (!node) {
                    node = document.createElement('div');
                    node.setAttribute(BARCODES_ATTR, '');
                    node.setAttribute(CREATED_ATTR, 'record-list');
                    node.setAttribute('data-tm-ds', '');
                    node.classList.add('tm-ds-text');
                    for (const type of ['click', 'dblclick', 'auxclick', 'mousedown', 'mouseup', 'pointerdown', 'pointerup']) {
                        node.addEventListener(type, stopRowNavigation);
                    }
                    node.textContent = value;
                    cell.appendChild(node);
                } else if (node.textContent !== value) {
                    node.textContent = value;
                }
                keep.add(node);
            }
        }
        document.querySelectorAll(`[${BARCODES_ATTR}]`).forEach(node => {
            if (!keep.has(node)) node.remove();
        });
    }

    function buildEntryHref(context, documentId) {
        if (!documentId) return '';

        const params = new URLSearchParams();
        const locale = context.params.get('plugins[i18n][locale]');

        if (locale) {
            params.set('plugins[i18n][locale]', locale);
        }

        const query = params.toString();

        return (
            `/admin/content-manager/collection-types/${context.uid}/` +
            `${encodeURIComponent(documentId)}` +
            (query ? `?${query}` : '')
        );
    }

    function onRowModifiedClick(event) {
        if (destroyed || event.defaultPrevented || event.button !== 0 ||
            !(event.ctrlKey || event.metaKey) || event.shiftKey || event.altKey) return;

        const target = event.target;
        if (!(target instanceof Element)) return;

        const context = getListContext();
        if (!context) return;

        const table = target.closest(LIST_TABLE_SELECTOR);
        const row = target.closest('tbody tr');
        const cell = target.closest('td');
        if (!table || !row || !cell || row.closest('table') !== table || cell.parentElement !== row) return;

        const control = target.closest(`a, button, input, textarea, select, label, summary, [role="button"], [role="link"], [role="checkbox"], [role="menuitem"], [role="combobox"], [aria-haspopup], [contenteditable]:not([contenteditable="false"]), [${BARCODES_ATTR}]`);
        if (control && cell.contains(control)) return;
        if (target.closest('dialog, [role="dialog"], [role="menu"], [role="listbox"]')) return;

        event.preventDefault();
        event.stopPropagation();

        const key = context.key + (getBarcodesColumn(table, context) >= 0 ? '|barcodes' : '');
        const rowId = getRowId(row, findIdColumnIndex(table));
        const documentId = mappingKey === key && rowId ? idToDocumentId.get(rowId) : '';
        const href = buildEntryHref(context, documentId);

        if (!href) {
            console.warn('[record-list] Не удалось подтвердить ссылку для открытия записи в новой вкладке');
            window.__tm?.design?.showToast?.('Ссылка на запись пока недоступна', 'warning');
            return;
        }

        window.open(href, '_blank', 'noopener');
    }

    function createRowLink(row) {
        const link = document.createElement('a');
        link.setAttribute(LINK_ATTR, '');
        link.setAttribute('data-size', 'XS');
        link.classList.add('tm-ds-icon-button');
        link.setAttribute(LINK_READY_ATTR, 'false');
        link.setAttribute('aria-label', 'Открыть запись');
        link.setAttribute('title', 'Открыть запись');
        link.setAttribute('role', 'button');
        link.tabIndex = 0;
        link.innerHTML = `
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M14 5h5v5"></path>
                <path d="M10 14 19 5"></path>
                <path d="M19 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"></path>
            </svg>
        `;

        link.addEventListener('click', event => {
            const plainLeftClick = (
                event.button === 0 &&
                !event.ctrlKey &&
                !event.metaKey &&
                !event.shiftKey &&
                !event.altKey
            );

            if (plainLeftClick) {
                event.preventDefault();
                event.stopPropagation();
                row.click();
                return;
            }

            if (!link.hasAttribute('href')) {
                event.preventDefault();
            }

            event.stopPropagation();
        });

        link.addEventListener('auxclick', event => {
            if (event.button !== 1) return;

            if (!link.hasAttribute('href')) {
                event.preventDefault();
            }

            event.stopPropagation();
        });

        link.addEventListener('mousedown', event => {
            event.stopPropagation();
        });

        return link;
    }

    function ensureRowControls(table, context) {
        const firstHeader = table.querySelector('thead th:first-child');
        if (firstHeader) firstHeader.setAttribute(SELECT_CELL_ATTR, '');

        const idColumnIndex = findIdColumnIndex(table);

        for (const row of table.querySelectorAll('tbody tr')) {
            const firstCell = row.querySelector(':scope > td:first-child');
            const checkbox = firstCell?.querySelector('button[role="checkbox"]');

            if (!firstCell || !checkbox) continue;

            firstCell.setAttribute(SELECT_CELL_ATTR, '');

            let wrapper = firstCell.querySelector(`:scope > [${ACTIONS_ATTR}]`);
            let link = wrapper?.querySelector(`[${LINK_ATTR}]`) || null;

            if (!wrapper) {
                wrapper = document.createElement('div');
                wrapper.setAttribute(CREATED_ATTR, 'record-list');
                wrapper.setAttribute(ACTIONS_ATTR, '');
                wrapper.setAttribute('data-tm-ds', '');

                firstCell.insertBefore(wrapper, checkbox);
                checkbox.setAttribute(MODIFIED_ATTR, 'record-list');
                wrapper.appendChild(checkbox);
            } else {
                wrapper.setAttribute(CREATED_ATTR, 'record-list');
                checkbox.setAttribute(MODIFIED_ATTR, 'record-list');

                if (checkbox.parentElement !== wrapper) {
                    wrapper.insertBefore(checkbox, wrapper.firstChild);
                }
            }

            if (!link) {
                link = createRowLink(row);
                wrapper.appendChild(link);
            }

            const rowId = getRowId(row, idColumnIndex);
            const documentId = rowId ? idToDocumentId.get(rowId) : '';
            const href = buildEntryHref(context, documentId);

            if (href) {
                link.href = href;
                link.removeAttribute('role');
                link.setAttribute(LINK_READY_ATTR, 'true');
                link.setAttribute('title', 'Открыть запись; Ctrl/колесико — в новой вкладке');
            } else {
                link.removeAttribute('href');
                link.setAttribute('role', 'button');
                link.setAttribute(LINK_READY_ATTR, 'false');
                link.setAttribute('title', 'Открыть запись');
            }
        }
    }

    async function applyRowLinks() {
        const context = getListContext();
        if (!context) {
            resetCurrentPageMap();
            clearBarcodes();
            return;
        }

        const table = document.querySelector(LIST_TABLE_SELECTOR);
        if (!table) {
            clearBarcodes();
            return;
        }

        const column = getBarcodesColumn(table, context);
        const pending = ensureCurrentPageMap(context, column >= 0);
        renderBarcodes(table, context, column);
        ensureRowControls(table, context);

        await pending;
        if (destroyed || mappingPromise !== pending) return;

        const freshContext = getListContext();
        if (!freshContext || freshContext.key !== context.key) return;

        const freshTable = document.querySelector(LIST_TABLE_SELECTOR);
        if (!freshTable) return;

        renderBarcodes(freshTable, freshContext, getBarcodesColumn(freshTable, freshContext));
        ensureRowControls(freshTable, freshContext);
    }

    function apply() {
        if (destroyed) return;

        ensureStyle();
        clearVisualMarkers();

        const root = document.querySelector('main') || document.body;
        if (root) {
            root.querySelectorAll(TABLE_SELECTOR).forEach(markAncestorChain);
        }

        applyListDecorations();

        applyRowLinks().catch(error => {
            console.warn('[record-list] Не удалось обработать ссылки строк', error);
        });
    }

    function scheduleApply() {
        if (!destroyed) subscription?.schedule();
    }

    function nodeIsRelevant(node) {
        if (!(node instanceof Element)) return false;

        return Boolean(
            node.matches(TABLE_SELECTOR) ||
            node.closest(TABLE_SELECTOR) ||
            node.querySelector(TABLE_SELECTOR)
        );
    }

    function mutationIsRelevant(mutation) {
        if (mutation.type === 'attributes') {
            const target = mutation.target;
            if (!(target instanceof Element)) return false;

            const main = target.matches('main')
                ? target
                : target.closest('main');

            return Boolean(main?.querySelector(TABLE_SELECTOR));
        }

        if (mutation.type === 'characterData') {
            return Boolean(mutation.target.parentElement?.closest(TABLE_SELECTOR));
        }

        if (mutation.type === 'childList') {
            if (mutation.target instanceof Element && mutation.target.closest(TABLE_SELECTOR)) {
                return true;
            }

            return [...mutation.addedNodes, ...mutation.removedNodes].some(nodeIsRelevant);
        }

        return false;
    }

    function destroy() {
        destroyed = true;
        subscription?.dispose();
        document.removeEventListener('click', onRowModifiedClick, true);

        clearVisualMarkers();
        clearListDecorations();
        clearCreatedDates();
        clearNameWrap();
        clearProductColumns();
        clearBarcodes();
        resetCurrentPageMap();
        cleanupRowLinks();
        document.getElementById(STYLE_ID)?.remove();
    }

    try {
        window[GLOBAL_KEY]?.destroy?.();
        window[LEGACY_SCROLLBAR_KEY]?.destroy?.();
    } catch (error) {
        console.warn('[record-list] Не удалось очистить предыдущий instance', error);
    }

    document.querySelectorAll('[data-tm-vimium-row-link]').forEach(link => link.remove());

    window[GLOBAL_KEY] = { destroy, apply: scheduleApply };

    ensureStyle();
    document.addEventListener('click', onRowModifiedClick, true);
    subscription = dom.subscribe('common/recordList', apply, {
        attributes: ['class', 'style'],
        characterData: true,
        filter: mutations => mutations.some(mutationIsRelevant),
        events: ['popstate', 'resize', 'pageshow']
    });
})();