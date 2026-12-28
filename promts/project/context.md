## CANONICAL — Дополнительные правила работы

Обязательное продолжение Project Instructions, а не необязательные рекомендации. Применять релевантные правила вместе с Instructions; при конфликте действуют более новые явные решения пользователя и Instructions. Не восстанавливать устаревшие пути, версии, автоматическое обновление README/context, старые manifests и parser metadata. Текущие технические контракты — live и соответствующие CANONICAL разделы.

### Результат, обучение и диагностика
- Давать готовый URL, запускаемый JS, ТЗ, сообщение или CSV с минимумом ручных действий. Сначала самый простой практичный путь; готовое действие → короткое объяснение → альтернатива только при необходимости. Не раздувать локальный баг до архитектурной проблемы, не усложнять инструментами или теорией. Ошибки, скриншоты и ответы разработчиков объяснять простым языком; при известной ошибке сразу давать исправленный вариант, при неопределённости — конкретную проверку.
- При пошаговой диагностике не расписывать длинный план заранее; один запрос/изменение, результат, следующий шаг. При неочевидном review фиксировать ответы и согласованные исключения до изменения кода. Автономно выполнять согласованную задачу до результата или реального блокера.
- Сырые JSON не пересказывать; извлечение — список/JS/Postman script. Сравнение по умолчанию по documentId: количество, совпадения, отсутствующие, лишние, дубликаты. Большие массивы — практичная таблица/дашборд без лишних полей. Ручную чистку заменять map/filter/find или коротким JS. Если достаточно browser script, не строить тяжёлую интеграцию.

### Источники, GitHub и UI
- Активные Project Instructions и загруженный context — рабочие источники; staging copies читать для согласованной синхронизации/аудита. Читать только нужные live-файлы и связанные registry/contracts; пути брать из repo/context, без догадок и лишнего сканирования. Не перепроверять стабильные факты без причины. Перед изменением модуля сверять его и релевантный актуальный реестр. Loader без необходимости не менять; semver: fix/optimization — patch, заметное новое поведение — minor, крупная переработка — major (только версия loader по текущему контракту).
- Перед работой по Issue читать свежие комментарии: последнее решение пользователя может изменить или отменить body. Issue создавать на реальный отложенный баг/техдолг, не на мелочи и гипотетические риски без воспроизводимого кейса.
- Не удалять необходимые для запуска служебные директивы. README — краткий каталог назначения и архитектуры, не история проекта; обновлять только по прямой команде.
- При UI review дополнительно проверять restoration и layout assumptions. Не переоптимизировать observer ценой стабильности; ограничивать нагрузку централизованно через существующий DOM core, при необходимости requestAnimationFrame/debounce/throttle, не создавать локальные observers без основания. Геометрия допустима вспомогательно. При сбое конкретный console.warn. Сайдбар не дробить без необходимости; актуальный путь проверять live.

### API, массовые операции и локализация
- Для Public API учитывать sort, вложенность и локализацию; рабочий populate/fields минимальный по подтверждённому контракту. Фильтр давать полным URL. 400 — проверить структуру/параметры; 403 — auth/permissions; 404 — endpoint/UID/documentId/locale (это направления диагностики, не гарантированные причины). Если API отдаёт несколько relations, а приложение показывает один, сначала проверить клиент.
- Regular audit: все страницы → проверка → progress/counters → автоматический CSV с понятным именем; иной output — явно по задаче. Массовый write: план с подсчётом, небольшие пачки и низкая параллельность; dry-run/Confirm/Verify по актуальному CANONICAL контракту, без лишних чтений. Не запускать десятки тысяч writes агрессивно. Нагрузку сервера оценивать по серверным метрикам, клиентские — косвенные. Отдельное согласование массовых read не требуется по актуальному решению; не распространять это автоматически на write.
- RU → KK: актуальные правила переводчика брать из CANONICAL context/live; HTML — только разрешённый текст, сохранять структуру, tags, attributes, CSS, classes, links; защищённые названия, латиницу и технические конструкции не переводить. Казахский естественный, без буквальной кальки. Новые правила извлекать через актуальный workflow переводчика до merge. Bitrix → Strapi: отдельно очистка/перезапись, повторная загрузка, перевод и relations; identifiers/endpoints/workflows брать из context/live, не по памяти. Внутри Strapi documentId, cross-system barcode.
- Filter-enrichment: dataset → classification → product union → additive partial write → verify/publish по актуальному контракту. Для product_features исторически согласованы assigned/not_applicable/review; [] только временный unresolved; review одного свойства не блокирует уверенные другие. Перед применением сверить актуальный CANONICAL контракт.

### Notion, отчёты, ТЗ и контент
- Перед ежедневным отчётом просмотреть доступные рабочие чаты/задачи за дату; описывать инженерное действие, масштаб и результат. Automation/batch/API validation не занижать до «заполнил» или «перепроверил». Путь, submission, свойства и формат записи — актуальный CANONICAL Notion workflow. Notion relations/rollups/formulas использовать только если сокращают ручную работу.
- Сводный отчёт упрощать для руководителя, не менять draft без просьбы. ТЗ: не выделять искусственные «Что сейчас»/«Проблема»; не придумывать реализацию вместо требуемого поведения, сценарии или бизнес-ценность. Без просьбы не добавлять «Что проверить», Expected result, критерии приёмки, DoD, очевидные тесты/итоги. Условия для всех существующих записей отличать от default; collection/component/field/API/UI называть только при необходимости. Переписка: понятный контекст и конкретный запрос; общепринятые technical terms с разработчиками допустимы.
- Mobile UI: deeplink проверять по зарегистрированному route/рабочим примерам; использовать точные понятия container, aspect ratio, adaptive, media, preview, clipping/cropping, размеры, отступы. Для preview 750×750 исторически использовался medium — проверить актуальную конфигурацию Media Library перед применением.
- Товарный ассортимент: ранее согласованный ориентир — постоянные позиции, исключать сезонные/временные/лимитированные и низкооборачиваемые, приоритет бестселлерам и востребованным оттенкам; применять только в соответствующей задаче, не превращать в универсальное бизнес-правило. Оцифровка может выполняться отдельно по barcode/оттенку.

### Сохранение правил
- При каждом обновлении Instructions сравнивать старый и новый текст по смыслу, включая удалённые строки; проверять, что каждое действующее правило сохранено в Instructions или явно перенесено сюда. Не заменять старое правило новым без прямого решения пользователя. Лимит 8000 символов — технический; 7500 — ориентир. Если места недостаточно, переносить подробности без потери смысла, а не удалять. В итоговом сообщении указывать переносы, изменения смысла, длину и коммиты. Исторические правила, заменённые актуальными контрактами, не возвращать как действующие.

---

## CANONICAL — API-first: обязательный архитектурный стандарт

Сначала оптимальный подтверждённый контракт получения данных, затем реализация workflow. Для новых массовых операций и рефакторинга запрещено проектировать N+1 (list + GET на каждую запись), повторные чтения и no-op writes без доказанной необходимости. Даже при прямом запросе такого решения указать архитектурную проблему и предложить пакетную альтернативу; не реализовывать неэффективную схему по умолчанию.

До кода: определить бизнес-условия и минимальный набор данных; исследовать server-side filters (включая relations), fields, populate, pagination, bulk API и возможности update+publish; проверить Admin/Public, locale, Draft/Published, права и форму ответа отдельно. Сравнить выборки по точным documentId, значениям, relations и итоговому плану, а не только counts. Измерить число HTTP, объём JSON, время, ошибки и retries; клиентские метрики не доказывают CPU/DB. Дополнительное согласование массовых live-тестов не требуется по решению пользователя. Выбрать фиксированные размеры пачек по замерам, без адаптивности.

Использовать snapshot/Map/Set для локальной классификации, дедупликации и diff; повторные чтения только при обоснованном требовании свежести/верификации. Публиковать только изменения, объединять writes при подтверждённом контракте. Не удалять проверки безопасности, бизнес-правила или гарантии консистентности ради сокращения строк/HTTP. Fallback только при подтверждённой необходимости и с ограничениями; не скрывать N+1 внутри fallback. Core API регулирует транспорт, не исправляет архитектуру вызывающего workflow.

Источник Strapi: https://github.com/strapi/strapi/tree/v5.13.0 (зафиксированная версия проекта). Content Manager: packages/core/content-manager; контроллеры collection-types.ts, сервисы document-manager, permission-checker, populate-builder. Ядро и database: packages/core/core и packages/core/database. Исходники читать по тегу, не main; не копировать Strapi в собственный repo. При смене версии перепроверять контракты. Официальный код объясняет реализацию, live Network/API подтверждает доступность и поведение в нашей CMS; не подменять одно другим.
Документация Strapi 5: https://docs.strapi.io/cms/api/content-api — публичный Content API; https://docs.strapi.io/cms/api/document-service — серверный Document Service; https://docs.strapi.io/cms/api/query-engine — серверный Query Engine. Документация обновляется независимо от v5.13.0 и не является полным контрактом внутреннего Admin API; реализацию сверять по тегу и live Network/API.

Примеры проверенных решений: Catalog Check Newbies (server-side candidate selection), groupForward/groupMirror (count + bounded Populate, native fallback), Translate Check (positive exclusion set + локальное сопоставление RU/KK). Не переносить конкретные лимиты, фильтры или отказ от Verify на другие workflows без диагностики. Системный аудит репозитория: инвентаризация API call sites, N+1, повторных чтений, объёма и write contracts; приоритет по измеренному эффекту и риску, отдельная проверка бизнес-эквивалентности. Backlog — GitHub Issues.

# Project context

Подтверждённые архитектурные решения, рабочие API-контракты и долговременные знания проекта `mbtema/strapi`. Актуальные файлы, версии, состояние CMS и pending всегда проверять по live источникам. Подробные истории прежних пилотов и удалённых скриптов доступны через Git History.

Локали: `ru`, `kk`.

## Профиль пользователя и обучение

Пользователь работает e-commerce project manager, имеет небольшой технический бэкграунд и осваивает навыки junior developer через реальные рабочие задачи, а не отдельный учебный курс. Практический опыт связан со Strapi CMS, JavaScript, API, DevTools, GitHub и автоматизацией; не считать знакомство с инструментом доказательством глубокого знания его архитектуры. Сетевые технологии — начальный уровень (VPN, EMS, ZTNA, RDP и смежные понятия требуют объяснения с основ). При техническом обсуждении раскрывать новые термины, назначение, механизм и последствия на примере текущей задачи; отделять подтверждённые факты от предположений. Сохранять краткость для привычных операций, не перегружать теорией и не упрощать техническую точность. Правила ответа — Project Instructions.

## Статусы знаний

- **CANONICAL** — рабочий проверенный контракт, предпочтительный путь.
- **EXPERIMENT** — исследование, не доказательство готовности к production.
- **HISTORICAL** — завершённый факт, не описание текущего состояния.
- **SUPERSEDED** — заменённый путь; актуальный контракт искать в соответствующем CANONICAL разделе.

---

# 1. Stable project model

Strapi — CMS для мобильного приложения MonAmie и связанных e-commerce/content процессов. Рабочая экосистема: Strapi Content Manager/Public REST/Internal API, Flutter/mobile, Bitrix, BFF, DevTools/browser JS, Tampermonkey, GitHub, Node.js/PowerShell, Notion, n8n/Make, CSV.

Базовая диагностическая модель:

```text
Strapi data → API response → Flutter/mobile
```

Если Strapi data и API response корректны, следующая зона проверки — клиент. Не менять CMS только для компенсации клиентского бага.

Основной идентификатор Strapi — `documentId`. `barcode` — важный SKU/cross-system ключ, особенно Bitrix ↔ Strapi, но внутри Strapi приоритет у `documentId`.

Рабочая source-of-truth локаль для текущих CMS operations/audits — `ru`. `kk` поддерживается отдельно через зеркалирование/локализационный процесс; если задача явно не про `kk`, audit/edit/check начинать с `ru`.

Частые поля/relations:

```text
id, documentId, barcode, active, isInStock, locale
product/products, attributes/offers, brand, category, categories
volume, shade, price
detail_picture, preview_picture
name, name_web, title, slug, shareUrl
bitrix_id, xml_id, code_1c
```

У product одновременно существуют relations `category` и `categories`. Для catalog healthcheck и фактического каталога рабочим relation подтверждён `categories`; полную семантическую разницу при новой задаче сверять с актуальным API/client.

Ограничения рабочей Strapi Admin среды:
- нет свободного изменения collection schemas;
- нет свободного управления Public API roles/permissions;
- `/api/auth/local` исторически мог возвращать `400`;
- практические обходные пути: текущая admin-session, Network, internal API, browser scripts.

Рабочая Strapi-среда фактически single-user для массовых workflows: их запускает только один оператор, всегда в одной открытой вкладке и строго по одному workflow за раз (подтверждено пользователем). При оптимизации нагрузки исходить из этого эксплуатационного сценария; параллельные массовые запуски в разных вкладках не являются причиной для усложнения архитектуры при текущем режиме. Это не означает отсутствия других пользователей, интеграций или фоновых процессов Strapi. Существующий `modified`/draft сам по себе не свидетельствует о чужих изменениях. Operational behavior для Save/Publish задаётся Instructions.

---

---

# 2. Architectural decisions

## CANONICAL — repo как набор независимых сервисов

Ментальная модель repo: отдельный folder/script — маленький функциональный сервис. Ошибка в одном extension/tool обычно влияет только на него и его output. Не считать локальную проблему архитектурной без фактической общей зависимости.

Весь Strapi Admin runtime — `extension/`: Core — общая инфраструктура; Features — дополнительная функциональность; UI/UX — только визуальное представление нативного интерфейса; Tools — самостоятельные инструменты; Workflows — бизнес-процессы. Корневые `helpdesk/` и `promts/` независимы от extension. Массовый root `migrator/` выведен из эксплуатации; знания и исторические исходники — разделы 11–12. Не переносить их в runtime. Рефакторинг Tools/Launcher и общих progress/business-механизмов — отдельный scope, не условие развития архитектуры.

- `core/extension.js` — самодостаточный Tampermonkey bootstrap; единственный userscript с metadata и semver @version. Устанавливать из https://raw.githubusercontent.com/mbtema/strapi/main/extension/core/extension.js. Прежний root `extension/extension.js` удалён. При изменении loader обновить userscript отдельно.
- `core/manifest.json` — единственный реестр: объект с массивами строк `core`, `ui-ux`, `features`, `tools`, `workflows`. Строка — путь относительно одноимённой папки. Нет version, enabled, id, group и обязательного schemaVersion; наличие пути означает регистрацию. Loader автоматически загружает core → ui-ux → features в порядке массивов; tools/workflows только по требованию из Launcher. ID autoload = путь без первой папки и .js (например collection/attribute); пути уникальны, autoload ID уникальны; loader валидирует все группы, допустимые пути и наличие blob в snapshot. Старые раздельные manifests и ручные версии модулей — SUPERSEDED. При добавлении/удалении модуля изменить массив. Начиная с Loader 2.1.0, features допускает вложенные пути (и совместим с прежними плоскими путями); Loader 2.0.2 их отвергает. После переноса файлов сначала обновить userscript в Tampermonkey, перезагрузить CMS и выполнить forceUpdate().
- Core: `api.js` → window.__tm.api, `bitrix.js` → window.__tm.bitrix, `design.js` → window.__tm.design, `dom.js` → window.__tm.dom. Auth встроен в API, прежний auth.js удалён. Общие сервисы в Core, бизнес-логика — в потребителях. Loader работает независимо от загружаемых модулей; GM transport остаётся в sandbox loader, не в Bitrix workflow.
- Loader читает manifest и код из одного commit snapshot main; signature включает id,path,blobSha. При скачивании сверяется Git Blob SHA; постоянный кеш GM storage `tm-strapi-extensions-cache-v1`, формат schemaVersion 3 (формат кеша не путать с manifest), schemaVersion 2 допускается для запуска прежнего кеша. При обычной загрузке проверяются структура, commit/SHA, непустые id/path/code; пригодный кеш запускается без GitHub-запросов, проверки актуальности main или повторного хеширования кода. При отсутствии пригодного кеша загружается snapshot.
- `forceUpdate()` в Console принудительно скачивает и проверяет main snapshot, включая loader version, сохраняет кеш и перезагружает страницу только при успехе; параллельные вызовы объединяются, при сбое прежний кеш сохраняется. Обычный reload не применяет новые коммиты. При смене контракта loader сначала обновить Tampermonkey userscript, затем forceUpdate(). `checkUpdates()` и автоматическая проверка main при reload — SUPERSEDED.
- При обычном запуске Console показывает только текстовый логотип made / by / tēma без изображений и анимации; статус коммита и таблица id/path/blobSha — при forceUpdate(), ошибки не скрываются. Текущий snapshot: document.documentElement.getAttribute('data-tm-extensions-commit'). Это локально запущенный commit, не утверждение об актуальности main. При ошибке missing старого manifest проверить версию userscript и обновить её до применения нового snapshot.
- GitHub API: анонимный лимит 60 запросов/час на IP может приводить к HTTP 403. Проверять rate-limit headers/API; не считать любой 403 исчерпанием лимита. Меню Tampermonkey «GitHub: настроить токен» сохраняет PAT в GM storage `tm-strapi-github-token`; пустое значение удаляет, Cancel не меняет. Допустимы github_pat_ / ghp_, минимальные read permissions. Bearer только на https://api.github.com/repos/mbtema/strapi/ с anonymous:true и запретом redirect; не на raw.githubusercontent.com, CMS или Bitrix. Токен не выводить в Console, чат, context или GitHub. После настройки выполнить forceUpdate(). Кеш без автопроверок снижает количество запросов, PAT повышает доступный лимит.
- Привилегии: @connect raw.githubusercontent.com, api.github.com, www.monamie.kz; GM_xmlhttpRequest, GM_getValue/GM_setValue, GM_registerMenuCommand, GM_info, unsafeWindow. GitHub snapshot/cache и ограниченные Bitrix GET bridges остаются в loader; обычный Strapi API same-origin и не требует GM. Bitrix business parse/validation — core/bitrix.js, перенос данных — features/product/productMigrator.js.

## CANONICAL — структура Features

`extension/features/` — добавляемая функциональность, не UI/UX. Группировать по фактической области применения: `common/` — общие или многоколлекционные функции; `<name>/` — функции конкретной коллекции; `relation/` — функции связей при их появлении. Общие сервисы остаются в Core. Не создавать пустые папки и дубли функциональности.

- common: publisher.js, launcher.js, updater.js, imageViewer.js, translator.js.
- product: barcodeExtractor.js, productMigrator.js, fieldClear.js.
- При переносе сохранить порядок загрузки в manifest, актуализировать пути и DOM subscription IDs, проверить все ссылки, сохранить бизнес-логику и существующие публичные window API, storage keys, DOM markers. ID autoload строится по относительному пути без .js; DOM IDs features используют полный путь без .js, например features/common/translator. Старые плоские пути и прежний collection/product/translator.js — SUPERSEDED. Переименование не требует изменения Loader, если его path validator уже поддерживает новую вложенность.

## CANONICAL — общий Strapi API

`extension/core/api.js`, window.__tm.api — единственный общий слой HTTP для extension. Не создавать локальные auth/retry/schedulers и не перехватывать нативные запросы Strapi ради общей очереди. Наблюдение нативных fetch/XHR для relation UI и Network Recorder — отдельная функциональность, не часть API. Появление attribute.js в stack trace fetch не доказывает, что запрос инициирован расширением; ERR_BLOCKED_BY_CLIENT аналитики и 403 Content Releases диагностируются отдельно.

- Same-origin allowlist: /content-manager/, /upload/, исключение GET /api/brands/<documentId> для Published nested relations Brand Sync; массовый Public getAll и прочие Public endpoints/методы запрещены; проверка origin/path, без credentials в URL/hash. Admin JWT из cookie jwtToken на каждой попытке, decodeURIComponent и проверка трёх JWT-сегментов; для Admin/Upload Bearer, для Public API не подставлять Admin JWT, сохранять явно переданные headers. credentials:include, cache:no-store, redirect:error. JSON строки получают Content-Type application/json, FormData — browser multipart boundary. Accept application/json по умолчанию.
- Контракт: getToken() → строка/пустая; fetch(path, init?, options?) → Response (HTTP errors не превращаются автоматически в исключение); request(path, init?, options?) → JSON/null или ошибка при неуспешном HTTP/невалидном JSON; get(path, options?), put/post(path, body, options?) — JSON-обёртки. allow404:true возвращает null для 404 в JSON-методах; 204/пустой body → null. options: guard, signal, timeoutMs, attempts, onAttempt/onRetry/onWave. onAttempt учитывает физические попытки. stats() — общие накопительные счётчики вкладки, не индивидуальный отчёт операции.
- Очередь FIFO на вкладку, без приоритетов; read (GET/HEAD) и write waves не пересекаются. Фиксированная policy: max=2, writeMax=1, getAttempts=2, retryBackoffMs=5000, rateLimitBackoffMs=30000. Нет адаптивности, tune/createTuning, writeLimit options, искусственного интервала или RPS cap. GET при сети/408/429/5xx — максимум две попытки; общий cooldown для следующей пачки, 5/10 сек (сеть, 408, 5xx), 30/60 сек (429), не меньше Retry-After; отмену и постоянные 4xx не ретраить. Writes и HEAD — одна попытка. Timeout каждой физической попытки: GET/HEAD 30000 мс, write 60000 мс, явный timeoutMs переопределяет; ожидание очереди не входит. TimeoutError, AbortError и исходные guard errors сохраняются; сетевые ошибки содержат method/path. attempts GET строго 1–2; write/HEAD одна попытка. Отмена клиента не гарантирует отмену серверной записи. Граница очереди включает дочитывание body через response.clone().arrayBuffer(), это не повторный HTTP GET. stats(): requests, retries, peakActive, success, failed, durationMs, pages, records, currentLimit, writeLimit, cooldownMs, active/queued, activeWrites/queuedWrites; onWave: wave,batchSize,requests,success,failed,transientFailed,avgMs,wallMs,throughput; HTTP success/failed/duration и wave requests учитывают отправленные попытки, не preflight; durationMs — сумма длительностей, не wall time. pages/records считаются при выдаче валидированных страниц, не при get(). Порог 40, адаптивность, pacing 500 мс / 2 RPS и снижение лимита до 1 — SUPERSEDED. Ограничения относятся к core/api.js, не к нативному трафику CMS. Mock-тесты очереди, backoff, retry, pagination пройдены; допустимую нагрузку production по ним не определять.
- pages(load(page,size), options?) — async generator с {data,page,rows,total,pageCount}; default pageSize=100, max=1000; `api.pagination` — frozen {collectionPageSize:500, relationPageSize:100, maxPageSize:1000}, parallel опционально, allowMissingPage только для подтверждённого Admin response, key(row) опционален для контроля уникальности. Поддержка results/pagination и data/meta.pagination; проверка totals, pageCount, полноты, стабильности страниц. getAll(path, options?) — полный список Admin, pageSize=500 и parallel=true по умолчанию, для collection list без явного status добавляет draft; locale задаёт caller, явный status сохраняется. Для коллекций без Draft & Publish сверять контракт. key по documentId/id по умолчанию. pageCount — безопасное целое 0..max(1,total), прежний предел 10000 удалён; при полном обходе loaded=total. documentId — документ, id — физическая версия; не подменять идентификаторы. Guard/signal и allSettled при пакетах. Бизнес-проверки UID/locale/status/relations/count/cardinality, special fallback 100→97, Save/Publish/Verify и recovery остаются у workflow. Не добавлять общий key, если это ломает обнаружение специального межстраничного дубля вызывающим кодом.
- При массовом переносе на общий API проверять все затронутые модули: синтаксис и лексические области видимости (потерянные helper declarations), контракты API, тесты пагинации и исключений. Mock-тесты девяти workflows проверили чтение через общий pages, в том числе 205 строк и предусмотренный fallback; не заменяют реальные Save/Publish/Verify. После удаления старого кода locale/attribute.js потерял localized()/draftPublish(); восстановлены проверки схемы (pluginOptions.i18n.localized или isLocalized; options.draftAndPublish). Не удалять их как часть старого scheduler.

## CANONICAL — оптимизация нагрузки extension

- Scope: оптимизация tools/workflows на клиенте; доступа к backend и серверным метрикам нет, изменения сервера вне scope. Сокращать N+1, повторные GET внутри одного неизменного снимка, ненужные Published reads и no-op writes; пакетное чтение, целевой populate/fields только по подтверждённому контракту. Не удалять проверки Save/Publish/Verify, не переиспользовать снимок после записи. Сравнивать одинаковый scope по HTTP attempts, retries, payload и elapsed; не выдавать клиентские показатели за CPU/DB. Strapi v5.13.0 Content Manager findPage выполняет findMany и count, maxLimit=1000; populate-builder автоматически формирует populate, поэтому параметры populate/fields не гарантируют уменьшение ответа. Published nested component relations Brand Sync используют Public GET: native component relations при target D&P возвращают Draft, Admin detail может отдавать counts; не заменять без доказательства эквивалентности.
- Проверка Core: mock FIFO/retry/timeout/abort/404/guard/Public/pagination; live Admin JWT, четыре GET волнами по два, RU Draft; pages с pageSize=2 при total=39129/pageCount=19565 после исправления успешно выдал первые три страницы, шесть уникальных документов. Полный getAll, реальные writes и Public brand exception отдельно live не проверены. Статическая проверка 21 модуля не равна полной runtime регрессии.

