(() => {
    'use strict';

    const GLOBAL = '__tmImageLightbox';
    const ID = 'features/imageLightbox';
    const ATTR = 'data-tm-image-lightbox';
    const STYLE_ID = 'tm-image-lightbox-style';
    const INTERACTIVE = 'button, a[href], input, textarea, select, label, [role="button"], [role="link"], [role="checkbox"], [contenteditable="true"]';
    const DIALOG = 'dialog, [role="dialog"], [role="alertdialog"]';
    const IMAGE_RE = /\.(?:avif|gif|jpe?g|png|svg|webp|bmp|ico)(?:$)/i;
    const {dom, design} = window.__tm || {};

    if (!dom || !design?.createIcon) {
        console.warn('[imageLightbox] DOM или Design System недоступен');
        return;
    }
    if (window[GLOBAL] === true) {
        console.warn('[imageLightbox] Отключите отдельный userscript strapi-image-lightbox');
        return;
    }
    window[GLOBAL]?.destroy?.();
    if (dom.has(ID)) return;

    let active = null;
    let subscription;

    function imageUrl(value) {
        if (!value) return null;
        try {
            const url = new URL(value, location.href);
            if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return null;
            return IMAGE_RE.test(url.pathname) || url.pathname.includes('/uploads/') ? url : null;
        } catch {
            return null;
        }
    }

    function originalUrl(url) {
        const original = new URL(url.href);
        original.pathname = original.pathname.replace(/\/(?:thumbnail|small|medium|large)_([^/]+)$/, '/$1');
        return original.href;
    }

    function findImage(event) {
        if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) return null;
        const img = event.target;
        if (!(img instanceof HTMLImageElement) || !img.closest('main') ||
            img.closest(INTERACTIVE) || img.closest(DIALOG) ||
            img.closest('[hidden], [inert], [aria-hidden="true"]')) return null;
        if (document.querySelector('dialog[open], [role="dialog"][aria-modal="true"], [role="alertdialog"][aria-modal="true"]')) return null;
        const url = imageUrl(img.currentSrc || img.src);
        return url ? {img, url} : null;
    }

    function ensureStyle() {
        if (document.getElementById(STYLE_ID)) return;
        const style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent = `
            main img:is([src*="/uploads/"], [src*=".jpg" i], [src*=".jpeg" i], [src*=".png" i], [src*=".webp" i], [src*=".avif" i], [src*=".gif" i], [src*=".svg" i]):not(:is(button, a[href], input, textarea, select, label, [role="button"], [role="link"], [role="checkbox"], [contenteditable="true"], dialog, [role="dialog"], [role="alertdialog"]) img):not([src^="data:"],[src^="blob:"]) {
                cursor: zoom-in;
            }
            dialog[${ATTR}][data-tm-tool-dialog] {
                width: calc(100vw - 2 * var(--tm-ds-space4));
                max-width: none;
                height: calc(100dvh - 2 * var(--tm-ds-space4));
                max-height: none;
                padding: var(--tm-ds-space4);
                background: transparent;
                border: 0;
                box-shadow: none;
                overflow: hidden;
            }
            dialog[${ATTR}][open] {
                display: grid;
                grid-template-rows: auto minmax(0, 1fr);
                gap: var(--tm-ds-space2);
            }
            [${ATTR}] > header {
                display: flex;
                justify-content: flex-end;
            }
            [${ATTR}] > section {
                display: grid;
                place-items: center;
                min-height: 0;
                min-width: 0;
            }
            [${ATTR}] > section > img {
                width: 100%;
                height: 100%;
                min-height: 0;
                object-fit: contain;
                border-radius: var(--tm-ds-radius);
            }
            [${ATTR}] [role="status"] {
                padding: var(--tm-ds-space4);
                background: var(--tm-ds-neutral0);
                color: var(--tm-ds-neutral800);
                border-radius: var(--tm-ds-radius);
                text-align: center;
            }
        `;
        (document.head || document.documentElement).appendChild(style);
    }

    function close() {
        const state = active;
        if (!state) return;
        active = null;
        state.image.onload = null;
        state.image.onerror = null;
        if (state.dialog.open) state.dialog.close();
        state.dialog.remove();
        if (document.contains(state.focus) && typeof state.focus.focus === 'function') {
            state.focus.focus({preventScroll: true});
        }
    }

    function open(source, url) {
        if (!document.body || active) return false;
        const dialog = document.createElement('dialog');
        dialog.setAttribute(ATTR, '');
        dialog.setAttribute('data-tm-created', 'imageLightbox');
        dialog.setAttribute('data-tm-ds', '');
        dialog.setAttribute('data-tm-tool-dialog', '');
        dialog.setAttribute('aria-label', 'Просмотр изображения');

        const header = document.createElement('header');
        const closeButton = document.createElement('button');
        closeButton.type = 'button';
        closeButton.className = 'tm-ds-icon-button';
        closeButton.setAttribute('aria-label', 'Закрыть');
        closeButton.title = 'Закрыть (Esc)';
        closeButton.autofocus = true;
        const icon = design.createIcon('Cross');
        if (icon) closeButton.appendChild(icon);
        else closeButton.textContent = 'Закрыть';
        header.appendChild(closeButton);

        const stage = document.createElement('section');
        const image = document.createElement('img');
        image.alt = source.alt || 'Изображение';
        image.hidden = true;
        const status = document.createElement('p');
        status.className = 'tm-ds-text';
        status.setAttribute('role', 'status');
        status.textContent = 'Загрузка изображения…';
        stage.append(image, status);
        dialog.append(header, stage);

        const state = {dialog, image, source, focus: document.activeElement, route: location.href};
        const original = originalUrl(url);
        let fallback = original === url.href;

        image.onload = () => {
            if (active !== state) return;
            status.hidden = true;
            image.hidden = false;
        };
        image.onerror = () => {
            if (active !== state) return;
            if (!fallback) {
                fallback = true;
                image.src = url.href;
                return;
            }
            image.hidden = true;
            status.hidden = false;
            status.textContent = 'Не удалось загрузить изображение';
            console.warn('[imageLightbox] Изображение недоступно');
        };

        closeButton.addEventListener('click', close);
        dialog.addEventListener('click', event => {
            if (event.target === dialog || event.target === stage || event.target === header) close();
        });
        dialog.addEventListener('cancel', event => {
            event.preventDefault();
            event.stopPropagation();
            close();
        });
        dialog.addEventListener('close', () => {
            if (active === state) close();
        });

        document.body.appendChild(dialog);
        active = state;
        try {
            dialog.showModal();
            image.src = original;
            return true;
        } catch (error) {
            close();
            console.warn('[imageLightbox] Не удалось открыть просмотр', error);
            return false;
        }
    }

    function onClick(event) {
        const result = findImage(event);
        if (!result) return;
        if (open(result.img, result.url)) {
            event.preventDefault();
            event.stopPropagation();
        }
    }

    function apply() {
        if (active && (active.route !== location.href || !document.contains(active.source) ||
            !document.contains(active.dialog))) close();
    }

    function destroy() {
        close();
        document.removeEventListener('click', onClick, true);
        subscription?.dispose();
        document.getElementById(STYLE_ID)?.remove();
        if (window[GLOBAL]?.destroy === destroy) delete window[GLOBAL];
    }

    ensureStyle();
    subscription = dom.subscribe(ID, apply, {
        events: ['popstate', 'pageshow'],
        filter: () => Boolean(active)
    });
    document.addEventListener('click', onClick, true);
    window[GLOBAL] = Object.freeze({destroy});
})();
