# Скрипты репозитория

Краткий каталог активных скриптов: назначение и архитектура. Подробные рабочие контракты и история хранятся отдельно в `promts/project/context.md`.

## Strapi Admin — расширения

Весь runtime находится в `extension/`. Core — общие сервисы; UI/UX — улучшения нативного интерфейса; Features — дополнительные возможности; Tools — самостоятельные инструменты; Workflows — бизнес-процессы. Единый реестр `core/manifest.json` задаёт пути и порядок автозагрузки Core → UI/UX → Features; Tools/Workflows запускаются по требованию. Версий и флагов подключения отдельных модулей нет.

| Скрипт | Функция и архитектура |
|---|---|
| [`core/extension.js`](./extension/core/extension.js) | Самостоятельный Tampermonkey loader: запуск из постоянного кеша без проверки GitHub; `forceUpdate()` скачивает проверенный main snapshot (Git Blob SHA) и обновляет кеш. Привилегированный транспорт GitHub/Bitrix, локальный опциональный PAT. |
| [`core/api.js`](./extension/core/api.js) | Общий Strapi API: Admin JWT, HTTP/JSON, адаптивная очередь чтения, последовательные записи по умолчанию, GET retry, пагинация и статистика. |
| [`core/bitrix.js`](./extension/core/bitrix.js) | Чтение карточки товара и оригинальных изображений Bitrix через ограниченный GM-транспорт loader; существующая сессия менеджера. |
| [`features/common/publisher.js`](./extension/features/common/publisher.js) | Публикация текущей записи по Alt+Enter через штатную кнопку Strapi. |
| [`features/collection/product/barcodeExtractor.js`](./extension/features/collection/product/barcodeExtractor.js) | Alt+B на карточке Product: читает barcode первого связанного Attribute текущей локали, копирует в буфер и показывает уведомление. |
| [`features/common/launcher.js`](./extension/features/common/launcher.js) | Alt+L, вкладки Tools/Workflows, встроенная UI-авторизация, реестр и JS из закреплённого commit snapshot, защита от повторного запуска. |
| [`features/common/translator.js`](./extension/features/common/translator.js) | Переводит отдельные поля RU Draft → KK Draft через OpenAI: Product, Brand Filter Profile (включая имена фильтров), Brand Country (title). Заполняет пустые поля, Save/Publish вручную. |
| [`core/design.js`](./extension/core/design.js) | Общая визуальная основа: токены и SVG Strapi, Light/Dark, поиск, навигация, цветовые образцы, toast и прогресс. |
| [`core/dom.js`](./extension/core/dom.js) | Общий MutationObserver, подписки UI-модулей с фильтрацией изменений и событий, пакетное обновление через rAF. |
| [`ui-ux/collection/attribute.js`](./extension/ui-ux/collection/attribute.js) | Вкладки Content/AR/Marketing/System карточки Attribute, show/hide нативных полей. |
| [`ui-ux/collection/product.js`](./extension/ui-ux/collection/product.js) | Вкладки контента, фильтров и системных полей Product; смысловые группы без перемещения нативных React-полей. |
| [`ui-ux/relation/attribute.js`](./extension/ui-ux/relation/attribute.js) | Navigator торговых предложений Product.attributes: поиск, пагинация, ссылки, объём, оттенок и HEX-образцы; нативное управление связями. |
| [`ui-ux/relation/shade.js`](./extension/ui-ux/relation/shade.js) | Реальные цветовые образцы выбранных Shade-связей в любых коллекциях; нативный поиск и механика сохранены. |
| [`ui-ux/common/sidebar.js`](./extension/ui-ux/common/sidebar.js) | Единая боковая навигация: вложенные группы коллекций и Single Types, поиск, состояние групп, нативное глобальное меню снизу, скрытие по Alt+S. |
| [`ui-ux/common/recordList.js`](./extension/ui-ux/common/recordList.js) | Настройка таблиц Content Manager: бейджи доступных локалей RU/KK, переходы в записи, управление отображением строк. |
| [`ui-ux/common/recordListToolbar.js`](./extension/ui-ux/common/recordListToolbar.js) | Компактные Header и Toolbar списка: Back, заголовок и счётчик, поиск, фильтры, текущая локаль RU/KK, настройки и создание записи; CSS Grid без перемещения React-узлов. |
| [`ui-ux/common/entryLayout.js`](./extension/ui-ux/common/entryLayout.js) | Компоновка штатных действий записи рядом с Draft/Published без копирования React-кнопок. |

