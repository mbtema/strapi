(() => {
  'use strict';
  const runtime = window.__tmLauncherRuntime;
  if (!runtime) return console.warn('[Workflows Launcher] Выполните forceUpdate()');
  runtime.register({
    root: 'workflows',
    title: 'Workflows Launcher',
    key: 'KeyW',
    groups: ['locale', 'sync'],
    pathPattern: /^(?:locale|sync(?:\/(?:config|syncer))?)\/[a-z][a-zA-Z0-9-]*\.js$/
  });
})();
