(() => {
  'use strict';

  const KEY = 'tmLauncherAuthorized';
  const PASSWORD_HASH = 'a8027886ecb23b7ff56b0f5af65b77da19c2a9a7019ed8349823d176eaf318fa';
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
            sessionStorage.setItem(KEY, PASSWORD_HASH);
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
