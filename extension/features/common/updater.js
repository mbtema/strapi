(() => {
    'use strict';

    const GLOBAL = '__tmForceUpdateFeature';
    const KEY = 'tm-strapi-force-update-feedback-v1';
    const STYLE_ID = 'tm-force-update-style';
    const ITEM = 'data-tm-force-update';
    const LABEL = 'Обновить расширения';
    const {dom, design} = window.__tm || {};
    if (!dom || !design?.createIcon || !design?.showToast) {
        console.warn('[forceUpdate] Недоступен DOM или Design System');
        return;
    }

    window[GLOBAL]?.destroy?.();

    let subscription, item, button, running = false, destroyed = false;
    const commit = () => document.documentElement.getAttribute('data-tm-extensions-commit');
    const validCommit = value => typeof value === 'string' && /^[a-f0-9]{40}$/i.test(value);

    function persist(value) {
        try {
            if (value) sessionStorage.setItem(KEY, JSON.stringify(value));
            else sessionStorage.removeItem(KEY);
        } catch (error) {
            console.warn('[forceUpdate] Не удалось сохранить статус обновления', error);
        }
    }

    function recoverFeedback() {
        const current = commit();
        if (!validCommit(current) || !document.body) return;
        let receipt;
        try {
            const raw = sessionStorage.getItem(KEY);
            if (!raw) return;
            receipt = JSON.parse(raw);
            sessionStorage.removeItem(KEY);
        } catch (error) {
            persist(null);
            console.warn('[forceUpdate] Не удалось восстановить статус обновления', error);
            return;
        }
        if (!receipt || !Number.isFinite(receipt.started) || Date.now() - receipt.started > 600000) return;
        if (receipt.state === 'complete' && receipt.commit === current) {
            design.showToast(receipt.loaderUpdate
                ? 'Расширения обновлены. Обновите userscript в Tampermonkey.'
                : 'Расширения обновлены: ' + current.slice(0, 7), receipt.loaderUpdate ? 'warning' : 'success');
        } else {
            design.showToast('Результат обновления не подтверждён', 'warning');
        }
    }

    function render() {
        if (!button || !document.contains(button)) return;
        button.disabled = running;
        button.setAttribute('aria-busy', String(running));
        const label = running ? 'Обновление расширений…' : LABEL;
        button.setAttribute('aria-label', label);
        button.title = label;
    }

    async function run() {
        if (running || destroyed) return;
        if (typeof window.forceUpdate !== 'function') {
            design.showToast('Команда forceUpdate недоступна', 'error');
            console.warn('[forceUpdate] Команда недоступна');
            return;
        }
        running = true;
        render();
        const started = Date.now();
        persist({state: 'pending', started});
        try {
            const result = await window.forceUpdate();
            if (!result || result.failed !== false || !validCommit(result.commit)) {
                throw Error(result?.error || 'Не удалось подтвердить обновление');
            }
            persist({state: 'complete', started, commit: result.commit,
                loaderUpdate: Boolean(result.loader?.updateAvailable)});
            if (!destroyed) design.showToast('Обновление загружено. Перезагрузка…');
        } catch (error) {
            persist(null);
            running = false;
            if (!destroyed) {
                render();
                design.showToast('Ошибка обновления: ' + (error?.message || String(error)), 'error');
            }
            console.warn('[forceUpdate]', error);
        }
    }

    function ensureStyle() {
        if (document.getElementById(STYLE_ID)) return;
        const style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent = `
            [${ITEM}] {
                flex-shrink: 0;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            [${ITEM}] button {
                width: var(--tm-ds-space7);
                height: var(--tm-ds-space7);
                padding: 0;
                border-color: transparent;
                background: transparent;
            }
            [${ITEM}] button svg {
                width: var(--tm-ds-icon-mini-size);
                height: var(--tm-ds-icon-mini-size);
            }
            [${ITEM}] button[aria-busy="true"] svg {
                animation: tm-force-update-spin 1s linear infinite;
            }
            @keyframes tm-force-update-spin {
                to { transform: rotate(360deg); }
            }
            @media (prefers-reduced-motion: reduce) {
                [${ITEM}] button[aria-busy="true"] svg { animation: none; }
            }
        `;
        (document.head || document.documentElement).appendChild(style);
    }

    function apply() {
        if (destroyed) return;
        if (!running) recoverFeedback();
        const nav = document.querySelector('nav a[aria-label="Home"][href="/admin"]')?.closest('nav');
        const media = nav?.querySelector('a[aria-label="Media Library"], a[href="/admin/plugins/upload"]');
        const anchor = media?.closest('li');
        if (!anchor || anchor.parentElement?.tagName !== 'UL') {
            item?.remove();
            return;
        }
        if (!item || !document.contains(item)) {
            item = document.createElement('li');
            item.setAttribute(ITEM, '');
            item.setAttribute('data-tm-created', 'forceUpdate');
            item.setAttribute('data-tm-ds', '');
            button = document.createElement('button');
            button.type = 'button';
            button.className = 'tm-ds-icon-button';
            const icon = design.createIcon('OutlineRefresh', 20);
            if (!icon) {
                console.warn('[forceUpdate] Иконка недоступна');
                return;
            }
            button.appendChild(icon);
            button.addEventListener('click', run);
            item.appendChild(button);
        }
        if (anchor.nextElementSibling !== item) anchor.after(item);
        render();
    }

    function destroy() {
        destroyed = true;
        subscription?.dispose();
        item?.remove();
        document.getElementById(STYLE_ID)?.remove();
        if (window[GLOBAL]?.destroy === destroy) delete window[GLOBAL];
    }

    ensureStyle();
    subscription = dom.subscribe('features/common/updater', apply, {
        attributes: ['data-tm-extensions-commit', 'aria-label', 'href'],
        events: ['popstate', 'pageshow']
    });
    window[GLOBAL] = {destroy};
})();
