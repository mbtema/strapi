# Скрипты репозитория

Краткий каталог активных скриптов: назначение и архитектура. Подробные рабочие контракты и история хранятся отдельно в `promts/project/context.md`.

## Strapi Admin — расширения

Весь runtime находится в `extension/`. Core — общие сервисы; UI/UX — улучшения нативного интерфейса; Features — дополнительные возможности; Tools — самостоятельные инструменты; Workflows — бизнес-процессы. Единый реестр `core/manifest.json` задаёт пути и порядок автозагрузки Core → UI/UX → Features; Tools/Workflows запускаются по требованию. Версий и флагов подключения отдельных модулей нет.

| Скрипт | Функция и архитектура |
|---|---|
| [`core/extension.js`](./extension/core/extension.js) | Самостоятельный Tampermonkey loader: запуск из постоянного кеша без проверки GitHub; `forceUpdate()` скачивает проверенный main snapshot (Git Blob SHA) и обновляет кеш. Привилегированный транспорт GitHub/Bitrix, локальный опциональный PAT. |
| [`core/api.js`](./extension/core/api.js) | Общий Strapi API: Admin JWT, HTTP/JSON, FIFO (2 чтения / 1 запись), без адаптивности и RPS cap; GET retry/backoff, таймауты 30/60 сек., getAll коллекций Draft по умолчанию, пагинация 500/100 (максимум 1000), статистика HTTP и страниц; Public API только GET конкретного бренда. |
| [`core/bitrix.js`](./extension/core/bitrix.js) | Чтение карточки товара и оригинальных изображений Bitrix через ограниченный GM-транспорт loader; существующая сессия менеджера. |
| [`features/common/publisher.js`](./extension/features/common/publisher.js) | Публикация текущей записи по Alt+Enter через штатную кнопку Strapi. |
| [`features/product/barcodeExtractor.js`](./extension/features/product/barcodeExtractor.js) | Alt+B на карточке Product: читает barcode первого связанного Attribute текущей локали, копирует в буфер и показывает уведомление. |
| [`features/common/launcher.js`](./extension/features/common/launcher.js) | Alt+L, вкладки Tools/Workflows, встроенная UI-авторизация, реестр и JS из закреплённого commit snapshot, защита от повторного запуска. |
| [`features/common/translator.js`](./extension/features/common/translator.js) | Переводит отдельные поля RU Draft → KK Draft через OpenAI: Product, Brand Filter Profile (включая имена фильтров), Brand Country (title). Заполняет пустые поля, Save/Publish вручную. |
| [`features/common/updater.js`](./extension/features/common/updater.js) | Обновление snapshot расширений через общий loader. |
| [`features/common/imageViewer.js`](./extension/features/common/imageViewer.js) | Просмотр изображений в Strapi Admin. |
| [`features/product/fieldClear.js`](./extension/features/product/fieldClear.js) | Очистка name1, name2 и detail_text в существующей Product RU/KK Draft без автоматического Save/Publish. |
| [`features/product/productMigrator.js`](./extension/features/product/productMigrator.js) | Одиночная миграция RU Draft Product по ссылке Bitrix Admin: Compare, перенос согласованных данных, newFrom1C=false, Save/Publish с проверкой. |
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
| [`extractor/brandActiveProducts.js`](./extension/tools/extractor/brandActiveProducts.js) | Читает Product-связи открытого Brand, пакетами по 50 проверяет active RU Draft и выгружает `documentId` в CSV. |
| [`extractor/categoryTreeProducts.js`](./extension/tools/extractor/categoryTreeProducts.js) | Рекурсивно обходит дочерние Category, собирает уникальные связанные Products и экспортирует CSV. |
| [`pusher/brandProductsDeactivate.js`](./extension/tools/pusher/brandProductsDeactivate.js) | Выключает `active` у связанных с Brand товаров: проверка, последовательные Save/Publish, верификация и CSV результата. |
| [`pusher/relationCleanup.js`](./extension/tools/pusher/relationCleanup.js) | Очищает скрытые старые Published-связи и дубли ручных Home page product sliders через `set`: preview, выбор, сохранение порядка, проверка; Publish вручную. |
| [`service/dom.js`](./extension/tools/service/dom.js) | Снимок DOM текущей страницы в буфер обмена, с fallback на стандартное копирование. |
| [`service/layout.js`](./extension/tools/service/layout.js) | Сопоставляет порядок полей Product/Attribute в UI с `layouts.edit`; dry-run, подтверждённая запись configuration и GET-проверка. |
| [`service/network.js`](./extension/tools/service/network.js) | Перехватывает same-origin `fetch`/XHR между Start и Stop; собирает диагностический JSON запросов и ответов. |
| [`service/schema.js`](./extension/tools/service/schema.js) | GET-only JSON схемы коллекции, layout, компонентов, target types и примеров записей RU/KK Draft/Published. |
| [`service/styles.js`](./extension/tools/service/styles.js) | Извлекает вычисленные стили, CSS-правила и токены Strapi; группирует снимки по native/modified/custom и экспортирует JSON. |


