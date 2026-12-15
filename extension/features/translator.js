(function translator() {
    'use strict';

    const { dom, design, api } = window.__tm ?? {};
    const ID = 'features/translator';
    if (!dom || !design || !api) {
        console.warn('[translator] Общие сервисы недоступны');
        return;
    }
    if (dom.has(ID)) return;

    const UID = 'api::product.product';
    const FIELDS = ['name1', 'name2', 'detail_text'];
    const STORAGE = 'tm-translator-openai-key';
    const MODEL = 'gpt-6-luna';
    const CACHE_KEY = 'monamie-translator';
    const LIMIT = 3;
    const mounted = new Map();
    const running = new Set();
    const queue = [];
    let inFlight = 0;
    let promptPromise = null;
    let authPromise = null;
    let candidateKey = null;
    let warmKey = null;
    let warmUntil = 0;

    function context() {
        const path = decodeURIComponent(location.pathname);
        const match = path.match(/^\/admin\/content-manager\/collection-types\/api::product\.product\/([a-z0-9]+)\/?$/i);
        const query = new URLSearchParams(location.search);
        if (!match || ['create', 'configuration', 'configurations'].includes(match[1]) ||
            query.get('plugins[i18n][locale]') !== 'kk' ||
            ![null, 'draft'].includes(query.get('status'))) return null;
        return { documentId: match[1], href: location.href };
    }

    function notify(message, tone = 'error') {
        try {
            if (design.showToast(message, tone)) return;
        } catch (_) {}
        console.warn('[translator]', message);
    }

    function field(name) {
        const main = document.querySelector('main');
        if (!main) return null;
        const controls = [...main.querySelectorAll(
            'input[name="' + name + '"], textarea[name="' + name + '"], input[id="' + name + '"], textarea[id="' + name + '"]'
        )].filter(node => node instanceof HTMLTextAreaElement ||
            (node instanceof HTMLInputElement && node.type === 'text'));
        if (controls.length !== 1) return null;
        const control = controls[0];
        const labels = [...(control.labels ?? [])].filter(label => main.contains(label));
        if (labels.length !== 1) return null;
        return { control, label: labels[0] };
    }

    function assertTarget(record, afterResponse = false) {
        const target = field(record.name);
        if (context()?.href !== record.context.href || !document.contains(record.root) ||
            target?.control !== record.control || target.label !== record.label ||
            record.control.disabled || record.control.readOnly) {
            throw Error('Карточка или поле изменились. Повторите перевод.');
        }
        if (record.control.value !== '') {
            throw Error(afterResponse ? 'Поле было заполнено во время перевода. Результат не вставлен.' :
                'Перед переводом очистите поле.');
        }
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

    function element(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text) node.textContent = text;
        return node;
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
                'https://raw.githubusercontent.com/mbtema/strapi/' + commit + '/promts/translator/full.md',
                { credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(30000) }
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

    async function send(job) {
        assertTarget(job.record);
        if (currentKey() !== job.key) throw Error('API-ключ изменился. Повторите перевод.');

        const response = await fetch('https://api.openai.com/v1/responses', {
            method: 'POST',
            headers: {
                Authorization: 'Bearer ' + job.key,
                'Content-Type': 'application/json'
            },
            credentials: 'omit',
            redirect: 'error',
            signal: AbortSignal.timeout(120000),
            body: JSON.stringify({
                model: MODEL,
                store: false,
                reasoning: { effort: 'low' },
                text: { verbosity: 'low' },
                prompt_cache_key: CACHE_KEY,
                prompt_cache_options: { mode: 'explicit' },
                input: [
                    {
                        role: 'developer',
                        content: [{
                            type: 'input_text',
                            text: job.prompt,
                            prompt_cache_breakpoint: { mode: 'explicit' }
                        }]
                    },
                    { role: 'user', content: job.source }
                ]
            })
        });

        if (response.status === 401) {
            invalidateKey(job.key);
            throw Error('API-ключ отклонён. При следующем переводе введите новый ключ.');
        }
        if (response.status === 429) throw Error('Лимит OpenAI исчерпан или превышена частота запросов.');
        if (!response.ok) throw Error('Ошибка OpenAI: HTTP ' + response.status);

        const data = await response.json();
        if (data.status !== 'completed' || data.error || !Array.isArray(data.output)) {
            throw Error('OpenAI не завершил перевод.');
        }

        rememberKey(job.key);
        const details = data.usage?.input_tokens_details;
        if (details?.cache_write_tokens > 0) {
            warmKey = job.key;
            warmUntil = Date.now() + 25 * 60 * 1000;
        } else if (details?.cached_tokens > 0 && (warmKey !== job.key || warmUntil <= Date.now())) {
            warmKey = job.key;
            warmUntil = Date.now() + 60 * 1000;
        } else if (!(details?.cached_tokens > 0)) {
            warmUntil = 0;
        }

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
            if (inFlight >= (warm ? LIMIT : 1)) break;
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

    async function readSource(record) {
        const params = new URLSearchParams({ locale: 'ru', status: 'draft' });
        const response = await api.get('/content-manager/collection-types/' + UID + '/' +
            encodeURIComponent(record.context.documentId) + '?' + params, { allow404: true });
        const product = response?.data;
        if (!product) throw Error('Русская версия товара не найдена.');
        if (product.documentId !== record.context.documentId ||
            product.locale !== 'ru' || product.publishedAt !== null) {
            throw Error('Не подтверждена русская Draft-версия товара.');
        }
        if (!Object.hasOwn(product, record.name)) throw Error('Поле отсутствует в ответе русской версии.');
        const value = product[record.name];
        if (value == null || (typeof value === 'string' && !value.trim())) {
            throw Error('Отсутствует текст для перевода в русской версии.');
        }
        if (typeof value !== 'string') throw Error('Неподдерживаемый тип поля русской версии.');
        return value;
    }

    function insert(record, value) {
        assertTarget(record, true);
        const control = record.control;
        const prototype = control instanceof HTMLTextAreaElement
            ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;
        if (!setter) throw Error('Не удалось определить способ заполнения поля.');
        setter.call(control, value);
        control.dispatchEvent(new Event('input', { bubbles: true }));
        if (control.value !== value) throw Error('Strapi не принял значение поля.');
    }

    function updateButton(record) {
        const busy = running.has(record.lock);
        const disabled = busy || record.control.disabled || record.control.readOnly;
        if (record.button.disabled !== disabled) record.button.disabled = disabled;
        const state = String(busy);
        if (record.button.getAttribute('aria-busy') !== state) {
            record.button.setAttribute('aria-busy', state);
            const icon = design.createIcon(busy ? 'OutlineRefresh' : 'Globe');
            if (icon) record.button.replaceChildren(icon);
        }
    }

    async function run(record) {
        if (running.has(record.lock)) return;
        try {
            assertTarget(record);
        } catch (error) {
            notify(error.message);
            return;
        }

        running.add(record.lock);
        updateButton(record);
        try {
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
            running.delete(record.lock);
            if (document.contains(record.root)) updateButton(record);
            apply();
        }
    }

    function createButton(name, target, entry) {
        const root = element('span');
        root.setAttribute('data-tm-translator-field', name);
        root.setAttribute('data-tm-created', 'translator');
        root.setAttribute('data-tm-ds', '');
        const button = element('button', 'tm-ds-icon-button');
        button.type = 'button';
        button.setAttribute('data-size', 'XS');
        button.title = 'Перевести с русского на казахский';
        button.setAttribute('aria-label', button.title + ': ' + name);
        root.append(button);
        const record = {
            name, context: entry, root, button,
            control: target.control, label: target.label,
            lock: entry.href + '#' + name
        };
        button.addEventListener('click', event => {
            event.preventDefault();
            void run(record);
        });
        target.label.after(root);
        updateButton(record);
        return record;
    }

    function apply() {
        const entry = context();
        for (const [name, record] of mounted) {
            if (entry?.href !== record.context.href || !document.contains(record.root) ||
                !document.contains(record.control) || !document.contains(record.label)) {
                record.root.remove();
                mounted.delete(name);
            }
        }
        if (!entry) return;
        for (const name of FIELDS) {
            const target = field(name);
            let record = mounted.get(name);
            if (record && (!target || record.control !== target.control || record.label !== target.label ||
                record.label.nextElementSibling !== record.root)) {
                record.root.remove();
                mounted.delete(name);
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
        [data-tm-translator-field] {
            display:inline-flex;align-items:center;vertical-align:middle;
            margin-inline-start:var(--tm-ds-space1);flex:0 0 auto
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
    dom.subscribe(ID, apply, { attributes: ['disabled', 'readonly', 'name', 'id'], events: ['popstate', 'pageshow'] });
})();