- Дополнительное согласование массовых workflows не требуется по решению пользователя. Единственный оператор, одна вкладка, один workflow; не добавлять межвкладочные locks, адаптивность или искусственные задержки без подтверждённой потребности. Существующие recovery/locks не удалять. Read (GET) тоже нагружает БД, CPU, RAM и сериализацию; уменьшать число и стоимость запросов, а не только write. JWT и Content API token не изолируют нагрузку. HTTP 200 не подтверждает здоровье сервера. CPU/RAM/DB, latency, 429/5xx оценивать по доступным метрикам; Admin JWT не даёт доступа к серверным метрикам.
- Использовать целевой populate необходимых relations/media, fields где поддерживаются; populate=* только диагностика. LIVE Attribute Admin detail `GET /content-manager/collection-types/api::attribute.attribute/<documentId>?locale=<ru|kk>&status=<draft|published>&populate[product]=true&populate[shade]=true&populate[volume]=true&populate[color_variant1C]=true&populate[preview_picture]=true&populate[detail_picture]=true` возвращает объекты связей. Вложенный fields в проверенном Admin detail не ограничивал поля; не переносить гарантии Public REST. Сравнение populated/native подтвердило numeric ID, documentId, locale, publishedAt для product/shade/color_variant1C/volume на двух Attribute во всех четырёх существующих версиях; для нелокализуемых справочников locale:null и отсутствующая locale эквивалентны, для локализуемых — нет. Пустые связи также проверены. Не считать доказательством полноты произвольных to-many или Dynamic Zone.
- LIVE: Public API populate=* возвращает localizations KK со scalar, без вложенных relations; Admin detail/list `populate[localizations][populate][<field>]=true` тоже не вернул вложенные media/relations. `locale=*&status=draft&filters[documentId][$eq]=<id>&page=1&pageSize=2` на Admin list вернул RU/KK как самостоятельные Draft с одинаковым documentId, разными numeric ID, всеми запрошенными полями. Сравнение значений с отдельными detail ещё требуется. Без documentId filter, locale=*, sort=id:ASC, pageSize=100 вернулись 100 RU, 0 KK, total=0/pageCount=0 — массовый wildcard обход не подтверждён, не использовать. Нельзя пропускать KK-only или путать Draft/Published; сравнение локалей остаётся локальным по documentId.
- LIVE диагностика одной RU Draft страницы Attribute с шестью populate (product, shade, volume, color_variant1C, preview_picture, detail_picture), page=1, sort=id:ASC: size 200 → 200 строк, 534 мс, 890 KiB JSON, 375 строк/с; size 500 → 500, 1343 мс, 2432 KiB, 372 строк/с; size 1000 → 1000, 3135 мс, 5338 KiB, 319 строк/с. Отсутствующих запрошенных полей нет. Одиночные клиентские замеры, не CPU/DB benchmark и не размер сжатого HTTP-трафика. Admin list отдаёт проверенные 1000 без серверных изменений. Public REST и Relations API имеют отдельные контракты.
- CANONICAL — все 10 workflows manifest используют `api.pagination`: Admin collection scans 500, Relations 100, специальный fallback 97 локально. Core pages default остаётся 100 для совместимости, явный максимум 1000. Не переносить эти размеры автоматически на Public REST. При исторических 39129 записях на локаль Attribute Config расчёт 785→159 GET (−79,7%), не измеренный результат. 1000 не выбран из-за большего ответа и ограниченной выгоды: отдельный клиентский benchmark 2000 строк при concurrency=2 дал 458/503/534/570 строк/с для 100/250/500/1000; средний payload 0,60/1,50/2,99/5,99 МиБ. Это клиентский замер, не серверная нагрузка. Новые размеры для остальных коллекций внедрены в код, но их payload/нагрузка ещё не подтверждены live.
- LIVE baseline Attribute Config после populate-first: RU/KK по 39129, 785 GET (392+392+1 schema), detailFallbacks=0, relationFallbacks=0, retries=0, elapsedMs≈436010, 179,5 записей/с суммарно. Исторический замер, не текущее состояние каталога. Config уже пакетный; новый snapshot применяется на Sync, который требует отдельного live пилота. Измерение: window.attributeConfigReport.requests, ruTotal, kkTotal, detailFallbacks, relationFallbacks, performance.retries/elapsedMs; stats общего API накопительные. В итоговых UI полезно показывать физические GET/PUT/POST и elapsed по текущей операции (предложение, не внедрено).
- CANONICAL — условный Populate-first для `sync/categories.js` (включая Category Config): сначала обычный Admin detail для независимых count; пустые связи без GET, одна ожидаемая страница Relations — native, более одной — общий detail с `&populate[<field>]=true`. Оценка страниц — сумма ceil(count/100). Сверять root numeric id/updatedAt, count, target schema, documentId, numeric ID, locale, publishedAt/status, уникальность и cardinality; при неполных данных — native Relations. Не считать HTTP failure автоматически обработанным fallback: текущий код может остановить workflow. Снимки до/после write и recovery не объединять. Attribute и Product Sync используют отдельные CANONICAL контракты ниже: полное чтение Draft с explicit populate без fallback.
- LIVE диагностика Product detail Populate vs native Relations: 76/76 совпадений по 19 полям и четырём RU/KK Draft/Published версиям, 85 GET, около 4 сек, без ошибок и отсутствующей metadata. Заполнены только attributes, brand, categories (по одной связи); остальные пустые, поэтому полнота больших и остальных непустых relations не доказана. Category диагностика включала 1286 product links и четыре версии, совпадения подтверждены; это диагностическое чтение, не запуск обновлённого workflow. Для старого кеша `api.pagination` undefined — выполнить `await window.__tm.forceUpdate()` и проверить `window.__tm.api.pagination`; DevTools `copy` может отсутствовать, сохранять отчёт независимо от clipboard.
- CANONICAL — зависимости: Brand Sync `captureTargets` использует уже прочитанные KK Draft/Published из `targets`, RU читает отдельно. Последующие проверки свежие. Brand nested Draft Relations и Published Public API сохраняют отдельные контракты и порядок; не применять общий Populate без диагностики. Catalog groupForward использует пакетный count/Populate Config (см. отдельный CANONICAL раздел); groupMirror использует тот же пакетный Config; Check Newbies использует server-side candidate filters без fallback; Translate Check использует пакетные исключения и чтение RU/KK без индивидуальных GET и fallback (см. CANONICAL раздел).
- Проверка оптимизации: изменения в main и повторное чтение файлов подтверждают доставку исходников, не runtime. Перед массовым запуском выполнить синтаксическую и mock-регрессию всех затронутых модулей (пустые/одна/несколько страниц, count mismatch, duplicate, locale/status, stop, fallback, no-op, Save/Publish/Verify/recovery), проверить порядок relations и HTTP failure. Затем forceUpdate, согласованный одиночный live-пилот каждого изменённого workflow, отдельно Config и Sync, сравнить одинаковый scope: физические GET/Write/retries, fallback, объём JSON, elapsed, серверные CPU/RAM/DB и mobile API latency. Не запускать одновременно с рассылками или вне согласованного окна. Исторически при совпадении workflows и рассылки наблюдалась mobile API latency до 10 сек; причинность и доля extension не установлены. Полная регрессия и live-проверка новых изменений не подтверждены; не считать оптимизацию закрытой.
- Приоритет после Attribute: Product Sync (18 relations), Category/Brand Config и snapshots (индивидуальные GET, компоненты/Dynamic Zone), затем Locale и остальные workflows. Этот прежний порядок не обязателен: текущий scope выбирает пользователь. Проверять каждый контракт до изменения; сохранять проверки target versions, целостности и журналы, не публиковать targets отдельно. Обзор 40 JS-файлов выявил кандидатов, не доказывает отсутствие иных лишних запросов. Отдельный GET допустим при неполном/неоднозначном Populate или известной аномалии; отсутствие поля не считать пустой связью.
- `tools/extractor/brandActiveProducts.js`: после чтения Product links бренда проверять Product RU Draft пакетами по 50 через Admin list, filters[documentId][$in][i], pageSize=batch.length; строгая сверка состава, locale, Draft, total, unique documentId и boolean active. CSV отсортированных active documentId. Mock 123→3 GET на чтение товаров; live этого extractor ещё не подтверждён. `tools/pusher/brandProductsDeactivate.js` — последовательная обработка товаров, без прежних batches по 4.

## CANONICAL — общий DOM scheduler

`extension/core/dom.js`, window.__tm.dom.subscribe(id, apply, options?) → {schedule(),dispose()}; has(id) проверяет наличие подписки. Один MutationObserver на document, childList/subtree, объединение только необходимых attributeFilter и characterData. options: attributes[], characterData:true, scope:'body' (иначе document), filter(records), events:['popstate','pageshow','resize']; первый apply и последующие вызовы планируются через один rAF, дедупликация по подписке. Повторный id — ошибка. dispose удаляет подписку, pending и ненужные общие listeners/observer. Ошибка apply/filter логируется с id и не останавливает остальные подписки. UI/UX использовать этот механизм вместо дублирующихся глобальных observers; локальная логика и cleanup остаются у модуля. Не применять массовые изменения DOM без идемпотентных проверок.

## CANONICAL — структура UI/UX и дизайн-система

`extension/ui-ux/` занимается исключительно визуальным представлением и компоновкой, не добавляет функции (перевод, очистка, миграция, запуск бизнес-операций относятся к Features). Разделён по назначению:
- Общая визуальная основа `extension/core/design.js` находится в Core, а не в UI/UX.
- `collection/attribute.js`, `collection/product.js` — карточки конкретных collection types: вкладки, show/hide, смысловые группы полей.
- `relation/attribute.js`, `relation/shade.js` — оформление и UX relations к целевым сущностям. Имя файла соответствует target; фактический scope проверять в коде (`relation/attribute.js` пока реализован для Product.attributes; `relation/shade.js` не привязан к исходной коллекции или имени поля).
- `common/sidebar.js` — навигация; `common/recordList.js` — таблица списка; `common/recordListToolbar.js` — Header и Toolbar списка; `common/entryLayout.js` — компоновка карточки. Не смешивать ответственность этих модулей; сохранять нативные React handlers/state.

Источник визуальных стандартов — https://design-system.strapi.io/ и исходники https://github.com/strapi/design-system (themes, typography, компоненты). `design.js` — слой совместимости с нативным Strapi, не самостоятельный дизайн: сверять палитру, размеры, типографику и состояния с официальными компонентами. Light/Dark палитры сверены с официальными light-colors/dark-colors; локальные HEX/RGB для оформления не дублировать в extensions. Цветовые данные сущностей (например HEX Shade) — не палитра интерфейса.

Контракт: глобальные CSS variables `--tm-ds-*`, тема `data-tm-ds-theme` на documentElement, локальные custom UI roots `data-tm-ds`, классы `tm-ds-*` (text/meta/link, input/search/button/icon-button, tablist/tab, heading/sigma, badge/status/page, nav-link/nav-group, icon, color-swatch). Новые повторяемые компоненты и общие стили добавлять в core/design.js; в extensions оставлять DOM-селекторы, размеры конкретной компоновки, visibility, обработчики, данные и API. Нативные элементы сохраняют React handlers/state и стандартное оформление там, где не требуется изменение. Не применять blanket-стили ко всем потомкам нативных элементов: Strapi может задавать fill на внутренних SVG shapes; для навигации использовать общую SVG-библиотеку design.js: оригинальные Heroicons Solid Micro/Mini; не применять глобальные fill:none/stroke:currentColor. Sidebar активное состояние — без отдельной боковой полосы, нейтральный фон и primary-текст по токенам.

Общие компоненты:
- `window.__tm.design.createIcon(name, size = 16)` → новый span.tm-ds-icon[data-tm-ds][aria-hidden=true][data-tm-icon-size] с SVG viewBox 0 0 16 16 или 0 0 20 20, fill=currentColor; null для отсутствующего имени в выбранном наборе. Источник — tailwindlabs/heroicons v2.2.0, optimized/16/solid и optimized/20/solid, MIT. Все 42 legacy semantic keys сохранены в Micro, Mini содержит 8 используемых ключей (OutlineHome, OutlineContentManager, OutlineMediaLibrary, OutlineRefresh, Earth, Cross, CheckCircle, ArrowClockwise). Не масштабировать 24px Solid вместо оригинальных компактных вариантов. Размеры --tm-ds-icon-size:16px, --tm-ds-icon-mini-size:20px; CSS и SVG централизованы в design.js. В расширениях только mapping имён и выбор размера; прежние Strapi/Lucide/Phosphor и Heroicons 24px как общий набор — SUPERSEDED. Сохранять лицензии. Проверены 50 SVG и mock выбора размера; DOM-снимок CMS подтвердил viewBox 16/20 и data-level, визуальная оценка чёткости не подтверждена.
- `createSearch({placeholder,label,clearLabel,value,onInput})` → {element,input}; callback получает строку. Нативный browser cancel-button скрыт, используется Micro Cross. Крестик виден при непустом значении, скрывается для disabled/readonly. Click/Escape очищают значение, возвращают фокус и отправляют bubbling input; при IME composition Escape не перехватывается. При программном изменении input.value отправлять input. Использовать для собственных полей, не подменять нативный React Search без требования.
- `window.__tm.design.showToast(message, tone='success')` → boolean: непустой текст; варианты success/error/warning, общий Light/Dark стиль, role=status/aria-live=polite. Временное неблокирующее уведомление сверху по центру на 3 секунды; новое заменяет старое, без стека. Вызывать после подтверждённого действия; ошибка отображения toast не отменяет успешное действие.
- `tm-ds-button tm-ds-button-secondary` — официальный Secondary: primary200 border, primary100 background, primary700 text; hover neutral0, active neutral0 + primary600, disabled/focus — общие состояния. Использовать вместо локальной палитры для вспомогательных действий.
- `tm-ds-nav-group` с data-level=group/subgroup, tm-ds-nav-group-icon и tm-ds-nav-group-chevron: прозрачный фон, заливка hover, focus-visible, aria-expanded; иконки уровней primary600/secondary600, стрелка neutral600.
- Общие маркеры data-tm-ds-compact-control (квадрат по button-height), data-tm-ds-visually-hidden (визуально скрытый нативный текст), data-tm-ds-short-label (короткая подпись через ::after), data-tm-ds-compact-options (нативные опции), data-tm-ds-badge-pair (пара бейджей).

Синхронизация темы: syncTheme() определяет Light/Dark по вычисленному цвету текста document.body (RGB/RGBA, взвешенная яркость >150 → dark); при неопределённом цвете fallback на класс html dark/light, при отсутствии body или неизвестной теме — без записи. Это эвристика по нативному CSS, не настройка профиля. Через rAF меняет data-tm-ds-theme только при изменении. Проверка раз в секунду в видимой вкладке, при pageshow, visibilitychange, DOMContentLoaded и изменениях class/style html. Одного стартового определения недостаточно: поздняя загрузка CSS Strapi оставляла светлый Sidebar и бейджи поверх Dark. Диагностика Console: `({theme:document.documentElement.getAttribute('data-tm-ds-theme'),bodyColor:getComputedStyle(document.body).color,commit:document.documentElement.getAttribute('data-tm-extensions-commit')})`. При белом bodyColor и theme=light проверить syncTheme() и snapshot через forceUpdate(). Не лечить проблему локальными цветами. Исправление проверено mock-тестами; подтверждения от проблемного пользователя пока нет.

Общий компонент цвета: `window.__tm.design.setColorSwatch(element, colors, before=false)` возвращает boolean, валидирует HEX, назначает общий CSS-класс и CSS-переменные размера/цвета; `before=true` — pseudo-element для нативной кнопки, обычный режим — свой элемент. Несколько HEX отображаются сегментами исходного порядка, пустые/невалидные — без образца. Повторный вызов идемпотентен, пустой массив очищает стили компонента. Размер задаётся в core/design.js. Не показывать HEX текстом без отдельного требования.

Общий UI статуса tools: `window.__tm.design.createToolStatus(title)` и адаптер `createToolProgress(title)` создают нативный `<dialog data-tm-tool-dialog>` с общей темой, заголовком, фазой, progress, текстовыми счётчиками и footer actions. Активный modal не закрывается через Escape; Stop реализуется самим tool, закрытие разрешается после завершения. Не создавать параллельные status dialogs. Tools Launcher и Workflows Launcher не открываются поверх активного tool dialog. Tools и объединённые workflows используют общую инфраструктуру статуса и scoped modal CSS. Новые progress UI строить через этот контракт, не копировать палитру/стили. Заголовок окна — относительный путь от `extension/tools/` или `extension/workflows/` (например `service/schema.js`, `sync/attributes.js`), без отдельного придуманного названия. В progressWindow оставлять понятную фазу, количество обработанных/запланированных записей и процент, итоговые исключения/ошибки и нужные действия. Общий формат `formatToolProgress(done,total)`; при неизвестном объёме — счётчик без процента. Технические counters, GET concurrency, throughput, retries, ETA и elapsed — в Console при смене фазы, периодически (обычно раз в 5 секунд) и по завершении; не убирать необходимое подтверждение операции и её итоговые отчёты.

Проверка UI после изменений: обновить extensions через `forceUpdate()`, проверить Light/Dark, hard reload и SPA, вкладки, sidebar, переходы из списков, relation и штатные Save/Publish. Статический синтаксис, сравнение палитр и mock-тесты не заменяют визуальную проверку CMS.

## CANONICAL — Sidebar

`extension/ui-ux/common/sidebar.js` работает с DOM без API. GROUPS определяет UID групп и подгрупп, STATE_GROUPS включает вложенные элементы, COLLECTION_ICONS/SINGLE_ICONS — mapping имён из общей SVG-библиотеки. Основные группы: Каталог, Справочник, Фильтры, Главная страница MOBILE, Главная страница WEB, Другое. Фильтры: Парфюмерия, Макияж, Уход за кожей, Уход за волосами, Общие. Mapping смотреть в live source; это навигация, не бизнес-правила применимости фильтров. Неописанные доступные Collection/Single Types попадают в Другое (fallbackCollections/fallbackSingleTypes), пустые группы не показываются.

- Состояния групп и подгрупп в localStorage `tm-strapi-sidebar-groups-v1`; состояние панели в sessionStorage `tm-strapi-sidebar-hidden-v1` (hidden/visible). Поиск по нормализованным названиям временно раскрывает подходящие группы и родителей, не переписывая сохранённые состояния; скрытые ссылки исключаются из Tab через inert. Товары и Предложения в Каталоге, акции, страницы и статьи в Справочнике; закреплённых кнопок нет.
- Общий фон Sidebar и глобального меню neutral0; неактивные ссылки прозрачные, hover и активное состояние по токенам. Активная коллекция — нейтральный фон и primary-текст, без полосы. Заголовки используют nav-group и Heroicons Micro: group primary600, subgroup secondary600, коллекции neutral600, hover neutral800, active primary600.
- Нативное глобальное меню (Home, Content Manager, Media Library, остальные доступные пункты, профиль) визуально находится горизонтально внизу Sidebar через CSS, без перемещения/копирования React-узлов. Footer position:fixed, резерв высоты space10, список прокручивается отдельно. Старый position:absolute внутри scroll-контейнера приводил к исчезновению кнопок при скролле. Поиск сверху через createSearch. Для Home/Content Manager/Media Library графика заменена на OutlineHome/OutlineContentManager/OutlineMediaLibrary из design.js в Mini 20px: штатный SVG скрыт, custom icon добавлен в существующую ссылку; href, React handlers, hover/active и остальные пункты сохраняются. Иконка updater — соседний элемент после Media Library. Не копировать ссылки и не менять нативную навигацию.
- Alt+S скрывает всю навигацию, включая профиль и глобальное меню, освобождает ширину; вне Content Manager нативное меню доступно. Селекторы связывают соседние nav/layout без sc-* и вложенного :has. Маркеры: data-tm-global-nav, data-tm-global-profile, data-tm-sidebar-layout, data-tm-content-manager-sidebar, data-tm-sidebar-collapsed, data-tm-sidebar-main-list, data-tm-sidebar-toolbar, data-tm-sidebar-group-header/item/collapsed, data-tm-sidebar-subgroup, data-tm-sidebar-active-collection.
- SPA: общая подписка window.__tm.dom (childList/subtree, href/aria-label, popstate). Не переписывать textContent заголовков или наблюдаемые атрибуты без изменения, иначе observer реагирует на себя. При review проверить cleanup, повторную инициализацию, актуальность DOM-ссылок, профиль, прокрутку и Alt+S; статический review не подтверждает полный cleanup.

## CANONICAL — таблица и панель действий списка записей

`extension/ui-ux/common/recordList.js` отвечает за таблицу. Available in в main#main-content table[role=grid]: читает текст нативной кнопки строки (Russian (ru)/RU, Kazakh (kk)/KK), назначает data-tm-record-list-locales-cell/button, data-tm-record-list-has-ru/has-kk, data-tm-ds-badge-pair. CSS ::before/::after в inline-flex, order RU=-2, KK=-1, нативная стрелка после бейджей. Не отображать отсутствующую локаль, не подменять dropdown. Это доступность локалей записи, не текущий язык списка.

Для Product list: attributes — компактные копируемые строки barcode, берутся из populate[attributes][fields][0]=documentId и [1]=barcode при GET текущей страницы; проверять locale и соответствие числа штрихкодов нативному count, иначе оставить штатную кнопку. Клики/выделение текста штрихкодов не открывают карточку. createdAt — DD.MM.YYYY из нативной даты; name переносится на несколько строк (min-width 240px), занимает оставшуюся ширину, другие известные колонки имеют компактные фиксированные размеры. Применять layout только при подтверждённом наборе заголовков/ячеек; неизвестная структура — нативный fallback. Не менять данные CMS ради отображения.

`extension/ui-ux/common/recordListToolbar.js` — отдельный UI-only extension в ui-ux manifest после recordList. Scope /admin/content-manager/collection-types/<UID> (не edit/create), main#main-content. Находит Toolbar по кнопке View settings (button[aria-haspopup=dialog], label) вне таблицы, через родителя и общий контейнер. Filters — нативная иконка, визуально скрытый текст и title. Search/View settings — нативные. Действия справа. Текущая локаль: [role=combobox] с aria-label Select a locale/Select locale; компактный квадрат с RU или KK, без глобуса и стрелки. Открытый нативный [role=listbox] находится по aria-controls; короткие RU/KK без вложенных бейджей, выделение выбранной опции. При неизвестной текущей локали или опции fallback к нативному отображению соответствующей части. Не менять Radix select, permissions, URL, keyboard и handlers.

Header: viewport >=1200px и CSS subgrid по columns и rows; иначе стандартный Header, компактные контролы могут сохраняться. CSS Grid без перемещения React-узлов. Первая строка — нативный Back (стрелка+текст), отступ space3; вторая — нативный h1 и число записей рядом по baseline, справа Search, Filters, Locale, View settings, Create new entry. Нативный размер и line-height h1/счётчика сохраняются; число из N entries found / 1 entry found через data-tm-record-list-count, исходный текст в DOM/title, неизвестный формат не сокращается. Не применять уменьшенный heading-size или short-label к счётчику; не возвращать Back на одну линию. При ключах filters в URL query панель действий занимает третью строку.

Фактический DOM CMS: [data-strapi-header] имеет прямых детей — обёртку Back, row с контейнером h1 и Create link, p счётчика; в другой версии Strapi возможна общая Flex-обёртка. Поддерживать обе структуры и отсутствие Create по permissions. Header host и Toolbar — соседние дети общего контейнера (проверено на main). Нативный sticky header сохранять при скролле. Маркеры: data-tm-record-list-toolbar/group, data-tm-record-list-compact-page (compact/filters), data-tm-record-list-header/host/part, data-tm-record-list-count. API window.__tmRecordListToolbar.apply()/destroy(); reconcile восстанавливает исходные атрибуты, destroy удаляет observer/listeners/style. rAF ограничивает обработку.

Диагностика Header, если компоновка не применилась:
```js
copy(JSON.stringify({
    viewport: innerWidth,
    subgrid: ['columns','rows'].map(axis => CSS.supports('grid-template-' + axis,'subgrid')),
    header: document.querySelector('[data-strapi-header]')?.outerHTML,
    toolbar: document.querySelector('[data-tm-record-list-toolbar]')?.outerHTML,
    siblings: [...(document.querySelector('[data-tm-record-list-toolbar]')?.parentElement?.children || [])].map(el => ({
        tag: el.tagName, children: el.children.length,
        header: !!el.querySelector('[data-strapi-header]')
    }))
}, null, 2))
```
Docked DevTools может уменьшить viewport ниже порога; проверять после закрытия/открепления. Не полагаться на DOM из другой версии Strapi или sc-* классы. Проверить коллекции с/без i18n, permissions Create, переключение локали, активные фильтры, открытый поиск, sticky header, SPA и узкий viewport. В CMS подтверждены компактные действия, RU/KK и однострочная компоновка со счётчиком; финальная компоновка Back отдельной строкой требует полноценной визуальной проверки, как и исправление поздней темы.


## CANONICAL — Tools Launcher и Workflows Launcher

Единый Launcher — `extension/features/common/launcher.js`, Alt+L (или `window.__tmLauncher.open()`), вкладки Tools и Workflows. Встроенная авторизация UI на sessionStorage; `window.__tmLauncher.lock()` блокирует доступ. Это защита от случайного запуска другими менеджерами, не серверная граница permissions и не Admin JWT. `PASSWORD_HASH` — SHA-256 от точной строки пароля (TextEncoder, hex lowercase); sessionStorage `tmLauncherAuthorized` содержит текущий hash, смена hash инвалидирует прежнюю авторизацию после forceUpdate(). Пароль в открытом виде и его актуальный hash в документацию не переносить. Отдельный Authenticator и раздельные panels Alt+P/Alt+W — SUPERSEDED.

- Registry: массивы `tools` и `workflows` в `extension/core/manifest.json`. Путь относительно соответствующей папки, group — первый сегмент. Launcher загружает оба массива одним запросом и переиспользует promise внутри текущего окна; при ошибке допускается повторное чтение.
- Tools: extractor, pusher, service. Workflows: locale, sync, catalog. `catalog/groupForward.js` и `catalog/groupMirror.js` теперь в workflows, не tools. Product Migrator перенесён в Features и не входит в Launcher registry. Порядок групп — launcher.js, порядок записей — registry. Runtime поддерживает legacy sync/config + sync/syncer, действующие sync самостоятельны. Не добавлять фиктивные скрипты.
- Registry и запускаемый JS загружаются с raw.githubusercontent.com по одному commit snapshot из `data-tm-extensions-commit`, с no-store/cache-busting. Это загрузка файла закреплённого snapshot, не обязательно последнего main. После изменения registry/JS — forceUpdate(); текущий commit проверять в DOM. Loader кеширует только autoload, Tools/Workflows скачиваются по требованию.
- Launcher проверяет авторизацию, commit, активный dialog и повторный запуск файла; managed async IIFE оборачивается в finally, снимающий run-lock. Нет внешнего HTTP retry wrapper: Strapi requests идут через core/api.js, специфические проверки/stop/locks остаются у workflow. Только loader имеет Tampermonkey metadata. Массовые workflows запускает один оператор, в одной открытой вкладке и строго по одному за раз; не добавлять межвкладочную координацию или приоритеты без изменения эксплуатационного сценария.
- Product Migrator запускается только кнопкой в карточке существующего RU Draft, отдельный feature; прежний launchProductMigrator, группа migrator и workflows/migrator/product.js удалены. Для обычных Tools/Workflows сохраняются авторизация и run-lock Launcher.
- `service/schema.js` — GET-only снимок текущей коллекции: content type, configuration/layouts, components, схемы связанных коллекций, RU/KK Draft/Published samples. Открыть список или карточку; JSON `<collection>-schema.json`, `window.schemaReport`, ошибки секций и Stop. Использовать при согласовании field contract вместо угадывания полей и relations.

## CANONICAL — Publisher

`extension/features/common/publisher.js` (бывший alt-enter-publisher): Alt+Enter вызывает штатную кнопку Publish на текущей карточке Collection/Single Type. Предпочитает кнопку в main, fallback — единственная видимая Publish в документе; не запускать на списке, при открытом dialog, disabled/loading или неоднозначной кнопке. Не подменяет native handlers и не отправляет собственный Publish API. Расширение проверено mock-тестами; отдельная live-проверка всех типов карточек не подтверждена.

## CANONICAL — Barcode Extractor

`extension/features/product/barcodeExtractor.js`, зарегистрирован в массиве features единого manifest. Alt+B (физический KeyB) или `window.__tmBarcodeExtractor.run()` на открытой карточке Product, не на list/create/configuration. Локаль из `plugins[i18n][locale]`, fallback ru. Читает первый Attribute в порядке ответа `GET /content-manager/relations/api::product.product/<documentId>/attributes?locale=<locale>&status=draft&pageSize=5&page=1`, затем `GET /content-manager/collection-types/api::attribute.attribute/<attributeDocumentId>?locale=<locale>&status=draft`. Чтение через `window.__tm.api.get()`. Проверяет совпадение documentId и locale, непустой строковый barcode (trim), неизменность URL. Копирует только barcode как строку через Clipboard API, не numeric ID и не имя, без записи CMS. После успешного копирования общий showToast с текстом `Штрихкод скопирован: <barcode>`. Защита running, повторных keydown, модальных окон и stale route. Ошибка → console.warn и null; ошибка toast отдельно. Первый Attribute, а не первый непустой barcode среди всех связей. Mock-проверки копирования/уведомления пройдены; отдельное визуальное подтверждение всех состояний отсутствует.

