(() => {
  'use strict';

  if (window.__tmStrapiAuth) return;

  function getToken() {
    try {
      const raw = document.cookie.match(/(?:^|;\s*)jwtToken=([^;]+)/)?.[1];
      if (!raw) return '';
      const token = decodeURIComponent(raw).trim();
      return /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token) ? token : '';
    } catch {
      return '';
    }
  }

  window.__tmStrapiAuth = Object.freeze({ getToken });
})();
