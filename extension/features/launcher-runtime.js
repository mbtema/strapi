(() => {
  'use strict';

  const GLOBAL = '__tmLauncherRuntime';
  if (window[GLOBAL]) return;
  const RAW_ROOT = 'https://raw.githubusercontent.com/mbtema/strapi/';
  const COMMIT_RE = /^[0-9a-f]{40}$/;
  const ACTIVE_RUNS_KEY = '__tmToolsLauncherActiveRuns';
  const activeRuns = window[ACTIVE_RUNS_KEY] instanceof Set ? window[ACTIVE_RUNS_KEY] : new Set();
  window[ACTIVE_RUNS_KEY] = activeRuns;
  const registered = new Set();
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

  async function loadManifest(options) {
    const commit = runningCommit();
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
    if (current?.dialog !== dialog || current.loading) return;
    current.loading = true;
    activeRuns.add(file);
    setStatus(status, 'Загрузка: ' + tool.file);

    try {
      const code = await loadText(file, tool.commit);
      if (!dialog.open || current?.dialog !== dialog || !auth.authorized() ||
          runningCommit() !== tool.commit) {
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
      if (current?.dialog === dialog) current.loading = false;
    }
  }

  function toolButton(parent, options, tool, status, dialog, label) {
    const file = options.root + '/' + tool.file;
    const running = activeRuns.has(file);
    const node = button(parent, (label || tool.file.split('/').pop()) + (running ? ' · запущен' : ''));
    node.disabled = running;
    node.style.width = '100%';
    node.style.justifyContent = 'flex-start';
    node.style.overflowWrap = 'anywhere';
    node.addEventListener('click', () => runTool(options, tool, status, dialog));
  }

  function section(grid, title) {
    const node = add(grid, 'section');
    Object.assign(node.style, {
      display: 'flex', flexDirection: 'column', gap: 'var(--tm-ds-space2)',
      minWidth: '0', padding: 'var(--tm-ds-space3)',
      border: '1px solid var(--tm-ds-neutral200)', borderRadius: 'var(--tm-ds-radius)',
      background: 'var(--tm-ds-neutral100)'
    });
    add(node, 'h3', title, 'tm-ds-heading').style.fontSize = 'var(--tm-ds-small-size)';
    return node;
  }

  function render(grid, options, entries, status, dialog) {
    for (const group of options.groups) {
      const items = entries.filter(item => item.group === group);
      if (!items.length) continue;
      const node = section(grid, group);
      if (group !== 'sync') {
        items.forEach(item => toolButton(node, options, item, status, dialog));
        continue;
      }
      const names = [...new Set(items.map(item => item.file.split('/').pop()))];
      for (const name of names) {
        const row = add(node, 'div');
        row.style.marginBottom = 'var(--tm-ds-space2)';
        add(row, 'div', name.replace(/\.js$/, ''), 'tm-ds-text');
        const actions = add(row, 'div');
        Object.assign(actions.style, {display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--tm-ds-space2)'});
        for (const stage of ['config', 'syncer']) {
          const item = items.find(entry => entry.file === 'sync/' + stage + '/' + name);
          if (item) toolButton(actions, options, item, status, dialog, stage === 'config' ? 'Config' : 'Syncer');
        }
      }
    }
  }

  async function openLauncher(options) {
    if (current) {
      const same = current.options.root === options.root;
      closeLauncher(current.dialog);
      if (same) return;
    }
    if (opening || document.querySelector('[data-tm-tool-dialog][open]')) return;
    opening = true;
    try {
      const auth = window.__tmLauncherAuth;
      if (!auth || !await auth.request() || !auth.authorized()) return;
      if (document.querySelector('[data-tm-tool-dialog][open]')) return;
      const dialog = document.createElement('dialog');
      dialog.setAttribute('data-tm-tool-dialog', '');
      dialog.setAttribute('data-tm-created', options.root + '-launcher');
      dialog.setAttribute('data-tm-ds', '');
      dialog.setAttribute('aria-label', options.title);
      dialog.style.width = 'min(' + (options.root === 'tools' ? '1000px' : '760px') + ', calc(100vw - 32px))';
      add(dialog, 'h2', options.title, 'tm-ds-heading tm-ds-tool-title');
      const body = add(dialog, 'div', '', 'tm-ds-tool-body');
      const grid = add(body, 'div');
      Object.assign(grid.style, {
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))',
        gap: 'var(--tm-ds-space3)', alignItems: 'start'
      });
      const status = add(body, 'p', '', 'tm-ds-text tm-ds-tool-detail');
      status.setAttribute('role', 'status');
      setStatus(status, 'Загрузка...');
      const actions = add(dialog, 'div', '', 'tm-ds-tool-actions');
      button(actions, 'Lock').addEventListener('click', () => {
        auth.lock();
        closeLauncher(dialog);
      });
      button(actions, 'Close').addEventListener('click', () => closeLauncher(dialog));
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
      current = { dialog, options, loading: false };
      try {
        dialog.showModal();
        const items = await loadManifest(options);
        if (!dialog.open || current?.dialog !== dialog) return;
        if (!items.length) throw new Error('Пустой manifest: ' + options.root);
        render(grid, options, items, status, dialog);
        setStatus(status, '');
      } catch (error) {
        console.warn('[' + options.title + ']', error);
        if (dialog.open) setStatus(status, 'Ошибка: ' + error.message, true);
        else closeLauncher(dialog);
      }
    } catch (error) {
      console.warn('[' + options.title + ']', error);
    } finally {
      opening = false;
    }
  }

  function register(options) {
    if (registered.has(options.root)) return;
    registered.add(options.root);
    document.addEventListener('keydown', event => {
      if (event.repeat || !event.altKey || event.ctrlKey || event.shiftKey ||
          event.metaKey || event.code !== options.key) return;
      event.preventDefault();
      event.stopPropagation();
      openLauncher(options);
    }, true);
  }

  window[GLOBAL] = Object.freeze({ register });
})();