## CANONICAL — Updater и Image Viewer

- `extension/features/common/updater.js` (прежний forceUpdate.js удалён), manifest features, DOM ID `features/common/updater`: кнопка Mini OutlineRefresh 20px после Media Library в глобальном nav, вызывает существующую `window.forceUpdate()` без отдельного механизма скачивания. Disabled/aria-busy и вращение иконки во время работы, защита повторного клика. sessionStorage `tm-strapi-force-update-feedback-v1` сохраняет временный receipt (pending/complete, started, commit, loaderUpdate), после reload сверяет commit с data-tm-extensions-commit; успех только при подтверждённом результате, предупреждение о несовпадении/необходимости обновить loader, ошибка через toast. Не менять API forceUpdate() при переименовании модуля. Полная live-верификация всех исходов не подтверждена.
- `extension/features/common/imageViewer.js` (прежний imageLightbox.js удалён), manifest features, DOM ID `features/common/imageViewer`: обычный левый клик непосредственно по HTMLImageElement в main; пропускает ссылки, кнопки, поля, другие интерактивные элементы, диалоги и модификаторы. Только HTTP(S) изображения с известным расширением или /uploads/, без data/blob. Пытается получить оригинал удалением thumbnail_/small_/medium_/large_ из последнего сегмента URL, при ошибке один fallback на исходное превью; это эвристика, не доказательство наличия оригинала. Native dialog.showModal(), общий дизайн, центрирование по обеим осям с учётом naturalWidth/naturalHeight, кнопка Mini Cross 20px на верхнем правом углу изображения, Esc/клик вне изображения, loading/error и возврат фокуса. SPA cleanup при смене URL/удалении source/dialog; один click listener и подписка общего dom. Старый отдельный userscript strapi-image-lightbox отключить, его глобальный флаг __tmImageLightbox учитывается для защиты от конфликта. Второй независимый скрипт кнопки Enter из исходного userscript не интегрирован. Видео/PDF и media dialogs вне scope. Пользователь подтвердил открытие просмотрщика до доработки центровки; финальный layout и все сценарии проверены mock, не полностью live.

## CANONICAL — FieldClear

`extension/features/product/fieldClear.js`, DOM ID features/product/fieldClear. Только существующая Product RU/KK Draft (status=draft или отсутствует), не Published/create/configuration. Поля name1/name2: Micro Cross 16px внутри нативного input справа, резерв padding, native value setter + bubbling input, focus. detail_text: отдельная рамочная icon-button Mini Cross 20px перед Preview/Markdown toggle, Translator остаётся после toggle; CodeMirror.setValue(''), проверка readOnly, focus. Кнопка скрыта при пустом значении или readOnly. input/change и CodeMirror change/optionChange синхронизируют видимость; общий dom scheduler, очистка listeners/markers на SPA и смене поля. Не очищать автоматически, не Save/Publish. UI-UX Product не содержит эту функциональность. Пользователь подтвердил работу очистки и name1/name2; финальная рамочная кнопка и обновлённые иконки требуют визуального подтверждения.

## CANONICAL — Catalog Translate Check

`extension/workflows/catalog/translateCheck.js` (Alt+L → Workflows → catalog) — GET-only аудит переводов RU → KK; не переводит, не сохраняет и не публикует записи. Product Draft ru/kk через core/api.pages, фиксированный pageSize=1000, parallel=false, sort=id:ASC, сопоставление по documentId; active не фильтруется. Поля name1, name2, detail_text (видимый текст HTML без script/style и невидимых символов, NFC/whitespace normalization). Пустой RU source не требует перевода. При наличии текста RU: missing KK locale, пустой KK, неизменённая кириллица, русские маркеры, отсутствующая кириллица в переводе, строчная первая буква вместо заглавной, изменённый защищённый Latin/non-Cyrillic текст и добавленные чужие письменности — эвристические причины, не полноценная языковая экспертиза. KK-only отдельно учитываются, не попадают в output.

- Приоритетные исключения: RU name содержит «подарок» без учёта регистра либо любой связанный Attribute имеет barcode с префиксом 2000. Не включать исключения в CSV независимо от active. Конфигурация: GET /content-manager/collection-types/api::product.product, locale=ru, status=draft, populate=false, fields id/documentId/locale/publishedAt/name, filters[$or][0][name][$containsi]=подарок и filters[$or][1][attributes][barcode][$startsWith]=2000. Map documentId → gift (приоритет) / barcode2000. Затем RU list с filters[$or][0][name][$notContainsi]=подарок и filters[$or][1][name][$null]=true; fields id/documentId/locale/publishedAt/name1/name2/detail_text/name/active. KK list без фильтра подарков, те же поля без name/active: сохраняет учёт KK-only и не зависит от совпадения name между локалями. populate=false не устраняет автоматический Admin populate. Исключения barcode пропускаются локально, подарки добавляются в RU Map как исключённые записи. Проверять locale, publishedAt=null, id, documentId, порядок, полноту пагинации, типы полей и согласованность исключений. Индивидуальные detail/relations/barcode GET и fallback удалены. При неподтверждённых данных или остановке не выдавать итоговый CSV.
- Output `translateCheck.csv` (UTF-8 BOM, CRLF, `productDocumentId;active`), уникальные проблемные товары, сортировка по documentId; active из RU Draft. `window.translateCheckReport` — counts, reasons/fields, issues, excluded, exceptionReasons (gift/barcode2000), activeOutput/inactiveOutput; `window.translateCheckStop` — остановка. Общий createToolStatus, скачать CSV только после полного успешного аудита. Контракт подтверждён live source, не считать все сценарии проверенными в CMS.

- Классификация и CSV без HTTP; исходные visibleText/inspectText/classify сохранены. Счётчик checked включает исключения, matched — только непроблемные не исключённые товары. При ошибке/остановке итоговый CSV не формируется.
- HISTORICAL — диагностика: RU/KK по 22314 записей; 807 подарков, 786 barcode2000, пересечение 626, union 967 (807 gift + 160 barcode2000). Полный RU baseline с populate attributes: 23 GET, 322.32 MiB, 186.96 с, все 967 исключений совпали с положительной серверной выборкой. Компактная выборка исключений: 1 GET, 4726.78 KiB, 4709 мс, точное совпадение ID. Отрицательный $not/$or дал 21279 вместо 21347 (−68); $notIn 967 ID, путь 69681 символ, ERR_HTTP2_PROTOCOL_ERROR — не использовать. RU без подарков: 22 GET, 21507 записей, 271.84 MiB, 153.84 с, поля/ID совпали с baseline. KK без подарков в диагностике: 22 GET, 21507 записей, 273.31 MiB, 155.02 с, 21347 пар без расхождений; production читает KK полностью (23 GET). Не переносить исторические counts как константы.
- HISTORICAL — production commit 91dba5e09a860586279746e5218d4529dd8ebaee: live completed, 46 GET (1+22+23), retries=0, detailFallbacks=0, RU/KK по 22314, matched=13045, issues=8302, исключения=967, CSV сформирован. Полное сравнение старой/новой классификации не выполнено: window snapshots утрачены при reload, пользователь согласовал завершение без повторного массового чтения. CPU/DB и точное время production не измерены. Для будущей многоэтапной диагностики сохранять необходимые снимки локально вне window перед reload, если требуется продолжение; не сохранять лишние данные.

## CANONICAL — Catalog Check Newbies

`extension/workflows/catalog/checkNewbies.js`, реестр `extension/core/manifest.json`, массив workflows, группа catalog. Запуск Alt+L → Workflows → Catalog → checkNewbies.js после forceUpdate(). Отдельный массовый аудит полноты контента для mobile, не мигратор. Все RU Draft Product независимо от active, InStock и исходного newFrom1C. Проверка KK здесь не выполняется.

- Обязательные поля (ровно 5): `name1` (непустая строка после trim), `detail_picture` (положительный numeric media ID), `attributes` (хотя бы одна связь), `brand` (to-one связь), `categories` (хотя бы одна связь, не legacy category). `name2`, `detail_text`, `preview_picture` исключены из обязательности; preview_picture — legacy для данного mobile-аудита по подтверждению пользователя. Gallery/pictures, active и InStock не влияют. Не переносить эти исключения автоматически в другие pipelines.
- Целевой `newFrom1C=true`, если отсутствует хотя бы одно обязательное поле и нет исключения. Иначе false, в том числе у полностью заполненных товаров. Исключения приоритетны: `name` содержит «Подарок» без учёта регистра ИЛИ хотя бы один связанный Attribute имеет строковый barcode с префиксом `2000`. Для исключений целевой false, в CSV не попадают. Barcode проверять у всех связей до первого совпадения, не только у первой; полным товарам barcode-проверка не нужна, их target уже false. Если текущее значение равно target, Save/Publish не выполнять (даже если Draft отличается от Published); null приводить к целевому boolean. Группы UI: неполные без исключений → output; полные → false; исключения → false. Счётчик исключений включает подарки и выявленные barcode-исключения среди неполных, не все полные товары с 2000. `На true` / `На false` — только запланированные изменения.
- Config: три последовательные выборки GET /content-manager/collection-types/api::product.product, locale=ru,status=draft,pageSize=500,sort=id:ASC. Первая — filters[$or][i] для name1 null/eq пустая строка, detail_picture/brand/categories/attributes [id][$null]=true, newFrom1C eq true/null. Вторая — filters[attributes][barcode][$startsWith]=2000 (Set documentId). Третья — OR name1 startsWith для всех символов JS trim (включая Unicode whitespace и BOM), объединить с первой по documentId. Поля id,documentId,locale,publishedAt,name,name1,newFrom1C; для barcode достаточно первых четырёх. Нативный list возвращает media id, to-one object/null, to-many count или массив при relation filters; explicit populate не нужен. Проверять стабильные total/pageCount, уникальные documentId, numeric id ASC, RU Draft, форматы всех обязательных полей; при аномалии остановить до записи, без fallback/full scan. Классифицировать только объединение кандидатов, используя Set barcode; остальные товары полные и уже false. Счётчики относятся к кандидатам, не ко всему каталогу.
- Pipeline: Конфигурация → Редакция / Публикация → Отчёт. Один последовательный POST /content-manager/collection-types/api::product.product/<documentId>/actions/publish?locale=ru с body {"newFrom1C":boolean}, через api.post. Ответ data (или прямой объект) должен подтвердить documentId, locale, непустой publishedAt и target flag. Контракт update+publish подтверждён исходниками Strapi v5.13.0 и live. Публикуется весь текущий RU Draft; требуются права update/publish. Без confirmation, повторного чтения, PUT, автоматического Verify, retry POST и localStorage journal. Ошибки отдельных POST фиксировать и продолжать; stop между товарами. При отсутствии изменений 0 POST. Общий createToolProgress, фазы выборок/классификации/публикации/отчёта.
- Output checkNewbies.csv: UTF-8 BOM, CRLF, одна колонка productDocumentId, уникальные отсортированные IDs неполных товаров без исключений, включая уже true. Формируется после полного Config даже при ошибках публикации или остановке на записи; это результат аудита, не подтверждение записи. checkNewbies-errors.csv: documentId;current;target;error. window.checkNewbiesReport: status, selection, total, checked, incomplete, complete, exceptions, toTrue, toFalse, unchanged, requests, changes, output, writes, planned, published, failed, pending, elapsedMs. Повторный запуск Config проверяет Draft; независимый Published аудит отсутствует. Внешние изменения между Config и Publish могут потребовать повторного запуска.
- HISTORICAL benchmark: полный list/populate 22314 товаров, 45 GET, 275.56 МиБ, 197887 мс; candidate-only 1263 кандидата, 6 GET, 10.27 МиБ, 11688 мс, одинаковые 370 output IDs и 27 изменений, без расхождений классификации. Live c1840bf: 6 GET + 27 POST, все успешны; повторный запуск no-changes, 370 output, без POST. CPU/DB не измерялись. Mock: success, HTTP error, ignored flag, empty, invalid locale, stop.
- Одиночный Product Migrator выставляет false независимо от полноты; прежний importer использовал другие обязательные поля. После миграций отдельный Check Newbies актуализирует маркер; sync/products зеркалирует RU → KK по своему контракту. Для экспорта уже установленного true допустим list filter newFrom1C eq true, RU Draft, все страницы; это не аудит полноты. Для исключения внешнего списка из CSV использовать точный documentId, не менять CMS.

## CANONICAL — разовая выгрузка Product.name по списку documentId

В Strapi Admin Console через `window.__tm.api.get()` читать `GET /content-manager/collection-types/api::product.product/<documentId>?locale=ru&status=draft`. Вход — список documentId (в том числе Markdown-таблица: первый ID может быть заголовком); trim, исключить пустые строки и дубли, сохранить порядок. Ответ `data`: проверить documentId, locale=ru, publishedAt=null и строковый name; это системное название Product, не name1/name2. Небольшие batches по 4 через общий API, progress total/processed/success/failed; ошибки сохранять отдельно по ID, не терять строки. CSV `productNames.csv`, UTF-8 BOM, CRLF, `documentId;name`, экранировать кавычки; при ошибке name пустое и явно сообщить число ошибок. GET-only, без изменения CMS. Контракт detail подтверждён действующим Product Migrator; сам разовый экспорт в CMS отдельно не проверен.

## CANONICAL — объединённые Sync workflows RU → KK

Для `extension/workflows/sync/{categories,brands}.js` (до их рефакторинга; Attribute и Product имеют отдельные контракты ниже): Config GET-only → CSV → кнопка «Готово» → последовательная синхронизация выбранных из Config кандидатов и проверка каждой записи → итоговый CSV. План пересчитывается по live данным перед write. CSV — результат/диагностика, не обязательный input. Отсутствующие локали не создаются, RU — источник; перевод и создание KK — отдельные задачи. Config сравнивает Draft, не является аудитом Published. Совпавшие Draft не становятся кандидатами только из-за отличающегося Published. Sync workflows работают без второго полного обхода: per-record verification, итоговый CSV и отдельный повторный Config при необходимости. В bulk после первой успешной контрольной публикации требуется подтверждение продолжения. План и фактические изменения могут отличаться из-за пересчёта и обратных связей; Config CSV не является неизменяемым write plan. Stop между записями, пауза 350 мс при bulk; неопределённый write/integrity failure прекращает новые записи. Не ретраить write и не публиковать targets отдельно. Общие native GET/PUT/POST и проверки версий — разделы Locale, API и 13.

Общая производительность Config: единый GET scheduler с ограничением нагрузки из core/api.js; В прежней реализации Category использует api.policy.max для верхней границы параллельных сравнений. Фактическая параллельность определяется общей очередью. allSettled дожидается активных запросов; fatal имеет приоритет над локальной relation anomaly. Локальные лимитеры 4→2→4 — SUPERSEDED.

Общее чтение Relations API (2026-12-02, commit 61f137d): основной pageSize=100. Если один documentId с одинаковым numeric id повторился на разных страницах, повторить полный обход с первой страницы с pageSize=97, с новыми seen/results; проверить прежний pagination.total, полноту, count, identity, уникальность, локаль и применимые cardinality constraints. Не объединять результаты двух обходов и не удалять дубли из неполного списка. При повторной аномалии запись исключается до write, после write — fatal; неполная/изменившаяся пагинация, сетевые ошибки и прочие fatal не маскируются. Повтор на одной странице, разные numeric id одного documentId и wrong locale не запускают pagination fallback. Существующие допуски для nonlocalized targets и узкой Attribute.product count anomaly сохраняются. Fallback применяется только к dedicated relation reads в Config и Sync/Verify ещё не рефакторенных Category/Brand workflows, не к list всей коллекции и не к Locale. Диагностика `paginationFallbacks` в соответствующем Config/record report: uid,documentId,field,locale,status,from,to,total, результат resolved/error и reason при ошибке; resolved также в Console. Это не integrity warning и отдельной CSV-колонки нет.

LIVE-наблюдение: у Category с 661 Product-связью при pageSize=100 Draft вернул одинаковые numeric ID на границах соседних страниц (например позиции 200/201), Published без дублей. Повторный обход с pageSize=97 вернул все 661 уникальную связь в обеих версиях. При такой диагностике не исправлять данные CMS до подтверждения реального дубля. Причина нестабильности на стороне backend не установлена; смена размера страницы — проверенный на чтении обходной путь, не универсальная гарантия. Встроенный fallback прошёл mock-проверки; production-прогон обновлённого кода пока не подтверждён.

### CANONICAL — Sync Categories

**Переход к новому контракту (LIVE диагностика, 2026-12-24; реализация ещё не завершена):** следующие результаты имеют приоритет над прежним контрактом ниже в части проектирования нового Sync, но не описывают уже внедрённый код. Старый код не считать безопасным для массового запуска только на основании новой диагностики.

- Strapi v5.13.0: `packages/plugins/i18n/server/src/services/content-types.ts` — hasLocalizedOption проверяет strict true, isLocalizedAttribute включает relation/uid, copyNonLocalizedAttributes клонирует нелокализованные поля и рекурсивно убирает component/DZ IDs; `services/localizations.ts` преобразует relations для целевой locale/status и обновляет компоненты. Нативная синхронизация двунаправленная, RU не имеет приоритета. GET не запускает её. Save/Discard отдельно live не проверены.
- LIVE schema: filters_app (DZ), productsLabelFilter (repeatable component), brandZoneBanners (repeatable component) нелокализованы; dynamic локализован. Admin list explicit populate корневых relations/media пригоден для пакетного чтения; вложенные dropdown items/price value отсутствуют в shallow list, Detail возвращает их. productsLabelFilter доступен на list. Не читать Detail только ради компонентов, исключённых из ручного контракта.
- LIVE native Fill/Publish: наблюдалась потеря вложенной brandZoneBanners.products при Fill и последующем KK Publish, с обратным переносом в RU Draft. Отдельный тест native Publish KK с явными пустыми filters_app/productsLabelFilter/brandZoneBanners очистил эти поля в обеих Draft. Не путать отсутствующее поле в payload с пустым массивом. Старые numeric component IDs могут давать 404 после пересоздания.
- LIVE контрольный тест partial Publish: 4 GET detail (RU/KK до и после) и 1 POST `/content-manager/collection-types/api::category.category/<documentId>/actions/publish?locale=kk` с единственным полем `{"sortOrder":1}`. sortOrder 0→1 в обеих Draft; filters_app 2→2, productsLabelFilter 1→1, brandZoneBanners 1→1, menu_banner и media ID сохранены, вложенная products.count=1 в обеих Draft и ответе KK Published. KK Draft component IDs неизменны, RU Draft IDs пересозданы; логическое содержимое совпало. POST 5466 мс, четыре GET суммарно 2164 мс. В ответе Publish RU Published snapshot имел sortOrder=0; независимого post-write GET Published не было. Не считать это доказательством неизменности RU Published вообще. sortOrder тестовой записи автоматически не восстановлен.
- Ограничения: исходное содержимое RU/KK совпадало, dropdown items и dynamic пустые, price filter отсутствовал; count не доказывает идентичность товара. Нормализация сравнения исключала все id, поэтому media ID дополнительно сверены по raw response. Нельзя гарантировать независимость переводов или отсутствие нативных изменений защищённых полей. Остаточное исследование — #45.
- Согласованное направление: исключить filters_app, productsLabelFilter, brandZoneBanners из ручного чтения/сравнения/payload; не реализовывать собственный merge переводов для нелокализованных компонентов. Сохранять legacy правило products (непустой RU → ошибка/пропуск, пустой RU → очистка остаточных KK). Окончательно сверить 31 поле по live schema: не исключать автоматически все shared scalars, поскольку нативная синхронизация не гарантирует равенство Draft до запуска и RU остаётся источником ручного Sync. Решение по sortOrder и остальным scalar/media требует финализации контракта. dynamic не зеркалировать без отдельного решения.
- Целевая архитектура по Product/Attribute: Config → Sync → Report, последовательные полные RU/KK Draft list, explicit populate только необходимых root fields, проверка полноты/identity/locale/cardinality, сравнение relations по documentId, разрешение missing KK targets пакетно, только изменённые поля в одном POST на запись, без лишних GET/Confirm/Verify. Сначала проверить полноту list для всех root relations, особенно крупных product links; не считать count составом. При доказанном gap выбрать проверенный fallback, не возвращать N+1 по умолчанию. Mock и live обязательны, повторный no-op запуск подтверждает идемпотентность. Текущая реализация ниже остаётся историей действующего до рефакторинга кода.


- `sync/categories.js`, UID `api::category.category`: строгий согласованный контракт 31 бизнес-поля, system отдельно. Схемы `GET /content-manager/content-types` и `GET /content-manager/components`; неизвестное поле или несовместимый тип/cardinality/target требует review. Config: полный RU Draft list (`sort=id:ASC`, pageSize=500), RU/KK detail и условный Populate-first с native fallback, проверка count/identity. Missing KK, непустой legacy RU products, неподдерживаемые компоненты и подтверждённые relation anomalies — исключения. Config не проверяет наличие всех target KK до формирования кандидата; preflight Sync проверяет нужные targets до write.
- Полное зеркало (11): scalar `active, custom, sortOrder, title, showProducts`, single media `preview_picture`; relations `parent, categories, product, brand, top_brands`. RU — источник, включая false/null/пустые массивы; media по numeric ID, очистка связи не удаляет asset. `title` — обязательное нелокализованное navigation name; зеркалировать явно. Relations: parent manyToOne inversedBy categories, categories oneToMany mappedBy parent, product manyToMany mappedBy Product.categories, brand manyToOne inversedBy Brand.categories, top_brands oneToMany mappedBy Brand.category; полное зеркало documentId, актуальные KK numeric ID, connect/disconnect. Missing KK target Draft → partial без write всей Category, не частичный перенос остальных связей.
- Legacy (1): `products` oneToMany mappedBy Product.category, «НЕ ИСПОЛЬЗОВАТЬ!». RU products должен быть пуст; непустой RU → пропуск категории; при пустом RU очистить остаточные KK products.
- Смешанный контракт (2): `filters_app` и `productsLabelFilter`. Зеркалировать RU структуру/порядок/настройки и удалять лишние KK компоненты; не переносить numeric ID RU-компонентов. filters_app поддерживает `category-filters.boolean-filter-app`, `category-filters.dropdown-filter-app`, `category-filters.price-filter` и вложенный `common.common-price`. Для boolean/dropdown, в том числе вложенных items, сохранять существующее KK name по key и типу; новые компоненты получают RU name (обязательное поле). Ключи проверяются на уникальность во всей DZ, включая dropdown items; смена типа по key, пустой/повторный key → исключение. Price filter не имеет key/name: идентификатор subtype (minPriceRange/maxPriceRange/selectedMinPrice/selectedMaxPrice), зеркалировать type/subtype/value; повторный subtype блокирует запись. `category-filters.boolean-filter-web` не поддерживается и блокирует Category. `productsLabelFilter` — repeatable `category-filters.category-products-label-filter-item`, сопоставление по code (new/hit/sale/exclusive), RU code/sortOrder/порядок, существующий KK title сохранять даже null, новый — RU title; пустой/повторный code блокирует запись.
- Защищённые (10): `name, description, seo_name, largeImage_app, largeImage, brandZoneBanners, customName, menu_banner, pictures, dynamic`. Сохранять каждый язык, включая пустые KK переводы/media/компоненты и порядок; не заполнять пустой name RU-текстом, перевод — отдельный workflow. brandZoneBanners и dynamic защищены целиком, включая вложенное содержимое. Игнорируемые (7): `slug, bitrix_id, detail_picture, detail_available_from, previewImage_app, code, key`. Не сравнивать как кандидаты и не зеркалировать из RU. Текущий Category Publish формирует полный payload из KK, поэтому защищённые и игнорируемые поля передаются с актуальными KK значениями, в отличие от Product/Attribute. Игнорируемые scalar/media drift фиксируется как warning; это не разрешение намеренно менять эти поля.
- Write: один POST `/content-manager/collection-types/api::category.category/<documentId>/actions/publish?locale=kk` с актуальными KK полями, изменениями content и relation delta. Проверка четырёх версий Category до/после: RU неизменен, KK Draft/Published соответствуют плану, проверка полей затронутых targets в четырёх версиях. Для вложенных связей в компонентах нет реализованного полного чтения/записи: publishPayload блокирует непустую вложенную relation до POST; не считать count доказательством состава. Missing target Published при существующем Draft допустим только при подтверждённом отсутствии Published target; Draft связь должна сохраниться, partial/unpublishedRelations. Допускаемые integrity warnings: семь игнорируемых полей Category и Product.InStock/inStock. Не считать это гарантией отсутствия server-side изменений. Аномалия relation/RecordBlocked до write → пропуск, после POST → fatal. Старый PUT child parent + Publish superseded.
- Выходы: `category-relations-config.csv` (documentId,status,reason,fields), `category-relations-results.csv` (documentId,status,added,removed,skipped,published,comment,updatedFields,warnings,integrityErrors); `category-relations-missing-kk.csv` для отдельной нормализации при наличии исключений; `category-relations-integrity-<documentId>.json` при pending/расхождении полей. Полного итогового аудита нет. Reports: `window.categoryRelationsWorkflowReport`, `categoryRelationsConfigReport`, `categoryRelationsBatchReport`, `categoryRelationsReport`; Stop `window.categoryRelationsStop`. Pending в report, не persistent journal; при ошибке проверить live состояние, не считать автоматическим rollback/recovery. Live успешная синхронизация после удаления тестового banner подтвердила применимость контракта; не переносить временные счётчики и идентификаторы в постоянное состояние.
- Диагностика вложенных relations (LIVE Network, 2026-12-02): `GET /content-manager/relations/sections.brand-zone-banners/<componentId>/products?locale=ru&pageSize=5&page=1` вернул три привязанных товара Draft. Запрос без componentId в path (`.../sections.brand-zone-banners/products?locale=ru&id=<componentId>&pageSize=10&_q=&page=1`) возвращает список доступных кандидатов, не фактические связи. Для Published numeric ID компонента другой; запрос с `status=published` в наблюдаемой записи вернул total=0. Не доказано, что это ошибка backend или отсутствие связей; вариант без status для Published не проверен. Payload write/order для вложенных relations не подтверждены. Компонент был тестовым и удалён вручную в обеих локалях; предложение зеркалировать brandZoneBanners отменено. Не менять контракт без нового согласования.
- HISTORICAL: live Category Publish мог изменить RU Draft key и KK Published key; это основание для warning и отдельной проверки key, а не доказательство безопасности arbitrary shared-field updates.

### CANONICAL — Sync Attributes