UI/UX разделён на `collection` (конкретные карточки), `relation` (целевые связи), `common` (общий интерфейс). Визуальный стандарт — [Strapi Design System](https://design-system.strapi.io/); Общая инфраструктура — `window.__tm.design`, `window.__tm.dom`, `window.__tm.api`.

## Strapi Admin — Tools

Инструменты запускаются через Launcher (Alt+L → Tools); реестр — массив `tools` в `extension/core/manifest.json`.

| Скрипт | Функция и архитектура |
|---|---|
| [`extractor/brandActiveProducts.js`](./extension/tools/extractor/brandActiveProducts.js) | Читает все Product-связи открытого Brand, отбирает активные товары и выгружает `documentId` в CSV. |
| [`extractor/categoryTreeProducts.js`](./extension/tools/extractor/categoryTreeProducts.js) | Рекурсивно обходит дочерние Category, собирает уникальные связанные Products и экспортирует CSV. |
| [`pusher/brandProductsDeactivate.js`](./extension/tools/pusher/brandProductsDeactivate.js) | Выключает `active` у связанных с Brand товаров: проверка, последовательные небольшие батчи Save/Publish, верификация и CSV результата. |
| [`pusher/relationCleanup.js`](./extension/tools/pusher/relationCleanup.js) | Очищает скрытые старые Published-связи и дубли ручных Home page product sliders через `set`: preview, выбор, сохранение порядка, проверка; Publish вручную. |
| [`service/dom.js`](./extension/tools/service/dom.js) | Снимок DOM текущей страницы в буфер обмена, с fallback на стандартное копирование. |
| [`service/layout.js`](./extension/tools/service/layout.js) | Сопоставляет порядок полей Product/Attribute в UI с `layouts.edit`; dry-run, подтверждённая запись configuration и GET-проверка. |
| [`service/network.js`](./extension/tools/service/network.js) | Перехватывает same-origin `fetch`/XHR между Start и Stop; собирает диагностический JSON запросов и ответов. |
| [`service/schema.js`](./extension/tools/service/schema.js) | GET-only JSON схемы коллекции, layout, компонентов, target types и примеров записей RU/KK Draft/Published. |
| [`service/styles.js`](./extension/tools/service/styles.js) | Извлекает вычисленные стили, CSS-правила и токены Strapi; группирует снимки по native/modified/custom и экспортирует JSON. |


## Strapi Admin — Workflows

Launcher (Alt+L → Workflows), реестр — массив `workflows` в `extension/core/manifest.json`. Locale создаёт и публикует недостающие KK без копирования relations; существующие Published/Modified KK не обрабатываются Locale. Sync: Config → подтверждение → последовательная запись KK → проверка каждой записи и CSV, без повторного полного аудита. Не создаёт отсутствующие локали. Общий адаптивный GET scheduler в `core/api.js`; специальные проверки пагинации и fallback `pageSize=100 → 97` при подтверждённом межстраничном дубле остаются в соответствующих workflows.

| Скрипт | Функция и архитектура |
|---|---|
| [`locale/product.js`](./extension/workflows/locale/product.js) | Нормализует KK-локали Product: создание, публикация Draft, проверка целостности и зависимостей, журнал, итоговый аудит и CSV. |
| [`locale/attribute.js`](./extension/workflows/locale/attribute.js) | Нормализует KK-локали Attribute: создание/публикация, проверка записи и Published dependencies, checkpoint, аудит и отчёты. |
| [`sync/products.js`](./extension/workflows/sync/products.js) | Зеркалирует согласованные поля, media и relations RU → KK, защищает переводы; Config через общий API, проверка каждой изменённой записи и CSV, без полного финального аудита. |
| [`sync/attributes.js`](./extension/workflows/sync/attributes.js) | Зеркалирует 31 из 37 бизнес-полей, включая media и связи; исключает price, label_sales, isInStock, key, bitrix_id, isGift. Строгий контракт, журнал и проверка целостности. |
| [`sync/categories.js`](./extension/workflows/sync/categories.js) | Синхронизирует согласованные поля и связи Category; сохраняет переводы filters_app и productsLabelFilter по ключам, защищает локализованный контент и баннеры. Legacy products, контрольный Publish и проверка целостности. |
| [`sync/brands.js`](./extension/workflows/sync/brands.js) | Зеркалирует RU Draft → KK четыре поля: brand_country, dynamic, brandPage, productPageBrand, включая вложенные media и relations; защищает остальные поля, выполняет Save/Publish с проверкой, журналом и CSV. |
| [`catalog/groupForward.js`](./extension/workflows/catalog/groupForward.js) | Переносит недостающие Products из source Category в target по парам, только connect, dry-run и проверка. |
| [`catalog/groupMirror.js`](./extension/workflows/catalog/groupMirror.js) | Выравнивает Products внутри групп Category, добавляет недостающие связи с проверкой. |
| [`catalog/checkNewbies.js`](./extension/workflows/catalog/checkNewbies.js) | Аудит всех RU Product по пяти обязательным полям, нормализация `newFrom1C` с исключениями для подарков и barcode `2000*`; подтверждение, контрольный Save/Publish, последовательная обработка, проверка и CSV `productDocumentId`. |
| [`migrator/product.js`](./extension/workflows/migrator/product.js) | Одиночная миграция открытого RU Product по ссылке Bitrix Admin: preview, недостающий текст/media, очистка начальных `<br>` в импортируемом HTML, active и categories по полному пути, `newFrom1C=false` независимо от полноты, Save/Publish с проверкой. Без Matcher, CSV и Node.js. |

`catalog/checkNewbies.js` — отдельный аудит наполненности карточек для приложения. Правила определения флага в существующих миграторах отличаются; повторный аудит после миграции актуализирует маркер.

Прежние раздельные Config/Syncer и root locale не входят в активный runtime. Промпты перевода — [`promts/translator/`](./promts/translator). Подробные контракты и диагностика — [`promts/project/context.md`](./promts/project/context.md).

## Массовая миграция Bitrix ↔ Strapi

Отдельно от одиночного Product Migrator в Launcher: два независимых pipeline: `config` (Strapi) → `matcher` (Bitrix) → `importer` (Node.js).

| Скрипт | Функция и архитектура |
|---|---|
| [`migrator/products/config.js`](./migrator/products/config.js) | Извлекает Product из Strapi в CSV для сопоставления: данные записи и связи, с постраничным чтением и диагностикой. |
| [`migrator/products/matcher.js`](./migrator/products/matcher.js) | Сопоставляет товары с каталогом Bitrix по точному названию и общему штрихкоду; сохраняет CSV и checkpoint. |
| [`migrator/products/importer.mjs`](./migrator/products/importer.mjs) | По CSV обновляет Product в Strapi: активность, медиа, недостающий контент и категории; dry-run/apply, проверка и журнал. |
| [`migrator/products/starter.ps1`](./migrator/products/starter.ps1) | PowerShell-обёртка запуска Node.js `importer.mjs --apply` с системным хранилищем сертификатов. |
| [`migrator/attributes/config.js`](./migrator/attributes/config.js) | Извлекает Attribute и связанные Shade/Volume из Strapi в CSV; чтение всех страниц и справочников. |
| [`migrator/attributes/matcher.js`](./migrator/attributes/matcher.js) | Сопоставляет Attribute с Bitrix по штрихкоду; готовит CSV для обновления active, Media, Volume и ручного review Shade/Volume. |
| [`migrator/attributes/importer.mjs`](./migrator/attributes/importer.mjs) | Обновляет Attribute из CSV: active/Media и подтверждённые изменения Volume; защищённая публикация, проверка и отчёты. |
| [`migrator/attributes/starter.ps1`](./migrator/attributes/starter.ps1) | PowerShell-обёртка запуска Node.js `importer.mjs --apply` с системным хранилищем сертификатов. |

## Helpdesk — n8n workflows

| Workflow | Функция и архитектура |
|---|---|
| [`helpdesk/workflow.json`](./helpdesk/workflow.json) | Telegram → n8n → Notion: регистрация сотрудника, приём обращения с текстом/медиа и создание карточки обращения. |
| [`helpdesk/notifications.json`](./helpdesk/notifications.json) | Notion → webhook n8n → Telegram: отправляет уведомления об изменении статусов обращения. |
