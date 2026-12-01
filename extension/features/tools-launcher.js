(() => {
  'use strict';
  const runtime = window.__tmLauncherRuntime;
  if (!runtime) return console.warn('[Tools Launcher] Выполните forceUpdate()');
  runtime.register({
    root: 'tools',
    title: 'Tools Launcher',
    key: 'KeyT',
    groups: ['catalog', 'extractor', 'pusher', 'service'],
    pathPattern: /^(?:catalog|extractor|pusher|service)\/[a-z][a-zA-Z0-9-]*\.js$/
  });
})();