## Strapi Admin — Workflows

Launcher (Alt+L → Workflows), реестр — массив `workflows` в `extension/core/manifest.json`. Locale создаёт и публикует недостающие KK без копирования relations; существующие Published/Modified KK не обрабатываются Locale. Attribute Sync: Config → Sync → Report без подтверждения и повторных GET; остальные Sync пока используют прежний контракт с подтверждением и проверкой каждой записи. Не создаёт отсутствующие локали. Общая фиксированная очередь в `core/api.js`; условный Populate-first для Product/Category Sync, нативное чтение при одной странице связей; специальные проверки пагинации и fallback `pageSize=100 → 97` при подтверждённом межстраничном дубле остаются в соответствующих workflows.

| Скрипт | Функция и архитектура |
|---|---|
| [`locale/product.js`](./extension/workflows/locale/product.js) | Config RU/KK Draft по 1000, создание отсутствующей KK по контракту Fill → Save → Publish без relations, существующая KK Draft — один POST с {}, Published/Modified пропускаются. Launcher progress и CSV ошибок/KK без RU; без recovery и повторного аудита. |
| [`locale/attribute.js`](./extension/workflows/locale/attribute.js) | Config RU/KK Draft по 1000, создание отсутствующей KK из RU без relations (GET → PUT → POST), существующая KK Draft — один POST с {}, Published/Modified пропускаются. Launcher progress, CSV ошибок и KK без RU; без recovery, confirmation и повторного аудита. |
| [`sync/products.js`](./extension/workflows/sync/products.js) | Зеркалирует согласованные поля, media и relations RU → KK, защищает переводы; Config через общий API, проверка каждой изменённой записи и CSV, без полного финального аудита. |
| [`sync/attributes.js`](./extension/workflows/sync/attributes.js) | Зеркалирует 30 полей RU → KK Draft, исключает price, label_sales, isInStock, key, bitrix_id, isGift и filtry. Последовательное чтение по 1000 с explicit populate, локальный diff, пакетное разрешение недостающих KK Product, один POST на изменение, CSV; без confirm, verify и recovery. |
| [`sync/categories.js`](./extension/workflows/sync/categories.js) | Синхронизирует согласованные поля и связи Category; сохраняет переводы filters_app и productsLabelFilter по ключам, защищает локализованный контент и баннеры. Legacy products, контрольный Publish и проверка целостности. |
| [`sync/brands.js`](./extension/workflows/sync/brands.js) | Зеркалирует RU Draft → KK четыре поля: brand_country, dynamic, brandPage, productPageBrand, включая вложенные media и relations; переиспользует KK зависимости при создании резервного снимка, защищает остальные поля, выполняет Save/Publish с проверкой, журналом и CSV. |
| [`catalog/groupForward.js`](./extension/workflows/catalog/groupForward.js) | Добавляет недостающие Products из Source в Target по фиксированным парам: пакетный Config (до 1500 связей, native fallback), один POST на товар со всеми Target, отчёт и CSV ошибок. Повторный запуск проверяет синхронизацию; без confirm и повторных GET. |
| [`catalog/groupMirror.js`](./extension/workflows/catalog/groupMirror.js) | Выравнивает Products внутри фиксированных групп Category: пакетный Config до 1500 связей, один POST на товар со всеми missing Category, отчёт и CSV ошибок; повторный запуск проверяет Draft. |
| [`catalog/checkNewbies.js`](./extension/workflows/catalog/checkNewbies.js) | Аудит RU Draft по пяти обязательным полям через серверный отбор кандидатов, исключения подарков и barcode `2000*`; один POST на изменение `newFrom1C`, отчёт, CSV `productDocumentId` и CSV ошибок. Без повторных GET и подтверждения. |
| [`catalog/translateCheck.js`](./extension/workflows/catalog/translateCheck.js) | GET-only аудит переводов Product RU → KK по name1, name2, detail_text; пакетные исключения подарков и barcode 2000*, pageSize=1000, локальная классификация без индивидуальных GET и fallback, CSV проблемных товаров. |

`catalog/checkNewbies.js` — отдельный аудит наполненности карточек для приложения. Одиночный Product Migrator сбрасывает флаг независимо от полноты; повторный аудит после миграции актуализирует маркер.

Прежние раздельные Config/Syncer и root locale не входят в активный runtime. Промпты перевода — [`promts/translator/`](./promts/translator). Подробные контракты и диагностика — [`promts/project/context.md`](./promts/project/context.md).

## Helpdesk — n8n workflows

| Workflow | Функция и архитектура |
|---|---|
| [`helpdesk/workflow.json`](./helpdesk/workflow.json) | Telegram → n8n → Notion: регистрация сотрудника, приём обращения с текстом/медиа и создание карточки обращения. |
| [`helpdesk/notifications.json`](./helpdesk/notifications.json) | Notion → webhook n8n → Telegram: отправляет уведомления об изменении статусов обращения. |
