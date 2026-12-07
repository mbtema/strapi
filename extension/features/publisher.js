(function () {
    'use strict';

    if (window.__tmPublisherInstalled) return;

    const ACTIONS_SELECTOR = '[data-tm-entry-actions="true"], aside[aria-labelledby="additional-information"]';
    const MAIN_SELECTOR = 'main#main-content, main, [role="main"]';
    const DIALOG_SELECTOR = 'dialog[open], [role="dialog"], [role="alertdialog"]';

    function isVisible(element) {
        if (!element.isConnected || element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;

        for (let node = element; node; node = node.parentElement) {
            const style = getComputedStyle(node);
            if (style.display === 'none' || style.visibility === 'hidden' ||
                style.visibility === 'collapse' || style.opacity === '0' ||
                style.contentVisibility === 'hidden') return false;
        }

        return true;
    }

    function isPublishButton(button) {
        return isVisible(button) && [button.getAttribute('aria-label'), button.textContent]
            .some(value => /^publish$/i.test(value?.trim() || ''));
    }

    function findPublishButton() {
        const preferred = [...new Set(
            [...document.querySelectorAll(ACTIONS_SELECTOR)]
                .flatMap(scope => [...scope.querySelectorAll('button')])
        )].filter(isPublishButton);

        if (preferred.length) return preferred.length === 1 ? preferred[0] : null;

        const main = document.querySelector(MAIN_SELECTOR);
        const buttons = [...(main || document).querySelectorAll('button')].filter(isPublishButton);
        return buttons.length === 1 ? buttons[0] : null;
    }

    document.addEventListener('keydown', event => {
        if (
            !event.altKey || event.ctrlKey || event.shiftKey || event.metaKey ||
            (event.key !== 'Enter' && event.code !== 'Enter' && event.code !== 'NumpadEnter') ||
            event.repeat || event.isComposing || event.defaultPrevented
        ) return;

        if (/^\/admin\/content-manager\/collection-types\/[^/]+\/?$/.test(location.pathname)) return;
        if ([...document.querySelectorAll(DIALOG_SELECTOR)].some(isVisible)) return;

        const publishButton = findPublishButton();

        if (!publishButton) {
            console.warn('[publisher] Unique visible Publish button not found');
            return;
        }

        if (publishButton.matches(':disabled') ||
            publishButton.closest('[aria-disabled="true"], [aria-busy="true"]')) return;

        event.preventDefault();
        event.stopPropagation();
        publishButton.click();
    }, true);

    window.__tmPublisherInstalled = true;
})();
