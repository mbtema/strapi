# Скрипты репозитория

Краткий каталог активных скриптов: назначение и архитектура. Подробные рабочие контракты и история хранятся отдельно в `promts/project/context.md`.

## Strapi Admin — расширения

| Скрипт | Функция и архитектура |
|---|---|
| [`extension/extension.js`](./extension/extension.js) | Tampermonkey loader: подключает `features` и `ui-ux` через manifests, запускает кешированные модули, проверяет commit snapshot и Git blob SHA; `forceUpdate()` обновляет кеш и перезагружает CMS. |
| [`features/alt-enter-publisher.js`](./extension/features/alt-enter-publisher.js) | Публикация текущей записи по `Alt+Enter` через штатную кнопку интерфейса Strapi. |
| [`features/tools-launcher.js`](./extension/features/tools-launcher.js) | Панель `Alt+P`: читает `manifests/tools.json`, группирует инструменты и загружает JS из GitHub при запуске; защищает от повторного параллельного запуска. |
| [`ui-ux/designSystem.js`](./extension/ui-ux/designSystem.js) | Общая визуальная основа: официальные токены и SVG-иконки Strapi, синхронизация Light/Dark, компоненты поиска и навигации, цветовые образцы и модальные окна прогресса. |
| [`ui-ux/collection/attribute.js`](./extension/ui-ux/collection/attribute.js) | Вкладки Content/AR/Marketing/System карточки Attribute, show/hide нативных полей. |
| [`ui-ux/collection/product.js`](./extension/ui-ux/collection/product.js) | Вкладки контента, фильтров и системных полей Product; смысловые группы без перемещения нативных React-полей. |
| [`ui-ux/relation/attribute.js`](./extension/ui-ux/relation/attribute.js) | Navigator торговых предложений Product.attributes: поиск, пагинация, ссылки, объём, оттенок и HEX-образцы; нативное управление связями. |
| [`ui-ux/relation/shade.js`](./extension/ui-ux/relation/shade.js) | Реальные цветовые образцы выбранных Shade-связей в любых коллекциях; нативный поиск и механика сохранены. |
| [`ui-ux/common/sidebar.js`](./extension/ui-ux/common/sidebar.js) | Единая боковая навигация: вложенные группы коллекций и Single Types, поиск, состояние групп, нативное глобальное меню снизу, скрытие по Alt+S. |
| [`ui-ux/common/recordList.js`](./extension/ui-ux/common/recordList.js) | Настройка таблиц Content Manager: бейджи доступных локалей RU/KK, переходы в записи, управление отображением строк. |
| [`ui-ux/common/recordListToolbar.js`](./extension/ui-ux/common/recordListToolbar.js) | Компактные Header и Toolbar списка: Back, заголовок и счётчик, поиск, фильтры, текущая локаль RU/KK, настройки и создание записи; CSS Grid без перемещения React-узлов. |
| [`ui-ux/common/entryLayout.js`](./extension/ui-ux/common/entryLayout.js) | Компоновка штатных действий записи рядом с Draft/Published без копирования React-кнопок. |

UI/UX разделён на `collection` (конкретные карточки), `relation` (целевые связи), `common` (общий интерфейс). Визуальный стандарт — [Strapi Design System](https://design-system.strapi.io/); `designSystem.js` загружается первым.

## Strapi Admin — Tools

Инструменты запускаются через Tools Launcher; реестр — `extension/manifests/tools.json` (`file`, `group`).

| Скрипт | Функция и архитектура |
|---|---|
| [`extractor/brandActiveProducts.js`](./extension/tools/extractor/brandActiveProducts.js) | Читает все Product-связи открытого Brand, отбирает активные товары и выгружает `documentId` в CSV. |
| [`extractor/categoryTreeProducts.js`](./extension/tools/extractor/categoryTreeProducts.js) | Рекурсивно обходит дочерние Category, собирает уникальные связанные Products и экспортирует CSV. |
| [`pusher/brandProductsDeactivate.js`](./extension/tools/pusher/brandProductsDeactivate.js) | Выключает `active` у связанных с Brand товаров: проверка, последовательные небольшие батчи Save/Publish, верификация и CSV результата. |
| [`catalog/groupForward.js`](./extension/tools/catalog/groupForward.js) | Переносит недостающие Products из source Category в target по настроенным парам; только `connect`, без удаления существующих связей, с dry-run и проверкой. |
| [`catalog/groupMirror.js`](./extension/tools/catalog/groupMirror.js) | Выравнивает Products внутри именованных групп Category: объединяет множества и добавляет недостающие связи; последовательные группы, проверка и адаптивная параллельность. |
| [`config/categoryRelations.js`](./extension/tools/config/categoryRelations.js) | GET-only конфигурация и отбор Category для синхронизации связей RU → KK. |
| [`config/attribute.js`](./extension/tools/config/attribute.js) | GET-only сравнение бизнес-полей и связей Attribute RU/KK Draft, кроме `price`; CSV кандидатов и отдельный CSV заблокированных записей. |
| [`syncer/categoryRelations.js`](./extension/tools/syncer/categoryRelations.js) | Синхронизирует связи Category RU → KK по текущей карточке или CSV/Google Sheets; публикует только KK Category с relation delta, проверяет целостность и экспортирует результат. |
| [`syncer/attribute.js`](./extension/tools/syncer/attribute.js) | Синхронизирует поля и связи Attribute RU → KK по карточке или CSV/Google Sheets: частичный Save, Publish, контроль целостности, резервный снимок и CSV; изменения цены — предупреждения. |
| [`locale/product.js`](./extension/tools/locale/product.js) | Нормализует KK-локали Product: автоматический аудит RU/KK, нативное создание отсутствующих локалей и публикация Draft, проверка целостности, журнал и CSV. |
| [`locale/attribute.js`](./extension/tools/locale/attribute.js) | Нормализует KK-локали Attribute: создание и публикация, проверка самой записи и опубликованных зависимостей, адаптивное чтение, checkpoint и отчёты. |
| [`service/dom.js`](./extension/tools/service/dom.js) | Снимок DOM текущей страницы в буфер обмена, с fallback на стандартное копирование. |
| [`service/layout.js`](./extension/tools/service/layout.js) | Сопоставляет порядок полей Product/Attribute в UI с `layouts.edit`; dry-run, подтверждённая запись configuration и GET-проверка. |
| [`service/network.js`](./extension/tools/service/network.js) | Перехватывает same-origin `fetch`/XHR между Start и Stop; собирает диагностический JSON запросов и ответов. |
| [`service/styles.js`](./extension/tools/service/styles.js) | Извлекает вычисленные стили, CSS-правила и токены Strapi; группирует снимки по native/modified/custom и экспортирует JSON. |

## Локализация RU → KK

Рабочие инструменты: `extension/tools/locale/` создаёт и публикует KK-локали без копирования связей; `config/` выявляет расхождения существующих записей; `syncer/` синхронизирует согласованные поля и связи RU → KK. Published/Modified KK не обрабатываются инструментами Locale. Промпты перевода — [`promts/translator/`](./promts/translator). Подробные контракты и исторические эксперименты — [`promts/project/context.md`](./promts/project/context.md). Прежние скрипты корневой папки `locale/` удалены и не входят в активный runtime.

## Миграция Bitrix ↔ Strapi

Два независимых pipeline: `config` (Strapi) → `matcher` (Bitrix) → `importer` (Node.js).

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
