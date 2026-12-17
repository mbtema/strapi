(function translator() {
    'use strict';

    const { dom, design, api } = window.__tm ?? {};
    const ID = 'features/common/translator';
    if (!dom || !design || !api) {
        console.warn('[translator] Общие сервисы недоступны');
        return;
    }
    if (dom.has(ID)) return;

    const PRODUCT = 'api::product.product';
    const PROFILE = 'api::brand-filter-profile.brand-filter-profile';
    const COUNTRY = 'api::brand-country.brand-country';

    const FIELDS = Object.freeze({
        [PRODUCT]: Object.freeze(['name1', 'name2', 'detail_text']),
        [PROFILE]: Object.freeze(['title', 'description']),
        [COUNTRY]: Object.freeze(['title'])
    });
    const FIELD_KINDS = Object.freeze({
        detail_text: 'editor',
        description: 'textarea'
    });
    const COMPONENT_NAME = /^filters_app\.(\d+)\.(?:items\.(\d+)\.)?name$/;

    const OPENAI_CONFIG = Object.freeze({
        model: 'gpt-6-luna',
        store: false,
        reasoning: Object.freeze({ effort: 'low' }),
        text: Object.freeze({ verbosity: 'low' }),
        prompt_cache_key: 'monamie-translator',
        prompt_cache_options: Object.freeze({ mode: 'explicit' })
    });
    const OPENAI_ENDPOINT = 'https://api.openai.com/v1/responses';
    const OPENAI_TIMEOUT = 120000;
    const CACHE_BREAKPOINT = Object.freeze({ mode: 'explicit' });
    const PROMPT_URL = 'https://raw.githubusercontent.com/mbtema/strapi/';
    const PROMPT_PATH = '/promts/translator/full.md';
    const PROMPT_TIMEOUT = 30000;
    const STORAGE = 'tm-translator-openai-key';
    const RATE_STORAGE = 'tm-translator-rate-limit:' + OPENAI_CONFIG.model;
    const QUEUE_CONFIG = Object.freeze({
        coldLimit: 1,
        warmLimit: 3,
        cacheWriteWarmMs: 25 * 60 * 1000,
        cacheHitWarmMs: 60 * 1000,
        fallbackDelayMs: 30 * 60 * 1000
    });

    const mounted = new Map();
    const running = new Set();
    const queue = [];
    let inFlight = 0;
    let promptPromise = null;
    let authPromise = null;
    let candidateKey = null;
    let warmKey = null;
    let warmUntil = 0;
    let ratePause = null;

    function context() {
        const path = decodeURIComponent(location.pathname);
        const match = path.match(/^\/admin\/content-manager\/collection-types\/([^/]+)\/([a-z0-9]+)\/?$/i);
        const query = new URLSearchParams(location.search);
        if (!match || !Object.hasOwn(FIELDS, match[1]) || ['create', 'configuration', 'configurations'].includes(match[2].toLowerCase()) ||
            query.get('plugins[i18n][locale]') !== 'kk' ||
            ![null, 'draft'].includes(query.get('status'))) return null;
        return { uid: match[1], documentId: match[2], href: location.href };
    }

    function fieldNames(entry) {
        const names = [...FIELDS[entry.uid]];
        if (entry.uid === PROFILE) {
            const main = document.querySelector('main');
            for (const node of main?.querySelectorAll('input[name^="filters_app."][name$=".name"]') || []) {
                if (COMPONENT_NAME.test(node.name)) names.push(node.name);
            }
        }
        return [...new Set(names)];
    }

    function field(name) {
        const main = document.querySelector('main');
        if (!main) return null;

        const kind = FIELD_KINDS[name] || 'input';
        if (kind === 'editor') {
            const hints = [...main.querySelectorAll('p[id$="-hint"]')]
                .filter(node => node.textContent.trim() === name);
            if (hints.length !== 1) return null;
            const group = hints[0].parentElement;
            const labels = [...group.querySelectorAll(':scope > label')];
            const wrappers = [...group.querySelectorAll('.CodeMirror')];
            if (labels.length !== 1 || wrappers.length !== 1) return null;
            const control = wrappers[0];
            const editor = control.CodeMirror;
            if (!editor || typeof editor.getValue !== 'function' ||
                typeof editor.setValue !== 'function' || typeof editor.getOption !== 'function') return null;

            const toggles = [...group.querySelectorAll('button')]
                .filter(node => /^(Preview mode|Markdown mode)$/i.test(node.textContent.trim()));
            if (toggles.length !== 1) return null;
            const anchor = toggles[0];
            return { control, editor, label: labels[0], anchor, group, kind: 'editor' };
        }

        const controls = [...main.querySelectorAll(kind + '[name="' + name + '"]')]
            .filter(node => kind === 'textarea' ? node instanceof HTMLTextAreaElement :
                node instanceof HTMLInputElement && node.type === 'text');
        if (controls.length !== 1) return null;
        const control = controls[0];
        const labels = [...(control.labels ?? [])].filter(label => main.contains(label));
        if (labels.length !== 1) return null;
        const label = labels[0];
        const anchor = control.parentElement;
        const group = label.parentElement;
        if (!anchor || anchor.parentElement !== group) return null;
        return { control, label, anchor, group, kind };
    }

    function sameTarget(record, target) {
        return Boolean(target && target.control === record.control && target.editor === record.editor &&
            target.label === record.label && target.anchor === record.anchor && target.group === record.group);
    }

    function isReadOnly(record) {
        if (record.kind === 'editor') return Boolean(record.editor.getOption('readOnly'));
        return record.control.disabled || record.control.readOnly ||
            record.control.getAttribute('aria-disabled') === 'true';
    }

    function getValue(record) {
        return record.kind === 'editor' ? record.editor.getValue() : record.control.value;
    }

    function componentIdentity(name) {
        const match = name.match(COMPONENT_NAME);
        if (!match) return null;
        const main = document.querySelector('main');
        const parentPath = 'filters_app.' + match[1];
        function part(path) {
            const keys = [...(main?.querySelectorAll('input[name="' + path + '.key"]') || [])];
            const types = [...(main?.querySelectorAll('[role="combobox"][name="' + path + '.type"]') || [])];
            if (keys.length !== 1 || !keys[0].value.trim() || types.length !== 1) {
                throw Error('Не удалось определить ключ и тип компонента. Проверьте поле key.');
            }
            return { key: keys[0].value, type: types[0].textContent.trim() };
        }
        const parent = part(parentPath);
        const booleanTypes = ['booleanFilter', 'saleFilter', 'stockFilter'];
        if (match[2] !== undefined) {
            if (parent.type !== 'dropdownFilter') throw Error('Не подтверждён тип родительского фильтра.');
            const item = part(parentPath + '.items.' + match[2]);
            if (!booleanTypes.includes(item.type)) throw Error('Не подтверждён тип вложенного фильтра.');
            return { parent, item };
        }
        if (parent.type !== 'dropdownFilter' && !booleanTypes.includes(parent.type)) {
            throw Error('Не поддерживается тип фильтра.');
        }
        return { parent };
    }

    function sourceValue(data, name, identity) {
        if (!identity) {
            if (!Object.hasOwn(data, name)) throw Error('Поле отсутствует в ответе русской версии.');
            return data[name];
        }
        function find(items, part) {
            if (!Array.isArray(items)) throw Error('Компоненты отсутствуют в русской версии.');
            const matches = items.filter(item => item && item.key === part.key);
            if (matches.length !== 1 || matches[0].type !== part.type) {
                throw Error('Не найден однозначный фильтр в русской версии по ключу: ' + part.key);
            }
            return matches[0];
        }
        const parent = find(data.filters_app, identity.parent);
        const expected = identity.parent.type === 'dropdownFilter' ?
            'category-filters.dropdown-filter-app' : 'category-filters.boolean-filter-app';
        if (parent.__component !== expected) throw Error('Тип компонента русской версии не совпадает.');
        const item = identity.item ? find(parent.items, identity.item) : parent;
        if (!Object.hasOwn(item, 'name')) throw Error('Поле name отсутствует в русской версии.');
        return item.name;
    }

    function assertTarget(record, afterResponse = false) {
        const target = field(record.name);
        if (context()?.href !== record.context.href || !document.contains(record.root) ||
            !sameTarget(record, target) || isReadOnly(record)) {
            throw Error('Карточка или поле изменились. Повторите перевод.');
        }
        if (record.identity && JSON.stringify(componentIdentity(record.name)) !== JSON.stringify(record.identity)) {
            throw Error('Ключ или тип компонента изменились. Повторите перевод.');
        }
        if (getValue(record) !== '') {
            throw Error(afterResponse ? 'Поле было заполнено во время перевода. Результат не вставлен.' :
                'Перед переводом очистите поле.');
        }
    }

    async function readSource(record) {
        const params = new URLSearchParams({ locale: 'ru', status: 'draft' });
        const response = await api.get('/content-manager/collection-types/' + record.context.uid + '/' +
            encodeURIComponent(record.context.documentId) + '?' + params, { allow404: true });
        const data = response?.data;
        if (!data) throw Error('Русская версия записи не найдена.');
        if (data.documentId !== record.context.documentId ||
            data.locale !== 'ru' || data.publishedAt !== null) {
            throw Error('Не подтверждена русская Draft-версия записи.');
        }
        const value = sourceValue(data, record.name, record.identity);
        if (value == null || (typeof value === 'string' && !value.trim())) {
            throw Error('Отсутствует текст для перевода в русской версии.');
        }
        if (typeof value !== 'string') throw Error('Неподдерживаемый тип поля русской версии.');
        return value;
    }

    function insert(record, value) {
        assertTarget(record, true);
        if (record.kind === 'editor') {
            record.editor.setValue(value);
            if (record.editor.getValue() !== value.replace(/\r\n?/g, '\n')) {
                throw Error('Strapi не принял значение редактора.');
            }
            return;
        }
        const prototype = record.kind === 'textarea' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;
        if (!setter) throw Error('Не удалось определить способ заполнения поля.');
        const normalized = record.kind === 'textarea' ? value.replace(/\r\n?/g, '\n') :
            value.replace(/[ \t]*(?:\r\n|\r|\n)+[ \t]*/g, ' ').trim();
        if (!normalized.trim()) throw Error('OpenAI вернул пустой перевод.');
        setter.call(record.control, normalized);
        record.control.dispatchEvent(new Event('input', { bubbles: true }));
        if (record.control.value !== normalized) throw Error('Strapi не принял значение поля.');
    }

    function markup(value) {
        return value.match(/<!--[\s\S]*?-->|<!DOCTYPE[^>]*>|<\/?[A-Za-z][\w:-]*(?:[^<>"']|"[^"]*"|'[^']*')*>/gi) || [];
    }

    function validateTranslation(source, translated) {
        if (typeof translated !== 'string' || !translated.trim()) {
            throw Error('OpenAI вернул пустой перевод.');
        }
        const before = markup(source);
        const after = markup(translated);
        if (before.length !== after.length || before.some((tag, index) => tag !== after[index])) {
            throw Error('HTML-разметка изменилась. Перевод не вставлен.');
        }
        return translated;
    }

    function validKey(value) {
        return typeof value === 'string' && /^sk-[A-Za-z0-9_-]+$/.test(value);
    }

    function storedKey() {
        try {
            const value = localStorage.getItem(STORAGE);
            return validKey(value) ? value : null;
        } catch (_) {
            return null;
        }
    }

    function currentKey() {
        return storedKey() || candidateKey;
    }

    function invalidateKey(key) {
        try {
            if (storedKey() === key) localStorage.removeItem(STORAGE);
        } catch (_) {}
        if (candidateKey === key) candidateKey = null;
        if (warmKey === key) {
            warmKey = null;
            warmUntil = 0;
        }
    }

    function rememberKey(key) {
        if (candidateKey !== key || (storedKey() && storedKey() !== key)) return;
        try {
            localStorage.setItem(STORAGE, key);
            candidateKey = null;
        } catch (_) {
            notify('Не удалось сохранить API-ключ в браузере.', 'warning');
        }
    }

    function requestKey() {
        const saved = currentKey();
        if (saved) return Promise.resolve(saved);
        if (authPromise) return authPromise;
        if (document.querySelector('dialog[open], [role="dialog"][aria-modal="true"], [role="alertdialog"]')) {
            return Promise.reject(Error('Закройте открытое окно и повторите перевод.'));
        }

        authPromise = new Promise(resolve => {
            const dialog = element('dialog');
            dialog.setAttribute('data-tm-tool-dialog', '');
            dialog.setAttribute('data-tm-ds', '');
            dialog.setAttribute('data-tm-created', 'translator-auth');
            dialog.setAttribute('aria-label', 'Translator Authorization');
            dialog.style.width = 'min(400px, calc(100vw - 32px))';

            const title = element('h2', 'tm-ds-heading tm-ds-tool-title', 'Translator Authorization');
            const form = element('form', 'tm-ds-tool-body');
            const label = element('label', 'tm-ds-text', 'OpenAI API Key');
            const input = element('input', 'tm-ds-input');
            input.type = 'password';
            input.id = 'tm-translator-api-key';
            input.autocomplete = 'off';
            input.spellcheck = false;
            input.required = true;
            input.placeholder = 'sk-...';
            label.htmlFor = input.id;
            const status = element('p', 'tm-ds-meta', 'Введите действительный API-ключ.');
            status.setAttribute('role', 'alert');
            status.id = 'tm-translator-key-error';
            status.hidden = true;
            input.setAttribute('aria-describedby', status.id);
            const submit = element('button', 'tm-ds-button tm-ds-button-primary', 'Unlock');
            submit.type = 'submit';
            let done = false;

            function finish(key) {
                if (done) return;
                done = true;
                input.value = '';
                if (dialog.open) dialog.close();
                dialog.remove();
                if (key) candidateKey = key;
                resolve(key);
            }

            dialog.addEventListener('cancel', event => {
                event.preventDefault();
                finish(null);
            });
            dialog.addEventListener('close', () => finish(null));
            input.addEventListener('input', () => {
                status.hidden = true;
                input.removeAttribute('aria-invalid');
            });
            form.addEventListener('submit', event => {
                event.preventDefault();
                const key = input.value.trim();
                if (!validKey(key)) {
                    status.hidden = false;
                    input.setAttribute('aria-invalid', 'true');
                    return;
                }
                finish(key);
            });

            form.append(label, input, status, submit);
            dialog.append(title, form);
            document.body.appendChild(dialog);
            try {
                dialog.showModal();
                input.focus();
            } catch (_) {
                finish(null);
            }
        }).finally(() => { authPromise = null; });

        return authPromise;
    }

    function loadPrompt() {
        if (promptPromise) return promptPromise;
        const commit = document.documentElement.getAttribute('data-tm-extensions-commit');
        if (!/^[a-f0-9]{40}$/i.test(commit ?? '')) {
            return Promise.reject(Error('Не удалось определить версию промпта. Выполните forceUpdate().'));
        }

        promptPromise = (async () => {
            const response = await fetch(
                PROMPT_URL + commit + PROMPT_PATH,
                { credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(PROMPT_TIMEOUT) }
            );
            if (!response.ok) throw Error('Не удалось загрузить промпт: HTTP ' + response.status);
            const prompt = await response.text();
            if (!prompt.trim()) throw Error('Промпт переводчика пуст.');
            return prompt;
        })().catch(error => {
            promptPromise = null;
            throw error;
        });
        return promptPromise;
    }

    function retryDelay(response, message, now = Date.now()) {
        const milliseconds = response.headers?.get('Retry-After-Ms');
        if (milliseconds !== null && milliseconds !== undefined &&
            /^\d+(?:\.\d+)?$/.test(milliseconds) && Number(milliseconds) > 0) {
            return Math.ceil(Number(milliseconds));
        }
        const seconds = response.headers?.get('Retry-After');
        if (seconds) {
            if (/^\d+(?:\.\d+)?$/.test(seconds)) return Math.ceil(Number(seconds) * 1000);
            const date = Date.parse(seconds);
            if (Number.isFinite(date) && date > now) return date - now;
        }
        const duration = String(message ?? '').match(/(?:try again in|retry after|retry in)\s+((?:\d+(?:\.\d+)?\s*(?:milliseconds?|seconds?|minutes?|hours?|days?|ms|[dhms])\s*)+)/i)?.[1];
        if (!duration) return null;
        const units = { d:86400000, h:3600000, m:60000, s:1000, ms:1 };
        let total = 0;
        for (const part of duration.matchAll(/(\d+(?:\.\d+)?)\s*(milliseconds?|seconds?|minutes?|hours?|days?|ms|[dhms])/gi)) {
            const unit = part[2].toLowerCase();
            const key = unit.startsWith('millisecond') ? 'ms' : unit.length > 2 ? unit[0] : unit;
            total += Number(part[1]) * units[key];
        }
        return Number.isFinite(total) && total > 0 ? Math.ceil(total) : null;
    }

    function activeRatePause() {
        try {
            const saved = JSON.parse(localStorage.getItem(RATE_STORAGE) || 'null');
            if (Number.isFinite(saved?.until) && saved.until > (ratePause?.until || 0)) ratePause = saved;
        } catch (_) {}
        return ratePause?.until > Date.now() ? ratePause : null;
    }

    function rateMessage(pause) {
        const time = new Date(pause.until).toLocaleString('ru-RU');
        if (pause.billing) return 'Лимит расходов или квота OpenAI исчерпаны. Проверьте Limits и Billing. Повторная попытка доступна после ' + time + '.';
        if (!pause.confirmed) return 'Лимит OpenAI превышен. Срок восстановления не указан. Следующая попытка не ранее ' + time + '.';
        return 'Лимит OpenAI превышен. Повторите перевод после ' + time + '.';
    }

    function assertRateAvailable() {
        const pause = activeRatePause();
        if (pause) throw Error(rateMessage(pause));
    }

    async function handleRateLimit(response) {
        let error = {};
        try { error = (await response.json())?.error || {}; } catch (_) {}
        const billing = ['insufficient_quota', 'credit_balance_exhausted', 'organization_usage_limit_exceeded',
            'api_key_spend_limit_exceeded', 'project_spend_limit_exceeded', 'billing_hard_limit_reached'].includes(error.code);
        const delay = retryDelay(response, error.message);
        const now = Date.now();
        const until = now + Math.max(1000, delay ?? QUEUE_CONFIG.fallbackDelayMs);
        const previous = activeRatePause();
        ratePause = previous && previous.until > until ? previous : { until, confirmed: delay !== null, billing };
        try { localStorage.setItem(RATE_STORAGE, JSON.stringify(ratePause)); } catch (_) {}
        warmUntil = 0;
        console.warn('[translator] HTTP 429', { code: error.code || null, retryAfterMs: delay, blockedUntil: ratePause.until });
        throw Error(rateMessage(ratePause));
    }

    function buildRequest(prompt, source) {
        return {
            ...OPENAI_CONFIG,
            input: [
                {
                    role: 'developer',
                    content: [{
                        type: 'input_text',
                        text: prompt,
                        prompt_cache_breakpoint: CACHE_BREAKPOINT
                    }]
                },
                { role: 'user', content: source }
            ]
        };
    }

    function updateCacheState(key, usage) {
        const details = usage?.input_tokens_details;
        if (details?.cache_write_tokens > 0) {
            warmKey = key;
            warmUntil = Date.now() + QUEUE_CONFIG.cacheWriteWarmMs;
        } else if (details?.cached_tokens > 0 && (warmKey !== key || warmUntil <= Date.now())) {
            warmKey = key;
            warmUntil = Date.now() + QUEUE_CONFIG.cacheHitWarmMs;
        } else if (!(details?.cached_tokens > 0)) {
            warmUntil = 0;
        }

    }

    async function send(job) {
        assertTarget(job.record);
        assertRateAvailable();
        if (currentKey() !== job.key) throw Error('API-ключ изменился. Повторите перевод.');

        const response = await fetch(OPENAI_ENDPOINT, {
            method: 'POST',
            headers: {
                Authorization: 'Bearer ' + job.key,
                'Content-Type': 'application/json'
            },
            credentials: 'omit',
            redirect: 'error',
            signal: AbortSignal.timeout(OPENAI_TIMEOUT),
            body: JSON.stringify(buildRequest(job.prompt, job.source))
        });

        if (response.status === 401) {
            invalidateKey(job.key);
            throw Error('API-ключ отклонён. При следующем переводе введите новый ключ.');
        }
        if (response.status === 429) return handleRateLimit(response);
        if (!response.ok) throw Error('Ошибка OpenAI: HTTP ' + response.status);

        const data = await response.json();
        if (data.status !== 'completed' || data.error || !Array.isArray(data.output)) {
            throw Error('OpenAI не завершил перевод.');
        }

        rememberKey(job.key);
        updateCacheState(job.key, data.usage);

        const translated = data.output
            .filter(item => item.type === 'message')
            .flatMap(item => Array.isArray(item.content) ? item.content : [])
            .filter(item => item.type === 'output_text' && typeof item.text === 'string')
            .map(item => item.text)
            .join('');
        console.info('[translator]', job.record.name, data.usage);
        return validateTranslation(job.source, translated);
    }

    function pump() {
        while (queue.length) {
            const warm = warmKey === queue[0].key && warmUntil > Date.now();
            if (inFlight >= (warm ? QUEUE_CONFIG.warmLimit : QUEUE_CONFIG.coldLimit)) break;
            const job = queue.shift();
            inFlight++;
            send(job).then(job.resolve, job.reject).finally(() => {
                inFlight--;
                pump();
            });
        }
    }

    function translate(record, source, prompt, key) {
        return new Promise((resolve, reject) => {
            queue.push({ record, source, prompt, key, resolve, reject });
            pump();
        });
    }

    function notify(message, tone = 'error') {
        try {
            if (design.showToast(message, tone)) return;
        } catch (_) {}
        console.warn('[translator]', message);
    }

    function element(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text) node.textContent = text;
        return node;
    }

    function updateButton(record) {
        const busy = running.has(record.lock);
        const disabled = busy || isReadOnly(record);
        if (record.button.disabled !== disabled) record.button.disabled = disabled;
        const state = String(busy);
        if (record.button.getAttribute('aria-busy') !== state) {
            record.button.setAttribute('aria-busy', state);
            const icon = design.createIcon(busy ? 'OutlineRefresh' : 'Earth', 20);
            if (icon) record.button.replaceChildren(icon);
        }
    }

    async function run(record) {
        if (running.has(record.lock)) return;
        try {
            assertTarget(record);
            assertRateAvailable();
        } catch (error) {
            notify(error.message);
            return;
        }

        running.add(record.lock);
        updateButton(record);
        try {
            record.identity = componentIdentity(record.name);
            const source = await readSource(record);
            assertTarget(record);
            const key = await requestKey();
            if (!key) return;
            assertTarget(record);
            const prompt = await loadPrompt();
            assertTarget(record);
            const translated = await translate(record, source, prompt, key);
            insert(record, translated);
        } catch (error) {
            notify(error.message || 'Не удалось выполнить перевод.');
            console.warn('[translator]', error.name, error.message);
        } finally {
            delete record.identity;
            running.delete(record.lock);
            if (document.contains(record.root)) updateButton(record);
            apply();
        }
    }

    function createButton(name, target, entry) {
        const root = element('span');
        root.setAttribute('data-tm-translator-field', name);
        root.setAttribute('data-tm-created', 'translator');
        root.setAttribute('data-tm-translator-kind', target.kind);
        root.setAttribute('data-tm-ds', '');
        const button = element('button', 'tm-ds-icon-button');
        button.type = 'button';
        button.setAttribute('data-size', 'S');
        button.title = 'Перевести с русского на казахский';
        button.setAttribute('aria-label', button.title + ': ' + name);
        root.append(button);
        const record = {
            name, context: entry, root, button,
            ...target,
            lock: entry.href + '#' + name
        };
        button.addEventListener('click', event => {
            event.preventDefault();
            void run(record);
        });
        if (target.kind !== 'editor') {
            target.group.setAttribute('data-tm-translator-input-row', '');
            target.anchor.setAttribute('data-tm-translator-input-box', '');
        }
        target.anchor.after(root);
        updateButton(record);
        return record;
    }

    function removeRecord(record) {
        record.root.remove();
        if (record.kind !== 'editor') {
            record.group.removeAttribute('data-tm-translator-input-row');
            record.anchor.removeAttribute('data-tm-translator-input-box');
        }
        mounted.delete(record.name);
    }

    function apply() {
        const entry = context();
        const names = entry ? fieldNames(entry) : [];
        for (const record of mounted.values()) {
            if (!names.includes(record.name) || entry?.href !== record.context.href || !document.contains(record.root) ||
                !document.contains(record.control) || !document.contains(record.label)) {
                removeRecord(record);
            }
        }
        if (!entry) return;
        for (const name of names) {
            const target = field(name);
            let record = mounted.get(name);
            if (record && (!sameTarget(record, target) || record.anchor.nextElementSibling !== record.root)) {
                removeRecord(record);
                record = null;
            }
            if (!target) continue;
            if (!record) {
                record = createButton(name, target, entry);
                mounted.set(name, record);
            } else {
                updateButton(record);
            }
        }
    }

    const style = element('style');
    style.id = 'tm-translator-style';
    style.textContent = `
        [data-tm-translator-input-row] {
            display:grid!important;grid-template-columns:minmax(0,1fr) auto;
            column-gap:var(--tm-ds-space1);align-items:center
        }
        [data-tm-translator-input-row] > :not([data-tm-translator-input-box]):not([data-tm-translator-field]) {
            grid-column:1 / -1
        }
        [data-tm-translator-input-row] > [data-tm-translator-input-box] {
            grid-column:1;min-width:0
        }
        [data-tm-translator-field] {
            display:inline-flex;align-items:stretch;justify-content:center;flex:0 0 auto
        }
        [data-tm-translator-field][data-tm-translator-kind="input"] {
            grid-column:2;align-self:stretch
        }
        [data-tm-translator-field][data-tm-translator-kind="input"] > .tm-ds-icon-button {
            width:var(--tm-ds-input-height);min-width:var(--tm-ds-input-height);
            padding:0;aspect-ratio:1
        }
        [data-tm-translator-field][data-tm-translator-kind="textarea"] {
            grid-column:2;align-self:start
        }
        [data-tm-translator-field][data-tm-translator-kind="textarea"] > .tm-ds-icon-button {
            width:var(--tm-ds-input-height);height:var(--tm-ds-input-height);
            min-width:var(--tm-ds-input-height);padding:0
        }
        [data-tm-translator-field][data-tm-translator-kind="editor"] {
            margin-inline-start:var(--tm-ds-space1)
        }
        [data-tm-translator-field] button[aria-busy="true"] .tm-ds-icon {
            animation:tm-translator-spin 1s linear infinite
        }
        @keyframes tm-translator-spin { to { transform:rotate(360deg) } }
        @media (prefers-reduced-motion:reduce) {
            [data-tm-translator-field] button[aria-busy="true"] .tm-ds-icon { animation:none }
        }
    `;
    if (!document.getElementById(style.id)) document.head.appendChild(style);
    dom.subscribe(ID, apply, { attributes: ['disabled', 'readonly', 'aria-disabled', 'name', 'id', 'aria-selected'], events: ['popstate', 'pageshow'] });
})();
