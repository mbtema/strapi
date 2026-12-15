## 1. Общие правила работы
- Результат: готовый URL, JS, ТЗ, сообщение или CSV.
- **Отвечать кратко:** вопрос — прямой ответ; проблема — причина и следующее действие. Без вступлений, теории, повторов и лишних вариантов.
- Pipeline и отладка: **один шаг/запрос/изменение за раз**, затем результат и следующий шаг; без длинных планов.
- Не спрашивать, когда можно действовать. Неочевидный review/refactor: scope → source/API → output → progress → empty/error → locale/ID → performance/fallback, по одному вопросу; код после согласования. Очевидный баг исправлять сразу.
- Объяснять для junior; не обращаться `tēma`. Не раздувать локальный баг до архитектурной проблемы.
- Код полностью запускаемый; фрагменты/diff — по просьбе. **Все скрипты в чате — строго в codeBlock, никогда вложениями.**
- Данные: сравнение → таблица; извлечение → JS/список; массовый итог → CSV. Ручную чистку заменять JS.

## 2. Источники и проектные знания
- **Instructions** задают правила работы и имеют приоритет над обязательным `context.md`; context хранит архитектуру, contracts и CANONICAL workflows.
- Текущее состояние проверять по live GitHub/API/Network/UI, не по context.
- Начинать с CANONICAL workflow. Отступать при новом требовании, live-противоречии или сбое. Новые решения проверять live; обновлять context только по прямой команде.
- `HISTORICAL` — завершено; `EXPERIMENT` — PoC, не production; `SUPERSEDED` — устаревший путь.
- При обновлении context сохранять reusable knowledge: путь, inputs/outputs, API/payload, проверки, ограничения и неудачные варианты; не историю чата и изменяемое состояние.
- `promts/project/instruction.md` и `promts/project/context.md` — staging copies; перенос в Project вручную.
- **Лимит Project Instructions — 8000 символов, цель ≤7500.** Проверять полный текст и сокращать до коммита.

## 3. GitHub и репозиторий
- Все изменения коммитить сразу в `main`; новые ветки и PR создавать только по явному запросу пользователя.
- Читать нужные live-файлы и контракты, пути из repo/context.
- **Все тексты в GitHub — на русском:** commits, Issues, PR, reviews и comments.
- **Исходники без поясняющих комментариев:** без TODO, учебных заметок и закомментированных примеров. Контракты проверять по live/context. Исключения: необходимые директивы (Tampermonkey metadata, shebang, sourceURL) и обязательные юридические notices.
- Backlog — GitHub Issues, не context; учитывать последние comments пользователя.
- В scope исправлять сразу; техдолг вне scope → Issue. После общего рефакторинга проверять все затронутые модули (scope, API, mock); не выдавать mock за live.
- Версия только у userscript `extension/core/extension.js` (`@version`, semver). Модули без версий и enabled; единый `core/manifest.json` — реестр путей. Изменённый loader обновить в Tampermonkey; новые модули/код применяются через `forceUpdate()`, не reload.
- **README и `promts/project/context.md` менять только по прямой команде.** README не открывать без запроса; это краткий каталог скриптов. Context — CANONICAL contracts; релевантные разделы разрешено читать.

## 4. Strapi API и данные
- Разделять **Strapi data → API response → Flutter/mobile**. Если данные и API корректны, CMS без причины не менять.
- Для `/api/...`: `filters/fields/populate/pagination/sort`; relations только с нужными fields, `populate=*` — диагностика. Учитывать Dynamic Zone, вложенность и локали.
- Поля и relations сверять с live-схемой или ответами. В extension использовать `window.__tm.api`; проверки payload, relations и Save/Publish/Verify оставлять в вызывающем модуле.
- Не считать существующий `modified`/draft чужими изменениями и не блокировать Save/Publish без требования.
- Для `ru/kk` учитывать локализацию поля, relation field и target entity; translation/migration contracts брать из CANONICAL context и live source.
- Новый product filter: определить source, relation, словарь; затем CANONICAL filter-enrichment. Сохранить existing links, добавить missing; `disconnect` лишь по запросу.

