(() => {
  'use strict';

  const tm = window.__tm ??= {};
  if (tm.api) return;

  const policy = Object.freeze({max: 2, writeMax: 1, getAttempts: 2, retryBackoffMs: 5000, rateLimitBackoffMs: 30000, readTimeoutMs: 30000, writeTimeoutMs: 60000});
  const pagination = Object.freeze({collectionPageSize: 500, relationPageSize: 100, maxPageSize: 1000});
  const now = () => performance.now();
  const transient = status => status === 408 || status === 429 || status >= 500 && status <= 599;
  const abortError = () => new DOMException('Запрос отменён', 'AbortError');
  function guard(options, signal) {
    if (signal?.aborted) throw abortError();
    options.guard?.();
  }
  function getToken() {
    try {
      const raw = document.cookie.match(/(?:^|;\s*)jwtToken=([^;]+)/)?.[1];
      const token = raw ? decodeURIComponent(raw).trim() : '';
      return /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token) ? token : '';
    } catch { return ''; }
  }
  function endpoint(path) {
    const url = new URL(path, location.origin);
    if (url.origin !== location.origin || url.username || url.password || url.hash ||
        !/^\/(?:content-manager(?:\/|$)|api(?:\/|$)|upload(?:\/|$))/.test(url.pathname)) {
      throw Error('Недопустимый endpoint Strapi');
    }
    return url.pathname + url.search;
  }
  function retryDelay(response, attempt) {
    const raw = response?.headers?.get('Retry-After');
    const ms = raw == null ? NaN : /^\d+(?:\.\d+)?$/.test(raw.trim()) ? Number(raw) * 1000 : Date.parse(raw) - Date.now();
    const base = response?.status === 429 ? policy.rateLimitBackoffMs : policy.retryBackoffMs;
    return Math.max(base * 2 ** (attempt - 1), Number.isFinite(ms) ? ms : 0);
  }
  const queue = [];
  const counters = {requests: 0, retries: 0, peakActive: 0, success: 0, failed: 0, durationMs: 0, pages: 0, records: 0};
  let activeReads = 0, activeWrites = 0, cooldown = 0, timer = null, waveNumber = 0;
  const isRead = job => job.method === 'GET' || job.method === 'HEAD';
  function backoff(response, attempt) {
    cooldown = Math.max(cooldown, Date.now() + retryDelay(response, attempt));
  }
  function stats() {
    const queued = queue.filter(isRead).length;
    return {...counters, currentLimit: policy.max, writeLimit: policy.writeMax,
      cooldownMs: Math.max(0, cooldown - Date.now()), active: activeReads, queued, activeWrites, queuedWrites: queue.length - queued};
  }
  function notify(fn, value) { try { fn?.(value); } catch (error) { console.warn('[API]', error); } }
  function schedule(job) {
    return new Promise(resolve => {
      const signal = job.init.signal;
      job.resolve = resolve;
      job.onAbort = () => {
        const index = queue.indexOf(job);
        if (index < 0) return;
        queue.splice(index, 1);
        resolve({job, error: abortError(), transient: false, duration: 0});
        pump();
      };
      if (signal?.aborted) { resolve({job, error: abortError(), transient: false, duration: 0}); return; }
      queue.push(job);
      signal?.addEventListener('abort', job.onAbort, {once: true});
      pump();
    });
  }
  async function perform(job) {
    const started = now();
    let timeout, controller, propagate, timedOut = false;
    let sent = false;
    try {
      guard(job.options, job.init.signal);
      const headers = new Headers(job.init.headers || {});
      if (!job.path.startsWith('/api/') && job.path !== '/api') {
        const token = getToken();
        if (!token) throw Error('Нет авторизации Strapi');
        headers.set('Authorization', 'Bearer ' + token);
      }
      if (!headers.has('Accept')) headers.set('Accept', 'application/json');
      if (typeof job.init.body === 'string' && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
      let signal = job.init.signal;
      {
        controller = new AbortController();
        const original = signal;
        propagate = () => controller.abort(original?.reason ?? abortError());
        original?.addEventListener('abort', propagate, {once: true});
        if (original?.aborted) propagate();
        signal = controller.signal;
        timeout = setTimeout(() => {timedOut = true; controller.abort(new DOMException('Превышено время ожидания', 'TimeoutError'));}, job.options.timeoutMs);
      }
      sent = true;
      counters.requests++;
      notify(job.options.onAttempt, {method: job.method, path: job.path, attempt: job.attempt});
      let response;
      try {
        response = await window.fetch(job.path, {...job.init, method: job.method, headers, signal, credentials: 'include', cache: 'no-store', redirect: 'error'});
        if (transient(response.status)) backoff(response, job.attempt);
        if (typeof response.clone === 'function') await response.clone().arrayBuffer();
        if (job.init.signal?.aborted) throw abortError();
        if (timedOut) throw new DOMException('Превышено время ожидания', 'TimeoutError');
        return {job, response, sent, transient: transient(response.status), duration: now() - started};
      } catch (error) {
        const aborted = job.init.signal?.aborted;
        const temporary = !aborted && (timedOut || error?.name !== 'AbortError');
        if (temporary && !transient(response?.status)) backoff(response, job.attempt);
        return {job, error: aborted ? abortError() : timedOut ? new DOMException('Превышено время ожидания: ' + job.method + ' ' + job.path, 'TimeoutError') : error, sent, transient: temporary, duration: now() - started};
      }
    } catch (error) { return {job, error, transient: false, duration: now() - started}; }
    finally {
      if (timeout !== undefined) clearTimeout(timeout);
      if (propagate) job.init.signal?.removeEventListener('abort', propagate);
    }
  }
  function pump() {
    if (activeReads || activeWrites || timer !== null || !queue.length) return;
    timer = setTimeout(async () => {
      timer = null;
      if (activeReads || activeWrites || !queue.length) return;
      if (Date.now() < cooldown) { pump(); return; }
      const reading = isRead(queue[0]);
      let width = 0;
      if (reading) {
        while (width < policy.max && width < queue.length && isRead(queue[width])) width++;
      } else width = policy.writeMax;
      const batch = queue.splice(0, width), started = now();
      for (const job of batch) job.init.signal?.removeEventListener('abort', job.onAbort);
      if (reading) {
        activeReads = batch.length;
        counters.peakActive = Math.max(counters.peakActive, activeReads);
      } else activeWrites = batch.length;
      const results = await Promise.all(batch.map(perform));
      const wallMs = Math.max(1, now() - started), sent = results.filter(x => x.sent);
      const failed = sent.filter(x => !x.response?.ok).length;
      const failures = sent.filter(x => x.transient);
      const duration = sent.reduce((sum, x) => sum + x.duration, 0);
      counters.success += sent.length - failed;
      counters.failed += failed;
      counters.durationMs += duration;
      if (reading) {
        const entry = {wave: ++waveNumber, batchSize: batch.length, requests: sent.length, success: sent.length - failed, failed,
          transientFailed: failures.length, avgMs: Math.round(duration / Math.max(1, sent.length)),
          wallMs, throughput: sent.length * 1000 / wallMs};
        activeReads = 0;
        for (const fn of new Set(batch.map(x => x.options.onWave).filter(Boolean))) notify(fn, entry);
      } else activeWrites = 0;
      for (const result of results) result.job.resolve(result);
      pump();
    }, Math.min(60000, Math.max(0, cooldown - Date.now())));
  }
  async function request(path, init = {}, options = {}) {
    path = endpoint(path);
    const method = String(init.method || 'GET').toUpperCase();
    if (!['GET','POST','PUT','PATCH','DELETE','HEAD'].includes(method)) throw Error('Недопустимый HTTP-метод');
    if (/^\/api(?:\/|$)/.test(path) && (method !== 'GET' || !/^\/api\/brands\/[^/?]+(?:\?|$)/.test(path))) throw Error('Public API доступен только для чтения бренда');
    const requestedAttempts = method === 'GET' ? options.attempts ?? policy.getAttempts : 1;
    if (!Number.isInteger(requestedAttempts) || requestedAttempts < 1 || requestedAttempts > policy.getAttempts) throw Error('Некорректное число попыток');
    const attempts = requestedAttempts;
    if (options.timeoutMs !== undefined && (!Number.isFinite(options.timeoutMs) || options.timeoutMs <= 0)) throw Error('Некорректный таймаут');
    options = {...options, timeoutMs: options.timeoutMs ?? (method === 'GET' || method === 'HEAD' ? policy.readTimeoutMs : policy.writeTimeoutMs)};
    init = {...init, signal: init.signal ?? options.signal};
    for (let attempt = 1; attempt <= attempts; attempt++) {
      guard(options, init.signal);
      const result = await schedule({path, method, init, options, attempt});
      const {response, error} = result;
      if (!result.transient || attempt === attempts) {
        if (error) {
          if (!result.sent || error.name === 'AbortError' || error.name === 'TimeoutError') throw error;
          throw Error(method + ' ' + path + ': ' + error.message, {cause: error});
        }
        return response;
      }
      counters.retries++;
      notify(options.onRetry, {method, path, attempt, status: response?.status});
    }
  }
  async function json(path, init = {}, options = {}) {
    const response = await request(path, init, options);
    if (options.allow404 && response.status === 404) return null;
    const raw = await response.text();
    if (!response.ok) {
      let detail;
      try { detail = JSON.parse(raw)?.error?.message; } catch {}
      throw Error((init.method || 'GET') + ' HTTP ' + response.status + ': ' + path + ' ' + (detail || raw.slice(0, 400)));
    }
    try { return raw ? JSON.parse(raw) : null; }
    catch { throw Error('Некорректный JSON: ' + path); }
  }
  function pageInfo(data, page, size, allowMissingPage = false) {
    const rows = data?.results ?? data?.data, p = data?.pagination ?? data?.meta?.pagination;
    const total = Number(p?.total), pageCount = Number(p?.pageCount);
    if (!Array.isArray(rows) || p?.total == null || p?.pageCount == null || (Number(p.page) !== page && !(allowMissingPage && p.page == null)) ||
        !Number.isSafeInteger(total) || total < 0 || !Number.isSafeInteger(pageCount) || pageCount < 0 || pageCount > Math.max(1, total) ||
        rows.length > size || (total > 0 ? pageCount < page || !rows.length : rows.length || pageCount > 1)) throw Error('Некорректная пагинация: страница ' + page);
    return {rows, total, pageCount};
  }
  async function* pages(load, options = {}) {
    const size = options.pageSize ?? pagination.relationPageSize;
    if (!Number.isInteger(size) || size < 1 || size > pagination.maxPageSize) throw Error('Некорректный размер страницы');
    let total, count, loaded = 0;
    const seen = new Set();
    for (let page = 1; page <= Math.max(1, count ?? 1);) {
      guard(options, options.signal);
      const width = page === 1 || !options.parallel ? 1 : Math.min(policy.max, count - page + 1);
      const settled = await Promise.allSettled(Array.from({length: width}, (_, i) => Promise.resolve().then(() => load(page + i, size))));
      const errors = settled.filter(x => x.status === 'rejected');
      if (errors.length) throw errors[0].reason;
      for (let i = 0; i < width; i++) {
        guard(options, options.signal);
        const number = page + i, data = settled[i].value, p = pageInfo(data, number, size, options.allowMissingPage === true);
        if (number === 1) { total = p.total; count = p.pageCount; }
        if (total !== p.total || count !== p.pageCount) throw Error('Изменилась пагинация');
        for (const row of p.rows) {
          if (options.key) {
            const key = options.key(row);
            if (key == null || seen.has(key)) throw Error('Дубль или отсутствующий ключ: ' + key);
            seen.add(key);
          }
        }
        loaded += p.rows.length;
        counters.pages++;
        counters.records += p.rows.length;
        yield {data, page: number, ...p};
      }
      page += width;
    }
    if (loaded !== total) throw Error('Неполная пагинация: ' + loaded + '/' + total);
  }
  async function getAll(path, options = {}) {
    const target = endpoint(path);
    if (/^\/api(?:\/|$)/.test(target)) throw Error('Public API не поддерживает массовое чтение');
    const result = [];
    for await (const page of pages((number, size) => {
      const url = new URL(path, location.origin);
      if (/^\/content-manager\/collection-types\/[^/]+$/.test(url.pathname) && !url.searchParams.has('status')) url.searchParams.set('status', 'draft');
      url.searchParams.set('page', number);
      url.searchParams.set('pageSize', size);
      return json(url.href, {}, options);
    }, {parallel: true, pageSize: pagination.collectionPageSize, ...options, key: options.key ?? (row => row.documentId ?? row.id)})) {
      result.push(...page.rows); options.onPage?.(result.length, page.total);
    }
    return result;
  }
  const write = (method, path, body, options = {}) => json(path, {method, ...(body === undefined ? {} :
    {body: body instanceof FormData ? body : JSON.stringify(body)})}, options);
  tm.api = Object.freeze({getToken, fetch: request, request: json, get: (path, options) => json(path, {}, options),
    put: (path, body, options) => write('PUT', path, body, options),
    post: (path, body, options) => write('POST', path, body, options),
    getAll, pages, pageInfo, stats, policy, pagination});
})();
