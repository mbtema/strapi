(async () => {
  'use strict';

  const TAG = '[schema]';
  const match = location.pathname.match(/^\/admin\/content-manager\/collection-types\/([^/]+)(?:\/([^/]+))?\/?$/);
  if (!match) throw Error('Откройте список или карточку коллекции в Content Manager');
  const uid = decodeURIComponent(match[1]);
  const id = match[2] && !['create', 'configurations'].includes(match[2]) ? decodeURIComponent(match[2]) : null;
  if (!/^(?:api|plugin)::[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+$/.test(uid) ||
      (id && !/^[a-zA-Z0-9]+$/.test(id))) throw Error('Некорректный UID или documentId');

  let token = localStorage.getItem('jwtToken');
  try { token = JSON.parse(token); } catch {}
  if (typeof token !== 'string' || !token.trim()) throw Error('Не найден Admin jwtToken');
  token = token.trim().replace(/^Bearer\s+/i, '');

  const ds = window.__tmStrapiDesignSystem;
  if (!ds?.createToolStatus) throw Error('Обновите расширения через forceUpdate()');
  const ui = ds.createToolStatus('service/schema.js');
  const stop = ui.button('Остановить');
  const save = ui.button('Скачать JSON');
  save.hidden = true;
  let stopped = false;
  let done = 0, total = 3;
  const report = {
    uid, documentId: id, capturedAt: new Date().toISOString(),
    status: 'running', contentType: null, configuration: null,
    components: {}, relatedContentTypes: {}, samples: {}, errors: []
  };
  window.schemaReport = report;
  const controller = new AbortController();

  stop.onclick = () => {
    stopped = true;
    stop.disabled = true;
    stop.textContent = 'Остановка…';
    controller.abort();
  };

  function render(phase) {
    ui.phase.textContent = phase;
    ui.setProgress(done, total);
    ui.detail.textContent = uid + '\nЗапросы: ' + done + '/' + total +
      '\nОшибки: ' + report.errors.length;
  }

  async function get(path, optional = false) {
    if (stopped) throw Error('Остановлено пользователем');
    try {
      const response = await fetch(path, {
        method: 'GET', cache: 'no-store', credentials: 'include',
        headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' },
        signal: controller.signal
      });
      if (optional && response.status === 404) return null;
      if (!response.ok) throw Error('HTTP ' + response.status + ': ' + path);
      return await response.json();
    } finally {
      done++;
    }
  }

  function failure(section, error) {
    report.errors.push({ section, message: error.message || String(error) });
    console.warn(TAG, section, error);
  }

  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], {
      type: 'application/json;charset=utf-8'
    }));
    const link = document.createElement('a');
    link.href = url;
    link.download = uid.split('::')[1].split('.').pop() + '-schema.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function localized(type) {
    return type.pluginOptions?.i18n?.localized === true || type.isLocalized === true;
  }

  function collect(type, components, types) {
    const visited = new Set();
    function visit(model) {
      for (const def of Object.values(model.attributes)) {
        if (def.type === 'relation' && def.target) {
          if (def.target === uid || Object.hasOwn(report.relatedContentTypes, def.target)) continue;
          const target = types.get(def.target);
          if (!target?.attributes) failure('relation/' + def.target, Error('Схема целевой коллекции недоступна'));
          report.relatedContentTypes[def.target] = target?.attributes ? target : null;
        }
        const refs = def.type === 'component' ? [def.component] :
          def.type === 'dynamiczone' ? def.components : [];
        if (!Array.isArray(refs)) {
          failure('component', Error('Неизвестная структура Dynamic Zone'));
          continue;
        }
        for (const ref of refs) {
          if (visited.has(ref)) continue;
          visited.add(ref);
          const component = components.get(ref);
          report.components[ref] = component?.attributes ? component : null;
          if (!component?.attributes) failure('component/' + ref, Error('Схема компонента недоступна'));
          else visit(component);
        }
      }
    }
    visit(type);
  }

  async function sample(locale, status) {
    const key = locale + '/' + status;
    try {
      const json = await get('/content-manager/collection-types/' + uid + '/' +
        encodeURIComponent(id) + '?locale=' + locale + '&status=' + status, true);
      const row = json?.data;
      if (json === null || (row && typeof row === 'object' && !Array.isArray(row) && !Object.keys(row).length)) {
        report.samples[key] = { status: 'missing', data: null };
        return;
      }
      if (row?.documentId !== id ||
          (localized(report.contentType) ? row.locale !== locale : row.locale != null) ||
          (report.contentType.options?.draftAndPublish === true &&
            (status === 'draft' ? row.publishedAt !== null : typeof row.publishedAt !== 'string' || !row.publishedAt))) {
        throw Error('Не подтверждена запрошенная версия записи');
      }
      report.samples[key] = { status: 'ok', data: row };
    } catch (error) {
      if (stopped) throw error;
      report.samples[key] = { status: 'error', data: null };
      failure('sample/' + key, error);
    }
  }

  try {
    ui.open();
    render('Чтение схемы коллекции');
    const typesResponse = await get('/content-manager/content-types');
    if (!Array.isArray(typesResponse?.data)) throw Error('Неизвестный формат списка коллекций');
    const types = new Map(typesResponse.data.map(type => [type.uid, type]));
    const type = types.get(uid);
    if (!type?.attributes) throw Error('Схема коллекции недоступна: ' + uid);
    report.contentType = type;

    const locales = localized(type) ? ['ru', 'kk'] : ['ru'];
    const statuses = type.options?.draftAndPublish === true ? ['draft', 'published'] : ['draft'];
    total += id ? locales.length * statuses.length : 0;
    render('Чтение схем компонентов');
    let components = new Map();
    try {
      const json = await get('/content-manager/components');
      if (!Array.isArray(json?.data)) throw Error('Неизвестный формат списка компонентов');
      components = new Map(json.data.map(component => [component.uid, component]));
    } catch (error) {
      if (stopped) throw error;
      failure('components', error);
    }
    collect(type, components, types);

    if (stopped) throw Error('Остановлено пользователем');
    render('Чтение конфигурации интерфейса');
    try {
      const json = await get('/content-manager/content-types/' + uid + '/configuration');
      const configuration = json?.data?.contentType ?? json?.data ?? json;
      if (!configuration?.layouts || !configuration?.metadatas) throw Error('Неизвестный формат configuration');
      report.configuration = configuration;
    } catch (error) {
      if (stopped) throw error;
      failure('configuration', error);
    }

    if (id) {
      for (const locale of locales) {
        for (const status of statuses) {
          if (stopped) throw Error('Остановлено пользователем');
          render('Чтение ' + locale.toUpperCase() + ' / ' + status);
          await sample(locale, status);
        }
      }
    }

    report.status = stopped ? 'stopped' : report.errors.length ? 'partial' : 'completed';
  } catch (error) {
    report.status = stopped ? 'stopped' : 'error';
    if (!stopped) failure('schema', error);
  } finally {
    report.finishedAt = new Date().toISOString();
    const labels = {
      completed: 'Схема готова', partial: 'Схема выгружена с исключениями',
      stopped: 'Остановлено', error: 'Ошибка получения схемы'
    };
    render(labels[report.status]);
    ui.detail.textContent += '\nПолей: ' + Object.keys(report.contentType?.attributes || {}).length +
      ' · Компонентов: ' + Object.keys(report.components).length +
      ' · Целевых коллекций: ' + Object.keys(report.relatedContentTypes).length +
      (report.errors.length ? '\n' + report.errors.map(item => item.section + ': ' + item.message).join('\n') : '');
    if (report.contentType) {
      save.hidden = false;
      save.onclick = download;
      if (!stopped) {
        try { download(); } catch (error) {
          ui.detail.textContent += '\nНе удалось скачать JSON автоматически';
          console.warn(TAG, 'Не удалось скачать JSON', error);
        }
      }
    }
    console.log(TAG, report);
    ui.finish(stop);
  }
})();
