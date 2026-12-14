(() => {
  'use strict';

  const GLOBAL = '__tmLauncher';
  if (window[GLOBAL]) return;
  const RAW_ROOT = 'https://raw.githubusercontent.com/mbtema/strapi/';
  const COMMIT_RE = /^[0-9a-f]{40}$/;
  const ACTIVE_RUNS_KEY = '__tmToolsLauncherActiveRuns';
  const activeRuns = window[ACTIVE_RUNS_KEY] instanceof Set ? window[ACTIVE_RUNS_KEY] : new Set();
  window[ACTIVE_RUNS_KEY] = activeRuns;
  const optionsList = [{
    root: 'tools',
    title: 'Tools',
    groups: ['extractor', 'pusher', 'service'],
    pathPattern: /^(?:extractor|pusher|service)\/[a-z][a-zA-Z0-9-]*\.js$/
  }, {
    root: 'workflows',
    title: 'Workflows',
    groups: ['locale', 'sync', 'catalog', 'migrator'],
    pathPattern: /^(?:locale|catalog|migrator|sync(?:\/(?:config|syncer))?)\/[a-z][a-zA-Z0-9-]*\.js$/
  }];
  let current = null;
  let opening = false;

  const AUTH_KEY = 'tmLauncherAuthorized';
  const PASSWORD_HASH = 'a8027886ecb23b7ff56b0f5af65b77da19c2a9a7019ed8349823d176eaf318fa';
  let authPending = null;

  function authorized() {
    try {
      return /^[0-9a-f]{64}$/.test(PASSWORD_HASH) &&
        sessionStorage.getItem(AUTH_KEY) === PASSWORD_HASH;
    } catch {
      return false;
    }
  }

  function requestAuthorization() {
    if (authorized()) return Promise.resolve(true);
    if (authPending) return authPending;
    if (!window.__tm.design || !window.crypto?.subtle ||
        document.querySelector('[data-tm-tool-dialog][open]')) {
      console.warn('[Launcher Auth] Авторизация недоступна');
      return Promise.resolve(false);
    }

    authPending = new Promise(resolve => {
      const dialog = document.createElement('dialog');
      dialog.setAttribute('data-tm-tool-dialog', '');
      dialog.setAttribute('data-tm-created', 'authenticator');
      dialog.setAttribute('data-tm-ds', '');
      dialog.setAttribute('aria-label', 'Authorization');
      dialog.setAttribute('data-tm-launcher', 'auth');
      const title = document.createElement('h2');
      title.className = 'tm-ds-heading tm-ds-tool-title';
      title.textContent = 'Authorization';
      const description = document.createElement('p');
      description.className = 'tm-ds-meta tm-ds-launcher-description';
      description.textContent = 'Enter your password to access Tools and Workflows.';
      const form = document.createElement('form');
      const body = document.createElement('div');
      body.className = 'tm-ds-launcher-form';
      const label = document.createElement('label');
      label.className = 'tm-ds-text';
      label.textContent = 'Password';
      const input = document.createElement('input');
      input.type = 'password';
      input.className = 'tm-ds-input';
      input.autocomplete = 'off';
      input.required = true;
      input.placeholder = 'Enter password';
      input.id = 'tm-launcher-password';
      label.htmlFor = input.id;
      const status = document.createElement('p');
      status.className = 'tm-ds-meta tm-ds-launcher-error';
      status.setAttribute('role', 'alert');
      status.id = 'tm-launcher-password-error';
      status.hidden = true;
      input.setAttribute('aria-describedby', status.id);
      const unlock = document.createElement('button');
      unlock.type = 'submit';
      unlock.className = 'tm-ds-button tm-ds-button-primary';
      unlock.textContent = 'Unlock';
      let done = false;

      function finish(result) {
        if (done) return;
        done = true;
        input.value = '';
        if (dialog.open) dialog.close();
        dialog.remove();
        resolve(result);
      }

      dialog.addEventListener('cancel', event => {
        event.preventDefault();
        finish(false);
      });
      dialog.addEventListener('close', () => finish(false));
      dialog.addEventListener('click', event => {
        if (event.target === dialog) {
          const bounds = dialog.getBoundingClientRect();
          if (event.clientX < bounds.left || event.clientX > bounds.right ||
              event.clientY < bounds.top || event.clientY > bounds.bottom) finish(false);
        }
      });

      input.addEventListener('input', () => {
        status.hidden = true;
        input.removeAttribute('aria-invalid');
      });

      form.addEventListener('submit', async event => {
        event.preventDefault();
        if (done || unlock.disabled) return;
        unlock.disabled = true;
        input.disabled = true;
        status.hidden = true;
        try {
          const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input.value));
          const hash = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
          if (done || !dialog.open) return;
          if (hash === PASSWORD_HASH) {
            sessionStorage.setItem(AUTH_KEY, PASSWORD_HASH);
            finish(authorized());
            return;
          }
          status.textContent = 'Incorrect password';
          input.setAttribute('aria-invalid', 'true');
        } catch (error) {
          console.warn('[Launcher Auth]', error);
          status.textContent = 'Authorization unavailable';
        } finally {
          input.value = '';
          if (!done) {
            unlock.disabled = false;
            input.disabled = false;
            status.hidden = false;
            input.focus();
          }
        }
      });

      const field = document.createElement('div');
      field.className = 'tm-ds-launcher-field';
      field.append(label, input, status);
      body.append(field, unlock);
      form.append(body);
      dialog.append(title, description, form);
      document.body.appendChild(dialog);
      try {
        dialog.showModal();
        input.focus();
      } catch (error) {
        console.warn('[Launcher Auth]', error);
        finish(false);
      }
    }).finally(() => { authPending = null; });

    return authPending;
  }

  function lockAuthorization() {
    try { sessionStorage.removeItem(AUTH_KEY); } catch (error) {
      console.warn('[Launcher Auth]', error);
    }
  }

  function runningCommit() {
    const commit = document.documentElement?.getAttribute('data-tm-extensions-commit');
    if (!COMMIT_RE.test(commit || '')) throw new Error('Выполните forceUpdate()');
    return commit;
  }

  async function loadText(path, commit) {
    if (!COMMIT_RE.test(commit || '')) throw new Error('Некорректный коммит');
    const response = await fetch(RAW_ROOT + commit + '/extension/' + path + '?t=' + Date.now(), {
      cache: 'no-store'
    });
    if (!response.ok) throw new Error('GitHub HTTP ' + response.status + ': ' + path);
    return response.text();
  }

  async function loadManifest(commit) {
    const manifest = JSON.parse(await loadText('core/manifest.json', commit));
    if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) throw new Error('Некорректный manifest');
    return Object.fromEntries(optionsList.map(options => {
      const entries = manifest[options.root];
      if (!Array.isArray(entries)) throw new Error('Некорректный manifest: ' + options.root);
      const files = new Set();
      const items = entries.map((file, index) => {
        if (typeof file !== 'string' || !options.pathPattern.test(file) || files.has(file)) {
          throw new Error('Некорректная запись manifest: ' + options.root + '[' + index + ']');
        }
        const group = file.split('/')[0];
        if (!options.groups.includes(group)) throw new Error('Некорректная группа: ' + group);
        files.add(file);
        return { file, group, commit };
      });
      return [options.root, items];
    }));
  }

  function managedToolCode(code, file) {
    const startToken = '(async () => {';
    const endToken = '})();';
    const start = code.indexOf(startToken);
    const end = code.lastIndexOf(endToken);

    if (start < 0 || end <= start) return null;

    const prefix = code.slice(0, start);
    const body = code.slice(start + startToken.length, end);
    const suffix = code.slice(end + endToken.length);
    const fileLiteral = JSON.stringify(file);

    return `${prefix}(async () => {\n  try {${body}\n  } finally {\n    window.${ACTIVE_RUNS_KEY}?.delete(${fileLiteral});\n  }\n})();${suffix}`;
  }


  function executeTool(code, file) {
    const managed = managedToolCode(code, file);
    const script = document.createElement('script');
    script.textContent = (managed || code) + '\n//# sourceURL=launcher/' + file;
    (document.head || document.documentElement).appendChild(script);
    script.remove();
    return Boolean(managed);
  }

  function add(parent, tag, text, cls) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    parent.appendChild(node);
    return node;
  }

  function button(parent, text) {
    const node = add(parent, 'button', text, 'tm-ds-button');
    node.type = 'button';
    return node;
  }

  function closeLauncher(dialog) {
    if (current?.dialog === dialog) current = null;
    if (dialog.open) dialog.close();
    dialog.remove();
  }

  function setStatus(status, text, error = false) {
    status.textContent = text;
    status.hidden = !text;
    status.style.color = 'var(--tm-ds-' + (error ? 'danger600' : 'neutral600') + ')';
  }

  async function runTool(options, tool, status, dialog) {
    if (!authorized()) {
      closeLauncher(dialog);
      console.warn('[' + options.title + '] Доступ заблокирован');
      return;
    }
    const file = options.root + '/' + tool.file;
    if (activeRuns.has(file)) {
      setStatus(status, 'Уже запущен: ' + tool.file, true);
      return;
    }
    if (current?.dialog !== dialog || current.loading || current.options !== options) return;
    current.loading = true;
    current.tabButtons.forEach(node => { node.disabled = true; });
    activeRuns.add(file);
    setStatus(status, 'Загрузка: ' + tool.file);

    try {
      const code = await loadText(file, tool.commit);
      if (!dialog.open || current?.dialog !== dialog || !authorized() ||
          runningCommit() !== tool.commit || document.querySelectorAll('[data-tm-tool-dialog][open]').length !== 1) {
        activeRuns.delete(file);
        if (dialog.open) closeLauncher(dialog);
        return;
      }
      closeLauncher(dialog);
      if (!executeTool(code, file)) {
        activeRuns.delete(file);
        console.warn('[' + options.title + '] async IIFE не найден: ' + file);
      }
      console.info('[' + options.title + '] Запущен: ' + file + ' (' + tool.commit.slice(0, 7) + ')');
    } catch (error) {
      activeRuns.delete(file);
      console.warn('[' + options.title + ']', error);
      if (dialog.open) setStatus(status, 'Ошибка: ' + error.message, true);
    } finally {
      if (current?.dialog === dialog) {
        current.loading = false;
        current.tabButtons.forEach(node => { node.disabled = false; });
      }
    }
  }

  function productMigratorContext() {
    const id = decodeURIComponent(location.pathname).match(/^\/admin\/content-manager\/collection-types\/api::product\.product\/([a-z0-9]+)\/?$/i)?.[1];
    const params = new URLSearchParams(location.search);
    if (!id || id === 'create' || params.get('plugins[i18n][locale]') !== 'ru' ||
        ![null, 'draft'].includes(params.get('status'))) return '';
    return id;
  }

  async function launchProductMigrator() {
    const file = 'workflows/migrator/product.js';
    const notify = (message, tone = 'warning') => window.__tm.design?.showToast?.(message, tone);
    if (activeRuns.has(file)) {
      notify('Product Migrator уже запущен');
      return false;
    }
    if (opening || current || document.querySelector('[data-tm-tool-dialog][open]')) {
      notify('Сначала закройте активное окно');
      return false;
    }
    let handedOff = false;
    activeRuns.add(file);
    try {
      const id = productMigratorContext();
      if (!id) throw Error('Откройте существующий Product RU Draft');
      const commit = runningCommit();
      if (!await requestAuthorization() || !authorized()) return false;
      const guard = () => {
        if (!authorized() || productMigratorContext() !== id || runningCommit() !== commit ||
            opening || current || document.querySelector('[data-tm-tool-dialog][open]')) {
          throw Error('Контекст запуска изменился. Повторите действие.');
        }
      };
      guard();
      const manifest = await loadManifest(commit);
      if (!manifest.workflows.some(tool => tool.file === 'migrator/product.js')) {
        throw Error('Product Migrator отсутствует в manifest');
      }
      guard();
      const code = await loadText(file, commit);
      guard();
      if (!managedToolCode(code, file)) throw Error('Некорректный код Product Migrator');
      if (!executeTool(code, file)) throw Error('Не удалось запустить Product Migrator');
      handedOff = true;
      return true;
    } catch (error) {
      console.warn('[Product Migrator]', error);
      notify(error.message || 'Не удалось запустить Product Migrator', 'error');
      return false;
    } finally {
      if (!handedOff) activeRuns.delete(file);
    }
  }

  function toolButton(parent, options, tool, status, dialog, label) {
    const file = options.root + '/' + tool.file;
    const running = activeRuns.has(file);
    const node = button(parent, (label || tool.file.split('/').pop()) + (running ? ' · запущен' : ''));
    node.disabled = running;
    node.classList.add(label ? 'tm-ds-launcher-stage' : 'tm-ds-launcher-item');
    node.addEventListener('click', () => runTool(options, tool, status, dialog));
  }

  function section(column, title) {
    const node = add(column, 'section', '', 'tm-ds-launcher-section');
    add(node, 'h3', title, 'tm-ds-launcher-group-title');
    return node;
  }

  function render(grid, options, entries, status, dialog) {
    const columns = options.groups.map(group => [group]);
    for (const groups of columns) {
      const column = add(grid, 'div', '', 'tm-ds-launcher-column');
      for (const group of groups) {
        const items = entries.filter(item => item.group === group);
        if (!items.length) continue;
        const node = section(column, group);
        if (group !== 'sync') {
          items.forEach(item => toolButton(node, options, item, status, dialog));
          continue;
        }
        const standalone = items.filter(item => item.file.split('/').length === 2);
        standalone.forEach(item => toolButton(node, options, item, status, dialog));
        const names = [...new Set(items.filter(item => item.file.split('/').length === 3).map(item => item.file.split('/').pop()))];
        for (const name of names) {
          const row = add(node, 'div', '', 'tm-ds-launcher-workflow');
          add(row, 'div', name.replace(/\.js$/, ''), 'tm-ds-text');
          const actions = add(row, 'div', '', 'tm-ds-launcher-stages');
          for (const stage of ['config', 'syncer']) {
            const item = items.find(entry => entry.file === 'sync/' + stage + '/' + name);
            if (item) toolButton(actions, options, item, status, dialog, stage === 'config' ? 'Config' : 'Syncer');
          }
        }
      }
      if (!column.childElementCount) column.remove();
    }
  }

  async function selectTab(state, index, focus = false) {
    if (current !== state || state.loading || !state.dialog.open) return;
    const options = optionsList[index];
    state.options = options;
    const selection = ++state.selection;
    state.tabButtons.forEach((node, i) => {
      node.setAttribute('aria-selected', String(i === index));
      node.tabIndex = i === index ? 0 : -1;
    });
    state.panel.setAttribute('aria-labelledby', state.tabButtons[index].id);
    if (focus) state.tabButtons[index].focus();
    state.grid.replaceChildren();
    setStatus(state.status, 'Загрузка...');
    try {
      if (runningCommit() !== state.commit) throw new Error('Выполните forceUpdate()');
      if (!state.manifest) {
        state.manifest = loadManifest(state.commit).catch(error => {
          state.manifest = null;
          throw error;
        });
      }
      const items = (await state.manifest)[options.root];
      if (current !== state || !state.dialog.open || state.selection !== selection) return;
      if (runningCommit() !== state.commit) throw new Error('Выполните forceUpdate()');
      if (!items.length) throw new Error('Пустой manifest: ' + options.root);
      render(state.grid, options, items, state.status, state.dialog);
      setStatus(state.status, '');
    } catch (error) {
      console.warn('[Launcher]', error);
      if (current === state && state.dialog.open && state.selection === selection) {
        setStatus(state.status, 'Ошибка: ' + error.message, true);
      }
    }
  }

  async function openLauncher() {
    if (current) {
      closeLauncher(current.dialog);
      return;
    }
    if (opening || document.querySelector('[data-tm-tool-dialog][open]')) return;
    opening = true;
    let dialog;
    try {
      if (!await requestAuthorization() || !authorized()) return;
      if (document.querySelector('[data-tm-tool-dialog][open]')) return;
      dialog = document.createElement('dialog');
      dialog.setAttribute('data-tm-tool-dialog', '');
      dialog.setAttribute('data-tm-created', 'launcher');
      dialog.setAttribute('data-tm-ds', '');
      dialog.setAttribute('aria-label', 'Launcher');
      dialog.setAttribute('data-tm-launcher', 'unified');
      const title = add(dialog, 'h2', 'Launcher', 'tm-ds-heading tm-ds-tool-title');
      title.tabIndex = -1;
      const body = add(dialog, 'div', '', 'tm-ds-tool-body');
      const tabs = add(body, 'div', '', 'tm-ds-tablist');
      tabs.setAttribute('role', 'tablist');
      tabs.setAttribute('aria-label', 'Launcher');
      const panel = add(body, 'div');
      panel.id = 'tm-launcher-panel';
      panel.setAttribute('role', 'tabpanel');
      const grid = add(panel, 'div', '', 'tm-ds-launcher-grid');
      const status = add(body, 'p', '', 'tm-ds-text tm-ds-tool-detail');
      status.setAttribute('role', 'status');
      setStatus(status, 'Загрузка...');
      const state = { dialog, panel, grid, status, tabButtons: [], options: null, loading: false,
        selection: 0, commit: runningCommit(), manifest: null };
      optionsList.forEach((options, index) => {
        const tab = add(tabs, 'button', options.title, 'tm-ds-tab');
        tab.type = 'button';
        tab.id = 'tm-launcher-tab-' + options.root;
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-controls', panel.id);
        tab.setAttribute('aria-selected', String(index === 0));
        tab.tabIndex = index === 0 ? 0 : -1;
        tab.addEventListener('click', () => selectTab(state, index));
        tab.addEventListener('keydown', event => {
          const next = event.key === 'Home' ? 0 : event.key === 'End' ? optionsList.length - 1 :
            event.key === 'ArrowRight' ? (index + 1) % optionsList.length :
            event.key === 'ArrowLeft' ? (index + optionsList.length - 1) % optionsList.length : -1;
          if (next < 0) return;
          event.preventDefault();
          selectTab(state, next, true);
        });
        state.tabButtons.push(tab);
      });
      dialog.addEventListener('cancel', event => {
        event.preventDefault();
        closeLauncher(dialog);
      });
      dialog.addEventListener('close', () => closeLauncher(dialog));
      dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const bounds = dialog.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
            event.clientY < bounds.top || event.clientY > bounds.bottom) closeLauncher(dialog);
      });
      document.body.appendChild(dialog);
      current = state;
      dialog.showModal();
      title.focus();
      void selectTab(state, 0);
    } catch (error) {
      if (dialog) closeLauncher(dialog);
      console.warn('[Launcher]', error);
    } finally {
      opening = false;
    }
  }

  document.addEventListener('keydown', event => {
    if (event.repeat || !event.altKey || event.ctrlKey || event.shiftKey ||
        event.metaKey || event.code !== 'KeyL') return;
    event.preventDefault();
    event.stopPropagation();
    void openLauncher();
  }, true);

  window[GLOBAL] = Object.freeze({ open: openLauncher, lock: lockAuthorization, launchProductMigrator });
})();
