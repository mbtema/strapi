(() => {
  'use strict';

  const KEY = 'tmLauncherAuthorized';
  const PASSWORD_HASH = 'fe18dfdd0f4821b2667cb56f67f8ea108b2a99e5674e5c1f927f2cabcb7724b6';
  const GLOBAL = '__tmLauncherAuth';
  if (window[GLOBAL]) return;
  let pending = null;

  function authorized() {
    try {
      return /^[0-9a-f]{64}$/.test(PASSWORD_HASH) &&
        sessionStorage.getItem(KEY) === PASSWORD_HASH;
    } catch {
      return false;
    }
  }

  function request() {
    if (authorized()) return Promise.resolve(true);
    if (pending) return pending;
    if (!window.__tmStrapiDesignSystem || !window.crypto?.subtle ||
        document.querySelector('[data-tm-tool-dialog][open]')) {
      console.warn('[Launcher Auth] Авторизация недоступна');
      return Promise.resolve(false);
    }

    pending = new Promise(resolve => {
      const dialog = document.createElement('dialog');
      dialog.setAttribute('data-tm-tool-dialog', '');
      dialog.setAttribute('data-tm-created', 'launcher-auth');
      dialog.setAttribute('data-tm-ds', '');
      dialog.setAttribute('aria-label', 'Authorization');
      dialog.style.width = 'min(420px, calc(100vw - 32px))';
      const title = document.createElement('h2');
      title.className = 'tm-ds-heading tm-ds-tool-title';
      title.textContent = 'Authorization';
      const form = document.createElement('form');
      const body = document.createElement('div');
      body.className = 'tm-ds-tool-body';
      const label = document.createElement('label');
      label.className = 'tm-ds-text';
      label.textContent = 'Password';
      const input = document.createElement('input');
      input.type = 'password';
      input.className = 'tm-ds-input';
      input.autocomplete = 'off';
      input.required = true;
      input.style.width = '100%';
      input.id = 'tm-launcher-password';
      label.htmlFor = input.id;
      const status = document.createElement('p');
      status.className = 'tm-ds-meta';
      status.setAttribute('role', 'alert');
      status.style.color = 'var(--tm-ds-danger600)';
      status.hidden = true;
      const actions = document.createElement('div');
      actions.className = 'tm-ds-tool-actions';
      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.className = 'tm-ds-button';
      cancel.textContent = 'Cancel';
      const unlock = document.createElement('button');
      unlock.type = 'submit';
      unlock.className = 'tm-ds-button';
      unlock.textContent = 'Unlock';
      unlock.setAttribute('aria-current', 'page');
      let done = false;

      function finish(result) {
        if (done) return;
        done = true;
        input.value = '';
        if (dialog.open) dialog.close();
        dialog.remove();
        resolve(result);
      }

      cancel.addEventListener('click', () => finish(false));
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
            sessionStorage.setItem(KEY, PASSWORD_HASH);
            finish(authorized());
            return;
          }
          status.textContent = 'Incorrect password';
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

      body.append(label, input, status);
      actions.append(cancel, unlock);
      form.append(body, actions);
      dialog.append(title, form);
      document.body.appendChild(dialog);
      try {
        dialog.showModal();
        input.focus();
      } catch (error) {
        console.warn('[Launcher Auth]', error);
        finish(false);
      }
    }).finally(() => { pending = null; });

    return pending;
  }

  function lock() {
    try { sessionStorage.removeItem(KEY); } catch (error) {
      console.warn('[Launcher Auth]', error);
    }
  }

  window[GLOBAL] = Object.freeze({ authorized, request, lock });
})();
