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
    groups: ['catalog', 'extractor', 'pusher', 'service'],
    pathPattern: /^(?:catalog|extractor|pusher|service)\/[a-z][a-zA-Z0-9-]*\.js$/
  }, {
    root: 'workflows',
    title: 'Workflows',
    groups: ['locale', 'sync'],
    pathPattern: /^(?:locale|sync(?:\/(?:config|syncer))?)\/[a-z][a-zA-Z0-9-]*\.js$/
  }];
  let current = null;
  let opening = false;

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

  async function loadManifest(options, commit) {
    const manifest = JSON.parse(await loadText('manifests/' + options.root + '.json', commit));
    if (manifest?.schemaVersion !== 1 || !Array.isArray(manifest[options.root])) {
      throw new Error('Некорректный manifest: ' + options.root);
    }
    const files = new Set();
    return manifest[options.root].map((item, index) => {
      if (!item || typeof item.file !== 'string' || typeof item.group !== 'string' ||
          !options.pathPattern.test(item.file) || !options.groups.includes(item.group) ||
          item.file.split('/')[0] !== item.group || files.has(item.file)) {
        throw new Error('Некорректная запись manifest: ' + index);
      }
      files.add(item.file);
      return { file: item.file, group: item.group, commit };
    });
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

    const fetchWrapper = `
  const __tmNativeFetch = window.fetch.bind(window);
  const fetch = async (...args) => {
    const options = args[1] || {};
    const method = String(options.method || 'GET').toUpperCase();
    const maxAttempts = method === 'GET' ? 3 : 1;
    let lastError = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const response = await __tmNativeFetch(...args);
        const transient = response.status === 429 || response.status >= 500;

        if (!transient || attempt === maxAttempts) return response;

        const retryAfter = Number(response.headers.get('Retry-After'));
        const delay = Number.isFinite(retryAfter) && retryAfter > 0
          ? retryAfter * 1000
          : 500 * attempt;

        console.warn(
          '[Launcher] Временная ошибка ' + response.status +
          ', повтор ' + (attempt + 1) + '/' + maxAttempts
        );
        await new Promise(resolve => setTimeout(resolve, delay));
      } catch (error) {
        lastError = error;

        if (attempt === maxAttempts) {
          const url = String(args[0] || '');
          throw new Error(
            'Network error после ' + maxAttempts + ' попыток: ' + url +
            ' — ' + (error?.message || error)
          );
        }

        console.warn(
          '[Launcher] Network error, повтор ' +
          (attempt + 1) + '/' + maxAttempts,
          error
        );
        await new Promise(resolve => setTimeout(resolve, 500 * attempt));
      }
    }

    throw lastError || new Error('Tool request failed');
  };
`;

    return `${prefix}(async () => {\n  try {${fetchWrapper}${body}\n  } finally {\n    window.${ACTIVE_RUNS_KEY}?.delete(${fileLiteral});\n  }\n})();${suffix}`;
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
    const auth = window.__tmLauncherAuth;
    if (!auth?.authorized()) {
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
      if (!dialog.open || current?.dialog !== dialog || !auth.authorized() ||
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
    const columns = options.root === 'tools'
      ? [['extractor', 'pusher', 'catalog'], ['service']]
      : options.groups.map(group => [group]);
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
      let pending = state.manifests.get(options.root);
      if (!pending) {
        pending = loadManifest(options, state.commit).catch(error => {
          state.manifests.delete(options.root);
          throw error;
        });
        state.manifests.set(options.root, pending);
      }
      const items = await pending;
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
      const auth = window.__tmLauncherAuth;
      if (!auth || !await auth.request() || !auth.authorized()) return;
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
        selection: 0, commit: runningCommit(), manifests: new Map() };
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

  window[GLOBAL] = Object.freeze({ open: openLauncher });
})();