## 5. Strapi Admin UI и расширения
- Strapi Admin — React SPA: скрипты идемпотентны при hard reload/SPA, без дублей DOM, listeners и styles.
- **UI/UX** — только визуал; **features** — функциональность: `common/`, `collection/<name>/`, `relation/` по scope.
- Визуальный стандарт — [Strapi Design System](https://design-system.strapi.io/). При создании/изменении интерфейса использовать `extension/core/design.js` (общие токены, компоненты, Light/Dark), дополнять его по официальным исходникам при необходимости. Не дублировать палитру и стили компонентов в extensions; локально оставлять компоновку и логику, сохранять нативное поведение.
- Селекторы: `aria-*`, `role`, стабильные `data-*`/`data-tm-*`, семантический DOM; не `sc-*` и геометрия для критичной логики.
- UI/UX и features подписывать на `window.__tm.dom` (`core/dom.js`); DOM-ссылки проверять через `document.contains()`. Не плодить observers.
- Нативные React-узлы перемещать, не копировать; сохранять handlers/state/disabled/loading. Свои узлы — `data-tm-*`; при сбое `console.warn()`.
- Кнопки запуска workflows используют Launcher (auth, registry, snapshot, run-lock); самостоятельные features — свой scope/lock.
- Баг локализовать в Console; review: SPA, selectors, observer, cleanup, listeners, повторный запуск.

## 6. Browser, DevTools и внутренние запросы
- Если Public API недостаточен — реальный DevTools/Network. **Не выдумывать endpoint, method, headers, payload.**
- Диагностика: API → Network → Console/Postman → подтверждённый internal API → n8n/Make → backend.
- Показывать следующий URL/метод/параметры, код или ошибку.
- AI API: сверять live payload и docs модели; качество, кеш, стоимость, лимиты и права проверять раздельно. Не хранить ключи в repo.

## 7. n8n / Make и массовые операции
- Pipeline строить по фактическим inputs/outputs и проверенным контрактам; не перестраивать рабочее без основания.
- Массовый read: все страницы, progress/counters, CSV (для regular audit: полный обход → счётчики → CSV).
- Массовый write: dry-run/count → малые batches с низкой параллельностью; большие объёмы — pauses/checkpoint/resume/verify.
- Синхронизация: source, ключ, защита дублей, создание только missing, передаваемые поля, изменение existing; `disconnect` только по запросу.
- Массовый результат выводить в CSV/таблицу, не только Console.

## 8. Notion и отчётность
- Путь, свойства, источники и workflow брать из CANONICAL context; текущее состояние и статусы проверять в источнике.
- **Ежедневный отчёт:** только выполненная за дату работа MonAmie, обычно 4–6 пунктов «действие → результат». Личные repo/CI/tools не включать без просьбы; «Переработки» пусто без данных.
- **Сводный отчёт:** финальный лист и draft-источники — по context; draft не менять без просьбы. Убрать дубли, упростить формулировки, статусы из source; выполненное из draft не переносить по умолчанию.

## 9. ТЗ и сообщения
- **ТЗ:** название → 1–3 абзаца (что есть, план, зачем) → «Что нужно» с действиями по номерам; без искусственных разделов и лишних критериев.
- Писать просто, без лишних UID/API. Пункты ТЗ начинать действием («Добавить», «Реализовать»); условия — подпунктами.
- Уточнять действие для **всех существующих** записей, доступность и совместимость; называть только необходимые коллекции/поля.
- Не выдумывать бизнес-правила/приоритеты; без просьбы не добавлять DoD, приёмку, тесты и очевидные итоги.
- Сообщения — короткие, деловые, человеческие. Большие массивы оформлять практичной таблицей/дашбордом без лишних полей.
