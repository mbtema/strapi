(() => {
    'use strict';

    const tm = window.__tm ??= {};
    if (tm.dom) return;

    const subscriptions = new Map();
    const pending = new Set();
    const supportedEvents = new Set(['popstate', 'pageshow', 'resize']);
    const eventHandlers = new Map();
    let frame = null;
    let signature = '';

    function warn(id, error) {
        console.warn('[DOM] ' + id, error);
    }

    function flush() {
        frame = null;
        const batch = [...pending];
        pending.clear();
        for (const subscription of batch) {
            if (subscriptions.get(subscription.id) !== subscription) continue;
            try { subscription.apply(); }
            catch (error) { warn(subscription.id, error); }
        }
    }

    function schedule(subscription) {
        if (subscriptions.get(subscription.id) !== subscription) return;
        pending.add(subscription);
        if (frame === null) frame = requestAnimationFrame(flush);
    }

    function inScope(record, scope) {
        if (scope !== 'body') return true;
        const body = document.body;
        if (body && (record.target === body || body.contains(record.target))) return true;
        return record.type === 'childList' &&
            [...record.addedNodes, ...record.removedNodes].some(node => node === body || node.nodeName === 'BODY');
    }

    function dispatch(records) {
        for (const subscription of [...subscriptions.values()]) {
            try {
                const relevant = records.filter(record =>
                    (record.type === 'childList' ||
                        record.type === 'characterData' && subscription.characterData ||
                        record.type === 'attributes' && subscription.attributes.has(record.attributeName)) &&
                    inScope(record, subscription.scope)
                );
                if (relevant.length && (!subscription.filter || subscription.filter(relevant))) schedule(subscription);
            } catch (error) { warn(subscription.id, error); }
        }
    }

    const observer = new MutationObserver(dispatch);

    function syncObserver() {
        const attributes = [...new Set([...subscriptions.values()].flatMap(item => [...item.attributes]))].sort();
        const characterData = [...subscriptions.values()].some(item => item.characterData);
        const next = subscriptions.size ? JSON.stringify([attributes, characterData]) : '';
        if (next === signature) return;
        const queued = observer.takeRecords();
        if (queued.length) dispatch(queued);
        observer.disconnect();
        signature = next;
        if (next) observer.observe(document, {
            childList: true,
            subtree: true,
            ...(characterData ? {characterData: true} : {}),
            ...(attributes.length ? {attributes: true, attributeFilter: attributes} : {})
        });
    }

    function syncEvents() {
        for (const type of supportedEvents) {
            const needed = [...subscriptions.values()].some(item => item.events.has(type));
            const existing = eventHandlers.get(type);
            if (needed && !existing) {
                const handler = () => {
                    for (const item of subscriptions.values()) if (item.events.has(type)) schedule(item);
                };
                eventHandlers.set(type, handler);
                window.addEventListener(type, handler, type === 'resize' ? {passive: true} : undefined);
            } else if (!needed && existing) {
                window.removeEventListener(type, existing);
                eventHandlers.delete(type);
            }
        }
    }

    function subscribe(id, apply, options = {}) {
        if (typeof id !== 'string' || !id || typeof apply !== 'function') throw Error('Некорректная подписка DOM');
        if (subscriptions.has(id)) throw Error('Повторная подписка DOM: ' + id);
        const attributes = new Set(options.attributes ?? []);
        const events = new Set(options.events ?? []);
        if ([...events].some(type => !supportedEvents.has(type))) throw Error('Неизвестное событие DOM');
        if (options.scope !== undefined && options.scope !== 'body') throw Error('Неизвестная область DOM');
        if (options.filter !== undefined && typeof options.filter !== 'function') throw Error('Некорректный фильтр DOM');
        const item = {id, apply, attributes, events, characterData: options.characterData === true,
            scope: options.scope, filter: options.filter};
        subscriptions.set(id, item);
        syncObserver();
        syncEvents();
        schedule(item);
        return Object.freeze({
            schedule: () => schedule(item),
            dispose() {
                if (subscriptions.get(id) !== item) return;
                subscriptions.delete(id);
                pending.delete(item);
                if (!pending.size && frame !== null) {
                    cancelAnimationFrame(frame);
                    frame = null;
                }
                syncObserver();
                syncEvents();
            }
        });
    }

    tm.dom = Object.freeze({subscribe, has: id => subscriptions.has(id)});
})();
