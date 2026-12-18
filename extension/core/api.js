(() => {
  'use strict';

  const tm = window.__tm ??= {};
  if (tm.api) return;

  const policy = Object.freeze({min: 1, start: 2, max: 2, step: 1, growAfterSuccesses: 20, minThroughputGainRatio: .03, underperformingLevelsBeforeLock: 2, requestsPerSecond: 2, writeMax: 1, maxRequestedWriteLimit: 40, getAttempts: 2, retryBackoffMs: 5000, rateLimitBackoffMs: 30000});
  function sleep(ms, signal) {
    return new Promise((resolve, reject) => {
      if (signal?.aborted) { reject(abortError()); return; }
      const abort = () => {
        clearTimeout(timer);
        signal?.removeEventListener('abort', abort);
        reject(abortError());
      };
      const timer = setTimeout(() => {
        signal?.removeEventListener('abort', abort);
        resolve();
      }, ms);
      signal?.addEventListener('abort', abort, {once: true});
    });
  }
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
  function createTuning(settings = policy) {
    return {current: settings.start, bestConcurrency: settings.start, bestThroughput: 0, underperformingLevels: 0,
      tuned: false, stageRequests: 0, stageSuccesses: 0, stageWallMs: 0};
  }
  function resetStage(state) { state.stageRequests = state.stageSuccesses = state.stageWallMs = 0; }
  function tune(state, sample, settings = policy) {
    let action = '', stageThroughput = null;
    if (sample.transientFailed) {
      state.current = Math.max(settings.min, Math.floor(state.current / 2));
      state.bestConcurrency = state.current; state.bestThroughput = 0;
      state.underperformingLevels = 0; state.tuned = false; resetStage(state);
      action = 'backoff-transient';
    } else if (sample.failed) {
      resetStage(state); action = 'hold-on-error';
    } else if (!state.tuned && sample.concurrency === state.current) {
      state.stageRequests += sample.requests;
      state.stageSuccesses += sample.success;
      state.stageWallMs += sample.wallMs;
      if (state.stageSuccesses >= settings.growAfterSuccesses && state.stageWallMs > 0) {
        stageThroughput = state.stageRequests / (state.stageWallMs / 1000);
        if (!state.bestThroughput || stageThroughput >= state.bestThroughput * (1 + settings.minThroughputGainRatio)) {
          action = state.bestThroughput ? 'new-best' : 'baseline';
          state.bestThroughput = stageThroughput; state.bestConcurrency = state.current; state.underperformingLevels = 0;
        } else { state.underperformingLevels++; action = 'probe-next'; }
        if (state.underperformingLevels >= settings.underperformingLevelsBeforeLock || state.current >= settings.max) {
          state.current = state.bestConcurrency; state.tuned = true; action = 'lock-best';
        } else state.current = Math.min(settings.max, state.current + settings.step);
        resetStage(state);
      }
    }
    return {evaluated: stageThroughput !== null, action, stageThroughput};
  }

  const state = createTuning(), queue = [];
  state.tuned = true;
  let startGate = Promise.resolve(), nextStart = 0;
  const counters = {requests: 0, retries: 0, reductions: 0, increases: 0, peakActive: 0, peakLimit: policy.start};
  let activeReads = 0, activeWrites = 0, cooldown = 0, timer = null, waveNumber = 0;
  const isRead = job => job.method === 'GET' || job.method === 'HEAD';
  function backoff(response, attempt) {
    cooldown = Math.max(cooldown, Date.now() + retryDelay(response, attempt));
  }
  function stats() {
    const queued = queue.filter(isRead).length;
    return {...counters, initialLimit: policy.start, currentLimit: state.current, requestsPerSecond: policy.requestsPerSecond, writeLimit: policy.writeMax, bestConcurrency: state.bestConcurrency,
      bestThroughput: state.bestThroughput, cooldownMs: Math.max(0, cooldown - Date.now()), active: activeReads, queued, activeWrites, queuedWrites: queue.length - queued};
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
  function pace(job) {
    const turn = startGate.then(async () => {
      guard(job.options, job.init.signal);
      for (;;) {
        const delay = Math.max(nextStart - now(), cooldown - Date.now());
        if (delay <= 0) break;
        await sleep(Math.min(60000, Math.ceil(delay)), job.init.signal);
        guard(job.options, job.init.signal);
      }
      guard(job.options, job.init.signal);
      nextStart = now() + 1000 / policy.requestsPerSecond;
    });
    startGate = turn.catch(() => {});
    return turn;
  }
  async function perform(job) {
    let started = now();
    let timeout, controller, propagate, timedOut = false;
    try {
      await pace(job);
      started = now();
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
      if (job.options.timeoutMs) {
        controller = new AbortController();
        const original = signal;
        propagate = () => controller.abort(original?.reason ?? abortError());
        original?.addEventListener('abort', propagate, {once: true});
        if (original?.aborted) propagate();
        signal = controller.signal;
        timeout = setTimeout(() => {timedOut = true; controller.abort(new DOMException('Превышено время ожидания', 'TimeoutError'));}, job.options.timeoutMs);
      }
      counters.requests++;
      notify(job.options.onAttempt, {method: job.method, path: job.path, attempt: job.attempt});
      let response;
      try {
        response = await window.fetch(job.path, {...job.init, method: job.method, headers, signal, credentials: 'include', cache: 'no-store', redirect: 'error'});
        if (transient(response.status)) backoff(response, job.attempt);
        if (typeof response.clone === 'function') await response.clone().arrayBuffer();
        if (job.init.signal?.aborted) throw abortError();
        return {job, response, transient: transient(response.status), duration: now() - started};
      } catch (error) {
        const aborted = job.init.signal?.aborted;
        const temporary = !aborted && (timedOut || error?.name !== 'AbortError');
        if (temporary && !transient(response?.status)) backoff(response, job.attempt);
        return {job, error: aborted ? abortError() : error, transient: temporary, duration: now() - started};
      }
    } catch (error) { return {job, error, transient: false, duration: now() - started}; }
    finally {
      if (timeout !== undefined) clearTimeout(timeout);
      if (propagate) job.init.signal?.removeEventListener('abort', propagate);
    }
  }
  function widthForWrites() {
    let width = 0, cap = Math.min(policy.writeMax, queue[0].options.writeLimit ?? 1);
    for (const job of queue) {
      if (isRead(job)) break;
      const next = Math.min(cap, job.options.writeLimit ?? 1);
      if (width >= next) break;
      cap = next; width++;
    }
    return width;
  }
  function pump() {
    if (activeReads || activeWrites || timer !== null || !queue.length) return;
    timer = setTimeout(async () => {
      timer = null;
      if (activeReads || activeWrites || !queue.length) return;
      if (Date.now() < cooldown) { pump(); return; }
      const reading = isRead(queue[0]);
      const before = state.current;
      let width = 0;
      if (reading) {
        while (width < before && width < queue.length && isRead(queue[width])) width++;
      } else width = widthForWrites();
      const batch = queue.splice(0, width), started = now();
      for (const job of batch) job.init.signal?.removeEventListener('abort', job.onAbort);
      if (reading) {
        activeReads = batch.length;
        counters.peakActive = Math.max(counters.peakActive, activeReads);
      } else activeWrites = batch.length;
      const results = await Promise.all(batch.map(perform));
      const wallMs = Math.max(1, now() - started), failed = results.filter(x => !x.response?.ok).length;
      const failures = results.filter(x => x.transient);
      if (reading) {
        const sample = {wave: ++waveNumber, concurrency: batch.length, requests: batch.length, success: batch.length - failed, failed,
          transientFailed: failures.length, avgMs: Math.round(results.reduce((sum, x) => sum + x.duration, 0) / batch.length),
          wallMs, throughput: batch.length * 1000 / wallMs};
        const decision = tune(state, sample);
        state.tuned = true;
        if (state.current < before) counters.reductions++;
        if (state.current > before) counters.increases++;
        counters.peakLimit = Math.max(counters.peakLimit, state.current);
        const entry = {...sample, stageThroughput: decision.stageThroughput, bestConcurrency: state.bestConcurrency,
          bestThroughput: state.bestThroughput || null, tuningAction: decision.action, nextConcurrency: state.current};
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
    const requestedAttempts = method === 'GET' ? options.attempts ?? policy.getAttempts : 1;
    if (!Number.isInteger(requestedAttempts) || requestedAttempts < 1 || requestedAttempts > 10) throw Error('Некорректное число попыток');
    const attempts = Math.min(requestedAttempts, policy.getAttempts);
    if (options.writeLimit !== undefined && (!Number.isInteger(options.writeLimit) || options.writeLimit < 1 || options.writeLimit > policy.maxRequestedWriteLimit)) throw Error('Некорректная параллельность записи');
    if (options.timeoutMs !== undefined && (!Number.isFinite(options.timeoutMs) || options.timeoutMs <= 0)) throw Error('Некорректный таймаут');
    init = {...init, signal: init.signal ?? options.signal};
    for (let attempt = 1; attempt <= attempts; attempt++) {
      guard(options, init.signal);
      const result = await schedule({path, method, init, options, attempt});
      const {response, error} = result;
      if (!result.transient || attempt === attempts) {
        if (error) throw error;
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
        !Number.isSafeInteger(total) || total < 0 || !Number.isSafeInteger(pageCount) || pageCount < 0 || pageCount > 10000 ||
        rows.length > size || (total > 0 ? pageCount < page || !rows.length : rows.length || pageCount > 1)) throw Error('Некорректная пагинация: страница ' + page);
    return {rows, total, pageCount};
  }
  async function* pages(load, options = {}) {
    const size = options.pageSize ?? 100;
    if (!Number.isInteger(size) || size < 1 || size > 100) throw Error('Некорректный размер страницы');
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
        yield {data, page: number, ...p};
      }
      page += width;
    }
    if (loaded !== total) throw Error('Неполная пагинация: ' + loaded + '/' + total);
  }
  async function getAll(path, options = {}) {
    const publicApi = endpoint(path).startsWith('/api/');
    const result = [];
    for await (const page of pages((number, size) => {
      const url = new URL(path, location.origin);
      url.searchParams.set(publicApi ? 'pagination[page]' : 'page', number);
      url.searchParams.set(publicApi ? 'pagination[pageSize]' : 'pageSize', size);
      if (publicApi) url.searchParams.set('pagination[withCount]', 'true');
      return json(url.href, {}, options);
    }, {parallel: true, ...options, key: options.key ?? (row => row.documentId ?? row.id)})) {
      result.push(...page.rows); options.onPage?.(result.length, page.total);
    }
    return result;
  }
  const write = (method, path, body, options = {}) => json(path, {method, ...(body === undefined ? {} :
    {body: body instanceof FormData ? body : JSON.stringify(body)})}, options);
  tm.api = Object.freeze({getToken, fetch: request, request: json, get: (path, options) => json(path, {}, options),
    put: (path, body, options) => write('PUT', path, body, options),
    post: (path, body, options) => write('POST', path, body, options),
    getAll, pages, pageInfo, stats, createTuning, tune, policy});
})();
