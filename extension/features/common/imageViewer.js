(() => {
    'use strict';

    const GLOBAL = '__tmImageLightbox';
    const ID = 'features/common/imageViewer';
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
                place-items: center;
                grid-template: minmax(0, 1fr) / minmax(0, 1fr);
            }
            [${ATTR}] > section {
                position: relative;
                width: fit-content;
                max-width: 100%;
                min-width: 0;
                min-height: 0;
            }
            [${ATTR}] > section[data-tm-lightbox-loaded] {
                width: min(100%, calc((100dvh - 4 * var(--tm-ds-space4)) * var(--tm-lightbox-ratio)));
            }
            [${ATTR}] > section > img {
                display: block;
                width: 100%;
                height: auto;
                object-fit: contain;
                border-radius: var(--tm-ds-radius);
            }
            [${ATTR}] > section > button {
                position: absolute;
                top: var(--tm-ds-space2);
                right: var(--tm-ds-space2);
                z-index: 1;
                width: var(--tm-ds-button-height);
                height: var(--tm-ds-button-height);
                padding: 0;
                color: var(--tm-ds-neutral800);
                box-shadow: 0 2px 8px rgba(0,0,0,.25);
            }
            [${ATTR}] [role="status"] {
                margin: 0;
                padding: var(--tm-ds-space4);
                padding-inline-end: calc(var(--tm-ds-button-height) + 3 * var(--tm-ds-space2));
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

        const closeButton = document.createElement('button');
        closeButton.type = 'button';
        closeButton.className = 'tm-ds-icon-button';
        closeButton.setAttribute('aria-label', 'Закрыть');
        closeButton.title = 'Закрыть (Esc)';
        closeButton.autofocus = true;
        const icon = design.createIcon('Cross', 20);
        if (icon) closeButton.appendChild(icon);
        else closeButton.textContent = 'Закрыть';
        const stage = document.createElement('section');
        const image = document.createElement('img');
        image.alt = source.alt || 'Изображение';
        image.hidden = true;
        const status = document.createElement('p');
        status.className = 'tm-ds-text';
        status.setAttribute('role', 'status');
        status.textContent = 'Загрузка изображения…';
        stage.append(image, status, closeButton);
        dialog.appendChild(stage);

        const state = {dialog, image, source, focus: document.activeElement, route: location.href};
        const original = originalUrl(url);
        let fallback = original === url.href;

        image.onload = () => {
            if (active !== state) return;
            const ratio = image.naturalWidth / image.naturalHeight;
            stage.style.setProperty('--tm-lightbox-ratio', String(Number.isFinite(ratio) && ratio > 0 ? ratio : 1));
            stage.setAttribute('data-tm-lightbox-loaded', '');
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
            if (event.target === dialog || event.target === stage) close();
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