- `extension/workflows/sync/attributes.js`, UID `api::attribute.attribute`: Config → Sync → Report. RU Draft — источник, KK Draft — цель. Без Confirm, Verify, recovery/journal, повторных GET после записи и публикации без изменений. Отсутствующие локали не создавать; ошибки отдельных записей в CSV, продолжать; ошибка конфигурации останавливает workflow. Этот контракт имеет приоритет над прежним общим Sync; остальные Sync пока сохраняют свои контракты.
- 30 зеркалируемых полей. Исключены `price, label_sales, isInStock, key, bitrix_id, isGift`; `filtry` игнорируется. Не сравнивать и не отправлять их. isGift скрыт RBAC, не подставлять значения и не обходить права. Native Publish может менять общие поля, включая price; отдельные проверки и предупреждения в Sync не нужны. Цена — отдельный аудит.
- Scalar (24): `name, barcode, preview_text, detail_text, xml_id, product_number, code_1c, discount, label_new, label_hit, home_new_priority, home_hit_priority, label_exclusive, shareUrl, newFrom1C, color_info, name_web, ArTryOn, isArTryOnAvailable, arTexture, arType, arSupportsIntensity, active, shopwareId`.
- Media (2): `preview_picture, detail_picture` — single numeric ID. Relations (4): `product, shade, volume, color_variant1C` — manyToOne. Product localized; Shade/Volume/Color Variant shared nonlocalized, locale:null не требует KK. Все 30 полей зеркалируются, отдельного preserve переводов нет. Сравнение по documentId, JSON canonical keys и порядок массивов; null не равен false/0/отсутствующему полю.
- Config: один GET `/content-manager/content-types` проверяет схему, наличие зеркалируемых и исключённых полей, типы зеркалируемых полей, cardinality/target/localization и неизвестные поля. Не проверяет значения исключённых полей. Необходимость регулярного GET схемы обсуждалась, решение об удалении не принято.
- Последовательное чтение RU/KK через `api.pages`, GET `/content-manager/collection-types/api::attribute.attribute?locale=<ru|kk>&status=draft&sort=id:ASC&page=N&pageSize=1000`, explicit populate product, shade, volume, color_variant1C, preview_picture, detail_picture. Размер страницы — `api.pagination.maxPageSize`. Проверять полноту пагинации, уникальность documentId, возрастающий numeric id, locale, publishedAt=null; нормализовать поля, media по numeric ID, relations по documentId с проверкой numeric ID/locale/publishedAt/cardinality. Decimal сравнивать численно, null отдельно. Без detail/native fallback. Отсутствующая пара или некорректные поля — ошибка записи.
- KK Product ID брать из уже прочитанных KK Attribute; конфликт ID — ошибка Config. Только отсутствующие нужные Product documentId разрешать пакетным GET Product KK Draft с filters[documentId][$in], populate=false, pageSize=100, пачки по 100. Missing KK Product — ошибка записи. Shared targets используют RU ID, локаль null. Полное зеркало: connect нового и disconnect прежнего, включая очистку при пустом RU. 
- Один последовательный POST `/content-manager/collection-types/api::attribute.attribute/<documentId>/actions/publish?locale=kk` с изменёнными полями. Relation connect: id,documentId,isTemporary:true, locale:kk только для Product; disconnect: id,documentId. Ответ data проверяется по documentId,locale,id,publishedAt. Stop между записями. Повторный обычный запуск обнаруживает оставшиеся расхождения.
- Выход: `window.attributeSyncWorkflowReport` (status,stage,requests,GET,POST,retries,ru,kk,matched,failed,published,pending,plan,results,processed,elapsedMs,error/exportError при наличии), Stop `window.attributeSyncStop`, `attribute-sync-results.csv` (documentId,status,changedFields,error; ошибки, публикации, pending, config-error; без совпавших записей).
- LIVE: проверены добавление, замена и очистка shade/volume, разрешение KK Product и combined Publish. Scalar/media и missing Product в массовом механизме проверены mock, не отдельным live-сценарием. После упрощения (e394e39) 785 GET + 1 POST, 39128 пар, 0 ошибок; после перехода на 1000 (bba7a3e) 81 GET + 0 POST, 39128 совпадений, 0 ошибок/pending. Выборочный тест 100/1000 подтвердил одинаковые первые 100 записей и корректность связей/media. CPU/DB и точное время второго полного запуска не измерены. Размер ответа не является самостоятельным доказательством нагрузки; приоритет — меньше обращений при подтверждённой полноте и фиксированной параллельности.
- Стандартные фильтры Strapi не сравнивают поля двух локалей между собой. Полное чтение обеих Draft локалей необходимо для текущего контракта; серверный diff через custom backend — возможное направление, не реализовано.

### CANONICAL — Sync Products

`sync/products.js`, UID `api::product.product`. Строгий согласованный contract 45 бизнес-полей; неизвестное новое поле или изменение типа/cardinality/target требует review. 27 зеркалировать RU → KK (в том числе null/пустые, false, 0), 6 защищать, 12 игнорировать. Системные поля отдельно; sync не создаёт локали.

- Scalar (6): `name, active, newFrom1C, effect, is_hypoallergenic, spf_value`. Media (3): `detail_picture, preview_picture` single ID, `pictures` multiple ID с исходным порядком; очищать по пустому RU, не удалять media assets.
- Relations (18), все targets localized, полное зеркало documentId с разрешением KK numeric ID и connect/disconnect. oneToMany: `attributes, fragrance_group, skin_types, product_effects, hair_types, ingredients, shade_groups, finish, product_features`; manyToMany: `categories`; manyToOne: `brand`; oneToOne: `fragrance_concentration, product_form, usage_time, product_segment, age_group, release_form, coverage`. Product.attributes и Product.categories зеркалируются несмотря на обратные связи в других workflows. Legacy `category` исключена.
- Защищённые (6): `name1, name2, detail_text, composition, seo_name, seo_description`. Сохранять RU и KK, включая пустые переводы; не заполнять автоматически. Игнорируемые (12): `preview_text, gallery, category, shareUrl, key, InStock, code, code_1c, xml_id, bitrix_id, sort, relatedProductsSlider`. Не сравнивать и не передавать в payload. Это не гарантия отсутствия серверных изменений игнорируемых полей. Для снимков затронутых targets допустимые исключения: Attribute.price/label_sales/isInStock/key, Category.key.
- Config: GET /content-manager/content-types, последовательный api.pages RU затем KK, status=draft, sort=id:ASC, pageSize=api.pagination.maxPageSize (1000), explicit populate 18 relations и 3 media. Без fields-проекции, detail/native fallback. Проверять identity, locale, Draft, порядок ID, полноту и уникальность; malformed row/missing locale — ошибка записи, схема/пагинация — fatal Config. Relations сравнивать по множествам documentId, media по ID, pictures с порядком.
- KK target index из валидных KK Product links; конфликт ID — fatal Config. Только missing target documentId разрешать пакетными GET по UID (100 IDs, locale=kk, status=draft, populate=false, filters[documentId][$in]); missing target — ошибка записи без write.
- Config → Sync → Report. Только изменённые поля, connect {id,documentId,locale:'kk',isTemporary:true}, disconnect {id,documentId}. Один последовательный POST /content-manager/collection-types/api::product.product/<documentId>/actions/publish?locale=kk; проверять response.data documentId/locale/id/publishedAt. Без PUT, Confirm, Verify, recovery, journal, status-only publish и дополнительных GET после write. Ошибка записи — продолжить, Stop между writes. Повторный обычный запуск проверяет идемпотентность.
- Выходы: window.productSyncWorkflowReport, window.productSyncStop, product-sync-results.csv (documentId,status,changedFields,error; BOM, разделитель ;). Progress через design.createToolProgress.
- relatedProductsSlider исключён: nonlocalized component нативно синхронизируется i18n при записи/Publish, включая преобразование локализованных relations; независимый заголовок — #41. Admin list populate ограничен корневым уровнем; вложенные products компонента не получены.
- HISTORICAL — рефакторинг 6c77ce60c76a459d7612673fa583c94e0d7ec772: pageSize 100/1000, первые 100 записей обеих локалей совпали по данным и порядку; 224→23 страницы на локаль. Mock 6/6; dry-run 47 GET, 0 POST, 6 изменений (brand 2, categories 4), 0 ошибок, 408214 мс. Production 6 публикаций; повторный live 22314 без изменений, 47 GET, 0 POST, 0 ошибок/pending. Расчётный baseline 449 GET → 47 (−89,5%), без дополнительных target GET в данном запуске. CPU/DB не измерены; cumulative Network bytes не считать точным объёмом workflow. Остальные типы изменений и missing target — mock, не все live.
- Стандартные filters не сравнивают поля двух локалей между собой; серверный diff требует отдельного backend-контракта. Чтение обеих локалей одним HTTP-ответом — открытое исследование #42, не текущий контракт.

### CANONICAL — Sync Brands

- `extension/workflows/sync/brands.js`: RU Draft → существующий KK Draft → Save → Verify → Publish KK → Verify. Только четыре поля: `brand_country, dynamic, brandPage, productPageBrand`, полное зеркало включая вложенные scalar/null, media, компоненты, порядок и relations. Текст внутри этих компонентов переносится из RU без перевода. `banner` исключён независимо от его локализации; менеджер ведёт его отдельно. Все остальные поля, включая description, slug, key, products, categories, защищены, не источник кандидатов. Отсутствующие KK не создавать. Publish публикует всю KK Draft запись; не обещать публикацию только четырёх полей.
- Схемы: GET `/content-manager/content-types`, `/content-manager/components`. Проверять актуальные attributes, типы, вложенность и локализацию до записи. В `brand-page.category-links` есть integer `paddingBottom` наряду с paddingTop. Жёсткий устаревший список без него блокировал Config; исправлено. При drift сверить всю затронутую схему, не отключать защиту вслепую.
- Detail GET `/content-manager/collection-types/api::brand.brand/<documentId>?locale=<ru|kk>&status=<draft|published>`, ответ data. Сверять documentId, locale, numeric id, publishedAt. Config обходит RU Draft через list pagination, сравнивает четыре поля с KK Draft. Совпавший Draft не кандидат только из-за отличия Published.
- Root relation GET `/content-manager/relations/api::brand.brand/<documentId>/<field>?locale=<locale>&status=<status>&page=<N>&pageSize=100`. Для вложенных Draft relations использовать UID компонента и его numeric ID в path, например `/content-manager/relations/sections.brand-zone-products-sliders/<componentId>/products?locale=ru&status=draft&page=1&pageSize=100`. Фактические rows сверять с pagination.total, а не с admin detail count: live наблюдался count=14 при 7 Draft links. Не делить count на два универсально. Проверять версии, локаль, уникальность documentId/numeric ID и порядок; вложенные Draft rows разворачивать (подтверждено для Brand). Fallback межстраничного дубля 100 → 97.
- Вложенные Published relations проверять через `GET /api/brands/<documentId>?locale=<locale>&status=published` с точечным populate dynamic on для sections.brand-zone-banners/products, sections.brand-zone-products-sliders/products и sections.brand-zone-extended-banner/productGroups/products; поля products name, locale, publishedAt. Сопоставлять numeric ID Published Brand и компонентов, documentId товаров, locale, publishedAt, порядок; не использовать Draft component ID для Published. Root brand_country — localized oneToOne; nested products — localized Product, unidirectional oneToMany. Целевые KK Draft/Published разрешать по documentId до записи.
- Save PUT `/content-manager/collection-types/api::brand.brand/<documentId>?locale=kk`, flat body только изменённых целевых полей. Media numeric ID; новые компоненты без исходных id, dynamic с __component; вложенные relations `{set:[{id,documentId,locale:"kk",isTemporary:true}]}`, root relation connect/disconnect по разнице. Publish POST того же base `/actions/publish?locale=kk`, body четырёх полей из актуального сохранённого KK Draft, component id уже KK, relations `{connect:[],disconnect:[]}`. Не публиковать targets отдельно.
- Проверять снимки четырёх версий до write и после каждой стадии, целевые значения по documentId/media ID/порядку, защищённые поля и корневые relations, затронутые target entities. Разделять pre-write fingerprint (включая updatedAt) и post-write logical content: Strapi при Save KK обновлял updatedAt RU Draft, status и localizations без изменения RU контента. Не считать эти служебные изменения нарушением содержимого. Не ретраить write; integrity failure останавливает следующие записи.
- Выходы `brand-config.csv`, `brand-sync-results.csv` (documentId,title,status,fields,reason,published), integrity/recovery JSON. `window.brandSyncWorkflowReport`, Stop `window.brandSyncStop`, persistent journal `tmBrandSyncPending` (contract 2); учитывать общие sync/locale journals. Recovery GET-only для подтверждённой публикации, старый контракт или незавершённый Save — ручная диагностика. После первой успешной публикации — подтверждение продолжения, пауза 350 мс между брендами.
- Статус проверки: live Console Save & Publish одного сложного Brand подтвердил все четыре поля, вложенные связи и порядок, сохранность RU и остальных KK Draft полей; корневые links по ID сравнивались только до/после Publish. После переноса контракта в workflow полный GET-only Config успешно завершён без blocked. Массовый live Save/Publish обновлённого workflow подтверждён. Missing KK Draft/Published страны блокирует запись бренда; создать и опубликовать нужную локаль brand-country отдельно, затем повторить Config/Sync. Полный повторный аудит не подтверждён. Нативный confirm после первой записи Chrome может подавить в фоновой вкладке, workflow корректно останавливается; повторный запуск с активной вкладкой пересчитывает кандидатов. Не считать такую остановку ошибкой данных. Console globals теряются при reload; для многошаговой диагностики сохранять JSON и явно восстанавливать снимок/payload при необходимости.

## CANONICAL — Locale: Attribute

- `extension/workflows/locale/attribute.js`: Config → Create/Publish → Report через Launcher. Только Draft RU/KK; Published/Modified — состояния для skip. Locale не синхронизирует существующую KK, relations и зависимости; это scope Sync. Shared-field drift при нативной публикации принят пользователем, включая price; отдельная проверка/восстановление RU не выполняется.
- Config: Admin collection list `?locale=ru|kk&status=draft&page=N&pageSize=1000&sort=id:ASC&populate=false`, fields id, documentId, locale, publishedAt, updatedAt. Map по documentId; проверка стабильности total/pageCount, возрастающих numeric ID, locale, Draft publishedAt=null, уникальности и полноты. Missing KK → create_and_publish; KK draft → publish_only; published/modified → skip; KK-only → CSV, без write. Некорректный Config блокирует запись. Derived status нельзя использовать в fields/filters (HTTP 400); nested localization fields не ограничивали ответ, filter localizations.id null не дал корректного отбора. Populate localizations возвращает KK Draft без derived status. Два полных списка предпочтительнее неподтверждённого фильтра.
- Missing: один schema GET на запуск только при наличии missing; GET RU Draft detail, PUT `/<documentId>?locale=kk` с бизнес scalar/media из RU и localizations:[], без relations, затем POST `/<documentId>/actions/publish?locale=kk` body `{}`. Existing KK Draft: только тот же POST, без GET/PUT. Ответ проверяется по documentId, locale, numeric id, publishedAt. Нет повторного аудита, confirmation, pilot, IndexedDB/recovery или дополнительных задержек; последовательные записи, транспорт в Core API. Ошибка записи фиксируется, обработка продолжается; Stop прекращает новые запросы после текущего, повторный Config определяет остаток. Product использует аналогичный контракт с отдельным schema-driven Fill; не переносить на Sync без проверки.
- Выход: `window.attributeLocaleSyncerReport`, CSV `attributeLocale-errors.csv` (documentId;action;stage;created;error), `attributeLocale-orphans.csv` (documentId;status), только непустые. Progress Launcher. No-changes без writes.
- Проверка: 6 mock-сценариев (mixed, no-changes, publish error, stop after create, invalid Config, create error). Live empty POST 200, 923 мс; массовый запуск 80 GET + 1070 POST = 1150 attempts, 0 ошибок, RU/KK по 39128, skip 38058. Missing creation в новой реализации только mock; независимый Published аудит и CPU/DB не измерены. Диагностический полный Config: 80 GET, 426.25 MiB, 246.18 с; старый pageSize500 потребовал бы 158 GET. updatedAt совместим (10 записей, 60.1→60.5 KB), различие Modified отдельно не подтверждено, оба состояния skip.

## CANONICAL — Locale: Product

- `extension/workflows/locale/product.js`: тот же Config → Create/Publish → Report, что Attribute Locale. Общий контракт Config, классификации, Stop, проверки ответов и последовательных writes описан выше. Existing KK Draft — POST `/<documentId>/actions/publish?locale=kk` с `{}`; Published/Modified — skip; KK-only — отчёт. Нет синхронизации существующей KK, проверки targets, повторного аудита, confirmation, IndexedDB/recovery. Shared-field drift принят пользователем; Sync отвечает за согласованные поля и связи.
- Missing: только при наличии кандидатов один GET `/content-manager/init` (data.contentTypes, data.components), затем GET RU Draft detail, PUT `/<documentId>?locale=kk`, POST publish. Fill воспроизводится по исходникам Strapi v5.13.0, не через UI: schema-driven бизнес-поля, media numeric IDs, рекурсивное исключение relations/password/system IDs, сохранение порядка компонентов и __component для DZ. Product имеет repeatable relatedProductsSlider (home.product-slider); его nested products не копируются, дальнейшая синхронизация — scope Sync. Не блокировать Locale из-за наличия заполненного компонента. Native Fill source: packages/plugins/i18n/admin/src/components/CMHeaderActions.tsx и utils/clean.ts. Контракт Save с компонентом в новой реализации проверен только mock, не live.
- Выход: `window.productLocaleSyncerReport`, CSV `productLocale-errors.csv` и `productLocale-orphans.csv` с теми же колонками, что Attribute. Progress Launcher. Повторный Config определяет остаток; не повторять write автоматически.
- HISTORICAL — контрольный запуск 2026-12-22: 22314 RU и KK, 22146 skip, 168 публикаций, 0 created/failed/pending; 46 GET + 168 POST = 214 attempts, 406367 мс. Mock mixed: missing, draft, modified, компонент без исходного ID/relations, media IDs. Commit 4ca78524fbc99be08e2d53c098eedf823ef273f0. Независимый Published аудит, live missing и CPU/DB не проверены. Extension context invalidated после завершения не повлиял на отчёт; источник не исследован.
- SUPERSEDED — прежние четыре версии, Populate-first targets, shared-field allowlist, pilot, journal/recovery и повторный аудит Product/Attribute Locale: исходники до упрощения доступны в Git History. Не переносить старые проверки в Locale или автоматически отменять отдельные контракты Sync.

HISTORICAL: группа `diagnostics` переименована в `service` 2026-11-23 без изменения функций инструментов: `service/dom.js` копирует DOM, `service/network.js` записывает Network fetch/XHR, `service/styles.js` формирует design snapshot. Сервисные tools служат для передачи предметного контекста CMS. Существующие fallback-имена JSON (`network-recorder.json`, `style-stealer.json`) и структура выходных данных сохранены.

## CANONICAL — pusher отключения Product по карточке Brand (2026-11-23, mock)

- Источник: полный paginated `GET /content-manager/relations/api::brand.brand/{brandDocumentId}/products?locale=ru&status=draft&page=N&pageSize=100`; строгие total, pageCount, documentId и отсутствие дублей. Все полученные Product включаются независимо от собственного active/published; не выполнять per-Product GET relation brand.
- После dry-run-count и подтверждения — один контрольный Product, затем логические партии до 4 товаров (физические writes ограничены общей API policy до 1): `PUT /content-manager/collection-types/api::product.product/{id}?locale=ru` body `{active:false}` → GET Draft verify `active=false` → `POST .../{id}/actions/publish?locale=ru` body `{}` → GET Published verify `active=false` и `publishedAt`. PUT/POST никогда не повторять автоматически; при ошибке pilot/batch остановить выдачу новых Product и сохранить review, не считать неопределённый HTTP результат успехом. При Stop завершать начатую партию.
- Выход `brand-products-deactivate.csv`: `documentId;brandDocumentId;stage;result;error`, отдельно `window.brandProductsDeactivateReport` и флаг `window.brandProductsDeactivateStop`. Проверка mocked run: 2 Product успешно, 101 Product только read/cancel (2 GET), ошибка verify пилота не вызывает Publish/следующие PUT. **Нет подтверждённого live Save/Publish нового pusher**, не называть production-verified до первого реального пилота.
- Отдельный extractor дерева категорий переименован в `extension/tools/extractor/categoryTreeProducts.js` (прежний singular path удалён). Контракт CSV остался `catalog-tree-products.csv`, одна колонка `documentId`, уникальные товары всего поддерева.


## CANONICAL — Network Recorder

`extension/tools/service/network.js` — сервисный инструмент для быстрого Network-контекста Strapi; `extension/tools/service/dom.js` остаётся только DOM snapshot utility.

Workflow:
- первый запуск через Tools Launcher → Start;
- выполнить нужное действие в Strapi;
- повторный запуск → Stop;
- recorder собирает same-origin `fetch` и XHR для `/api/...`, `/content-manager/...`, `/upload`;
- для каждого request сохраняет порядок/время старта, method, URL, status, duration, request body и response body;
- JSON/text сохраняется структурированно; FormData files — только `name/type/size`; binary body не читается;
- body ограничен 200 KB, session — 200 requests;
- на Stop новые requests не принимаются, уже начатые ожидаются до 5 секунд;
- итоговый JSON копируется в Clipboard, fallback — `network-recorder.json`;
- hard reload сбрасывает session; SPA-навигация внутри вкладки запись не сбрасывает.

Подтверждено в реальном Strapi: Content Manager GET/PUT/POST requests, request payload и JSON response корректно попадают в dump.

## CANONICAL — ссылки на записи в Content Manager list view

Прямой URL карточки collection type использует `documentId`:

```text
/admin/content-manager/collection-types/<uid>/<documentId>?plugins[i18n][locale]=ru
```

В DOM строки list view может быть доступен только числовой `id`, поэтому `href="#"` нельзя использовать как ссылку на запись: Vimium распознаёт её, но Ctrl/Meta-click и middle-click открывают текущий list view вместо карточки.

Рабочая стратегия:
- для текущей страницы списка одним GET через Content Manager получить записи и построить map `id → documentId`;
- ссылка строки получает реальный `href` с `documentId`, поэтому Vimium, Ctrl/Meta-click и middle-click работают нативно;
- обычный click может вызывать штатный `row.click()`, сохраняя поведение React/Strapi;
- lookup кэшировать по текущему UID + query страницы, чтобы React re-render/MutationObserver не создавал повторные GET;
- при временной ошибке GET сделать один retry;
- если lookup повторно не сработал, обычный click/Vimium деградируют до `row.click()`, а middle-click не должен открывать заведомо неправильный URL;
- Ctrl+left-click / Cmd+left-click по обычной ячейке строки перехватывается capture listener в recordList.js до React row.click; проверяется текущий context.key (включая признак barcode populate), numeric row id и map, затем window.open(href, '_blank', 'noopener') синхронно. Сохраняется query локали; обычный click, ссылки, кнопки, menu/dialog, editable и barcode-текст остаются нативными. При неподтверждённом href остановить текущую навигацию и показать warning, не открывать ошибочную запись; listener удаляется в destroy. Без дополнительных GET. Middle-click поддерживается для настоящей ссылки, не обещать его для всей строки.

Для UI штатный checkbox не копировать: переместить в общий flex-контейнер рядом с собственной ссылкой, сохраняя React handlers/state/disabled/loading. Header и row checkboxes визуально скрыты CSS (DOM оставлен для чтения numeric ID из aria-label); первый столбец 36px при наличии ссылки. Иконка ссылки прозрачна в покое, видима при hover/focus-visible, не display:none — необходима для Vimium. Ctrl/Meta-click по строке покрыт mock; live-проверка всех коллекций не подтверждена.

---

---

# 3. API and data contracts

Public REST поддерживает рабочие query primitives:

```text
filters
fields
populate
pagination
sort
locale
```

Используются nested relations, components, Dynamic Zones и локализованные relations.

Пример минимального product query pattern:

```text
/api/products
?pagination[pageSize]=...
&pagination[page]=...
&fields[0]=documentId
&populate[attributes][fields][0]=documentId
```

Internal Content Manager namespace:

```text
/content-manager/collection-types/api::...
```

## CANONICAL — Admin auth и домен CMS

