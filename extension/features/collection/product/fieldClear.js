(function fieldClear() {
    'use strict';

    const { dom, design } = window.__tm ?? {};
    const ID = 'features/collection/product/fieldClear';
    if (!dom || !design) {
        console.warn('[fieldClear] Общие сервисы недоступны');
        return;
    }
    if (dom.has(ID)) return;

    const CREATED_ATTR = 'data-tm-created';
    const CLEAR_FIELDS = ['name1', 'name2', 'detail_text'];
    const clearRecords = new Map();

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
        if (record.root && record.root.hidden !== hidden) record.root.hidden = hidden;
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
        (record.root || record.button).remove();
        clearRecords.delete(record.name);
    }

    function createClear(name, target, href) {
        const design = window.__tm?.design;
        const icon = design?.createIcon('Cross', target.editor ? 20 : 16);
        if (!icon) return null;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = target.editor ? 'tm-ds-icon-button' : 'tm-ds-field-clear';
        if (target.editor) button.setAttribute('data-size', 'S');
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
            const root = document.createElement('span');
            root.setAttribute('data-tm-ds', '');
            root.setAttribute('data-tm-created', 'product-clear');
            root.setAttribute('data-tm-product-clear-editor', '');
            root.appendChild(button);
            record.root = root;
            record.anchor.before(root);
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

    const style = document.createElement('style');
    style.id = 'tm-field-clear-style';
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
            [data-tm-product-clear-editor] {
                display:inline-flex;align-items:stretch;justify-content:center;
                flex:0 0 auto;margin-inline-end:var(--tm-ds-space1);
            }
            [data-tm-product-clear-editor][hidden] {
                display:none;
            }
    `;
    if (!document.getElementById(style.id)) document.head.appendChild(style);
    dom.subscribe(ID, applyClear, {attributes: ['aria-selected', 'disabled', 'readonly', 'aria-disabled', 'name', 'id'], events: ['popstate', 'pageshow']});
})();
