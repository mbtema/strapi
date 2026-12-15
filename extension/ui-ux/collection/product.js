(function () {
    'use strict';

    const dom = window.__tm?.dom;
    if (!dom) {
        console.warn('[collection/product] DOM-сервис недоступен. Выполните forceUpdate()');
        return;
    }
    if (dom.has('collection/product')) return;

    const PRODUCT_PATH = '/admin/content-manager/collection-types/api::product.product/';
    const ROOT_SELECTOR = '[data-tm-product-sections="true"]';
    const STYLE_ID = 'tm-product-sections-style';
    const CREATED_ATTR = 'data-tm-created';
    const FILTER_GROUP_TITLE_ATTR = 'data-tm-product-filter-group-title';
    const FILTER_GROUP_ATTR = 'data-tm-product-filter-group';
    const FILTER_GROUP_ORDER_ATTR = 'data-tm-product-filter-group-order';
    const FILTER_SORT_ATTR = 'data-tm-product-filter-sort';
    const FILTER_SORT_PROP = '--tm-product-filter-order';
    const CLEAR_FIELDS = ['name1', 'name2', 'detail_text'];
    const clearRecords = new Map();

    const FILTER_FIELDS = new Set([
        'is_hypoallergenic',
        'effect',
        'fragrance_group',
        'fragrance_concentration',
        'skin_types',
        'hair_types',
        'product_effects',
        'product_form',
        'spf_value',
        'usage_time',
        'ingredients',
        'product_segment',
        'age_group',
        'shade_groups',
        'release_form',
        'finish',
        'coverage',
        'product_features'
    ]);

    const FILTER_GROUPS = [
        {
            id: 'fragrance',
            title: 'Парфюмерия',
            fields: new Set([
                'fragrance_group',
                'fragrance_concentration'
            ])
        },
        {
            id: 'makeup',
            title: 'Макияж',
            fields: new Set([
                'shade_groups',
                'release_form',
                'finish',
                'coverage',
                'product_features'
            ])
        },
        {
            id: 'skin-care',
            title: 'Уход за кожей',
            fields: new Set([
                'usage_time',
                'age_group',
                'product_segment',
                'ingredients'
            ])
        },
        {
            id: 'hair-care',
            title: 'Уход за волосами',
            fields: new Set([
                'hair_types',
                'is_hypoallergenic'
            ])
        },
        {
            id: 'other',
            title: 'Другое',
            fields: new Set(),
            placeholder: true
        }
    ];

    const SYSTEM_FIELDS = new Set([
        'relatedProductsSlider',
        'seo_description',
        'seo_name',
        'key',
        'code_1c',
        'bitrix_id',
        'xml_id',
        'code',
        'sort',
        'shareUrl'
    ]);

    const CONTENT_HINT_FIELDS = new Set([
        'detail_picture',
        'preview_picture',
        'pictures',
        'detail_text',
        'composition'
    ]);

    const IGNORED_NAMES = new Set([
        'Bold',
        'Italic',
        'Underline',
        'Strikethrough',
        'Bulleted list',
        'Numbered list',
        'Code',
        'Quote',
        'Link',
        'Image'
    ]);

    let activeTab = 'content';
    let currentPanel = null;

    function isProductEntry() {
        return location.pathname.startsWith(PRODUCT_PATH);
    }

    function ensureStyle() {
        if (document.getElementById(STYLE_ID)) return;
        const style = document.createElement('style');
        style.id = STYLE_ID;

        style.textContent = `
            [data-tm-product-clear-anchor] {
                position:relative;
            }
            [data-tm-product-clear-anchor] > input {
                padding-inline-end:var(--tm-ds-space8)!important;
            }
            [data-tm-product-clear-anchor] > [data-tm-product-clear] {
                position:absolute;inset-inline-end:var(--tm-ds-space2);top:50%;
                transform:translateY(-50%);z-index:1;
            }
            [data-tm-product-clear="detail_text"] {
                margin-inline-end:var(--tm-ds-space1);
            }

            ${ROOT_SELECTOR} {
                width:100%;
                margin:0 0 var(--tm-ds-space3);
                padding:0;
                border:0;
                box-shadow:none;
            }
            ${ROOT_SELECTOR}::before,
            ${ROOT_SELECTOR}::after {
                content:none !important;
                display:none !important;
                border:0 !important;
                box-shadow:none !important;
            }
            [data-tm-product-section-hidden="true"] {
                display:none !important;
            }
            [${FILTER_SORT_ATTR}] {
                order:var(${FILTER_SORT_PROP}) !important;
            }
            [${FILTER_GROUP_TITLE_ATTR}] {
                display:flex;
                align-items:center;
                align-self:stretch;
                grid-column:1 / -1;
                width:100%;
                min-height:32px;
                box-sizing:border-box;
                margin:0;
                padding:var(--tm-ds-space1) 0 var(--tm-ds-space2);
                border-bottom:1px solid var(--tm-ds-neutral200);
            }
        `;
        document.head.appendChild(style);
    }

    function getNamedFieldMarkers(panel) {
        return [...panel.querySelectorAll('[name]')]
            .map(element => ({
                element,
                name: String(element.getAttribute('name') || '').trim()
            }))
            .filter(({ name }) => name && !IGNORED_NAMES.has(name));
    }

    function getSupplementalMarkers(panel, namedMarkers) {
        const namedNames = new Set(namedMarkers.map(({ name }) => name));
        const result = [];

        for (const hint of panel.querySelectorAll('p[id$="-hint"]')) {
            const lines = String(hint.textContent || '')
                .split(/\r?\n/)
                .map(line => line.trim())
                .filter(Boolean);

            const name = lines.find(line => CONTENT_HINT_FIELDS.has(line));
            if (!name || namedNames.has(name)) continue;

            result.push({ element: hint, name });
        }

        const sliderLabel = [...panel.querySelectorAll('label')]
            .find(label => (label.textContent || '').includes('relatedProductsSlider'));

        if (sliderLabel) {
            result.push({
                element: sliderLabel,
                name: 'relatedProductsSlider'
            });
        }

        return result;
    }

    function getCanonicalMarkers(panel) {
        const namedMarkers = getNamedFieldMarkers(panel);
        return [
            ...namedMarkers,
            ...getSupplementalMarkers(panel, namedMarkers)
        ];
    }

    function getAncestors(element, stopAt) {
        const result = [];
        let node = element;

        while (node && node !== stopAt) {
            result.push(node);
            node = node.parentElement;
        }

        if (stopAt) result.push(stopAt);
        return result;
    }

    function findFieldStack(panel, markers) {
        if (!markers.length) return null;

        const ancestorSets = markers.map(({ element }) =>
            new Set(getAncestors(element, panel))
        );

        for (const candidate of getAncestors(markers[0].element, panel)) {
            if (candidate === panel) break;

            if (ancestorSets.every(set => set.has(candidate))) {
                return candidate;
            }
        }

        return null;
    }

    function directChildUnder(element, ancestor) {
        if (!element || !ancestor || !ancestor.contains(element)) return null;

        let node = element;

        while (node?.parentElement && node.parentElement !== ancestor) {
            node = node.parentElement;
        }

        return node?.parentElement === ancestor ? node : null;
    }

    function clearManagedVisibility() {
        document
            .querySelectorAll('[data-tm-product-section-hidden]')
            .forEach(element => {
                delete element.dataset.tmProductSectionHidden;
            });
    }

    function clearFilterGroupMarkers() {
        document
            .querySelectorAll(`[${FILTER_GROUP_TITLE_ATTR}]`)
            .forEach(element => element.remove());

        document
            .querySelectorAll(
                `[${FILTER_GROUP_ATTR}], [${FILTER_GROUP_ORDER_ATTR}], [${FILTER_SORT_ATTR}]`
            )
            .forEach(element => {
                element.removeAttribute(FILTER_GROUP_ATTR);
                element.removeAttribute(FILTER_GROUP_ORDER_ATTR);
                element.removeAttribute(FILTER_SORT_ATTR);
                element.style.removeProperty(FILTER_SORT_PROP);
            });
    }

    function ensureFilterGroupTitle(stack, group) {
        const selector = `:scope > [${FILTER_GROUP_TITLE_ATTR}="${group.id}"]`;
        let title = stack.querySelector(selector);

        if (!title) {
            title = document.createElement('div');
            title.setAttribute(CREATED_ATTR, 'product-sections');
            title.setAttribute(FILTER_GROUP_TITLE_ATTR, group.id);
            title.setAttribute('data-tm-ds', '');
            title.classList.add('tm-ds-heading');
            title.textContent = group.title;
        }

        return title;
    }

    function setFilterSort(element, order) {
        element.setAttribute(FILTER_SORT_ATTR, '');
        element.style.setProperty(FILTER_SORT_PROP, String(order));
    }

    function applyFilterGroups(stack, rows) {
        for (const row of stack.querySelectorAll(
            `:scope > [${FILTER_GROUP_ATTR}], :scope > [${FILTER_GROUP_ORDER_ATTR}], :scope > [${FILTER_SORT_ATTR}]`
        )) {
            row.removeAttribute(FILTER_GROUP_ATTR);
            row.removeAttribute(FILTER_GROUP_ORDER_ATTR);
            row.removeAttribute(FILTER_SORT_ATTR);
            row.style.removeProperty(FILTER_SORT_PROP);
        }

        const stackDisplay = getComputedStyle(stack).display;
        const supportsVisualOrder = [
            'flex',
            'inline-flex',
            'grid',
            'inline-grid'
        ].includes(stackDisplay);

        const childOrder = new Map(
            [...stack.children].map((child, index) => [child, index])
        );
        const explicitlyAssignedFields = new Set(
            FILTER_GROUPS
                .filter(group => group.id !== 'other')
                .flatMap(group => [...group.fields])
        );
        const otherFields = new Set(
            [...FILTER_FIELDS].filter(name => !explicitlyAssignedFields.has(name))
        );
        const assignedFields = new Set([
            ...explicitlyAssignedFields,
            ...otherFields
        ]);
        const ungroupedFilterRows = [...rows]
            .filter(([, rowMarkers]) =>
                rowMarkers.some(marker => FILTER_FIELDS.has(marker.name)) &&
                !rowMarkers.some(marker => assignedFields.has(marker.name))
            )
            .map(([row]) => row)
            .sort((a, b) =>
                (childOrder.get(a) ?? Number.MAX_SAFE_INTEGER) -
                (childOrder.get(b) ?? Number.MAX_SAFE_INTEGER)
            );

        for (const [groupIndex, group] of FILTER_GROUPS.entries()) {
            const groupFields = group.id === 'other'
                ? otherFields
                : group.fields;
            const groupRows = [...rows]
                .filter(([, rowMarkers]) =>
                    rowMarkers.some(marker => groupFields.has(marker.name))
                )
                .map(([row]) => row)
                .sort((a, b) =>
                    (childOrder.get(a) ?? Number.MAX_SAFE_INTEGER) -
                    (childOrder.get(b) ?? Number.MAX_SAFE_INTEGER)
                );

            const existingTitle = stack.querySelector(
                `:scope > [${FILTER_GROUP_TITLE_ATTR}="${group.id}"]`
            );

            if (!groupRows.length && !group.placeholder) {
                existingTitle?.remove();
                continue;
            }

            const title = ensureFilterGroupTitle(stack, group);

            if (activeTab === 'filters') {
                delete title.dataset.tmProductSectionHidden;
            } else {
                title.dataset.tmProductSectionHidden = 'true';
            }

            if (!title.parentElement) {
                stack.appendChild(title);
            }

            if (supportsVisualOrder) {
                setFilterSort(title, groupIndex * 1000);
            }

            groupRows.forEach((row, rowIndex) => {
                const currentOrderRaw = row.getAttribute(FILTER_GROUP_ORDER_ATTR);
                const currentOrder = currentOrderRaw === null
                    ? null
                    : Number(currentOrderRaw);

                if (
                    currentOrder === null ||
                    !Number.isFinite(currentOrder) ||
                    groupIndex < currentOrder
                ) {
                    row.setAttribute(FILTER_GROUP_ATTR, group.id);
                    row.setAttribute(FILTER_GROUP_ORDER_ATTR, String(groupIndex));

                    if (supportsVisualOrder) {
                        setFilterSort(row, groupIndex * 1000 + rowIndex + 1);
                    }
                }
            });

            if (!supportsVisualOrder) {
                const firstRow = groupRows[0];

                if (firstRow && title.nextElementSibling !== firstRow) {
                    stack.insertBefore(title, firstRow);
                }
            }
        }

        if (supportsVisualOrder) {
            const ungroupedBase = FILTER_GROUPS.length * 1000;

            ungroupedFilterRows.forEach((row, index) => {
                setFilterSort(row, ungroupedBase + index);
            });
        } else {
            console.warn(
                '[collection/product] Контейнер полей не flex/grid; визуальный порядок групп не применён'
            );
        }
    }
    function getSection(names) {
        if ([...names].some(name => SYSTEM_FIELDS.has(name))) return 'system';
        if ([...names].some(name => FILTER_FIELDS.has(name))) return 'filters';
        return 'content';
    }

    function shouldShow(names) {
        return getSection(names) === activeTab;
    }

    function applyVisibility() {
        clearManagedVisibility();

        if (!isProductEntry() || !currentPanel) return;

        const markers = getCanonicalMarkers(currentPanel);
        const stack = findFieldStack(currentPanel, markers);

        if (!stack) {
            console.warn('[collection/product] Не найден контейнер строк карточки товара');
            return;
        }

        const rows = new Map();

        for (const marker of markers) {
            const row = directChildUnder(marker.element, stack);
            if (!row) continue;

            if (!rows.has(row)) rows.set(row, []);
            rows.get(row).push(marker);
        }

        for (const [row, rowMarkers] of rows) {
            const branches = new Map();

            for (const marker of rowMarkers) {
                const branch = directChildUnder(marker.element, row) || row;
                if (!branches.has(branch)) branches.set(branch, new Set());
                branches.get(branch).add(marker.name);
            }

            let visibleBranches = 0;

            for (const [branch, names] of branches) {
                if (shouldShow(names)) {
                    visibleBranches += 1;
                } else {
                    branch.dataset.tmProductSectionHidden = 'true';
                }
            }

            if (visibleBranches === 0) {
                row.dataset.tmProductSectionHidden = 'true';
            }
        }

        applyFilterGroups(stack, rows);
    }

    function setActiveTab(tab) {
        activeTab = tab;

        const root = document.querySelector(ROOT_SELECTOR);
        if (root) {
            root.querySelectorAll('[data-tm-product-section-tab]')
                .forEach(button => {
                    button.setAttribute(
                        'aria-selected',
                        String(button.dataset.tmProductSectionTab === tab)
                    );
                });
        }

        applyVisibility();
    }

    function createTabs(panel) {
        const root = document.createElement('div');
        root.setAttribute(CREATED_ATTR, 'product-sections');
        root.dataset.tmProductSections = 'true';
        root.setAttribute('data-tm-ds', '');
        root.classList.add('tm-ds-tablist');
        root.setAttribute('role', 'tablist');
        root.setAttribute('aria-label', 'Разделы карточки товара');

        for (const [key, label] of [
            ['content', 'Контент'],
            ['filters', 'Фильтры'],
            ['system', 'Системное']
        ]) {
            const button = document.createElement('button');
            button.type = 'button';
            button.dataset.tmProductSectionTab = key;
            button.classList.add('tm-ds-tab');
            button.setAttribute('role', 'tab');
            button.setAttribute('aria-selected', String(key === activeTab));
            button.textContent = label;
            button.addEventListener('click', () => setActiveTab(key));
            root.appendChild(button);
        }

        panel.insertBefore(root, panel.firstChild);
        return root;
    }

    function findFieldsPanel() {
        const marker = document.querySelector('[name="name"], [name="effect"], [name="spf_value"]');
        return marker?.closest('[role="tabpanel"]') || null;
    }

    function cleanup() {
        clearManagedVisibility();
        clearFilterGroupMarkers();

        const root = document.querySelector(ROOT_SELECTOR);
        if (root) root.remove();

        currentPanel = null;
        activeTab = 'content';
    }


    function clearContext() {
        const path = decodeURIComponent(location.pathname);
        const id = path.match(/^\/admin\/content-manager\/collection-types\/api::product\.product\/([a-z0-9]+)\/?$/i)?.[1];
        const params = new URLSearchParams(location.search);
        if (!id || ['create', 'configuration', 'configurations'].includes(id.toLowerCase()) ||
            !['ru', 'kk'].includes(params.get('plugins[i18n][locale]')) ||
            ![null, 'draft'].includes(params.get('status'))) return null;
        return location.href;
    }

    function clearTarget(name) {
        const main = document.querySelector('main');
        if (!main) return null;
        if (name === 'detail_text') {
            const hints = [...main.querySelectorAll('p[id$="-hint"]')]
                .filter(node => node.textContent.trim() === name);
            if (hints.length !== 1) return null;
            const group = hints[0].parentElement;
            const wrappers = [...group.querySelectorAll('.CodeMirror')];
            const toggles = [...group.querySelectorAll('button')]
                .filter(node => /^(Preview mode|Markdown mode)$/i.test(node.textContent.trim()));
            if (wrappers.length !== 1 || toggles.length !== 1) return null;
            const control = wrappers[0], editor = control.CodeMirror;
            if (!editor || !['getValue', 'setValue', 'getOption', 'on', 'off'].every(key => typeof editor[key] === 'function')) return null;
            return { control, editor, anchor: toggles[0] };
        }
        const inputs = [...main.querySelectorAll('input[name="' + name + '"]')]
            .filter(node => node instanceof HTMLInputElement && node.type === 'text');
        if (inputs.length !== 1) return null;
        const control = inputs[0], labels = [...(control.labels ?? [])].filter(label => main.contains(label));
        if (labels.length !== 1 || control.parentElement?.parentElement !== labels[0].parentElement) return null;
        return { control, anchor: control.parentElement };
    }

    function clearReadOnly(record) {
        return record.editor ? Boolean(record.editor.getOption('readOnly')) :
            record.control.disabled || record.control.readOnly || record.control.getAttribute('aria-disabled') === 'true';
    }

    function clearValue(record) {
        return record.editor ? record.editor.getValue() : record.control.value;
    }

    function sameClearTarget(record, target) {
        return target && record.control === target.control && record.editor === target.editor &&
            record.anchor === target.anchor;
    }

    function syncClear(record) {
        const hidden = clearReadOnly(record) || clearValue(record) === '';
        if (record.button.hidden !== hidden) record.button.hidden = hidden;
    }

    function removeClear(record) {
        if (record.editor) {
            record.editor.off('change', record.sync);
            record.editor.off('optionChange', record.sync);
        } else {
            record.control.removeEventListener('input', record.sync);
            record.control.removeEventListener('change', record.sync);
            record.anchor.removeAttribute('data-tm-product-clear-anchor');
        }
        record.button.remove();
        clearRecords.delete(record.name);
    }

    function createClear(name, target, href) {
        const design = window.__tm?.design;
        const icon = design?.createIcon('Cross');
        if (!icon) return null;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'tm-ds-field-clear';
        button.setAttribute('data-tm-ds', '');
        button.setAttribute(CREATED_ATTR, 'product-clear');
        button.setAttribute('data-tm-product-clear', name);
        button.title = 'Очистить поле';
        button.setAttribute('aria-label', 'Очистить поле ' + name);
        button.appendChild(icon);
        const record = { name, ...target, href, button };
        record.sync = () => syncClear(record);
        button.addEventListener('click', event => {
            event.preventDefault();
            event.stopPropagation();
            if (clearContext() !== href || !document.contains(button) ||
                !sameClearTarget(record, clearTarget(name)) || clearReadOnly(record) || clearValue(record) === '') return;
            try {
                if (record.editor) {
                    record.editor.setValue('');
                    record.editor.focus?.();
                } else {
                    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
                    if (!setter) throw Error('Не найден native setter поля');
                    setter.call(record.control, '');
                    record.control.dispatchEvent(new Event('input', { bubbles: true }));
                    record.control.focus();
                }
                if (clearValue(record) !== '') throw Error('Strapi не принял очистку поля');
                syncClear(record);
            } catch (error) {
                console.warn('[product-clear]', error);
                design.showToast('Не удалось очистить поле', 'error');
            }
        });
        if (record.editor) {
            record.editor.on('change', record.sync);
            record.editor.on('optionChange', record.sync);
            record.anchor.before(button);
        } else {
            record.control.addEventListener('input', record.sync);
            record.control.addEventListener('change', record.sync);
            record.anchor.setAttribute('data-tm-product-clear-anchor', '');
            record.anchor.appendChild(button);
        }
        syncClear(record);
        return record;
    }

    function applyClear() {
        const href = clearContext();
        for (const record of clearRecords.values()) {
            if (record.href !== href || !document.contains(record.button) ||
                !document.contains(record.control) || !sameClearTarget(record, clearTarget(record.name))) removeClear(record);
        }
        if (!href) return;
        for (const name of CLEAR_FIELDS) {
            let record = clearRecords.get(name);
            if (!record) {
                const target = clearTarget(name);
                if (!target) continue;
                record = createClear(name, target, href);
                if (!record) continue;
                clearRecords.set(name, record);
            }
            syncClear(record);
        }
    }

    function apply() {
        applyClear();
        if (!isProductEntry()) {
            if (currentPanel || document.querySelector(ROOT_SELECTOR)) cleanup();
            return;
        }

        ensureStyle();

        const panel = findFieldsPanel();
        if (!panel) return;

        if (currentPanel && currentPanel !== panel) {
            cleanup();
        }

        currentPanel = panel;

        let root = panel.querySelector(`:scope > ${ROOT_SELECTOR}`);
        if (!root) {
            root = createTabs(panel);
        }

        if (!document.contains(root)) return;

        applyVisibility();
    }

    dom.subscribe('collection/product', apply, {attributes: ['aria-selected', 'disabled', 'readonly', 'aria-disabled', 'name', 'id'], events: ['popstate', 'pageshow']});
})();