Действующий origin: `https://strapi.monamie.kz` (admin: /admin). Loader покрывает /admin и /admin/*. Старые IP/HTTP endpoints не использовать. Browser runtime получает JWT через `window.__tm.api.getToken()` из `extension/core/api.js`: читает cookie jwtToken при каждом вызове, decodeURIComponent, проверяет три JWT-сегмента; при отсутствии/ошибке возвращает пустую строку. В live новой CMS LocalStorage и SessionStorage jwtToken отсутствовали, cookie и Bearer подтвердили GET /content-manager/content-types (200). Не создавать копию JWT в storage. В standalone config миграторов допустим cookie fallback при отсутствии core. Admin requests в extension — через window.__tm.api, Authorization: Bearer <token>, credentials: include; секреты не логировать. Node importer использует свой локальный credential, не browser core.

## CANONICAL — Relation Cleanup для Home page

`extension/tools/pusher/relationCleanup.js`, Launcher → Tools → pusher. Scope: Home page Draft, текущая RU/KK, только `home.product-slider` с mode=manual. Не пересоздаёт компонент, не публикует автоматически.

- Live-дефект: в Content Manager Relations видны актуальные Draft-связи, а detail/Public API могут включать старые Published-версии и дубли одного documentId. Подтверждено на RU «Новинки»: 41 Draft-строка (20 актуальных, 20 старых, 1 лишняя Published-версия), 40 Published товаров. Нативный disconnect с числовым ID старой версии принят сервером, но не удалил связь. Физическая причина в БД не установлена.
- GET /content-manager/single-types/api::home-page.home-page?status=draft&locale=<locale> → data.sections, реальные component id и products. Эталон: GET /content-manager/relations/home.product-slider/<componentId>/products?status=draft&locale=<locale>&pageSize=100&page=N → results/pagination; читать все страницы, проверять count/locale/ID/версии, fallback 97 при межстраничном дубле. Сохранять порядок по detail, не по порядку выдачи Relations. Сравнивать числовые id версий; documentId различает старый товар и дубль версии. Лишний Draft или неполный эталон блокирует запись.
- Preview показывает кандидатов, список удаляемых связей, выбор компонентов; пустой итог не выбран по умолчанию. Перечитывает snapshot и Relations перед write, блокирует изменение страницы/локали/несохранённую форму. Один PUT в тот же Single Type endpoint с полным sections: выбранные products: {set:[{id,documentId,locale}]}; прочие products/articles: {connect:[],disconnect:[]} по native Save contract, остальные свойства и component id сохранены. Не использовать disconnect для скрытых Published-связей.
- После PUT проверяет id и порядок компонентов, все остальные поля/компоненты, состав и порядок выбранных products, повторное чтение Relations. При несовпадении — verification_required, без автоматического rollback/повтора. Отчёт и backup в window.relationCleanupReport до reload. Перед ручным Publish перезагрузить карточку; проверить Public API: /api/home-page?locale=ru&status=published&populate[sections][on][home.product-slider][populate][products][fields][0]=name.
- Live: ручной Console-тест set сохранил 20 актуальных товаров в том же порядке и id компонента; после Publish Public API вернул 20. Launcher-обёртка проверена mock-тестами; отдельного подтверждения её полного live-запуска и KK нет. Не удалять другие Published-only связи по аналогии без проверки эталона и scope.

## CANONICAL — attributes without product check

Назначение проверки: найти все `attribute` в рабочей локали `ru`, у которых отсутствует relation `product`. Это ad hoc healthcheck; отдельный runtime parser для него не поддерживается, проверку можно быстро выполнять через Postman/internal Content Manager API.

Подтверждённый через Strapi Admin Network server-side filter:

```text
GET /content-manager/collection-types/api::attribute.attribute
?page=<N>
&pageSize=<N>
&sort=barcode:ASC
&filters[$and][0][product][name][$null]=true
&locale=ru
```

Практический workflow:
- использовать list endpoint с server-side filter, а не relation request для каждого attribute;
- пройти все result pages;
- для анализа достаточно `documentId` и `barcode`;
- если server-side filter перестал работать, сначала заново подтвердить internal request через Network, а не добавлять массовый relation-scan fallback.

Частые Public API paths:

```text
/api/products
/api/attributes
/api/categories
/api/brands
/api/promotions
/api/volumes
/api/shades
/api/home-page
```

## CANONICAL — Product attributes relation endpoint

Подтверждённый native relation endpoint:

```text
GET /content-manager/relations/api::product.product/<productDocumentId>/attributes?locale=ru&pageSize=<N>&page=<N>
```

Response содержит pagination и `results[]`; среди используемых полей подтверждены `id`, `documentId`, `name_web`, `publishedAt`, `updatedAt`, `locale`, `status`.

Практический navigator — `extension/ui-ux/relation/attribute.js` (scope: Product.attributes):
- Читает все relation pages, может переиспользовать соответствующий нативный GET, проверяет полноту/pagination/дубли, search по `barcode`, `name_web`, `documentId`, локальная пагинация и direct links в карточки Attribute. Native relation list сохраняется для управления связями (remove/reorder и несохранённый React form state); custom navigator показывает сохранённое API state.
- Детали читаются батчами по `documentId` и locale: `GET /content-manager/collection-types/api::attribute.attribute?page=1&pageSize=N&locale=ru&filters[documentId][$in][0]=...&populate[volume][fields][0]=name&populate[shade][fields][0]=name`. Проверять соответствие ожидаемых documentId, locale и pagination. Отображать barcode (fallback name_web/documentId), имена volume/shade и статус.
- Для цвета использовать target `item.shade.documentId`, не имя и не числовой ID. Собирать уникальные Shade IDs и читать `GET /content-manager/collection-types/api::shade.shade?page=1&pageSize=N&sort=id:ASC&locale=ru&filters[documentId][$in][0]=...&populate[hexes][fields][0]=hex`. Ответ `results[].hexes[].hex`; кэш по target documentId внутри загрузки locale. Недостающие/неполные targets — fallback detail GET (см. следующий раздел) с ограниченной параллельностью. При ошибке HEX оставить уже загруженные имена/статус, не подставлять цвет. Отменять чтение при смене записи. Цветовой образец через общий ColorSwatch перед именем shade. Не выгружать весь справочник для показа одной карточки. Пакетный list/populate и detail endpoints известны из миграционного workflow; конкретная комбинация filters для Shade navigator проверена в mock, не выдавать за новый live Network capture.

## CANONICAL — цвет выбранной relation Shade

`extension/ui-ux/relation/shade.js`: улучшение любой нативной выбранной relation к `api::shade.shade` независимо от исходной collection/field. Нативный dropdown поиска не менять и не загружать HEX для его результатов. Цвет показывать только после назначения связи; несколько HEX — сегменты общего ColorSwatch, без текста HEX. Пустые/невалидные HEX — обычное имя без образца.

Live Network подтверждён для ru Attribute:
```text
GET /content-manager/relations/api::attribute.attribute/shade?locale=ru&id=<attributeDocumentId>&pageSize=10&_q=<query>&page=1
GET /content-manager/collection-types/api::shade.shade/<shadeDocumentId>?locale=ru
```
Search response: `results[]` с `id,documentId,name,publishedAt,updatedAt,status`, `pagination`, но без HEX. Detail response: `data:{documentId,id,name,locale:null,hexes:[{id,hex:"#986168"}],...}` и meta. Shade может быть нелокализованным, но locale передаётся из контекста. У одинаковых имён Shade разные documentId; join по label недопустим.

DOM выбранной relation: `ol > li[aria-describedby]` с нативной кнопкой/ссылкой; её имя не содержит надёжного target ID. Реализация читает committed React fiber `memoizedProps.relation.model/documentId/params.locale` родительского RelationModalRenderer, проверяет точный model и documentId; если контракт React изменится — безопасно оставить нативный вид и диагностировать в DevTools. Это зависимость от внутренних React данных, не публичный API. Нативную кнопку не копировать/не заменять; ColorSwatch использует ::before. GET только для выбранных targets, dedup/cache по documentId+locale, TTL и ограниченная очередь параллельных запросов; при stale/SPA смене не рисовать цвет другой записи. Cleanup удаляет собственные маркеры/стили, observer и отменяет запросы. Первоначальный вариант с цветами пользователь проверил в CMS; последующий переход на общий ColorSwatch требует повторной визуальной проверки.

## CANONICAL — partial update attribute

Рабочий pattern:

```text
PUT /content-manager/collection-types/api::attribute.attribute/<documentId>?locale=ru
```

Body может быть partial, например:

```json
{"name_web":"<new value>"}
```

После write, если изменение должно быть опубликовано, одного успешного admin response недостаточно: нужна публикация и итоговая проверка опубликованного состояния подходящим API.

## CANONICAL — Product Save/Publish по Strapi Admin Network

Наблюдение из `network-recorder.json` (2026-10-30, одна карточка Product, локаль `ru`): штатные Save и Publish выполняются по следующим путям:

```text
PUT  /content-manager/collection-types/api::product.product/<productDocumentId>?locale=ru
POST /content-manager/collection-types/api::product.product/<productDocumentId>/actions/publish?locale=ru
```

При Save UI отправил **полный payload карточки**, в том числе `newFrom1C: true` и `active: false`; HTTP 200 вернул `data.status: "modified"` и `data.publishedAt: null`. Затем Publish UI снова отправил **полный payload**, включая те же boolean; HTTP 200 вернул `data.status: "published"` и ненулевой `data.publishedAt`. Это подтверждает штатную последовательность **Save → Publish**, но не доказывает, что **один** `POST actions/publish` с `{"newFrom1C":true}` или `{"active":false}` безопасно изменяет scalar field и публикует его без отдельного PUT. Такие минимальные payload были лишь предложены в одноразовых Console-скриптах, production-результат не подтверждён. Перед массовым использованием провести пилот с GET verify и при необходимости вернуться к подтверждённой последовательности.

Не путать с отдельно подтверждённым для category sync минимальным `actions/publish` с `categories.connect` — его успех нельзя автоматически обобщать на scalar fields. При массовой записи не отправлять сохранённый ранее полный объект Product без проверки: это создаёт риск перезаписать актуальные fields/relations. URL и контракт всегда повторно сверять по live Network при изменении версии Strapi.

---

## CANONICAL — создание локализованных записей справочника (Product Form)

- Live Network от 2026-11-27 подтвердил для `api::product-form.product-form` прямой Publish новой RU и создание KK локали того же документа. Вход: CSV без заголовка, три колонки в порядке RU title, общий code, KK title. Code — английский snake_case, идентичен в обеих локалях; title локализован. В форме также есть `sortOrder` с default 0.
- Создать RU: `POST /content-manager/collection-types/api::product-form.product-form/actions/publish?locale=ru`, body `{"sortOrder":0,"title":"CC-крем","code":"cc_cream"}`. HTTP 200, `data.documentId` и опубликованная версия `data.locale=ru, publishedAt`; draft numeric ID отличается. Не создавать KK независимым POST без documentId.
- Проверить отсутствие KK: `GET /content-manager/collection-types/api::product-form.product-form/<documentId>?locale=kk` — подтверждён HTTP 200 с `data:{}`, RU присутствует в meta.availableLocales. Создать KK: `POST /content-manager/collection-types/api::product-form.product-form/<documentId>/actions/publish?locale=kk`, body `{sortOrder:0,code:<тот же code>,title:<KK title>}`. HTTP 200 с тем же documentId, locale=kk, publishedAt. Save до прямого Publish не требуется. После KK RU updatedAt может измениться: сравнивать бизнес-поля, не timestamps.
- Безопасный импорт из CSV: проверить уникальность code и titles в каждой локали, прочитать все страницы RU/KK Draft, сопоставить по code/title и documentId; создать только missing RU+KK или недостающую KK для точной существующей RU. Совпавшие пары проверять без write; конфликты code/title, разные documentId, только KK, неопубликованные/несовпадающие существующие записи — review, не перезаписывать. Для новой пары sortOrder=0, при создании недостающей KK сохранять текущий sortOrder RU. После каждого Publish проверить Draft/Published (title/code/sortOrder/documentId/locale), после KK проверить сохранность RU. Один пилот → подтверждение → последовательные записи с паузой; неопределённый write не ретраить; остановка и CSV result. Повторный запуск заново читает CMS.
- Прямые POST/GET контракты подтверждены ручным Network для Product Form. Одноразовый browser JS импорта из config проверялся на mock; массовый live импорт именно этим JS в данном чате не подтверждён. Для других справочников сначала проверить live schema/unique/localization/Network, не считать этот контракт универсальным. Одноразовый JS не зарегистрирован как tool.

## CANONICAL — создание отсутствующей KK Ingredient из CSV

- `api::ingredient.ingredient`: вход CSV documentId,title (вторая колонка — уже согласованный KK перевод). Для списка missing полностью читать RU/KK Draft, сравнивать documentId; существующий KK Draft не missing. Не создавать новые независимые документы.
- Live Network 2026-12-02: переход в отсутствующую KK → GET `/content-manager/collection-types/api::ingredient.ingredient/<documentId>?locale=kk` возвращает HTTP 200, data:{} и RU в meta.availableLocales. Native Fill from another locale читает GET той же записи с locale=ru; отдельного fill endpoint в записи Network нет. Publish непосредственно создаёт KK: POST `/content-manager/collection-types/api::ingredient.ingredient/<documentId>/actions/publish?locale=kk`, flat body `{code:<RU>,title:<KK перевод>,inci_name:<RU>,sortOrder:<RU>,localizations:[]}`. HTTP 200 возвращает тот же documentId, locale=kk и publishedAt. Не копировать системные поля или timestamps.
- Dry-run/count, уникальные ID, непустые переводы, skip существующих KK, повторная проверка перед write, один контрольный Publish и подтверждение, последовательные writes; после каждого читать четыре версии и сверять RU business fields, KK Draft/Published. RU updatedAt и derived status могут изменяться при создании локали; это не бизнес-поля. Не ретраить неопределённый POST. CSV results и pending диагностика. Одноразовый Console-скрипт в registry не добавлен; нативный API подтверждён Network, нормализация справочников подтверждена последующими результатами Product Sync, но отдельного полного отчёта именно этого скрипта нет.
- Missing target в Product Sync исправлять созданием/публикацией соответствующей локали справочника (Ingredient, Fragrance Group, Product Form, Fragrance Concentration и другие согласно отчёту). Не угадывать их схемы по Ingredient.

## CANONICAL — диагностика перекрёстной локали Product.attributes

- Native relation API может вернуть одновременно KK и RU numeric ID одного Attribute documentId в KK Product, либо только RU link. DocumentId совпадает, physical ID и locale различны; это не два разных Attribute. Подтверждено GET в CMS, физическая причина в базе/сервере не установлена. Проверять обе локали и статусы, обратную Attribute.product, не делать вывод из одного UI count. Отдельный disconnect или удаление inverse link может не убрать аномалию, даже после Save/Publish HTTP 200.
- Live подтверждён обход: для Product с **единственной известной некорректной RU-связью** в KK Draft, сохранить снимки RU/KK, проверить точные numeric ID/documentId/locale и pagination.total=1, затем PUT `/content-manager/collection-types/api::product.product/<documentId>?locale=kk` с flat body `{"attributes":{"set":[]}}`. Проверить GET relations обеих локалей после Save; затем reload, проверить и Publish KK, повторно сверить Draft/Published. В диагностике очистка вернула пустые RU/KK списки после предыдущих ручных операций; нельзя обещать отсутствие воздействия на RU. Восстановить необходимые корректные RU/KK links из проверенного источника и выполнить повторный Sync. Live исправление двух аномалий и дальнейшая успешная синхронизация подтверждены.
- **set:[] полностью заменяет набор связей**, не удаляет один дубликат. При наличии корректных links не выполнять этот payload без отдельно согласованного плана сохранения/восстановления. Не disconnect по общему documentId вслепую, не удалять Attribute entity, не автоматизировать destructive repair в sync/products.js. При повторном появлении после Publish или непредвиденной потере связей остановить writes и передать backend диагностику (четыре версии, relation endpoints, Network payload/response). Причина возникновения неизвестна.

## CANONICAL — Brand Filter Profile и локализация связей

Коллекция «Профили фильтров брендов МП»: api::brand-filter-profile.brand-filter-profile, localized, Draft & Publish. Схема и RU Draft/Published sample получены через service/schema.js 2026-12-15. Поля: title (required string), key (required unique string), description (text), filters_app (localized Dynamic Zone), brends_filters (oneToMany → api::brand.brand, mappedBy filter_profile_app). Обратное Brand.filter_profile_app — manyToOne → Profile, inversedBy brends_filters; Brand также локализован. Сохранять точное написание brends_filters.

- filters_app: category-filters.price-filter (type=priceFilter, subtype minPriceRange/maxPriceRange/selectedMinPrice/selectedMaxPrice, value — common.common-price с amount/currency/denominator; name нет); category-filters.dropdown-filter-app (key, name, type=dropdownFilter, repeatable items из boolean-filter-app); category-filters.boolean-filter-app (key, name, type=booleanFilter/saleFilter/stockFilter, subtype=checkbox/toggle, isSelected, enabled). Переводить только title, description и name обоих уровней; технические key/type/числовые значения не переводить.
- Нормализация brends_filters RU → KK: источник — сохранённый RU Draft, цель — существующий KK Draft того же Profile documentId. GET /content-manager/collection-types/<uid>/<documentId>?locale=<ru|kk>&status=draft; response.data, documentId/locale/publishedAt=null, inline brends_filters.count. Полный GET /content-manager/relations/api::brand-filter-profile.brand-filter-profile/<documentId>/brends_filters?locale=<ru|kk>&status=draft&page=N&pageSize=100; проверять count/total, пагинацию, уникальность documentId и locale. Сравнение по documentId, numeric ID для connect брать только из актуального Brand KK Draft. Существующие связи сохранять; extra только в отчёт, disconnect лишь по запросу. Missing KK Profile/Brand — не создавать; проверить обратную связь Brand.filter_profile_app, не перепривязывать бренд другого профиля автоматически. При неясной cardinality/locale или неоднозначном owner — блокировать запись до диагностики.
- Одноразовая синхронизация: полный аудит всех RU profiles, CSV и явное подтверждение; повторное чтение перед записью, последовательные PUT, проверка KK и неизменности RU, остановка при ошибке. Предложенный payload: PUT /content-manager/collection-types/api::brand-filter-profile.brand-filter-profile/<documentId>?locale=kk, flat body {brends_filters:{connect:[{id,documentId,locale:'kk',isTemporary:true}],disconnect:[]}}. Остальные поля не отправлять. Это адаптация подтверждённых Admin relation contracts, не подтверждённый live-write именно этой связи; перед массовой записью контрольный Save/Verify, учитывать обратную связь и возможное влияние на владельца. Автопубликации нет; Publish — отдельно по запросу, с проверкой обеих версий и связей. Разовый аудит показал план добавления, успешная запись/Publish не подтверждены. Не хранить результаты отдельных запусков как актуальное состояние каталога.

# 4. CANONICAL workflows

## Fragrance concentration classification

**Статус:** CANONICAL  
**Подтверждено:** production-аудитом 2026-09-21.

Задача: определить и заполнить single relation `fragrance_concentration` у active products.

Рабочая последовательность:

```text
выгрузка всех active products
→ классификация
→ REVIEW/SKIP для неоднозначных случаев
→ dry-run и counters
→ controlled batch write
→ Save/Publish
→ повторная Public API проверка
```

Основной источник классификации — `name1 + name2` из Content Manager. `name` используется как точный identifier/1C и при необходимости для внешней проверки; `detail_text` — supporting source.

Подтверждённые правила:
- если состав набора содержит несколько разных концентраций → relation не ставить, `SKIP`;
- generic marketing text не переопределяет явное controlled значение;
- `Extrait` при `name2 = Духи` → `scent`;
- solid perfume / stick / roll-on без подходящего controlled value → `SKIP`;
- care-категория сама по себе не означает skip;
- явные `Perfume Hair Mist`, `Body Mist`, `Hair & Body Mist` классифицируются;
- функциональные care-mists без парфюмерной концентрации остаются без relation.

Подтверждённый dictionary:

| key | id | documentId |
|---|---:|---|
| body-mist | 13 | `o5uklspqv5k0vkghhv756ags` |
| cologne | 5 | `c2v89b89xmedz5vflmk7tg8b` |
| edp | 3 | `y5e4mc0nbx19hptxnxcf3laa` |
| edt | 1 | `rq00sekjvuvzltyshq961vhd` |
| hair-perfume | 11 | `e6bixcx64d8446l62lm2tvmo` |
| parfum | 7 | `kzx3adlugfakw9lpuye60bnh` |
| scent | 9 | `bg9gg4frh9gvqzalza9ax0z5` |

Production result 2026-09-21:

```text
active products total: 13441
relation assigned: 2259
MATCH: 2259
POSSIBLE_WRONG: 0
MISSING: 0
REVIEW: 0
SKIP: 8
NOT_APPLICABLE: 11174
```


## CANONICAL — product filter enrichment workflow

Подтверждено на production `shade_groups` 2026-10-02.

```text
определить target field / relation / dictionary / source
→ полный dataset через Content Manager
→ field-specific classification
→ union на Product
→ dry-run → PILOT
→ additive partial write только target field
→ verify → Publish → verify
→ batches + result CSV
```

Правила: все pages/relations читать полностью; relation сравнивать по `documentId`, numeric CM `id` получать динамически; terminal states задаются семантикой конкретного field, не переносятся автоматически между workflows; `review` одного источника/свойства не блокирует уверенные значения других; existing relations сохранять и добавлять только missing; `disconnect` без отдельного требования не использовать; modified/draft сам по себе не blocker в текущей single-user среде; write не должен дублировать остальные поля карточки; rerun idempotent; фактический Network выше сохранённого примера.

HISTORICAL `shade_groups`: makeup/`ru`, attribute-level dataset. Классификация: informative `shadeName` → `shadeHex` → secondary `color_variant1C/color_info` → product context. Nude только nude; clear только explicit transparent; multicolor может иметь несколько groups; недостаточно данных → `review`.

Production V4: 10739 rows / 2584 products; 10219 assigned rows, 433 `[]`, 87 review; 2168 products with known groups, 352 not applicable, 64 review-only, 8 partial-review. V4 добавил 270 relations для 144 products; 0 errors/drafts/unexpected extras. Эти counts исторические, при новом run пересчитывать.

## CANONICAL — `product_features` semantics

`product_features` — multi-relation для товарных характеристик макияжа. Подтверждённый controlled dictionary:

```text
waterproof
curling
lengthening
contact_lens_wearers
volumizing
hypoallergenic
```

Финальная классификация каждого Product допускает только три состояния:

```text
assigned
not_applicable
review
```

`[]` допустим только как временный unresolved во время анализа и не является финальным статусом для `product_features`.

Категория помогает оценивать применимость, но не является whitelist: значение можно назначать товару из другой makeup-категории, если свойство явно подтверждено. Не использовать механический keyword mapping: `volume` как объём упаковки ≠ `volumizing`; «стойкий» ≠ `waterproof`; «для чувствительных глаз»/«офтальмологически протестировано» ≠ автоматически `hypoallergenic`. При недостатке локального Product-контекста использовать web-проверку, предпочтительно официальный источник бренда/товара, и не усиливать claim сверх источника.

Один Product может получить несколько значений. Наличие спорного свойства не блокирует уверенные значения других. Write идёт через общий filter-enrichment workflow: additive connect только missing relations, только target field, затем publish и verify; `disconnect` без отдельного требования не использовать.

## Normalize `attributes.name_web`

**Статус:** CANONICAL  
**Подтверждено:** полный production run 2026-09-11.

Правило:

```text
нет shade и volume → barcode
только volume       → barcode + " - " + volume.name
только shade        → barcode + " - " + shade.name
есть shade + volume → barcode
```

`active` и product relation не являются условиями этого normalizer.

Рабочий write:

```text
PUT /content-manager/collection-types/api::attribute.attribute/<documentId>?locale=ru
{"name_web":"<new value>"}
```

После write проверять итоговые значения. `name_web` используется как читаемый label offer/attribute в relations и navigator.

## Bitrix hidden category «Товары для каспи»

**Статус:** CANONICAL для повторного извлечения списка из Bitrix.

Bitrix Admin:

```text
IBLOCK_ID=1
SECTION_ID=2347
find_section_section=2347
```

URL pattern:

```text
/bitrix/admin/iblock_element_admin.php?IBLOCK_ID=1&type=catalog&lang=ru&find_section_section=2347&SECTION_ID=2347&apply_filter=Y
```

Mapping key — `bitrix_id`.

Критично: pagination — `PAGEN_1`; рабочий scraper должен явно проходить все `PAGEN_1=1..N`. Первый вариант, который не проходил все страницы, дал неполный список.

`bitrix_id=0` исключать.

Public API не показывает draft/unpublished, поэтому missing records при необходимости дополнительно проверять через Content Manager.


## Daily report in Notion

**Статус:** CANONICAL.

Путь:

```text
MonAmie → Менеджер интернет-магазина → Отчет
```

Properties:

```text
Дата
Задача
Менеджер
Переработки
```

Одна submission на дату/менеджера. Несколько задач — отдельные короткие строки в `Задача`; при API-записи использовался `<br>`. `Переработки` пусто без явных данных.

## CANONICAL — сводный отчет по задачам

Источник — Google Sheet `Отчет по функционалу МП`.

Рабочая схема:

```text
manager draft sheets → анализ и дедупликация → нормализация формулировок → Отчет задачи
```

Финальный лист — `Отчет задачи`. Draft-листы используются как источники и не являются итоговым отчетом.

Колонки финального листа:

```text
№
Задача
Статус
Срок исполнения
Комментарий
```

Подтверждённые значения статуса:

```text
выполнены
поставлены, в работе
поставлены, не приняты в работу
перспективные (не поставлены)
```

При консолидации близкие пункты дедуплицировать; существующую задачу лучше дополнить новым фактом, чем создавать дубль. Технические детали оставлять только если без них теряется смысл. Основной фокус финального отчета — незавершённые задачи.

---

# 5. Product/UI domain knowledge

## Product sections field map

Подтверждённая логическая группировка Product card:

`Фильтры`:

```text
is_hypoallergenic
effect
fragrance_group
fragrance_concentration
skin_types
hair_types
product_effects
product_form
spf_value
usage_time
ingredients
product_segment
age_group
shade_groups
release_form
finish
coverage
product_features
```

Смысловые группы внутри вкладки `Фильтры` идут в порядке:

```text
Парфюмерия:
fragrance_group
fragrance_concentration

Макияж:
shade_groups
release_form
finish
coverage
product_features

Уход за кожей:
usage_time
age_group
product_segment
ingredients

Уход за волосами:
hair_types
is_hypoallergenic

Другое:
все остальные FILTER_FIELDS, которые не назначены в группы выше
```

`Другое` всегда последняя группа. Такой fallback должен быть динамическим: новое filter-поле, пока его явно не разнесли, автоматически попадает в `Другое`.

`Системное`:

```text
relatedProductsSlider
seo_description
seo_name
key
code_1c
bitrix_id
xml_id
code
sort
shareUrl
```

Остальное — `Контент`. Основной identifier поля — реальный API `name`; label/hint только fallback. UI logic должна работать с существующими React fields, не создавать их копии.

## CANONICAL — makeup filter dictionaries

`release_form` controlled values, подтверждённые в enrichment 2026-10-05:

| key | label |
|---|---|
| `baked` | Запеченая |
| `gel` | Гелевая |
| `cream` | Кремовая |
| `stick` | Стик |
| `cushion` | Кушон |
| `loose` | Рассыпчатая |
| `liquid` | Жидкая |
| `pearls` | В шариках |
| `marker` | Маркер |
| `pressed` | Прессованная |
| `pencil` | Карандаш |

Для `release_form` source semantics — Product context; attribute-level данные не являются обязательным источником классификации.

`finish` controlled values:

| key | label |
|---|---|
| `matte` | Матовый |
| `glossy` | Глянцевый |
| `metallic` | Металлический |
| `satin` | Сатиновый |
| `radiant` | Сияющий |
| `velvet` | Бархатистый |
| `glitter` | Глиттер |
| `shimmer` | Шиммер |

Для неоднозначных `finish` допустима внешняя проверка конкретного товара; назначение выполняется через общий безопасный filter-enrichment workflow.

### CANONICAL — Product / Attribute card layout + sections

`extension/ui-ux/collection/product.js` — вкладки Контент / Фильтры / Системное и смысловые заголовки групп; `extension/ui-ux/collection/attribute.js` — Контент / AR / Маркетинг / Системное. Обе используют общий Tabs из core/design.js; стабильные DOM markers `data-tm-product-sections="true"`, `data-tm-attribute-sections="true"`, `data-tm-<prefix>-section-tab`, `data-tm-<prefix>-section-hidden` — контракт с layout tool; имена файлов/manifest IDs не должны менять эти маркеры без согласованной миграции. Фактический mapping полей смотреть в live source.

Нативные React fields не перемещать между DOM-контейнерами: это конфликтует с внутренним SPA/focus Strapi. Для временного визуального порядка групп Product допустим CSS `order` на существующих top-level rows (без reparent). Затем `extension/tools/service/layout.js` переносит текущий порядок в штатный `layouts.edit`.

Штатный порядок карточки хранится в Content Manager configuration:
```text
GET/PUT /content-manager/content-types/<uid>/configuration
uid = api::product.product | api::attribute.attribute
```

Source of truth для физического порядка — `layouts.edit`. Layout tool запускать из обычной карточки Product/Attribute (не create/configurations) после ручной настройки нативного layout и визуальных разделов. Читает все вкладки через стабильные markers; для Product.Фильтры учитывает `data-tm-product-filter-group-order`. Сопоставляет все поля, сохраняет исходный size, проверяет полноту/уникальность и сумму size каждой строки ≤12, показывает dry-run/diff. После подтверждения повторно GET configuration и проверяет отсутствие изменений, PUT штатного payload (только изменение смысла `layouts.edit`, сохранение settings, layouts.list и metadata с необходимой sanitization), GET verify. После успешной синхронизации перезагрузить карточку; не переставлять React fields в DOM. Синхронизация расширена на обе коллекции, но новый PUT подтверждать фактическим запуском/Network, не считать статический review доказательством записи.

## Styles service UI origin semantics

**Статус:** CANONICAL.

Для design snapshot страницы `extension/tools/service/styles.js` делит UI на три происхождения:

- `native` — нативный Strapi без наших маркеров;
- `modified` — нативный DOM-узел, изменённый extension; обычные `data-tm-*` / `tm-*` на самом элементе означают modified;
- `custom` — UI, созданный extension; root помечается `data-tm-created="<extension-id>"`, его собственные потомки считаются custom.

Если нативный Strapi-узел перемещён внутрь custom-контейнера, ставить на сам узел `data-tm-modified="<extension-id>"`: этот marker создаёт native/modified boundary и не даёт считать перемещённый React element custom. Нативные React elements перемещать, не копировать.

---

# 6. Localization and translation

Для `ru/kk` различать:
- localization самого field;
- localization relation field;
- localization target entity.

## CANONICAL — translator prompts

`promts/translator/full.md` — полный source of truth для production RU → KK translation rules. Он хранит подробные правила, глоссарий, приоритеты и самопроверку без искусственного ограничения длины.

`promts/translator/compressed.md` — предназначен для поведенчески эквивалентной версии правил для ChatGPT Project Instructions с лимитом 8000 символов. Сжатие убирает объяснения и примеры, а не правила или приоритеты. После обновления full.md 2026-12-15 compressed.md не синхронизирован: в live-файле старые соответствия помады, роскошного, интенсивного и звучания аромата. До сверки не считать эквивалентным. CMS Translator использует только full.md.

`promts/translator/extractor.md` — отдельный audit prompt: анализирует review-таблицы/историю, агрегирует evidence и предлагает только подтверждённые ADD/STRENGTHEN изменения перед merge. Самостоятельно production-терминологию не меняет.

Общий промпт предусматривает режимы `EMPTY`, `PLAIN_TEXT`, `HTML`, `IMAGE`. CMS Translator работает только с текстовыми полями и HTML, не передаёт изображения и не подключает инструменты.

Устойчивые принципы:
- пустой/whitespace-only input не требует пояснений;
- если русского переводимого текста нет, вход сохраняется;
- бренды, product/collection/technology names, латиница, SKU, URL, единицы и технические конструкции защищаются;
- в HTML переводится только разрешённый текст; structure/tags/attributes/CSS/classes/links сохраняются;
- конкретные ингредиенты/ноты нельзя подменять похожими и нельзя примирять противоречащие исходные данные внешним знанием;
- для парфюмерии закреплено: `туалетная вода → иіссу`, `духи → әтір`, `парфюм → парфюм` (включая описательный контекст), `парфюмированная вода → парфюмделген су`, `парфюмерная вода → парфюмерлік су`;
- уровни пирамиды: `верхние → жоғарғы`, `сердечные/средние → жүрек`, `базовые/нижние → базалық`; плоский список нот нельзя самостоятельно превращать в пирамиду;
- повторно подтверждённые review-правила включают `свежесть → балғындық`, perfume `пряный/пикантный характер → татымды`, perfume `кожа → былғары`, `имбирь → зімбір`, `мята → жалбыз`; кедр не подменяется другим хвойным деревом; `парфюмер-создатель → хош иістерін жасаушы парфюмер`; `точечное нанесение → терінің қалаған жеріне дәл жағу`.


- Словарь 2026-12-15 (61 строка, 59 уникальных соответствий) интегрирован в full.md, коммиты b0b696d и 4c09e1b. При явном обновлении утверждённого словаря заменять конфликтующие правила, примеры и самопроверку, а не дописывать параллельные варианты. Помада → далап; роскошный → сәнді; интенсивный → қарқынды (насыщенный → қанық); звучание аромата → хош иістің сипаты (раскрытие → хош иістің ашылуы); послевкусие аромата → кейінгі әсер; ольфакторная семья → жұпар иістер тобы. Остальные соответствия брать из live full.md. Проверка терминов в файле выполнена, сравнительная языковая оценка всех новых терминов через API не подтверждена.
- Стиль: естественный казахский носителя с экспертизой beauty, без калек и канцеляризмов; короткие поля лаконичны без потери смысла, описания плавные и экспертные. Бьюти-заимствования грамматически адаптировать (пэдтер, топпері, шиммерлі); оригинальные бренды/линейки/INCI (VIVIENNE SABÓ, Sodium DNA, Oligopeptide-1) не менять. Конкретные правила выше общих.

## CANONICAL — CMS Translator (RU → KK)

`extension/features/common/translator.js`, manifest features, DOM ID `features/common/translator`, общие `window.__tm.dom/design/api`. Отдельный core/userscript не нужен. Не путать с catalog/translateCheck (read-only аудит). Прямой browser → OpenAI принят как временное решение без n8n/прокси; при масштабировании пересмотреть секреты и централизованный контроль.

- Конфигурация в начале модуля: отдельные UID-константы PRODUCT, PROFILE, COUNTRY; FIELDS связывает UID с массивом технических имён полей; FIELD_KINDS задаёт тип по имени поля (detail_text → editor, description → textarea, иначе input). COMPONENT_NAME — точный шаблон путей name в filters_app и вложенных items с числовыми индексами. context() выбирает UID из URL; fieldNames() добавляет динамические пути только для PROFILE; field() ищет внутри main точное совпадение HTML name и нужный тип контрола, требует ровно один контрол и label. Для editor — уникальный hint с именем поля, label, CodeMirror и toggle. Одинаковые имена в разных коллекциях допустимы; неоднозначные контролы в одной карточке пропускаются. UID не является endpoint. При добавлении поля учитывать тип, source и DOM; FIELD_KINDS глобален по имени, не по UID. Конфигурация обычными const-объектами/массивами без Object.freeze; fieldNames копирует массив перед дополнением. OPENAI_CONFIG, CACHE_BREAKPOINT и QUEUE_CONFIG централизуют параметры запроса, кеша и очереди; buildRequest() добавляет prompt/source к OPENAI_CONFIG. Рефакторинг проверен по live source и синтаксису, без отдельного live CMS теста.
- Scope: существующая KK Draft (status=draft или отсутствует) только у Product, Brand Filter Profile и Brand Country; не create/configuration и не Published. Product: name1, name2, detail_text; api::brand-filter-profile.brand-filter-profile: title, description, filters_app.<index>.name и filters_app.<index>.items.<index>.name. api::brand-country.brand-country: только title (string, localized), code и sortOrder не затрагивать. Явный UID/fields allowlist; не переводить key, type, другие поля и отношения. Кнопка Earth Mini 20px справа от поля, у Markdown после Preview/Markdown toggle, textarea — сверху справа, input grid сужает поле; нативный DOM не клонируется. Общий dom scheduler, SPA cleanup, проверка DOM-ссылок, отдельный lock по URL+field path; read-only/активный запрос отключают кнопку. Нет Translate All, автоматического Save/Publish или создания KK. Один общий модуль на все три коллекции, единая авторизация, promptPromise, warm state и очередь.
- Source: `GET /content-manager/collection-types/<uid>/<documentId>?locale=ru&status=draft` через core/api. Проверить response.data, тот же documentId, locale=ru, publishedAt=null, наличие строкового поля или однозначно сопоставленного компонента. RU null/empty/whitespace → toast, без вызова OpenAI. KK target строго пустая строка (даже пробелы считаются заполненным полем): toast «Перед переводом очистите поле». Проверки target, URL, identity, readOnly до запроса и перед вставкой; при заполнении/смене карточки во время работы результат не вставлять. Исходник из сохранённого RU Draft, не несохранённой RU формы.
- Обычные input (name1/name2, title, component name): native HTMLInputElement.value setter + bubbling input event; переводы строк с соседними пробелами сворачиваются в пробел, trim, затем проверка совпадения. Live Console показала, что нативный input удаляет newline, вызывая ложную ошибку сравнения. description: native HTMLTextAreaElement.value setter + bubbling input, сохранять переносы, CRLF → LF; detail_text: field hint + CodeMirror wrapper, `.CodeMirror.getValue/setValue/getOption('readOnly')`, CRLF normalization при сравнении; не подменять DOM редактора. Strapi 5.20.0 Markdown editor передаёт CodeMirror change в React. HTML теги сравниваются строково в том же порядке; изменённый тег/атрибут или пустой ответ блокирует вставку. Это структурная, не языковая защита; даже разрешённый промптом перевод атрибутов может быть отклонён валидатором. Менеджер проверяет результат и вручную Save/Publish.
- Dynamic Zone: имена контролов выбираются только по шаблону filters_app.<index>.name или filters_app.<index>.items.<index>.name. Index определяет расположение поля в KK DOM, но не индекс RU. Читать sibling key и role=combobox с name=<path>.type в текущей KK форме; проверять единственность и допустимые типы. В RU filters_app искать ровно один элемент с тем же key и проверять type и __component; для items повторить поиск внутри соответствующего dropdown. Не сопоставлять по numeric ID компонентов разных локалей или позиции. Пустой/дублирующий key, несовпадение типа, отсутствующий компонент/текст → ошибка без запроса OpenAI. Проверять identity вместе с URL и DOM target до отправки и вставки, не записывать результат в изменившийся компонент. Mock проверил смену порядка и вложенные items; реальная KK форма, selectors type/textarea и вставка в компоненты требуют live-проверки. Схема и RU sample подтверждены service/schema.js; отсутствие KK в конкретном снимке не доказывает текущее отсутствие локализаций.
- Auth: отдельный native dialog Translator Authorization. Ключ вводит сотрудник; после завершённого ответа OpenAI сохраняется в localStorage `tm-translator-openai-key`, до этого candidate в памяти. 401 удаляет отклонённый ключ, 429 и другие ошибки не требуют нового. Не логировать ключ/Authorization, не помещать секрет в GitHub, prompt, context, CSV. Прямой клиентский ключ доступен JS/DevTools, может быть скопирован за пределы корпоративной сети; закрытая CMS не защищает OpenAI credential. Для постоянного решения серверная авторизация/прокси; минимум прав, индивидуальные отзываемые ключи, срок/бюджет, IP allowlist при подтверждённой доступности.
- OpenAI и raw GitHub — прямой fetch credentials:omit, redirect:error; Strapi JWT не передаётся. Chrome Console и рабочий Translator подтвердили CORS. Prompt timeout 30s, API timeout 120s.
- Prompt loader: один ленивый promise на runtime вкладки, `https://raw.githubusercontent.com/mbtema/strapi/<commit>/promts/translator/full.md`, commit из `data-tm-extensions-commit`, 40 hex. При ошибке promise сбрасывается. После изменения full.md в main каждый менеджер выполняет forceUpdate()/Updater; простой reload не гарантирует новый snapshot. Следующий перевод использует новый prompt, менять OpenAI UI, key или cache key не нужно. Не менять loader ради обновления инструкции.

### Подтверждённый OpenAI payload

`POST https://api.openai.com/v1/responses`, Authorization: Bearer <key>, Content-Type: application/json. Независимые запросы без previous_response_id, tools, stream, background. Модель/рассуждения задаёт JS, не ключ; service_tier не указан (наследуется настройка проекта).

```js
{
  model: "gpt-6-luna",
  store: false,
  reasoning: { effort: "low" },
  text: { verbosity: "low" },
  prompt_cache_key: "monamie-translator",
  prompt_cache_options: { mode: "explicit" },
  input: [
    { role: "developer", content: [{
      type: "input_text",
      text: fullPrompt,
      prompt_cache_breakpoint: { mode: "explicit" }
    }] },
    { role: "user", content: source }
  ]
}
```

Проверка response.ok, data.status=completed, !data.error, output array. Собирать только output[type=message].content[type=output_text].text, не reasoning items; затем structural validation и вставка. usage логируется через console.info('[translator]', field, data.usage). store:false не сохраняет response для последующего retrieval, но не означает Zero Data Retention и не отключает usage analytics/cache.

### CANONICAL — кеширование и очередь

- OpenAI кеширует совпадающий prefix до breakpoint: стабильный developer input первым, изменяемый RU user input после границы. Полный prompt отправляется каждый раз (не cache ID), переменный текст не записывается в кеш. Одна граница в конце full.md: новая инструкция не использует старый кеш даже с тем же prompt_cache_key. Cache hit не гарантирован, вывод генерируется заново. Не заменять developer input на top-level instructions без проверки cache contract.
- Для Luna минимальный cacheable prefix 1024 visible input tokens, default TTL 30m — минимальная длительность, не точный срок удаления. TTL 12h поддерживается по актуальной документации Responses, дороже запись, чтение по тому же тарифу; проверять доступность и экономику. Пока оставлять 30m. Локальный warm window 25 мин после записи, 1 мин при cache hit в холодном состоянии; эвристика очереди, не серверный TTL. Cold: 1 in-flight; warm для того же ключа: максимум 3 in-flight на вкладку. Не глобальный limiter для менеджеров. 429 или отсутствие hit сбрасывает warm.
- Live прежний full.md: write 8471 токен, повторные запросы cached_tokens=8471/cache_write_tokens=0. После обновления словаря прирост aggregate write +9320 согласуется с новой границей, но точный размер актуального prompt подтверждать отдельным usage или input token count, не агрегатом. Исторический срез 15.12.2026: 318521 read / 348145 input = 91,5%, read/write=12,08. Это подтверждение подхода, не текущие метрики.
- local promptPromise и серверный кеш различны. Кеш экономит деньги и время, но не TPM. Auth header не часть оплачиваемого prompt. Cache miss: сверить модель, snapshot, breakpoint, cache key, TTL, usage.

### CANONICAL — 429 и диагностика

429 может означать токенный/запросный rate limit или бюджет/кредиты; проверять error.code/message и Limits/Billing, не заменять ключ без 401. Код читает Retry-After-Ms, Retry-After (секунды/HTTP-date), затем интервалы try again in / retry after / retry in в message; при отсутствии данных локальная пауза 30 мин (не обещание восстановления). Billing codes сверять с live handleRateLimit и response; не считать любой 429 rate_limit_exceeded. Browser CORS может скрыть Retry-After headers, DevTools видит больше, чем fetch. Пауза `tm-translator-rate-limit:gpt-6-luna` в localStorage до until, проверяется до source read и перед send, queued jobs не отправляются; in-flight могут завершиться. Автоповторов нет. После подтверждённого увеличения лимита/пополнения допустимо удалить этот storage key и перезагрузить вкладку (очистить in-memory pause); не обходить действующий лимит.

HISTORICAL 15.12.2026: Free tier дал две 429 по токенам (Analytics API Errors 06:05/06:09 UTC). Header limit=100000 tokens, remaining=4514, Retry-After≈106791s; не выводить конкретный дневной/месячный bucket без error body. После покупки кредитов и перехода Build пользователь подтвердил корректную работу. UI тогда показывал Build 2M TPM/5000 RPM. Текущая документация Luna уже указывает Free как неподдерживаемый; не переносить исторические UI-лимиты и остатки средств как актуальные. Диагностика: 429 → Network response/headers → Analytics errors/rate limits → project/organization Limits и Billing; вставка → Console/Strapi DOM. Mock не равно live; подтверждены исправление newline, CodeMirror и работа после перехода Build, не все крайние сценарии.

## CANONICAL — OpenAI API: модель, параметры, стоимость

Срез официальных документов 15.12.2026; перед изменениями повторно проверять:
- [GPT-6 Luna](https://developers.openai.com/api/docs/models/gpt-6-luna): эффективная модель для повторяемых массовых задач, context 1 050 000, max output 128 000, cutoff 18.05.2026; text input/output, image input only, нет audio/video. Responses и Chat Completions; Batch — async транспорт (REST `/v1/batches`, не обычный перевод на /v1/batch). Нет fine-tuning. Streaming, structured outputs, function calling; Chat Completions function calling только reasoning_effort=none. Responses поддерживает встроенные tools, но Translator их не использует; генерация изображения через отдельный tool/model, не прямой image output Luna.
- [Reasoning](https://developers.openai.com/api/docs/guides/reasoning): effort none/low/medium(default)/high/xhigh/max. low не отрезает инструкцию; больший effort может улучшить сложный контекст, но не гарантирует качество, может увеличить latency и оплачиваемые output reasoning tokens. Verbosity — подробность, не глубина рассуждений. Текущий low/low не менять без команды. EXPERIMENT: сравнить low/medium/high на одинаковых RU текстах, full.md и service tier; глоссарий, грамматика, пропуски/добавления, Latin/HTML, output/reasoning tokens, latency, cost. Новый effort не утверждён.
- [Pricing](https://developers.openai.com/api/docs/pricing): Standard USD/1M токенов Luna: ordinary input 0,10; cached 0,01; write 30m 0,125; write 12h 0,25; output 0,50 (включая reasoning). Для input >272K ко всему запросу 2× input/cache, 1,5× output; regional premium 10% где доступен. Flex/Batch 0,5× Standard, Fast 2× применимого тарифа. Тарифы документации, не гарантия будущих цен/счёта.
- [Prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching), [Responses reference](https://developers.openai.com/api/reference/resources/responses/methods/create): input_tokens_details.cached_tokens, cache_write_tokens, cache_write_tokens_details.ttl_30m_tokens/ttl_12h_tokens. Ordinary input = input_tokens − cached_tokens − cache_write_tokens. Standard cost = (ordinary×0,10 + cached×0,01 + write30m×0,125 + write12h×0,25 + output×0,50)/1e6. Не суммировать input повторно, write rate не дополнительная плата поверх ordinary. Cache hit rate = cached/input, reads/write = cached/write (токены, не запросы). 12h сравнить с повторными записями 30m, не включать без данных.
- [Rate limits](https://developers.openai.com/api/docs/guides/rate-limits), [Batch](https://developers.openai.com/api/docs/guides/batch): Build 5K RPM/2M TPM/20M batch queue tokens, Launch 10K/10M/1B, Grow 30K/180M/15B (срез docs). Batch queue limit не обычный дневной токенный лимит. Project limits могут быть ниже organization. Теоретическая пропускная способность min(RPM, floor(TPM/estimated tokens per request)), не обещание скорости. Batch: JSONL custom_id, файл и /v1/batches, окно 24h, отдельная очередь, до 50K requests/200 MB input; EXPERIMENT для массового перевода, не текущий Translator. Сравнить с кешированным Standard, не обещать дополнительную экономию автоматически.

### OpenAI Platform: operational workflow

- Organization → Projects → API Keys: организация — кредиты, usage tier, общий бюджет; проект — доступные модели, TPM/RPM, Allowed/Default service tiers; ключ — права, expiry, индивидуальный hard spend limit. Скрипт — endpoint, model, prompt, effort, verbosity, store, cache. Restricted (только Responses write при наличии) не снижает производительность разрешённых операций. Permissions и модели сверять в UI. Standard для интерактивного перевода; Flex дешевле с возможными задержками/недоступностью, Fast дороже. Allowed tiers — разрешённые, Default — наследуемый; не путать service tier с Usage tier Build/Launch/Grow.
- Billing balance ≠ monthly spend limit ≠ hard enforcement. UI организации hard limit блокирует новые запросы 429 после порога с возможным overshoot; без enforcement лишь мониторинг. Аналогично ключ может иметь hard limit; project budget не считать hard limit без подтверждения UI. Auto-reload выключен в принятом временном подходе; оплату/бюджеты не менять без команды. Spend alerts — уведомления владельцам и optional recipients; Email Subject Prefix — тема письма, не email. Оставлять резерв на задержку блокировки. Не хранить баланс, email или срок ключа в context.
- Analytics: Usage — calls, input/output и составляющие input; Prompt caching — cached/input, reads/writes, TTL; Spend — затраты по project/key/model/line item; Rate limits — последнее/пиковое TPM %, время на лимите, отклонения tokens/requests; API Errors — HTTP status, key, model, время UTC (Алматы UTC+5); «100% ошибок ключа» в top offenders — доля всех ошибок, не failure rate. Service Health — uptime, requests/s, latency, TTFT, output tokens/s; смотреть Responses, не Chat Completions. Uptime 100% не исключает 429 и локальные баги. Общий статус https://status.openai.com/.
- Сравнивать одинаковые проект, модель, ключ и период; cost per field = расходы / успешные переводы (отдельно тесты/ошибки), cost per product по реально переведённым полям. UI округляет центы и может отставать; не экстраполировать точную цену по скриншоту. Ориентиры проекта, не нормы OpenAI: read share ≥90% для коротких полей, read/write ≥10, peak TPM <80%, нет новых 429/ошибок; длинный user input естественно снижает долю cache. Проверять latency/качество вместе с cost.
- Playground/Responses — сравнение prompt/model/effort без изменения production JS, вызовы оплачиваются. Изменения Playground сами не меняют payload скрипта. Logs — диагностика сохранённых запросов, не предполагать доступность полного response при store:false. Batches — массовый async workflow. Остальные разделы по задаче. API settings/permissions и error codes сверять по live UI/docs.


---

# 7. Mobile CMS / deeplink / media

Home — Single Type + Dynamic Zone. Частые components:

```text
home.main-banners
home.highlights-slider
home.product-slider
home.product-grid
```

Частые fields:

```text
title
deeplink
mode
maxItems
products
```

Deeplink pattern: `monamie://...`; корректный syntax не гарантирует, что mobile route зарегистрирован.


Media formats, встречавшиеся в API: `thumbnail`, `small`, `medium`; preview 750×750 использовал `medium`.


---

# 8. CANONICAL — Helpdesk

Helpdesk uses two independent n8n workflows:

- `helpdesk/workflow.json` — inbound Telegram → n8n → Notion: registration, issue draft, media upload and Notion page creation.
- `helpdesk/notifications.json` — outbound Notion → n8n → Telegram: requester notifications after selected status changes.

Outbound contract:
- Notion database automation sends webhook only for status transitions to `В работе`, `Решено` or `Не по адресу`.
- Webhook content must include `Обращение`, `Статус`, `Ответ`, `Telegram chat ID`.
- `Новое` and `Архив` do not notify the requester.
- `Ответственный` is internal and is never exposed to the requester.
- `Ответ` is optional. For `Решено` and `Не по адресу`, when non-empty it is appended in the same Telegram message after a blank line; when empty, only the status line is sent.
- `В работе` sends `Принято в работу 🛠️` and the request title as the next paragraph.
- No history/state-machine/deduplication layer is added at this stage; the workflow reacts to the three target status events only.
- Webhook uses Header Auth. The secret belongs in the n8n credential and matching Notion custom header; never commit it to repo.
- Webhook responds immediately and Telegram send retries up to three times.
- Current Notion date properties are named `Дата создания` and `Дата выполнения`.
- Production flow was verified end-to-end on 2026-10-16: Notion automation `statusNotifications` → n8n production webhook `/webhook/helpdesk-status-notification` → Telegram.
- The Notion automation uses one status trigger with values `В работе`, `Решено`, `Не по адресу` and sends only `Обращение`, `Статус`, `Ответ`, `Telegram chat ID`.
- Verified Telegram format: first paragraph is the status (`Принято в работу 🛠️`, `Решено ✅`, `Не по адресу ↪️`), second paragraph is `Обращение`, and for `Решено` / `Не по адресу` an optional third paragraph is `Ответ`. Messages follow the main bot style: no trailing periods, blank lines between semantic blocks.
- Inbound submit recovery: after `state=submittingIssue` is set, submit is non-cancellable so a second Telegram execution cannot clear the request while the first execution is creating the Notion page. Late media updates are still accepted, size-checked and deduplicated; all other inputs get `Обращение уже создаётся`. `createNotionFileUpload` and `downloadTelegramFile` retry up to three times and then continue into the common upload validation instead of leaving the profile stuck. If any pre-page media step fails, or if `createNotionIssueNoMedia` / `createNotionIssueWithMedia` fails before a page is confirmed, state returns to `awaitingIssueDescription`; description and saved media are preserved and the bot offers `Попробовать снова` / `Отменить`. `createNotionIssue*` is not auto-retried to avoid duplicate pages on ambiguous POST failures. If the Notion page was created but `attachNotionMedia` fails after retries, the request is finalized to `ready`, saved media rows are cleared, and the user is told that the request was created without attachments.
- Notion media upload safety confirmed 2026-10-21: `uploadNotionFile` (`POST .../file_uploads/{id}/send`) must not use n8n `Retry On Fail`, because a successful send changes the upload from `pending` to `uploaded` and retrying the same `upload_id` returns HTTP 400. `createNotionFileUpload` / `downloadTelegramFile` may retry safely and use `continueRegularOutput`; `uploadNotionFile` does not retry and also uses `continueRegularOutput`. `aggregateUploadedFiles → routeUploadedFiles` requires every item to have `id` and `status=uploaded` before page creation. MIME is normalized by common image/video extensions before upload, with Telegram MIME as fallback.
- Attachment size guard confirmed 2026-10-21: before `checkMediaNotSaved`, `checkMediaSize` reads Telegram `file_size` for the largest photo variant, video or document. Files over `20 * 1024 * 1024` bytes are not saved to `telegramIssueMedia`; `sendMediaTooLarge` tells the requester that one attachment is limited to 20 MB and asks to resend a smaller file. The guard is used both while collecting the request and for late media during `submittingIssue`.
- Inbound one-message flow confirmed 2026-10-21: for a registered requester the normal path is `Создать обращение → askIssueDescription → one user message → automatic submit → success notification`. `routeIssueContent` accepts `text`, `media`, `cancel`, legacy/retry `submitIssue`, or invalid input. Plain text is written to `draftDescription` and submitted immediately. Photo/video/document captions are valid request text; albums wait for the batch and submit once. `routeSubmitMedia` requires text from `draftDescription` or at least one media caption; media without any description is cleared and the requester is asked to resend with text. `Описание` in Notion is assembled from `draftDescription` plus media captions, while `Подписи к медиа` remains a service field. Intermediate `Описание сохранено` / `Вложение добавлено` messages and the normal final submit button were removed. The Notion database schema and outbound `notifications.json` workflow are unchanged.

---

# 9. Security and repository decisions

- Реальные tokens/cookies не хранить в repo, документации или shared snippets.
- Strapi Admin JWT используется как локальный credential для admin requests.
- Public status `mbtema/strapi` — сознательное решение для прямой загрузки loader/Tools Launcher из GitHub. Сам по себе public repo не является дефектом; пересматривать это решение только при реальной утечке credentials/secrets или новом требовании.
- Live code-review backlog живёт в GitHub Issues; context хранит только устойчивые решения/workflows/history, а не список открытых тикетов.

---

# 10. CANONICAL — Category groups

## CANONICAL — зеркальная синхронизация категорий Products

Назначение: поддерживать одинаковый набор Product relations внутри явно настроенных зеркальных групп Category в разных ветках каталога. Группа содержит 2+ Category и задаётся вручную внутри browser tool `extension/workflows/catalog/groupMirror.js` через `MIRROR_SYNC_GROUPS` как `{ name: 'Название', categories: ['documentIdA', 'documentIdB'] }`; `name` восстановлен из подписей исторической версии перед удалением комментариев, порядок и состав групп не менялись; рабочая locale только `ru`.

Бизнес-правило для одной mirror group:
- собрать union Products всех Category группы;
- каждая Category группы должна в итоге содержать весь union;
- если Product отсутствует сразу в нескольких Category этой группы, добавить все missing Category одним `actions/publish`;
- остальные `Product.categories`, не входящие в текущую группу, не менять;
- только additive `connect`, без `disconnect` и без пересборки полного relation списка;
- если Product действительно не должен входить в зеркальную группу, Content Manager удаляет его из всех Category этой группы;
- Product публикуется tool'ом независимо от исходного draft/modified/published состояния.

Группы изолированы по Category; пересечение Category между группами запрещено валидатором. Общий план объединяет missing target Category по Product documentId между группами; union рассчитывается отдельно для каждой группы, без transitive graph.

Pipeline: Конфигурация → Редакция / Публикация → Отчёт. Config использует тот же count/Populate/fallback контракт, что groupForward ниже: один list count по всем уникальным Category, фиксированные последовательные пачки до 1500 ожидаемых связей, oversized native relations pageSize=100. Проверять counts, IDs, RU Draft и полноту snapshot до записи. Для каждой группы вычислить union и missing; один POST на уникальный Product со всеми missing Category, payload categories.connect [{id,documentId,locale:"ru"}], disconnect:[], endpoint как groupForward. Последовательно, без retry POST; ошибки фиксировать и продолжать. Без confirmation, live re-check и автоматического Verify; повторный Config проверяет Draft. Stop между пачками/товарами.

Отчёт window.productsCategoryMirrorSyncReport, groupResults с products (исходные counts), union, planned/published/failed/pending; глобальные counts по уникальным товарам/связям. CSV products-category-mirror-sync-errors.csv (group,productDocumentId,targetCategory,error,publishStatus). Progress общий Launcher. Состав групп — только live MIRROR_SYNC_GROUPS.

HISTORICAL benchmark: 53 Category, 10171 связей; 7 Populate GET против 134 native GET, все sets совпали, 23.33 против 1.52 МиБ, 6116 против 7309 мс. Live 325b174: 25 групп синхронизированы, 0 POST. Oversized fallback и multi-target POST не проверены live именно в этом workflow; CPU/DB не измерялись.

## CANONICAL — односторонняя синхронизация категорий Products

`extension/workflows/catalog/groupForward.js`, Launcher → Workflows, только RU Draft. Фиксированные бизнес-пары `FORWARD_SYNC_GROUPS` ({name, source, target}, Category documentId); не дублировать список в context и не выводить пары динамически. Каждая пара требует включения source.product в target.product. Сохранять собственные товары Target, не менять Source, только additive Product.categories.connect. Публикация включает существующие Draft/Modified изменения товара.

Pipeline: **Конфигурация → Редакция / Публикация → Отчёт**. Confirmation, полный Live re-check и автоматический Verify — SUPERSEDED именно для groupForward. Запуск через Launcher разрешает запись. Повторный запуск проверяет результат через тот же Config; при отсутствии изменений 0 POST. Это проверка Draft-связей, не независимый аудит Published/Public API.

### Конфигурация
- Валидировать пары, собрать уникальные Category documentId. Один Admin GET /content-manager/collection-types/api::category.category с locale=ru, status=draft, page=1, pageSize=число категорий, filters[documentId][$in][i]. Без явного populate возвращается product.count. Проверить полноту, уникальность, numeric id, locale, draft, count. Ошибка Config останавливает запись.
- Сортировать категории по count убыванию, first-fit batches с суммой ожидаемых связей ≤1500. Последовательные GET того же collection list с populate[product]=true и фильтром пачки. Проверять физический id, locale, draft, полноту категорий, массив product, count и уникальные непустые product.documentId. Snapshot Map<Category documentId, Set<Product documentId>>.
- Если count отдельной категории >1500, Native Relations GET /content-manager/relations/api::category.category/<documentId>/product?locale=ru&page=N&pageSize=100 через api.pages, parallel:true, allowMissingPage:true, key documentId; сверить count. Не обрезать связи. 1500 — фиксированный предел ожидаемых связей, не байтов или серверный лимит.
- Для каждой пары source - target; объединить план по Product documentId и дедуплицировать Target documentId, включая общие Target разных групп. Не перечитывать весь snapshot перед записью.

### Редакция / Публикация
- Один последовательный POST /content-manager/collection-types/api::product.product/<documentId>/actions/publish?locale=ru через window.__tm.api.fetch. Payload {categories:{connect:[{id,documentId,locale:'ru'}, ...],disconnect:[]}}; id — физический RU Draft Category id из Config. Все недостающие Target товара в одном POST. Без автоматического retry write, без дополнительного Save или GET Verify.
- HTTP ok учитывается как успешная операция, не независимое подтверждение связи. Ошибку записать и продолжить; Stop проверяется между товарами. Не считать отмену серверной записью. При конкурентных изменениях snapshot может устареть; атомарности чтения/записи нет.

### Отчёт
- window.productsCategoryForwardSyncReport: status (no-changes/completed/completed-with-issues/stopped), locale, groups, configChanges/planned (уникальные товары), configRelations (уникальные связи), published/failed/pending, publishedRelations/failedRelations, issueRows, elapsedMs, groupResults. Групповые planned/published/failed/pending — связи в рамках пары, суммы могут повторять общую связь. sourceProducts/targetProducts — снимок до записи. Console table по группам; при ошибках CSV group,productDocumentId,sourceCategory,targetCategory,error,publishStatus. Config error завершает progress с ошибкой, не формирует новый итоговый report.
- HISTORICAL live-проверка: 27 категорий, 9051 связь, 7 Populate GET + 1 count GET; Native Relations 103 GET для уникальных категорий, все множества совпали. Populate ~26 MiB и 5.2 с, native ~5.2 с; fields[0]=documentId не уменьшил payload, native pageSize=500 отклонён (max100). С учётом прежнего повторного чтения групп расчёт 116→8 GET до записи; CPU/DB не измерены. Первый запуск обновлённого workflow: 2 товара/2 POST без ошибок; повторный — no-changes, Target вырос на 2. Fallback >1500 и multi-Target POST проверены только частично на mock (выбор fallback и payload), не live. Не считать исторические числа текущим состоянием CMS.
- При следующем workflow использовать этот подход как ориентир, не переносить автоматически без проверки его бизнес-контракта и API. Текущий код и состояние проверять live.

---

---

# 11. CANONICAL — Products Bitrix → Strapi

## CANONICAL — одиночная миграция Product из карточки

`extension/features/product/productMigrator.js`, DOM ID features/product/productMigrator — самостоятельный действующий feature, архитектурный ориентир для будущего точечного Attribute Migrator. Только существующая Product RU Draft (status=draft или отсутствует). Кнопка Migrator перед Publish в main [data-tm-entry-actions=true] (контейнер entryLayout), Secondary 128×32 px, data-tm-product-migrator; добавляется самим feature, не ui-ux. Ввод вручную найденной ссылки соответствующего товара Bitrix Admin → Compare → «Перенести и опубликовать». Соответствие выбирает менеджер; preview показывает оба названия и Bitrix ID, автоматического доказательства совпадения нет. Matcher, поиск NAME/barcode, CSV, Node.js и перенос предложений не входят в этот сценарий. Прямой private migrate() только по клику; без Launcher password и registry, с локальным running, disabled/aria-busy, проверкой scope/живой кнопки и отсутствия активного tool dialog. Strapi JWT и авторизация Bitrix сохранены. При отсутствии подходящей карточки/Publish убрать кнопку. Общий DOM scheduler и SPA reconcile без дублей. Перенос существующей бизнес-логики проверен сравнением и синтаксисом; отдельный live-тест нового запуска не подтверждён.

- Вход Bitrix: https://www.monamie.kz/bitrix/admin/iblock_element_edit.php?IBLOCK_ID=1&type=catalog&lang=ru&ID=<id>&find_section_section=-1&WF=Y. `core/bitrix.js`: window.__tm.bitrix.parseProductUrl(url), readProductCard(url) → {id,name,doc}; проверка origin, path, IBLOCK_ID/type/lang и ID, однозначность обязательных query keys. `core/extension.js` (ограниченный GM transport) разрешает @connect www.monamie.kz, ограниченные GM GET bridges только на странице Product, без произвольных методов/headers/URL. Карточка запрашивается с текущими cookies Bitrix (anonymous:false), redirect/error и finalUrl, проверяются NAME/ACTIVE/DETAIL_TEXT и ID при наличии. Парсинг HTML без исполнения скриптов. Менеджер предварительно авторизуется в обеих CMS. Отдельный userscript или backend proxy не нужен. Обычный cross-origin fetch ограничен CORS; авторизованный GM read подтверждён live. При изменении loader обновить userscript, затем forceUpdate(); при изменении только feature достаточно forceUpdate().
- Контракт ровно 9 полей: name1 ← PROP[216], name2 ← PROP[217], detail_text ← textarea DETAIL_TEXT (HTML), detail_picture ← DETAIL_PICTURE, preview_picture ← PREVIEW_PICTURE, pictures ← PROP[28], active ← checkbox ACTIVE, categories ← IBLOCK_SECTION, newFrom1C ← false. Текст и single media заполнять только если пустые; галерею только целиком при пустой Strapi, сохраняя порядок. active синхронизировать boolean даже при заполненном поле. categories только добавлять недостающие; brand, attributes и все прочие поля игнорировать. Заполненные текст/media не сравнивать с Bitrix и не перезаписывать.
- `newFrom1C` — локальное целевое значение false, не поле источника Bitrix. Это отдельный контракт одиночного мигратора, не актуальный критерий наполненности каталога (см. Catalog Check Newbies). При true/null планировать sync → false независимо от полноты контента; при false — keep. Сброс флага сам по себе является изменением и допускает Save/Publish после подтверждения при отсутствии блокирующих ошибок. Включать флаг в Compare, snapshot и проверку Draft/Published; при sync передавать `newFrom1C:false` в общий PUT. Это правило только одиночного workflow; исторический `migrator/products/importer.mjs` вычислял флаг по фактической полноте после Save.
- При чтении `DETAIL_TEXT` удалять только начальную последовательность `<br>`, `<br/>`, `<br />` (без учёта регистра) и прилегающие whitespace через `/^\s*(?:<br\s*\/?>\s*)+/i`; остальной HTML, включая внутренние переносы и форматирование, сохранять без изменений. После очистки проверять заполненность: HTML из одних начальных BR считается пустым источником. Уже заполненный `detail_text` в Strapi не очищать и не перезаписывать.
- Category: весь единственный select[name^="IBLOCK_SECTION"] в HTML содержит дерево; option.value=0 — верхний уровень, пропустить. У остальных option.textContent префикс из точек с пробелами (. / . . / . . .) задаёт глубину, stack обрезать до depth−1 и добавить название. Для каждого option.selected получить {bitrixId,title:stack.join(' / ')}; поддерживаются несколько выбранных разделов. Не искать только leaf и не обходить parent в Strapi. Точный lookup GET /content-manager/collection-types/api::category.category?locale=ru&page=1&pageSize=100&filters[title][$eq]=<полный путь>, проверить полный ответ, ровно одну RU Draft запись с точным title и custom=false, затем GET detail той же Category status=published и совпадение title/custom. bitrix_id не является ключом нового workflow: совпадение было подтверждено диагностикой, но lookup использует title. Пример «Уход за кожей / Уход за лицом / Уход за кожей вокруг глаз» восстановлен из HTML Bitrix и однозначно найден в Strapi.
- Product GET /content-manager/collection-types/api::product.product/<documentId>?locale=ru&status=draft. Categories читать через /content-manager/relations/api::product.product/<documentId>/categories?locale=ru&status=<draft|published>&pageSize=100&page=N; проверять inline count, pagination, locale, documentId/ID, fallback 97 при межстраничном дубле. Сравнение по documentId. Только missing → categories:{connect:[{id,documentId,locale:'ru',isTemporary:true}],disconnect:[]}. ID из RU Draft lookup, existing links сохраняются. Если нужная Category отсутствует, неоднозначна, не опубликована или путь не подтверждён — весь перенос блокируется до Upload/PUT. Старые Draft-only categories сохраняются, Published verification учитывает отсутствие Published target и сообщает о них.
- Media: original URL только https://www.monamie.kz/upload/iblock/... (не resize_cache), fileId/real_url или однозначная ссылка строки; галерея по PROP[28] с порядком. `window.__tm.bitrix.readProductImage(url)` → Blob через ограниченный GM GET arraybuffer, anonymous:true; разрешены JPEG/PNG/WebP/GIF, проверка MIME/сигнатуры/размера до 20 МБ и finalUrl, таймаут 30s. Между sandbox/page передаётся JSON mime/base64, не cookie. POST /upload FormData files → один числовой Media id; одинаковый URL переиспользуется в рамках запуска, persistent checkpoint нет. Media загружаются последовательно.
- Pipeline: Config → Read обеих CMS → Compare (по каждому полю keep/fill/upload/sync/connect/empty/unavailable) → явное подтверждение → Upload → PUT /content-manager/collection-types/api::product.product/<documentId>?locale=ru только изменённые поля из контракта → GET Draft/Verify → POST .../actions/publish?locale=ru body {} → GET Published/Verify. Перед записью и после загрузки повторно проверяются Product snapshot (updatedAt, name, договорные поля/relations), RU route/несохранённая форма и lookup категорий; перед Publish повторно читается сохранённая карточка. Верифицируются все 9 полей, включая newFrom1C, media numeric IDs и порядок gallery, categories по documentId. Publish публикует весь текущий RU Draft, не только изменённые поля. При отсутствии изменений — нет записи/Publish. Неясный результат Upload/PUT/POST или verification failure → stop, не повторять вслепую; автоматического rollback и удаления загруженных Media нет. Отчёт window.productMigratorReport (fields, bitrixSections, uploads, payload, writePhase, saved/published, error) до reload. После успеха обновить карточку.
- Live подтверждены авторизованное чтение GM, сравнение 7 полей, полный цикл Media/Save/Publish и последующее добавление categories (пользователь подтвердил успешный импорт). Не считать проверенными все аномалии, multiple sections и failure scenarios: часть покрыта только mock-тестами. Сброс newFrom1C и очистка HTML (commit `4af0ddf`) проверены 19 mock-тестами (HTML, Compare/валидация и Save/Publish/Verify); live-проверка этих двух изменений в CMS не подтверждена. Attribute Migrator как аналогичный feature пока не реализован.

## SUPERSEDED — массовый Products pipeline

Папка `migrator/` удалена из main; [исходники перед удалением](https://github.com/mbtema/strapi/tree/09c0fed7432ee574ab0423dcae1994fcb825ef1a/migrator). Старый CSV/Node pipeline не является действующим workflow. Ниже сохранены его проверенные контракты и ограничения для будущей разработки, а не требования к новой реализации. Целевое направление — точечный workflow из карточки по образцу действующего Product Migrator; автоматическое сопоставление, CSV, Node.js и массовый запуск не переносить автоматически. Новый Attribute Migrator пока не реализован.

Согласованный трёхэтапный pipeline: `migrator/products/config.js` (Strapi Admin Console) → `matcher.js` (Bitrix Admin Console) → `importer.mjs` (Node.js 20+). `migrator/attributes/` — независимый pipeline с той же архитектурой, его файлы в ходе работ 2026-11-05 не изменялись. Основные операции **проверены на реальных данных**: Matcher v4 подготовил 12 973 кандидата, Products Importer подтвердил Save/Verify/Publish/Verify у 12 671 товара; Matcher v5 после нормализации выдал новый CSV на 599 товаров. При этом повторный `--apply` по этим 599 товарам и окончательный результат повторной обработки 301 ранее пропущенного товара **отдельными отчётами не подтверждены**. Нельзя смешивать результаты разных CSV/запусков. Исторические инструкции запуска и параметры — архив исходников перед удалением; этот раздел хранит контракты, проверки и исключения.

## Согласованный контракт

1. Config читает все Products locale ru через Content Manager независимо от active, newFrom1C и наличия контента. Файл products-config.csv содержит 12 полей в порядке: documentId;name;name1;name2;detail_picture;preview_picture;pictures;active;newFrom1C;attributes;categories;detail_text. Media/detail_text — булево наличие, attributes — список всех barcode через |, categories — bitrix_id связанных Category с custom=false через |; custom=true исключены. Реальный snapshot от 2026-11-04 содержал 22 550 товаров, это не live-счётчик.
2. Matcher строго проверяет NAME === name (регистр, ведущие/внутренние/концевые пробелы не нормализуются), одного точного кандидата и хотя бы одного общего цифрового barcode (валидация 8–18 цифр). Текущий Matcher v5-media-flag выполняет один полный GET-обход Bitrix IBLOCK_ID=1 по страницам с `by=id&order=asc` (проверенный путь из attributes/matcher.js), валидирует total/размер каждой страницы/возрастающие уникальные ID, составляет индекс **оригинального NAME**, затем проверяет строгое `NAME === name` и общий ШК, GET карточек до 3 одновременно. Точность не зависит от `main.ui.filter`. После подтверждения читает Bitrix PROP[216]/PROP[217], DETAIL_TEXT, ACTIVE, IBLOCK_SECTION. Оригинальные URL PREVIEW_PICTURE/DETAIL_PICTURE (/upload/iblock/, не resize_cache) извлекает **только для пустых Media Strapi**; при заполненных полях Strapi URL не проверяется. PROP[28] gallery читается **только при пустой галерее Strapi**; тогда проверяются все существующие изображения Bitrix и формируется упорядоченный массив URL. Если в Bitrix не хватает хотя бы одного требуемого оригинала — MEDIA_URL_INCOMPLETE для всего товара. Matcher не изменяет товары Bitrix и **не устанавливает фильтр NAME** через main.ui.filter. Первый GET списка использует `clear_filter=Y`, поэтому сохранённый фильтр интерфейса может быть сброшен; поиск товаров делается по собственному индексу NAME.
3. Итоговый products-matched.csv — те же 12 полей Config + 10 полей Bitrix в порядке: bitrixId;matchedBarcode;bitrixActive;bitrixSectionId;bitrixName1;bitrixName2;bitrixDetailText;bitrixPreviewPictureUrl;bitrixDetailPictureUrl;bitrixPicturesJson. Последнее — JSON array с order/fileId/url внутри одной CSV-ячейки. В matched попадают товары с изменениями контента, галереи, active, категории **либо с newFrom1C=true/null**, даже если других различий нет. Matcher не рассчитывает полноту обязательного контента и целевое значение newFrom1C. Если строгого совпадения или SECTION_ID нет, либо у **нужного для переноса** изображения/элемента галереи не удалось подтвердить оригинальный URL, товар целиком идёт в products-unmatched.csv; Media диагностируется как MEDIA_URL_INCOMPLETE, раздел как BITRIX_SECTION_MISSING. Если в Bitrix самого изображения нет — это не URL-ошибка. Checkpoint по SHA-256 входного CSV хранится в IndexedDB (version v5-media-flag), результаты старых версий v3-content и v4-catalog-index не переносятся, поскольку предыдущий поисковый контракт мог ошибочно выдавать NAME_NOT_FOUND. При каждом запуске сначала заново читается весь каталог Bitrix, а потом используются сохранённые результаты сравнения; Stop и техническая ошибка не создают частичных CSV.
4. Importer читает исключительно новый products-matched.csv, не открывает Bitrix Admin и не требует Cookie Bitrix или cheerio. Для Media использует публичный URL Bitrix из CSV, проверку URL/MIME/размера и Strapi /upload. До любого изменения Product проверяет текущие Content Manager detail и relation categories locale ru; берёт bitrixSectionId из CSV, ищет Strapi Category с bitrix_id и custom=false, только добавляет отсутствующую relation через connect, существующие сохраняет, disconnect пуст. Если категория не найдена — весь товар пропускается до любых Upload/PUT/Publish, фиксируется CATEGORY_NOT_FOUND в products-import-report.csv и отдельном products-category-not-found.csv, на следующем запуске может быть перепроверен после ручного исправления. active всегда синхронизируется, заполненный контент Strapi не перезаписывается. После Save/Verify — Publish ru/Verify. Массовый импорт последовательный без обязательной паузы (default 0ms, опционально --pause-ms=N), append-only JSONL journal, Media checkpoint, неясные outcomes требуют ручной проверки; без --apply только dry-run.
5. newFrom1C — индикатор полноты по действующему контракту массового Importer: пять обязательных полей name1, name2, preview_picture, detail_picture, detail_text и наличие Category после импорта. Это критерии именно importer.mjs, не актуальный CANONICAL аудит каталога: `catalog/checkNewbies.js` использует другой набор из пяти полей и исключения. Код Importer не менялся; при необходимости актуализировать маркер отдельным Check Newbies. Matcher не вычисляет итоговое значение флага: true/null всегда передаёт Importer после точного NAME+barcode; false проходит только при иных различиях, так что false при незаполненном обязательном поле без различий Bitrix остаётся вне matched и требует отдельного аудита. Importer вычисляет флаг из **актуального Strapi после Save**, независимо от его первоначального true/false/null. Если обязательное поле пустое и в Bitrix, и в Strapi, импортируем остальное и сохраняем/ставим true. Если обязательные поля заполнены — false; пустая pictures в обеих CMS допустима и не мешает false. Если в Bitrix есть галерея, а в Strapi она пуста, импортируем все подтверждённые изображения; если в Strapi галерея уже не пуста, её состав и размер не сравниваем. Чтобы повторно актуализировать существующий detail_text или pictures, контент-менеджер очищает поле в Strapi до следующей волны. Степень совпадения текста/медиа не сравнивается посимвольно, проверяется только заполненность.
6. Bitrix SECTION_ID берётся из карточки Bitrix, а не из категорий Config. Если его нет среди categories в products-config.csv, товар всё равно остаётся matched для попытки Importer создать relation. Только Importer проверяет существование категории Strapi. Если SECTION_ID вообще не определён, продукт исключается Matcher.

## CANONICAL — подтверждённые поля карточки Bitrix (2026-11-05–06)

Проверенный пользователем образец: `IBLOCK_ID=1`, Product ID `531678` (Bioderma Sensibio DS+ Gel Moussant). Диагностический экспорт живой карточки и скриншоты подтвердили соответствие исходных полей: `input[name="NAME"] → name`; `PROP[216] → name1`; `PROP[217] → name2`; `textarea[name="DETAIL_TEXT"] → detail_text` (**оригинальный HTML, не очищать**); `select[name^="IBLOCK_SECTION"] option:checked → bitrixSectionId` (образец `2256`); колонка «Штрих код» в таблице торговых предложений (образец `3701129807729`, предложение `531703`); `PREVIEW_PICTURE → preview_picture`; `DETAIL_PICTURE → detail_picture`; `PROP[28] → pictures` (в образце семь изображений, порядок сохраняется). Пользователь подтвердил назначение всех этих полей по интерфейсу.

**ACTIVE — важная ловушка DOM:** на карточке одновременно есть `<input type="hidden" name="ACTIVE" value="N">` и `<input type="checkbox" name="ACTIVE" value="Y" checked>`. Широкий селектор `input[name="ACTIVE"]` из первого диагностического скрипта ошибочно дал `false`; правильное значение образца — **`true`**. Matcher уже использует `input[type="checkbox"][name="ACTIVE"]` и читает его правильно. Менять Matcher ради этого не нужно.

У образца найдено девять оригинальных URL `https://www.monamie.kz/upload/iblock/...`: две основные Media и семь элементов галереи; соответствия `fileId → real_url` находятся в JS-структурах HTML, а не в ссылках `a[href]` строк Media. Matcher ищет `fileId/real_url` и запасные ссылки, но **побайтовая проверка его парсера на сыром HTML ответа fetch именно этой карточки не проводилась**. Живой DOM после исполнения скриптов и `DOMParser` сырого HTML — не одно и то же: при сбое проверять именно Network Response.

Matcher работает через авторизованную вкладку Bitrix: `fetch(..., { credentials: 'include' })` → GET `/bitrix/admin/iblock_element_admin.php` (список, индекс каталога, ID ASC) → GET `/bitrix/admin/iblock_element_edit.php?IBLOCK_ID=1&type=catalog&lang=ru&ID=<id>&find_section_section=-1&WF=Y` (полная карточка для точного кандидата). `DOMParser` читает HTML ответа без визуального открытия карточки и без исполнения её JavaScript. Bitrix Cookie и sessid не переносить в код, контекст или отчёты. При нескольких `PROP[216]`/`PROP[217]` текущий парсер возвращает пустую строку; в проверенной карточке найдено ровно по одному полю. Это потенциальный диагностический случай, не подтверждённый production-баг.

## HISTORICAL — Importer при устаревшем Config/Matcher CSV

`products-matched.csv` является **списком кандидатов и источником Bitrix**, а не безусловным списком операций PUT. Importer заново читает текущие Product и categories в Strapi, выбирает `KEEP` для уже заполненных `name1`, `name2`, `detail_text`, `preview_picture`, `detail_picture` и `pictures`, даже когда Config раньше показывал их пустыми. Для пустых значений при наличии Bitrix-источника выбирает `FILL`/`UPLOAD_AND_LINK`. Прямо перед PUT повторно проверяет snapshot и связи; если запись изменилась в ходе обработки, отменяет PUT, чтобы не затереть чужие правки. Целевой `newFrom1C` вычисляет по реальному Strapi **после Save**. При отсутствии Category Strapi с нужным `bitrix_id` блокирует любые изменения этого Product, статус `category_not_found`. При неопределённом исходе записи ставит `review`; автоматически не повторять до ручной проверки.

---

## HISTORICAL — ограничения прежнего Products pipeline

- `migrator/products/config.js` → `matcher.js` → `importer.mjs`. Config читает все RU Product, Matcher сопоставляет Bitrix по точному NAME и общему barcode; Importer повторно сверяет живой Product и Category, сначала dry-run, реальная запись — только с `--apply`.
- `products-matched.csv` — список кандидатов, а не обязательных PUT. Заполненный Strapi content сохранять; изменять только подтверждённые пробелы, active, недостающие Category и `newFrom1C` по свежему состоянию. Отсутствующая Category по `bitrix_id` → `category_not_found` без частичного write; неоднозначный PUT/POST → review и STOP без слепого retry.
- `products-config-issues.csv` означает пропущенные дефектные relations (в том числе Category без `bitrix_id`); при наличии issues основной Config CSV может иметь неполные relations — проверить до Matcher.
- Config использует IndexedDB checkpoint по составу RU Product, Matcher — по отпечатку исходного CSV, Importer — journal и media checkpoint. Для восстановления использовать тот же CSV/совместимый journal, не считать старые миграционные checkpoint совместимыми автоматически. В Bitrix `ACTIVE` читается из checkbox, а не одноимённого hidden input; media mapping `fileId/real_url` при сбоях проверять в сыром HTML/Network Response.

---

# 12. Attributes Bitrix → Strapi: знания для будущего точечного workflow

**SUPERSEDED — реализация:** старый root pipeline удалён, исходники доступны по ссылке в разделе 11. **CANONICAL — подтверждённые наблюдения API/DOM:** Bitrix IBLOCK_ID=2, свойства barcode/Volume/Shade, Strapi relation reads и native Publish delta ниже. Правила прежнего importer (включая удаление Volume при достоверно пустом источнике и выбор дубля) — исторический согласованный контракт; перед переносом в новый feature отдельно сверить применимость, live schema и Network. Будущий workflow: карточка Attribute → подтверждённый Bitrix источник → Compare → явное подтверждение → необходимые Upload/Save/Publish → Verify. Это направление, не готовая реализация.

Прежний pipeline торговых предложений: `migrator/attributes/config.js` → `matcher.js` → `importer.mjs`. Сопоставление идёт по Attribute и barcode; Product для этого pipeline не читается.

**Config output** `attributes-config.csv` (10 колонок):

```text
documentId;barcode;active;hasDetailPicture;shade;shadeDocumentId;volume;volumeDocumentId;shadeHex;volumeValue
```

Значения для сравнения: `shadeHex` — все `shade.hexes[].hex` в исходном порядке, через `|` если несколько; `volumeValue` — `volume.value` (например `315`, не `315МЛ`). Предыдущие восемь колонок сохранены для диагностики и сопоставления. Пример shade: `hexes:[{id:83,hex:"#693734"}]` → `shadeHex="#693734"`; volume: `value:315` → `volumeValue="315"`. Отсутствующий relation = пустые поля; заполненный relation при пустом `hexes` либо `value:null` сохраняет `documentId`, но `shadeHex`/`volumeValue` оставляет пустым. Все Attribute ru, включая inactive/draft/пустой barcode; Product не читаем.

**Data source:** сначала Content Manager list Attributes + минимальный populate `detail_picture.id`, `shade.name`, `volume.name`; если relation представлен неполно — native `/content-manager/relations/api::attribute.attribute/<documentId>/<shade|volume>?locale=ru&page=1&pageSize=10`. У существующей связи `documentId` сохранять независимо от наличия `name`; если `name` отсутствует, пробовать target detail, затем сохранять ID + пустой name и счётчики `missingRelationNames`.

Для HEX/value Config **один раз постранично** читает справочники через `/content-manager/collection-types/api::shade.shade?page=N&pageSize=100&sort=id:ASC&locale=ru&populate[hexes][fields][0]=hex` и аналогичный `api::volume.volume` c `fields[0]=value`, затем делает join по target `documentId`. Отдельный GET target detail — только для нужных target IDs, если list API не вернул поле. Не выгружает `offers` и не делает GET target на каждый Attribute. Незаполненные HEX/value учитываются в `window.attributesConfigReport.shadeHexVolumeValue.missingValues` и `missingValueSamples`. При 404 на чтении target detail сохраняем `documentId` relation и пустое HEX/value, отмечаем `shadeHexVolumeValue.inaccessibleTargets` и `inaccessibleSamples`; 403/500 и ошибки формата не маскируем. Не придумывать HEX по имени/ID и не преобразовывать числовой volume в label. Некорректные `documentId`, pagination или формат необходимого поля → abort без CSV; missing/null значения допустимы и учитываются.

Только GET, ограниченная параллельность, прогресс, `window.attributesConfigStop=true`, UTF-8 BOM CSV (quote, separator `;`) после полного завершения; barcode сохраняет ведущие нули. При успешном проходе отдаётся полный CSV; null/пустые значения и fallback проверяются отдельно.


**Matcher обновлён 2026-11-09:** `migrator/attributes/matcher.js` принимает только Config с 10 колонками. Bitrix grid `IBLOCK_ID=2` (GET, строго последовательные страницы по ID ASC) подтверждён скриншотом и Console: `PROPERTY_202` = Объём, `PROPERTY_271` = Текст-подсказка. В ячейке объёма отображается `50 [62915]`: 50 — числовое значение, а 62915 — Bitrix справочник `IBLOCK_ID=12`. Подтверждённая ссылка `/bitrix/admin/iblock_element_edit.php?IBLOCK_ID=12&type=infoblock&ID=62915&lang=ru...`; парсим **весь** текст ячейки по строгому шаблону `число [ID]` и проверяем, что ID в скобках равен ID в `a[href]`, а `IBLOCK_ID=12`. Подтверждённый bugfix 2026-11-09: нельзя удалять тег `a` и парсить остаток, иначе `100 [62913]` превращается в `100 []`, Matcher останавливается на Bitrix ID 9795. Исправлено в `matcher.js`, 10 mock-тестов (в том числе пустое поле и некорректный ID). Остальные нужные колонки `PROPERTY_19` barcode, `ACTIVE`, `DETAIL_PICTURE`, `ID`. Не открывать карточки, сверять только однозначный точный barcode, checkpoint текущего формата в IndexedDB.

**Volume contract:** Bitrix = источник истины, включая **пустое значение**. Сравниваем нормализованные числовые `bitrixVolumeValue` с `volumeValue` из Config, игнорируя name: `50` и Strapi `50МЛ` с `value=50` → ничего не менять. Bitrix 50 и Strapi без relation → кандидат на добавление; Bitrix 50 и Strapi value 100 → кандидат на замену; Bitrix пусто и Strapi с relation → кандидат на удаление; оба пусты → ничего. Importer разрешает точные дубли target Volume и выбирает минимальный `id`; ноль совпадений означает review, а не создание справочника. Для remove — отключение текущего relation, только когда это действительно подтверждено в свежей записи.

**Shade contract:** в Bitrix `PROPERTY_271` «Текст-подсказка» — определяющий признак оттенка; `PREVIEW_PICTURE` **не признак**, поскольку всем предложениям генерируется уменьшенное изображение, лишь для некоторых контент-менеджеры вручную ставили свотч. Если подсказка заполнена и в Strapi `shadeDocumentId` пуст — вывести в отдельный `attributes-shade-review.csv`; если shade уже есть — считать обработанным независимо от HEX/name. Если подсказки нет — существующую Strapi shade не удалять. Shade никогда не отправлять на автоматическую запись через Importer. Независимые изменения volume/active/detail_picture не блокируются Shade: одна запись может попасть в оба файла.

**Matcher output:** `attributes-matched.csv` (11 колонок): `documentId;barcode;active;hasDetailPicture;bitrixId;bitrixActive;pictureUrl;volumeDocumentId;volumeValue;bitrixVolumeValue;bitrixVolumeStatus`. Дополнительный статус `known|empty|manual` различает числовой Bitrix Volume, **достоверно пустое** поле и нестандартную/неподтверждённую форму; `manual` **никогда не означает удалить Volume**, даже если `bitrixVolumeValue` пуст. При `manual` запись попадает в matched только если отдельно меняются active/Media, чтобы их можно было обработать независимо (Importer позднее обязан учитывать статус). `attributes-shade-review.csv` (5 колонок): `documentId;barcode;bitrixId;bitrixShadeHint;bitrixCardUrl`; ручной backlog, если непустой. **Новый** `attributes-volume-review.csv` (8 колонок): `documentId;barcode;bitrixId;bitrixVolumeRaw;bitrixVolumeRefId;strapiVolumeDocumentId;strapiVolumeValue;bitrixCardUrl`; для безопасной ручной проверки нестандартных значений. `attributes-unmatched.csv` — неуникальные/отсутствующие barcode и прочие диагностические исключения. При ошибке grid, неоднозначных ID/ссылках, нарушении полноты/пагинации — STOP без CSV. Мок-тесты прошли на добавление/замену/удаление volume, совпадающем value, shade review, одновременном попадании в два CSV и парсинге значения 50/ID 62915. При завершении Matcher выдаёт полный CSV кандидатов; результаты прошлого запуска не считать текущим количеством.


**HISTORICAL — Attributes Importer Volume; подтверждённые API-контракты сохранены.** `migrator/attributes/importer.mjs` адаптирован к **11 колонкам** Matcher: `documentId;barcode;active;hasDetailPicture;bitrixId;bitrixActive;pictureUrl;volumeDocumentId;volumeValue;bitrixVolumeValue;bitrixVolumeStatus`. Перед каждым изменением читает live ru Attribute по `documentId` и проверяет точный barcode; целевую to-one relation читает GET `/content-manager/relations/api::attribute.attribute/<attributeDocumentId>/volume?locale=ru&pageSize=5&page=1`. Ответ подтверждён в Network: `results:[{id:107,documentId:"gb0g9ac7orakwgzakemhjajp",name:"0,01ГР",...}]`, `pagination:{page:1,pageCount:1,total:1}`. В detail API самого Attribute `volume:{count:1}`, там нет target ID — нельзя использовать как идентификатор relation. Каталог Volume один раз загружается через native list `/content-manager/collection-types/api::volume.volume?page=N&pageSize=100&sort=id:ASC&locale=ru&fields[0]=name&fields[1]=value`; выбор target по совпадению **числовой** `value` и **числовой** `name` с Bitrix значением (без МЛ/ГР; десятичная запятая эквивалентна точке). При нескольких точных совпадениях актуальное правило `v2.1` выбирает минимальный `id` (см. уточнение выше). Для уникального найденного target перед подключением дополнительно выполняется подтверждённый GET `/content-manager/collection-types/api::volume.volume/<targetDocumentId>?locale=ru` (в Network есть такой GET со значением `id=107`) и сверяются `documentId,name,value`; именно `id` из detail используется для `connect` (в Strapi версии одного `documentId` могут иметь разные числовые ID). Для `disconnect` всегда брать `id` именно из актуального GET relation Attribute. Результат target detail кэшируется по `documentId`. **SUPERSEDED для дублей:** при нескольких точных совпадениях Importer `v2.1` выбирает первый target по `id:ASC` и записывает его в `attributes-import-volume-duplicates.csv`. Только отсутствие нужной пары → никакой записи Volume, `status=review`, `attributes-import-volume-review.csv`; не создавать справочник. Совпадающий live `value` уже назначенной relation — ничего не менять независимо от name. `known` и разные значения → добавить/заменить, `empty` → удалить существующую relation, `manual` → **никакой** записи Volume, прочие поля могут обновляться.

**Live Network подтверждение:** пользователь записал 14 запросов при ручной замене Volume в Strapi Admin; **PUT нет**, изменение прошло через `POST /content-manager/collection-types/api::attribute.attribute/dym46rzax3vx12n6nvltael8/actions/publish?locale=ru` (HTTP 200). Request body содержит полные текущие скалярные поля, `detail_picture` и relation-поля `product, shade, volume, color_variant1C, filtry`. У `volume` фактический payload:
```json
{"connect":[{"id":107,"documentId":"gb0g9ac7orakwgzakemhjajp","isTemporary":true}],"disconnect":[{"id":275,"documentId":"zlef4h3lolewzynrobe4mb26"}]}
```
Подтверждён успешный **replace**; добавление/удаление использует ту же пару массивов с одним из них пустым, без предположения о других эндпоинтах. Importer передаёт full-body c live scalar fields из подтверждённого payload и пустыми `connect/disconnect` по остальным relations, как UI; без `PUT volume`. Если нужны active/Media — отдельно старый подтверждённый PUT только этих полей, затем Verify, Publish с Volume delta, Verify опубликованной ru-версии и relation ID. Volume-only → сразу Publish с full-body. Media Bitrix — только публичный URL, без Cookie, сохранён старый upload. Конкурентные изменения выявляются повторным snapshot live Attribute + native relation перед Save и Publish; статус `modified` или draft не считается блокировкой. Неизвестный исход записи → весь batch STOP и journal review, **не** продолжать тысячи следующих записей. Auth/сетевая блокировка Strapi или публичного Bitrix Media → STOP.

---

# 13. RU → KK: полезные знания из удалённого locale

Статус старой реализации: **SUPERSEDED** (2026-11-26). Папка `locale/` удалена; исходники доступны в [Git History до удаления](https://github.com/mbtema/strapi/tree/06d60bceefcec4bf40707af361d2c0fcd07fa594/locale). Действующие Locale и Sync workflows описаны в разделе 2; старые root locale скрипты не входят в runtime. Прежние алгоритмы не являются требованиями или подтверждёнными production-контрактами новой реализации.

## CANONICAL — принципы диагностики локализации

- Один documentId объединяет версии документа; numeric id может различаться у RU/KK и Draft/Published. Читать и проверять все четыре версии через `GET /content-manager/collection-types/<uid>/<documentId>?locale=<ru|kk>&status=<draft|published>`; проверять возвращённые documentId, locale, status/publishedAt. 404/пустая версия, locale fallback и ошибка доступа — разные состояния. Ответ RU на запрос KK не доказывает наличие KK.
- Схема: `GET /content-manager/content-types`, `GET /content-manager/components`; учитывать локализацию поля, target entity, required/unique, owner/inverse (mappedBy/inversedBy), media/components/Dynamic Zone. Отсутствующее в ответе поле не равно null; нельзя отправлять его как null или гарантировать сохранность без права чтения.
- Detail часто возвращает relation count, а не target IDs; читать `GET /content-manager/relations/<uid>/<documentId>/<field>?locale=<locale>&status=<status>&page=N&pageSize=100` полностью, сверять count/pagination/уникальность. Если одинаковый numeric ID/documentId повторился на разных страницах, диагностически повторить полный обход с другим pageSize (подтверждённый вариант 97 вместо 100), сверить total/count/unique и локаль, не исправлять CMS по одному неполному набору. Сравнивать по documentId; numeric ID разрешать из актуальной версии. Nonlocalized target не требует KK; для локализованного различать отсутствующий Draft, существующий Draft без Published и Published.
- Media сравнивать по числовым ID, компоненты — по смысловому содержимому, не техническим ID разных локалей. Существующие переводы и KK media не перезаписывать автоматически. Правила копирования полей, заполнения пустых локализованных значений, изменения inverse links и публикации зависимостей согласовывать по коллекции; не наследовать исключения одного workflow глобально.
- Перед write читать актуальное состояние, проверять ожидаемую семантику после write по GET, включая RU Draft/Published, KK Draft/Published и targets в согласованном scope конкретного workflow (Attribute Locale не делает глубокий аудит targets). Не повторять неопределённый PUT/POST. Сохранять before, expected, pending, стадию и диагностику; при неоднозначном исходе остановить новые writes. История и journal не заменяют DB backup.

## HISTORICAL / EXPERIMENT — Category

- `locale/category/normalizer.js`: массовый seed KK content/media/components → additive missing relations → Publish. Исторически защищал key/code/slug; `SHARED_SEED_GUARD=['code']` блокировал создание KK при непустом shared RU.code после случая потери RU Draft.code («Заколки»). Зафиксирован риск изменения shared RU данных при записи KK, также актуальный для проверки key. Не переносить старый список разрешённых полей как универсальный.
- Прежние content rules: сохранялись KK name/description/локализованные значения и существующие media; filters_app и title брались из RU, структуры repeatable components/DZ сравнивались по длине, типу, смысловому key. Это политика старого скрипта, а не текущий mapping; действующий согласованный контракт 31 поля описан в разделе Sync Categories.
- Старые relations: parent, brand, product — writable в алгоритме; categories, products, top_brands — inverse; только missing connect до 20, extra/unsupported links блокировали. Прежняя последовательность публикации RU и KK заменена новым Category relations workflow, не применять к новой локализации.
- Recovery IndexedDB `tm-category-normalizer-production-v1`: pending before/expected; прежний скрипт допускал только однократный guarded RU Draft PUT при точно установленной потере непустых top-level scalar/media в пустое значение, неизменных RU Published, RU relations, KK Published и остальных данных. Nested/relations drift не восстанавливался автоматически. Поздняя KK публикация могла снять pending read-only при точном совпадении. Recovery был проверен синтетически, не во всех live случаях.
- Исторически 2026-11-18 pending «Заколки» снят, следующий links PUT Category y3m74pjmlm7xbrvvt0h3vdkd дал RU drift; текущее состояние неизвестно. Не очищать старый journal до проверки; если нужен recovery, брать точную старую версию из Git History, не запускать массовый normalizer заново.

## SUPERSEDED / EXPERIMENT — прежний Product normalizer

- `locale/product/normalizer.js`: browser prototype для всех RU Product, KK seed → additive owner-side relations → KK Publish. Live create/write не подтверждён; mock tests не являются production validation. Исключались key, InStock/inStock; уникальный KK.key не копировался из RU. Для новой KK localized scalar (кроме name, boolean/media) оставлялся null; существующие KK переводы и media сохранялись, несовпадение shared fields и структуры компонентов блокировало write. Эти field rules требуют нового согласования.
- Legacy Product.category (inverse) непустой → пропуск, Product.categories — рабочая catalog relation; inverse links и extra KK links не пересобирались. Publish прототипа требовал опубликованных KK dependencies и точного совпадения Published relations с KK Draft, включая attributes. Это отличается от допустимых unpublished targets в текущем sync/categories.js; не переносить автоматически. Product/Attribute/Category/Brand dependencies не публиковать без согласованного scope.
- IndexedDB `tm-product-normalizer-production-v1`; legacy quarantine Product fajndt11d4br9jmuy32n9xq9. Не считать незавершённый pending актуальным без live проверки.
- `locale/product/localizer.mjs` (Node.js) — отдельный legacy recovery, имел audit/default, --apply, --only, --probe, --recover-pending; кандидат create использовал Public REST PUT /api/products/<documentId>?locale=kk&status=draft с {data:localizedFields} и отдельным API token, без доказательства безопасного массового создания. Защищал key и RU версии, хранил `product-kk-backups/` и `product-kk-apply-progress.jsonl`. Recovery различал exact expected (complete), unchanged original (save), draft expected/published unchanged (publish), RU drift, изменение KK key и partial/external change (STOP). Старые Node backups/journal несовместимы с browser IndexedDB; не удалять локальные backups, извлекать точный исторический скрипт только для согласованного recovery.

## SUPERSEDED / EXPERIMENT — прежний Attribute preflight

- `locale/attribute/preflight.js` и `locale/attribute/dry-run.js` — GET-only инструменты конкретной RU карточки Attribute. Не было apply-реализации. Полезный read contract: схема полей/relations + четыре версии + все страницы relations; проверка локализованности target и Draft/Published dependencies; JSON отчёты с omittedFields, relation counts, blockers/warnings.
- В старой диагностике `shade` (api::shade.shade) и `volume` (api::volume.volume) считались shared nonlocalized dictionaries; не требовать от них KK локали, подтвердить live schema при разработке. Остальные targets проверять отдельно; locale fallback не равен KK. После seed повторно читать links — Strapi может сам скопировать shared relation, не делать дублирующий connect.
- Dry-run только предлагал `PUT /content-manager/collection-types/api::attribute.attribute/<documentId>?locale=kk` (seed с locale:kk, затем connect missing) и `POST .../actions/publish?locale=kk` (поля + relation deltas). В рамках старого эксперимента эти KK writes не были подтверждены live; действующие Attribute Locale и Sync описаны в разделе 2. Старые blockers (нет RU Published, RU Draft≠Published, уже есть KK, непрочитанные поля, непроверяемый count, unsupported components/targets) — консервативная политика эксперимента, не переносить без согласования. Media candidate payload использовал numeric ID; не копировать permission-limited поля как null.

---

## HISTORICAL — Разовая сверка и миграция Brand из Bitrix (2026-12-24–25)

Это отдельная завершённая операция, не действующий Sync Brands RU → KK и не новый runtime workflow. Источник — выгрузка каталога брендов Bitrix; сопоставление с существующими документами Strapi, без массового создания отсутствующих брендов. Для нового запуска получить свежие источники и заново согласовать scope.

- Bitrix Admin: HTML list элементов; строки `tr.main-grid-row-body[data-id]`, native pagination, проверять все страницы, уникальность ID и реальные заголовки/колонки. HTML grid не считать JSON API; не угадывать параметры фильтра или размер страницы. Для разового обмена CSV: title, country, bitrix_id, active, code, isNew; дополнительные колонки источника не являются разрешением на запись. Сопоставлять по нормализованным title/name в обеих локалях, проверять уникальность documentId; неоднозначные/отсутствующие совпадения вручную, без fuzzy auto-match. title/name служат для поиска, не для перезаписи названий.
- Целевой whitelist ровно 7 полей: active, bitrix_id, isNew, code, slug, key, brand_country. code/slug/key ← один исходный code Bitrix. Страна разрешается через справочник Brand Country; сопоставлять код/нормализованное название и documentId, использовать числовой ID актуального Draft target соответствующей локали. Не подставлять RU ID в KK, не считать отсутствие перевода или страны разрешением на очистку связи. Config → match → diff четырёх версий → план только изменённых записей → контрольный пилот. Не переносить лишние поля источника, компоненты, media и остальные relations.
- LIVE: обычный list Brand отдаёт root scalar и brand_country inline; для финального целевого аудита достаточно пакетного чтения Brand + справочника по locale/status, сравнивать по documentId, проверять locale и publishedAt. `status` в ответе может быть состоянием документа, а не физической версией. Не смешивать версии и не считать совпадение Draft доказательством Published.
- LIVE-пилоты: частичный PUT Draft с последующим Publish, затем прямой POST `/content-manager/collection-types/api::brand.brand/<documentId>/actions/publish?locale=ru|kk` с изменёнными полями без предварительного PUT. Для связи применён native delta `brand_country: {connect:[{id,documentId,locale,isTemporary:true}],disconnect:[]}` при добавлении. Не использовать как универсальный контракт замены/очистки; сверять исходное состояние и native payload. RU Publish мог автоматически перенести shared active/bitrix_id/isNew/code в KK Published; локализованные/прочие значения проверять отдельно, не отправлять лишние поля повторно. Сначала RU, затем только необходимый KK write; отдельная публикация Published при совпавшем Draft нужна только в рамках явно согласованной сверки всех версий.
- Важный риск LIVE: публикация частичного payload всё равно публикует содержимое Draft. Компоненты могут пересоздаваться с новыми ID; сравнивать логическое содержимое и реальные связи, не только numeric component ID/count. Зафиксированы изменения Published dynamic, brandPage, productPageBrand при отличавшемся Draft, включая изменённые counts и ссылки. Не утверждать, что неизменённые поля гарантированно сохранены. Для строгой защиты сравнивать Published с ожидаемым Draft-планом и отдельным снимком защищённых полей; при необходимости до write отдельно решать, допустима ли публикация уже имеющихся Draft-изменений. Сбой/неопределённый write → сохранить pending и снимки, GET-only recovery перед продолжением, не ретраить write вслепую. Не восстанавливать весь документ из shallow list.
- Последний исторический прогон был завершён с проверкой только целевых полей (target_fields_only), а не полной гарантией сохранности компонентов. Финальный независимый отчёт подтвердил 468 сопоставленных документов × 7 полей × 4 версии = 13 104/13 104 совпадений, 0 различий/недоступных значений, 8 GET, 0 writes. Это доказательство результата по whitelist, не полный аудит integrity всего Brand. Не повторять старую массовую миграцию по этому результату. Остаточные задачи вести в Issues. Сырые снимки CMS, персональные данные авторов, ID и исходные выгрузки в публичный GitHub не переносить.

## CANONICAL — GET-only поиск устаревших ключей в ссылках CMS

Назначение: после изменения ключа сущности найти реальные URL/deeplink, которые остались в контенте; итог — CSV с карточками для ручного исправления, без Save/Publish. Не подменять поиск ссылок заменой названия бренда, slug или текста описания. Для конкретной задачи scope, mappings, прогресс и исключения — Issue.

- Сначала GET `/content-manager/content-types` и `/content-manager/components` (response.data[]), использовать уже сохранённые актуальные схемы. Учитывать localized, draftAndPublish, kind; для локализованных D&P записей явно RU/KK × draft/published, если задача требует проверки обеих физических версий. Для обычных collection types — list `/content-manager/collection-types/<uid>`; для single type — detail `/content-manager/single-types/<uid>?locale=...&status=...` (response.data). Проверять documentId, locale, publishedAt и полноту. Не считать 403 или отсутствие поля нулём совпадений.
- Оптимальная стратегия: server-side `filters[field][$containsi]` (или $or по полям и ключам) на доступных scalar/обычных компонентах; сначала положительный и отрицательный контроль по существующей ссылке, проверять total. LIVE: `filters[brandPage][header][deeplink][$eq]` вернул total=1 для существующего значения и 0 для невозможного; вложенный DZ `filters[dynamic][items][deeplink][$eq]` дал HTTP 400. Это не универсальное доказательство для других операторов и путей. Для малых коллекций — последовательный getAll с фиксированной пагинацией и локальным поиском, без лишних GET на карточку. Product/Attribute не сканировать целиком без необходимости; отрицательный фильтр без положительного контроля не доказательство полноты.
- Admin list может не возвращать глубокие вложенные поля даже с explicit populate. LIVE сравнение Brand list/detail подтвердило: list возвращал shallow dynamic, brandPage, productPageBrand; detail `/content-manager/collection-types/<uid>/<documentId>?locale=...&status=...` вернул вложенные компоненты и deeplink. Не считать пропуски пустыми. Для каждого фактического __component сверять schema, рекурсивно проверять наличие текстовых полей и вложенных компонентов; null/[] допустимы, отсутствующий ключ — gap. Проверять отдельно обычный component и DZ. Для unfilterable DZ читать список один раз, сканировать уже доступные поля и делать detail только по документам/версиям с доказанным gap в релевантных полях. Сохранять кандидатные IDs и не запрашивать detail несколько раз на один scope. Отдельные relation targets проверять в их коллекциях, не рекурсировать по графу связей; relation count не является содержимым компонента.
- Извлечение: string/text/richtext/uid/JSON/blocks и вложенные компоненты по схеме; в явном поле ссылки проверять полное значение (включая относительный путь), в HTML — атрибуты href/src и прочие URL, в тексте — только URL/route, не обычное упоминание. Декодировать HTML entities и учитывать URL-encoding; case-insensitive matching, точный сегмент/параметр с допустимым суффиксом Bitrix `_id...`, не глобальная замена в слове. Предлагать newLink с заменой только подтверждённого старого ключа, сохранять остальную ссылку; неоднозначные совпадения отдельно на review. Не проверять внешнее содержимое Tilda и других страниц как CMS-поля.
- CSV BOM, разделитель ;, name/documentId/locale/status/field (индексы компонентов)/oldLink/newLink/cmsUrl. Admin edit URL для collection type: `/admin/content-manager/collection-types/<uid>/<documentId>?plugins[i18n][locale]=<locale>`; single type без documentId. Сохранять физическую версию в CSV отдельно от URL (редактирование Draft); объединять одинаковые совпадения без потери scope. Отчёт JSON: coverage по uid/locale/status, records, matches, missingFields/unknownComponents, errors, requests, writes=0, elapsed. Progress и возможность остановить долгий scan; неполное покрытие явно incomplete. Полные снимки для небольших single types сохранять до reload, чтобы повторно проверять вложенность без новых запросов.
- LIVE-валидация single types: Home Page и Web Home Page — четыре последовательных GET, `data.sections` с фактическими компонентами. В Web Home Page `home.web-main-banners.banners` — relation, баннеры отдельно; `home.web-products.link`, `home.web-promotions.link`, `home.web-articles.link` — поля секций. Снимки сверены с полученной схемой: нет отсутствующих текстовых/компонентных полей на имеющихся экземплярах. В Home Page проверять items.deeplink, items.stories.deeplink, cards.deeplink, deeplink, headerDeeplink и остальные поля по схеме. Наличие обоих физических версий relation в snapshot не считать доказательством их правильности или полного покрытия target collection.
- Ошибки предыдущих экспериментов: root server filters не гарантировали покрытие nested/DZ, глубокий populate list не устранил gaps, поиск regex только абсолютных URL мог пропустить относительные, строгая граница ключа перед underscore пропускала Bitrix `_id`. Нельзя считать общий нулевой отчёт завершённым при наличии incompleteScopes. Проверять по коллекциям, сохранять coverage и переносить незавершённую работу в Issue.

