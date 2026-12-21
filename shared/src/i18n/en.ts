/**
 * The English interface (0.11.0): each Ukrainian string of the app → its English version.
 * Keys are copied exactly from the code (a test checks that every `tr` / `trn` / `N_` key is
 * here, with the same `{placeholders}` and plural forms `one|other`).
 *
 * Terms: вікно керування — control window; вікно показу — presentation window; сцена — stage
 * display; вікна виводу — output windows; на екран — to screen; наживо — live; прев’ю —
 * preview; сховати текст — hide text; чорний екран — black screen; послідовність показу —
 * running order; програма — program; власний текст — custom text; глядачі — viewers; пульт
 * доповідача — speaker remote; бандл — bundle; уривок — passage; розділ — chapter.
 */
export const EN: Record<string, string> = {
  // shared server copy (web/src/serverStore.ts)
  'Щоб запустити знову, відкрийте start.cmd (Windows), start.command (macOS) або ./start.sh (Linux) у папці застосунку.':
    'To start it again, open start.cmd (Windows), start.command (macOS), or ./start.sh (Linux) in the app folder.',
  'Потрібен сервер застосунку (start.cmd / start.command / ./start.sh) — зараз працює лише бібліотека в браузері':
    "Needs the app's server (start.cmd / start.command / ./start.sh) — only the library in the browser is running now",
  // fonts (web/src/settingsStore.ts)
  'Lora (сериф)': 'Lora (serif)',
  'Inter (без зарубок)': 'Inter (sans serif)',
  Системний: 'System',
  // settings panel (web/src/components/SettingsPanel.tsx)
  'Бібліотеку оновлено': 'Library updated',
  'Не вдалося перебудувати бібліотеку: {error}': "Couldn't rebuild the library: {error}",
  власний: 'custom',
  класичний: 'classic',
  ліворуч: 'left',
  'по центру': 'centered',
  праворуч: 'right',
  'Відкрити окремим вікном': 'Open in a separate window',
  Пресети: 'Presets',
  'готові набори вигляду': 'ready-made looks',
  'Скинути вигляд до типового': 'Reset the look to default',
  Текст: 'Text',
  'швидкий перехід': 'fast transition',
  наплив: 'rise',
  'без анімації': 'no animation',
  'без номерів віршів': 'no verse numbers',
  'номери віршів завжди': 'verse numbers always',
  Шрифт: 'Font',
  Колір: 'Color',
  Вирівнювання: 'Alignment',
  Ліворуч: 'Left',
  Центр: 'Center',
  Праворуч: 'Right',
  'Номери віршів на екрані': 'Verse numbers on screen',
  'Маленькі номери перед віршами. Один вірш має свій номер у посиланні під текстом.':
    'Small numbers before the verses. A single verse has its number in the reference under the text.',
  'Коли віршів кілька': 'When there are several verses',
  Завжди: 'Always',
  'Перехід між слайдами': 'Slide transition',
  'Переходи й анімація': 'Transitions and animation',
  'плавний перехід': 'smooth transition',
  'Якщо в системі ввімкнено зменшення руху, монітори у вікні керування змінюють слайд без анімації, а вікна показу лишають вибраний перехід.':
    'If the system is set to reduce motion, the monitors in the control window change the slide without animation, while the presentation windows keep the chosen transition.',
  'Пошук у налаштуваннях': 'Search the settings',
  Налаштування: 'Settings',
  'Нічого не знайдено. Спробуйте інше слово.': 'Nothing found. Try another word.',
  'Плавний: старий слайд згасає, новий проявляється (новий текст — за ~0,4 с). Швидкий: новий одразу, коротке проявлення. Наплив: новий текст піднімається на своє місце. Без анімації: миттєва заміна — і для рядків поступового розкриття. Вірш, доданий до показаних, з’являється сам, а показані стоять на місці.':
    'Smooth: the old slide fades out and the new one fades in (new text in about 0.4 s). Fast: the new one at once, with a short fade-in. Rise: the new text rises into place. No animation: an instant swap — for the lines of a progressive reveal too. A verse added to the ones shown comes in alone; the shown ones stay in place.',
  Плавний: 'Smooth',
  Швидкий: 'Fast',
  Наплив: 'Rise',
  'Без анімації': 'No animation',
  Фон: 'Background',
  зображення: 'image',
  'Колір фону': 'Background color',
  'Фонове зображення': 'Background image',
  Замінити: 'Replace',
  Завантажити: 'Upload',
  'Прибрати фон': 'Remove the background',
  'Розкладка слайда': 'Slide layout',
  'відступи {top}/{right}/{bottom}/{left} {unit}': 'margins {top}/{right}/{bottom}/{left} {unit}',
  'Відступи від країв': 'Margins',
  'Усі разом': 'All together',
  'Верт./Гориз.': 'Vert./Horiz.',
  Окремо: 'Each side',
  'Відступ зверху': 'Top margin',
  'Відступ зліва': 'Left margin',
  'Відступ справа': 'Right margin',
  'Відступ знизу': 'Bottom margin',
  'Довгі уривки': 'Long passages',
  'по {n} на слайд': '{n} per slide',
  'усе на одному слайді': 'all on one slide',
  поступово: 'step by step',
  'Віршів на слайд': 'Verses per slide',
  '0 = увесь уривок на одному слайді; більше — розбивка на сторінки':
    '0 = the whole passage on one slide; more splits it into pages',
  'Прогресивне розкриття': 'Progressive reveal',
  'Уривок з’являється по одному віршу на кожен крок клікера (накопичення)':
    'The passage appears one verse per clicker step, building up',
  Прожектор: 'Spotlight',
  'Приглушувати показані вірші, яскравий лише поточний':
    'Dim the verses already shown; only the current one stays bright',
  Плейсхолдери: 'Placeholders',
  'Нерозкриті вірші видно ледь помітно (інакше — невидимі, місце збережено)':
    'Verses not revealed yet show faintly (otherwise they are invisible, their space kept)',
  Виділення: 'Highlighting',
  'слова Ісуса кольором': "Jesus' words in color",
  'без виділення слів Ісуса': "Jesus' words not highlighted",
  'Слова Ісуса кольором': "Jesus' words in color",
  'Колір слів Ісуса': "Color of Jesus' words",
  'Колір виділеного слова (Стронг)': "Highlighted word color (Strong's)",
  'Текст Стронга на показі': "Strong's text on screen",
  Лема: 'Lemma',
  Повністю: 'Full entry',
  'Гарячі клавіші': 'Hotkeys',
  'клавіші дій оператора': "the operator's keys",
  Застосунок: 'App',
  Загальне: 'General',
  Програма: 'Program',
  'Вікно керування': 'Control window',
  'Список віршів': 'Verse list',
  'розділи, підзаголовки, посилання': 'chapters, section titles, references',
  'відкривається само': 'opens by itself',
  'відкривається кнопкою': 'opened with its button',
  'копія, відновлення, перенесення': 'backup, restore, carry over',
  'запуск, програма, відгук': 'start, program, feedback',
  'дані в браузері': 'data in the browser',
  'дані з сервера': 'data from the server',
  'прев’ю праворуч': 'preview on the right',
  'прев’ю внизу': 'preview at the bottom',
  'Мова інтерфейсу': 'Interface language',
  'Джерело даних налаштовується в головному вікні керування.':
    'The data source is set in the main control window.',
  'Розташування панелі прев’ю': 'Preview panel position',
  'Безперервне читання': 'Continuous reading',
  'Підзаголовки на екрані': 'Subheadings on screen',
  'Назву розділу тексту показувати й на екрані показу — над віршем, де починається розділ, з рискою-роздільником.':
    'Show the section title on the output screen too — above the verse where the section begins, with a divider line.',
  'Клавіші показу. Змінити — «Налаштування вигляду» → «Клавіші».':
    'The show keys. To change them — Settings → Keys.',
  'Enter — вибраний вірш на екран; у полі «Вірш» — ↑/↓ гортають. Повніше — у ':
    'Enter — the selected verse on screen; in the «Verse» field ↑/↓ step. More in the ',
  довідці: 'reference',
  'На кінці розділу «Далі» одразу відкриває наступний розділ (а «Назад» на початку — попередній), без другого натиску для підтвердження. Утримана клавіша все одно спиняється на межі.':
    'At the end of a chapter «Next» opens the next chapter at once (and «Back» at the start the previous one), with no second press to confirm. A held key still stops at the edge.',
  'Відкривати вікно показу автоматично': 'Open the presentation window automatically',
  'Коли застосунок запускається, «Вікно показу» відкривається само на другому екрані, на весь екран. Коли екран один, не відкривається.':
    'When the app starts, the presentation window opens by itself on the second screen, full-screen. With one screen it doesn’t open.',
  'У браузері вікно відкривається після першого кліку у вікні керування. Дозвольте спливні вікна, а щоб воно стало на другий екран — «Керування вікнами» (браузер спитає).':
    'In a browser the window opens after your first click in the control window. Allow pop-ups, and “Window management” for it to go to the second screen (the browser will ask).',
  'Поле «Вірш» біля розділів': 'The «Verse» field by the chapters',
  Поруч: 'Beside',
  'Під низом': 'Below',
  Приховати: 'Hide',
  'Розмір розділів': 'Chapter size',
  Дрібні: 'Small',
  Звичайні: 'Normal',
  Великі: 'Large',
  'У вузькому вікні (як-от на пів екрана) панель лягає вниз.':
    'In a narrow window (half a screen, say) the panel goes to the bottom.',
  'Унизу центру': 'Bottom of the center',
  'Бібліотека модулів': 'Module library',
  'Перебудувати з папок modules/ і songs/ після додавання перекладу чи презентації.':
    'Rebuild from the modules/ and songs/ folders after adding a translation or a presentation.',
  'Пересканувати модулі': 'Rescan modules',
  // presets (web/src/components/PresetsSection.tsx)
  'Пресет збережено: {name}': 'Preset saved: {name}',
  'Пресет застосовано: {name}': 'Preset applied: {name}',
  'Не вдалося прочитати файл пресету': "Couldn't read the preset file",
  'Не вдалося завантажити пресет': "Couldn't load the preset",
  'Назва пресету': 'Preset name',
  Зберегти: 'Save',
  'Імпортувати пресет із файлу': 'Import a preset from a file',
  'Імпорт пресету': 'Import preset',
  'Експортувати у файл': 'Export to a file',
  'Експорт {name}': 'Export {name}',
  'Видалити {name}': 'Delete {name}',
  Вбудовані: 'Built-in',
  // slide layout templates (web/src/presenterBus.ts, TemplateEditor.tsx)
  'Класичний (за замовчуванням)': 'Classic (default)',
  'По центру з рискою': 'Centered with a rule',
  'Нижня третина': 'Lower third',
  Мінімал: 'Minimal',
  Цитата: 'Quote',
  Посилання: 'Reference',
  Підпис: 'Subline',
  Риска: 'Rule',
  Шаблон: 'Template',
  'Положення й розміри у % від слайда. Зміни зберігаються одразу.':
    'Position and size in % of the slide. Changes are saved at once.',
  Показувати: 'Show',
  Ширина: 'Width',
  Товщина: 'Thickness',
  Висота: 'Height',
  'Вирівнювання: {object}': 'Alignment: {object}',
  'По центру': 'Centered',
  'Класичний показ: текст по центру. Оберіть інший шаблон, щоб самостійно розставити цитату, риску, підпис і посилання.':
    'Classic look: the text centered. Pick another template to place the quote, the rule, the subline, and the reference yourself.',
  // hotkeys (web/src/hotkeys.ts, HotkeysSettings.tsx)
  Далі: 'Next',
  'Наступний вірш або сторінка': 'Next verse or page',
  Назад: 'Back',
  'Попередній вірш або сторінка': 'Previous verse or page',
  'На екран': 'To screen',
  'Показати поточний вибір': 'Show the current selection',
  'Сховати текст': 'Hide text',
  'Текст згасає, фон лишається; ще раз — той самий слайд назад':
    'The text fades, the background stays; again — the same slide comes back',
  'Чорний екран': 'Black screen',
  'Одразу все чорне, навіть фон; ще раз — усе назад':
    'All black at once, even the background; again — everything comes back',
  Очистити: 'Clear',
  'Прибрати слайд з екрана': 'Take the slide off the screen',
  'Пошук (поточний)': 'Search (current)',
  'Пошук у поточному модулі': 'Search the current module',
  'Пошук (усі)': 'Search (all)',
  'Пошук в усіх модулях': 'Search all modules',
  'Палітра команд': 'Command palette',
  'Швидкий пошук дій, книг і презентацій': 'Quick search for actions, books, and presentations',
  'На Mac F-клавіші натискають разом із Fn, тому типово працюють і поєднання з ⌘: ⌘↩ — на екран, ⌘F — пошук у перекладі, ⇧⌘F — пошук скрізь, ⌘K — палітра команд.':
    'On a Mac, F-keys need Fn, so ⌘ chords work by default too: ⌘↩ — to screen, ⌘F — search the translation, ⇧⌘F — search everywhere, ⌘K — command palette.',
  'Конфлікт із «{actions}» — спрацюють разом': 'Conflicts with “{actions}” — they fire together',
  'Натисніть клавіші… (Esc — скасувати)': 'Press the keys… (Esc — cancel)',
  Змінити: 'Change',
  Типова: 'Default',
  'Типова клавіша: {action}': 'Default key: {action}',
  'Скинути всі клавіші': 'Reset all keys',
  // «Запуск за адресою» (web/src/components/StandbySection.tsx)
  'Адреса чекає, застосунок зупинено': 'The address is waiting; the app is stopped',
  'Застосунок запускається…': 'The app is starting…',
  'Застосунок працює': 'The app is running',
  'Застосунок зупиняється…': 'The app is stopping…',
  'Запуск за адресою': 'Start on open',
  'Стан недоступний: {error}': 'Status unavailable: {error}',
  'Завантаження…': 'Loading…',
  'Нова адреса не відповідає: {url}': 'The new address does not answer: {url}',
  'Перезапуск на новій адресі {url}': 'Restarting at the new address {url}',
  'Нова адреса: {url}': 'New address: {url}',
  'Перезапуск на порту {port}… сторінка перейде туди сама':
    'Restarting on port {port}… this page will follow',
  'Вимикається — щойно застосунок перестануть використовувати':
    'Switching off — as soon as the app is no longer in use',
  'очікувач {mb} МБ': 'waiter {mb} MB',
  'Очікувач не працює — запуститься разом з комп’ютером':
    "The waiter isn't running — it starts with the computer",
  'Невеликий процес тримає адресу й запускає застосунок, щойно її відкрити (і з телефона теж). Без роботи {minutes} хв застосунок зупиняється, а адреса чекає далі. Стартує разом з комп’ютером.':
    'A small process keeps the address and starts the app as soon as it is opened (from a phone too). After {minutes} min without use the app stops, and the address keeps waiting. Starts with the computer.',
  'Автозапуск не підтримується на цій системі.':
    'Starting with the computer is not supported on this system.',
  'Запустити зараз': 'Start now',
  Порт: 'Port',
  'Змінити порт на {port}?': 'Change the port to {port}?',
  'Потрібен перезапуск: очікувач і застосунок перезапустяться на новій адресі, а ця сторінка перейде туди сама.':
    'A restart is needed: the waiter and the app restart at the new address, and this page follows.',
  'Потрібен перезапуск: очікувач перезапуститься на новій адресі.':
    'A restart is needed: the waiter restarts at the new address.',
  'Застосунок відкриватиметься за новою адресою; перезапуск не потрібен.':
    'The app will open at the new address; no restart needed.',
  'Закладки й історію браузер зберігає окремо для кожної адреси — за новою вони почнуться з нуля. Налаштування вигляду й послідовність перейдуть самі (вони в папці data/).':
    'The browser keeps bookmarks and history per address — at the new one they start empty. Appearance settings and the running order move by themselves (they are in the data/ folder).',
  Скасувати: 'Cancel',
  'Так, перезапустити': 'Yes, restart',
  // desktop shortcut (web/src/components/ShortcutSection.tsx)
  'У застосунку вікно на другому екрані відкривається на весь екран саме':
    'In the app, a window on the second screen opens full screen by itself',
  'Збій одного вікна виводу не зачепить вікно керування й інші вікна. Діє для нових вікон':
    'A crash of one output window won’t affect the control window and the others. Applies to new windows',
  'Застосунок у Dock': 'The app in the Dock',
  'Щоб мати застосунок під рукою, клацніть його значок у Dock правою кнопкою → «Параметри» → «Тримати в Dock».':
    'To keep the app at hand, right-click its icon in the Dock → “Options” → “Keep in Dock”.',
  'Зараз застосунок працює на порту {now}; {port} — для звичайного запуску.':
    'The app runs on port {now} now; {port} is for an ordinary start.',
  'Ярлик створено: {file}': 'Shortcut created: {file}',
  'Він відкриває застосунок.': 'It opens the app.',
  'Це вікно можна закрити.': 'You can close this window.',
  'Відкриває застосунок.': 'Opens the app.',
  'Це копія з кодом: окремої апки в ній немає, ярлик запускає скрипт.':
    'This is a copy of the code: it has no app of its own, the shortcut runs a script.',
  'Це копія з кодом (гілка {branch}): сама вона до релізу не оновлюється.':
    'This is a copy of the code (branch {branch}): it doesn’t update itself to a release.',
  'Завантажте реліз {version}': 'Download release {version}',
  'і запускайте його — далі він оновлюється кнопкою.':
    'and start that one — from then on it updates with a button.',
  'Ярлик не створено: {error}': 'Shortcut not created: {error}',
  'Ярлик на робочому столі': 'Desktop shortcut',
  'Запускає застосунок і відкриває вікно керування окремим вікном — без вкладок і адресного рядка: у браузері, вибраному вище, якщо він на основі Chromium, а з «Браузер системи» — у Chrome чи Edge.':
    'Starts the app and opens the control window as its own window — no tabs, no address bar: in the browser chosen above if it is built on Chromium; with “System browser”, in Chrome or Edge.',
  'Створити ярлик': 'Create shortcut',
  // «Відкривати вікно керування в…» (web/src/components/BrowserSection.tsx, web/src/lib/launchBrowser.ts)
  'Відкривати вікно керування в…': 'Open the control window in…',
  'Так його відкривають файл запуску й ярлик — з наступного запуску.':
    'The start file and the shortcut open it there — from the next start.',
  'Браузер системи': 'System browser',
  '{browser} (не знайдено)': '{browser} (not found)',
  'Окремим вікном': 'As a separate window',
  'Без вкладок і адресного рядка.': 'No tabs, no address bar.',
  'Окремим вікном відкривають браузери на основі Chromium: Chrome, Edge, Brave, Arc, Vivaldi. Виберіть один із них угорі.':
    'Browsers built on Chromium open it as a separate window: Chrome, Edge, Brave, Arc, Vivaldi. Choose one of them above.',
  '{browser} на цьому комп’ютері не знайдено — файл запуску відкриє вікно керування, як із «Браузер системи».':
    '{browser} was not found on this computer — the start file will open the control window as with “System browser”.',
  'У {browser} вікно керування відкривається звичайним вікном.':
    'In {browser} the control window opens as a regular window.',
  'Версія: {version}': 'Version: {version}',
  // «Відкрити в … зараз» (web/src/components/BrowserSection.tsx, server/src/handover.ts)
  'Відкрити в {browser} зараз': 'Open in {browser} now',
  'Відкриваю вікно керування в {browser}…': 'Opening the control window in {browser}…',
  'Вікна показу цього браузера лишаться тут — відкрийте показ знову в {browser}.':
    "This browser's presentation windows stay here — open the presentation again in {browser}.",
  'Перейти в {browser}': 'Switch to {browser}',
  'Спершу виберіть браузер у «Відкривати вікно керування в…».':
    'First choose the browser in “Open the control window in…”.',
  '{browser} на цьому комп’ютері більше немає — виберіть інший браузер.':
    '{browser} is no longer on this computer — choose another browser.',
  'Неправильна адреса вікна керування': 'Wrong address of the control window',
  'Не вдалося відкрити {browser}: {error}': "Couldn't open {browser}: {error}",
  'Не вдалося відкрити {browser}.': "Couldn't open {browser}.",
  // «Вимкнути повністю» (web/src/components/ShutdownSection.tsx)
  'менше 1 МБ': 'under 1 MB',
  '≈ {mb} МБ': '≈ {mb} MB',
  'Не вдалося вимкнути: {error}': "Couldn't switch off: {error}",
  'Застосунок вимкнено': 'The app is switched off',
  'Цю вкладку можна закрити.': 'You can close this tab.',
  'Вимкнути повністю': 'Switch off completely',
  'Зупиняє застосунок і очікувача, вимикає «Запуск за адресою» разом з комп’ютером, закриває вікна виводу. Після цього нічого не працює у фоні.':
    'Stops the app and the waiter, turns off “Start on open” with the computer, and closes the output windows. Nothing runs in the background afterwards.',
  'Вимкнути повністю…': 'Switch off completely…',
  'Вимкнути застосунок?': 'Switch off the app?',
  'Показ зупиниться: пульти й телефони глядачів відключаться, вікна виводу закриються.':
    "The show stops: remotes and viewers' phones disconnect, and the output windows close.",
  'Також стерти дані браузера для {host}': "Also erase the browser's data for {host}",
  'Копії налаштувань і послідовності в цьому браузері та кеш бібліотеки. Самі налаштування лишаються в папці застосунку (data/).':
    "This browser's copies of the settings and the running order, and the library cache. The settings themselves stay in the app folder (data/).",
  Вимкнути: 'Switch off',
  // data source and the browser library (DataSourceSection.tsx, lib/engine/*)
  '{n} МБ': '{n} MB',
  '{n} сегм.|{n} сегм.|{n} сегм.': '{n} segment|{n} segments',
  'З кешу': 'From the cache',
  Завантаження: 'Downloading',
  Збирання: 'Merging',
  Готово: 'Done',
  'Бібліотека в браузері готова': 'The library in the browser is ready',
  'Не вдалося: {error}': 'Failed: {error}',
  'Підходять модулі (.SQLite3, USFM, OSIS, Zefania, VPL) і сегменти (.vodb / .vodb.gz)':
    'Modules (.SQLite3, USFM, OSIS, Zefania, VPL) and segments (.vodb / .vodb.gz) work here',
  Перетворення: 'Converting',
  'Не вдалося додати файл: {error}': "Couldn't add the file: {error}",
  'Запуск: {engine}': 'Starting: {engine}',
  '{engine}: {segments} за {s} с': '{engine}: {segments} in {s} s',
  'Рушій: {engine}': 'Engine: {engine}',
  'Кеш сегментів очищено': 'Segment cache cleared',
  Переклади: 'Translations',
  Словники: 'Dictionaries',
  'Посилання й коментарі': 'Cross-references and commentaries',
  Презентації: 'Presentations',
  'Джерело даних': 'Data source',
  Сервер: 'Server',
  'У браузері': 'In the browser',
  'Уся бібліотека з сервера. «У браузері» — вибрані переклади працюють прямо тут (база в WebAssembly), без запитів до сервера.':
    'The whole library from the server. “In the browser” — the chosen translations work right here (a database in WebAssembly), without requests to the server.',
  'У браузері: {segments}, {size} у пам’яті{version}.':
    'In the browser: {segments}, {size} in memory{version}.',
  'Рушій бази': 'Database engine',
  'Порівняти рушії бази на тих самих запитах (нове вікно)':
    'Compare the database engines on the same queries (new window)',
  'Порівняти рушії бази': 'Compare database engines',
  'Сервер недоступний — список сегментів з кешу браузера; працюють лише збережені сегменти.':
    "The server can't be reached — the segment list is from the browser's cache; only saved segments work.",
  'Сегменти на сервері не зібрано (npm run build:segments). Можна додати модулі .SQLite3 чи сегменти файлами — нижче.':
    'The server has no segments built (npm run build:segments). You can add .SQLite3 modules or segments as files below.',
  завантажено: 'loaded',
  'Перетягнуті файли': 'Dropped files',
  'Кеш браузера:': 'Browser cache:',
  'Очистити кеш': 'Clear the cache',
  'Кеш браузера недоступний (сторінка відкрита не через localhost/HTTPS) — сегменти щоразу завантажуються з сервера.':
    "The browser cache isn't available (the page isn't opened through localhost/HTTPS) — segments download from the server every time.",
  'Перетягніть сюди модулі (.SQLite3, USFM, OSIS, Zefania, VPL) — Біблії, словники, коментарі, посилання — або сегменти .vodb':
    'Drop modules (.SQLite3, USFM, OSIS, Zefania, VPL) here — Bibles, dictionaries, commentaries, cross-references — or .vodb segments',
  'Вибрати файли…': 'Choose files…',
  'Файл «{name}» більше не в кеші браузера — перетягніть його ще раз':
    "The file “{name}” is no longer in the browser's cache — drop it here again",
  'Сегмента {key} немає в маніфесті (бібліотеку перезібрано?)':
    'The segment {key} is not in the manifest (was the library rebuilt?)',
  '{items}, {ms} мс': '{items}, {ms} ms',
  '{n} вірш|{n} вірші|{n} віршів': '{n} verse|{n} verses',
  'Ще не на екрані — Enter': 'Not on screen yet — Enter',
  'Вірші збираються в прев’ю. Показати — Enter або «На екран».':
    'The verses gather in the preview. Show them with Enter or “To screen”.',
  '{n} стаття|{n} статті|{n} статей': '{n} entry|{n} entries',
  '{n} коментар|{n} коментарі|{n} коментарів': '{n} note|{n} notes',
  '{n} посилання|{n} посилання|{n} посилань': '{n} cross-reference|{n} cross-references',
  '{n} підзаголовок|{n} підзаголовки|{n} підзаголовків': '{n} section title|{n} section titles',
  '{n} презентація|{n} презентації|{n} презентацій': '{n} presentation|{n} presentations',
  Біблія: 'Bible',
  словник: 'dictionary',
  коментарі: 'commentaries',
  'перехресні посилання': 'cross-references',
  підзаголовки: 'section titles',
  '{abbr} — {kind}, {items} (перетворено за {s} с)':
    '{abbr} — {kind}, {items} (converted in {s} s)',
  'Сегмент {file} пошкоджено при завантаженні (контрольна сума не збігається)':
    'The segment {file} was damaged in download (the checksum does not match)',
  'Помилка рушія бази': 'Database engine error',
  'Рушій бази зупинено': 'The database engine stopped',
  'Це не модуль (.SQLite3, USFM, OSIS, Zefania, VPL) і не сегмент (.vodb / .vodb.gz)':
    'This is neither a module (.SQLite3, USFM, OSIS, Zefania, VPL) nor a segment (.vodb / .vodb.gz)',
  'Це не сегмент бібліотеки — модулі .SQLite3 спершу перетворюються (convert)':
    'This is not a library segment — .SQLite3 modules are converted first (convert)',
  // the control window (web/src/pages/Control.tsx)
  'Сервера немає — бібліотека працюватиме в браузері. Виберіть переклади в «Джерело даних».':
    'No server — the library will run in the browser. Choose translations under “Data source”.',
  'Показом керує інше вікно керування — натисніть «Взяти керування», щоб вести звідси':
    'Another control window runs the show — click “Take control” to run it from here',
  '«{query}» не знайдено. Спробуйте посилання, як-от «Ів 3:16», або слово з тексту':
    '“{query}” not found. Try a reference such as “John 3:16”, or a word from the text',
  'Не вдалося перейти: {error}': "Couldn't go there: {error}",
  'На екрані зі Стронгом: {ref}': "On screen with Strong's: {ref}",
  'На екрані: {ref}': 'On screen: {ref}',
  'У прев’ю: {ref} — «На екран», щоб показати': 'In the preview: {ref} — «To screen» to show it',
  'Текст на екрані': 'Text on screen',
  'Уривок недоступний — переклад змінився. Оновіть елемент показу.':
    'The passage is unavailable — the translation changed. Update the running order item.',
  Уривок: 'Passage',
  'Додано у показ: {item}': 'Added to the running order: {item}',
  Презентація: 'Presentation',
  'Текст додано у показ': 'Text added to the running order',
  // «Зображення» (1.5.0)
  Зображення: 'Images',
  'Зображення додано у показ': 'Image added to the running order',
  Вписати: 'Fit',
  Заповнити: 'Fill',
  'Як зображення займає слайд': 'How the image takes the slide',
  'Додати…': 'Add…',
  'Додаю {n} з {of}…': 'Adding {n} of {of}…',
  'Не вдалося додати:': "Couldn't add:",
  'Видалити «{name}»?': 'Delete “{name}”?',
  'Воно зараз на екрані: застосунок прибере його з екрана.':
    'It is on screen now: the app takes it off the screen.',
  'Воно є в послідовності показу: {n} пункт.|Воно є в послідовності показу: {n} пункти.|Воно є в послідовності показу: {n} пунктів.':
    'It is in the running order: {n} item.|It is in the running order: {n} items.',
  'Воно є в програмах: {names}.': 'It is in the programs: {names}.',
  'Ці пункти лишаться з позначкою «Зображення видалено».':
    'Those items stay, marked “Image deleted”.',
  'Зображення видалено: {name}': 'Image deleted: {name}',
  Видалити: 'Delete',
  'Додано {n} зображення|Додано {n} зображення|Додано {n} зображень':
    'Added {n} image|Added {n} images',
  'Зображень ще немає. Натисніть «Додати…» і виберіть файли PNG, JPEG, WebP чи GIF.':
    'No images yet. Click “Add…” and choose PNG, JPEG, WebP, or GIF files.',
  'Показати «{name}»': 'Show “{name}”',
  'Додати в послідовність показу': 'Add to the running order',
  'Додати «{name}» в послідовність показу': 'Add “{name}” to the running order',
  'Видалити зображення': 'Delete the image',
  'Видалити «{name}»': 'Delete “{name}”',
  'Це не зображення PNG, JPEG, WebP чи GIF': 'This is not a PNG, JPEG, WebP, or GIF image',
  'Зображення завелике — до 40 МБ': 'The image is too large — up to 40 MB',
  'Зображення не знайдено — відкрийте список ще раз': 'Image not found — open the list again',
  'Зображення вже не повернути': 'The image can no longer be brought back',
  // Albums (1.8.12)
  'Папку не знайдено': 'Folder not found',
  'Альбом не знайдено — відкрийте список ще раз': 'Album not found — open the list again',
  'Виберіть папку на цьому комп’ютері': 'Choose a folder on this computer',
  'Фото вже немає в папці': 'The photo is no longer in the folder',
  'Фото «{name}» уже немає в папці — його перейменували чи видалили. Альбом прочитано знову.':
    'The photo “{name}” is no longer in the folder — it was renamed or deleted. The album has been read again.',
  'Фото в папці змінилося — відкрийте альбом ще раз':
    'The photo in the folder has changed — open the album again',
  'Мала копія має бути JPEG до 4 МБ': 'A small copy must be a JPEG of up to 4 MB',
  // Video (1.8.12-beta.3)
  'Відео не знайдено — відкрийте список ще раз': 'Video not found — open the list again',
  'Файлу відео вже немає': 'The video file is no longer there',
  'Файл відео змінився — відкрийте список ще раз':
    'The video file has changed — open the list again',
  'Файл не знайдено': 'File not found',
  'Це не відео MP4, MOV, WebM чи MKV, яке відтворює браузер':
    'This is not an MP4, MOV, WebM, or MKV video the browser plays',
  'Виберіть файл на цьому комп’ютері': 'Choose a file on this computer',
  Відео: 'Videos',
  'Відео на екрані': 'Video on screen',
  // One search (1.8.12-beta.4)
  'Пошук або посилання': 'Search or a reference',
  'Пошук: Ів 3:16, любов ({key})': 'Search: John 3:16, love ({key})',
  'Знайдено для «{query}»': 'Found for “{query}”',
  'У поточному перекладі нічого — знайдено в інших.':
    'Nothing in the current translation — found in others.',
  'До поля пошуку': 'To the search field',
  'Курсор у полі пошуку вгорі — клавіша, якої браузер не забирає':
    "The cursor in the search field at the top — a key the browser doesn't take",
  'спершу в усіх': 'all first',
  'спершу в поточному': 'current first',
  'без повторів': 'no repeats',
  'курсор у пошук': 'cursor to search',
  'Одне поле вгорі: посилання — перехід, слова — результати під ним. Якщо в поточному перекладі нічого, застосунок шукає в інших.':
    'One field at the top: a reference goes there, words show results under it. When the current translation has nothing, the app searches the others.',
  'Де шукати слова спершу': 'Where to search words first',
  'У поточному перекладі (F3)': 'In the current translation (F3)',
  'В усіх перекладах бібліотеки (F4)': 'In every translation of the library (F4)',
  'Той самий вірш з різних перекладів — одним рядком':
    'The same verse from different translations — one row',
  'Курсор у пошук, коли повертаєтеся до вікна керування':
    'The cursor to search when you come back to the control window',
  'Поки поле порожнє, стрілки й PageUp/PageDown далі гортають вірші.':
    'While the field is empty, the arrows and PageUp/PageDown still step the verses.',
  'Браузер не може відтворити це відео. Збережіть його як MP4 (H.264) і додайте знову.':
    "The browser can't play this video. Save it as MP4 (H.264) and add it again.",
  'відео: ще {time}': 'video: {time} left',
  'Відео додано: {name}': 'Video added: {name}',
  'Тут немає ні папок, ні відео.': 'There are no folders or videos in here.',
  'Додати відео «{name}»': 'Add the video “{name}”',
  'Натисніть відео, щоб додати його.': 'Click a video to add it.',
  'У цій папці немає відео MP4, MOV, WebM чи MKV.':
    'This folder has no MP4, MOV, WebM, or MKV videos.',
  '{n} відео браузер не відтворить (AVI, WMV…) — збережіть його як MP4.|{n} відео браузер не відтворить (AVI, WMV…) — збережіть їх як MP4.|{n} відео браузер не відтворить (AVI, WMV…) — збережіть їх як MP4.':
    "{n} video the browser won't play (AVI, WMV…) — save it as MP4.|{n} videos the browser won't play (AVI, WMV…) — save them as MP4.",
  'Відео прибрано: {name}': 'Video removed: {name}',
  'Файл не знайдено: {name}': 'File not found: {name}',
  'Файл не знайдено: {path}': 'File not found: {path}',
  'Файл з іншого комп’ютера: {name}': 'A file from another computer: {name}',
  'Файл з іншого комп’ютера: {path}': 'A file from another computer: {path}',
  'Немає доступу до файлу: {name}': 'No access to the file: {name}',
  'після кінця — далі': 'after the end: next',
  'після кінця — чорний екран': 'after the end: black screen',
  'на телефонах — напис': 'phones: words',
  'на телефонах — кадр': 'phones: a frame',
  'Відео грає у вікні показу без звуку; звук іде з вікна керування.':
    'A video plays in the presentation window without sound; the sound comes from the control window.',
  'Відео YouTube на екрані показу': 'A YouTube video on the output screen',
  'Поступитися — вікно показу звільняє 2-й екран (чорніє й не тримається поверх), щоб ви вивели туди власний плеєр. Відтворює — вікно показу програє відео само. Повний плеєр — вікно показу стає інтерактивним плеєром YouTube на 2-му екрані, яким ви керуєте (кнопки видно глядачам). Локальні файли завжди відтворюються.':
    'Yield — the output window frees the 2nd screen (goes black and stops staying on top) so you can bring your own player there. Plays — the output window plays the video itself. Full player — the output window becomes an interactive YouTube player on the 2nd screen that you control (the buttons are visible to the audience). Local files always play.',
  'Поступитися екраном власному плеєру': 'Yield the screen to your own player',
  'Вікно показу відтворює саме': 'The output window plays it itself',
  'Повний плеєр YouTube у вікні показу': 'A full YouTube player in the output window',
  'Після кінця відео': 'After a video ends',
  'Далі: наступний пункт послідовності чи наступне відео':
    'Next: the next item of the running order or the next video',
  'Телефони глядачів під час відео': "Viewers' phones during a video",
  'Кадр з відео': 'A frame of the video',
  'Напис «Відео на екрані»': 'The words “Video on screen”',
  'Відео з цього комп’ютера — без копій. Звук іде з цього вікна.':
    'Videos from this computer — no copies. The sound comes from this window.',
  'Оновити список відео': 'Refresh the video list',
  'Додати відео…': 'Add a video…',
  'Відео ще немає. Натисніть «Додати відео…» і виберіть файл MP4, MOV, WebM чи MKV.':
    'No videos yet. Click “Add a video…” and choose an MP4, MOV, WebM, or MKV file.',
  'Прибрати відео': 'Remove the video',
  'Прибрати відео «{name}»': 'Remove the video “{name}”',
  'Прибрати відео «{name}»?': 'Remove the video “{name}”?',
  'Файл лишиться на місці; додати його можна знову.':
    'The file stays where it is; you can add it again.',
  'Пункти послідовності показу й програм з ним лишаться з позначкою «Відео прибрано».':
    'Its items in the running order and programs stay, marked “Video removed”.',
  'Де відео зараз': 'Where the video is now',
  Повторювати: 'Repeat',
  'Гучність відео в цьому вікні': 'Video volume in this window',
  'Натисніть будь-де в цьому вікні, щоб увімкнути звук відео: браузер дає звук лише після кліку.':
    'Click anywhere in this window to turn the video sound on: the browser allows sound only after a click.',
  'Альбом ще завантажується': 'The album is still loading',
  'В альбомі немає фото': 'The album has no photos',
  'Це останнє фото': 'This is the last photo',
  'Це перше фото': 'This is the first photo',
  'Альбом прибрано: {name}': 'Album removed: {name}',
  'Папку не знайдено: {name}': 'Folder not found: {name}',
  'Папку не знайдено: {path}': 'Folder not found: {path}',
  'Папка з іншого комп’ютера: {path}': 'A folder from another computer: {path}',
  'Папка з іншого комп’ютера: {name}': 'A folder from another computer: {name}',
  'Немає доступу до папки: {name}': 'No access to the folder: {name}',
  'Немає доступу до папки: {path}': 'No access to the folder: {path}',
  // the system won't open a folder or a file (Mac check of 1.9.0, web/src/lib/denied.ts)
  'macOS не дає відкрити цю папку.': "macOS doesn't let the app open this folder.",
  'macOS не дає відкрити цей файл.': "macOS doesn't let the app open this file.",
  'Дозвольте доступ: Системні параметри → Приватність і безпека → Файли та папки (або «Повний доступ до диска») — для Термінала чи програми, що запускає VerseOrchestrator.':
    'Allow access: System Settings → Privacy & Security → Files & Folders (or Full Disk Access) — for Terminal or the app that starts VerseOrchestrator.',
  'Система не дає відкрити цю папку — перевірте права доступу.':
    "The system doesn't let the app open this folder — check its permissions.",
  'Система не дає відкрити цей файл — перевірте права доступу.':
    "The system doesn't let the app open this file — check its permissions.",
  'Потім натисніть «Оновити».': 'Then click “Refresh”.',
  'Або виберіть іншу папку.': 'Or choose another folder.',
  Альбоми: 'Albums',
  'Фото з папок на цьому комп’ютері — без копій: нові фото в папці з’являються самі.':
    'Photos from folders on this computer — no copies: new photos in a folder show up by themselves.',
  'Додати папку…': 'Add a folder…',
  'Альбомів ще немає. Натисніть «Додати папку…» і виберіть папку з фото.':
    'No albums yet. Click “Add a folder…” and choose a folder of photos.',
  'Відкрити альбом «{name}»': 'Open the album “{name}”',
  '{n} фото|{n} фото|{n} фото': '{n} photo|{n} photos',
  'Прибрати альбом': 'Remove the album',
  'Прибрати альбом «{name}»': 'Remove the album “{name}”',
  'Прибрати альбом «{name}»?': 'Remove the album “{name}”?',
  'Папка й фото лишаться на місці; додати її можна знову.':
    'The folder and the photos stay where they are; you can add it again.',
  'Пункти послідовності показу й програм з ним лишаться з позначкою «Альбом прибрано».':
    'Its items in the running order and programs stay, marked “Album removed”.',
  'Альбом додано: {name}': 'Album added: {name}',
  'Домашня папка ({name})': 'Home folder ({name})',
  Угору: 'Up',
  'Виберіть папку нижче або вставте шлях до неї': 'Choose a folder below or paste its path',
  'Шлях до папки': 'Folder path',
  'Тут немає вкладених папок.': 'There are no folders in here.',
  'У цій папці {n} фото|У цій папці {n} фото|У цій папці {n} фото':
    'This folder has {n} photo|This folder has {n} photos',
  'У цій папці немає фото — відкрийте папку, де вони лежать.':
    'This folder has no photos — open the folder they are in.',
  'Додати цю папку': 'Add this folder',
  'До альбомів': 'Back to albums',
  Альбом: 'Album',
  'Попереднє фото (←)': 'Previous photo (←)',
  'Попереднє фото': 'Previous photo',
  'Наступне фото (→)': 'Next photo (→)',
  'Наступне фото': 'Next photo',
  'Міняти кожні': 'Change every',
  'Міняти фото кожні … секунд': 'Change the photo every … seconds',
  с: 's',
  Пуск: 'Start',
  'Оновити: фото, додані в папку': 'Refresh: photos added to the folder',
  'Оновити альбом': 'Refresh the album',
  'Папку «{path}» не знайдено. Під’єднайте диск чи флешку й натисніть «Оновити».':
    'Folder “{path}” not found. Connect the drive or the flash drive and click “Refresh”.',
  'Папку «{path}» додано на іншому комп’ютері — тут її немає. Відкрийте альбом там або додайте папку цього комп’ютера.':
    "The folder “{path}” was added on another computer and isn't here. Open the album there, or add a folder of this computer.",
  'У папці немає фото JPEG, PNG, WebP, GIF, AVIF чи BMP. Додайте їх туди й натисніть «Оновити».':
    'The folder has no JPEG, PNG, WebP, GIF, AVIF, or BMP photos. Add some there and click “Refresh”.',
  'Показано перші 5 000 фото.': 'The first 5,000 photos are shown.',
  // «Резервна копія» (1.5.0)
  'Резервна копія': 'Backup',
  'Один файл .zip: вигляд слайдів, пресети, клавіші, закладки й історія, послідовність показу й програми, презентації та зображення, налаштування запуску. Модулі, бібліотека й пульти в нього не входять.':
    "One .zip file: the slide look, presets, hotkeys, bookmarks and history, the running order and programs, presentations and images, the start settings. Modules, the library, and remotes aren't in it.",
  'Зберегти копію': 'Save a backup',
  'Копію збережено: {name}': 'Backup saved: {name}',
  'Відновити з копії…': 'Restore from a backup…',
  'Відновити з копії': 'Restore from a backup',
  'Копія від {when}, версії {app}:': 'A backup of {when}, version {app}:',
  '{n} програма|{n} програми|{n} програм': '{n} program|{n} programs',
  '{n} пункт у послідовності|{n} пункти в послідовності|{n} пунктів у послідовності':
    '{n} item in the running order|{n} items in the running order',
  '{n} зображення|{n} зображення|{n} зображень': '{n} image|{n} images',
  Відновити: 'Restore',
  'Відновлено. Вікно перезавантажується…': 'Restored. The window reloads…',
  'Відновлено {at} з копії від {when}.': 'Restored on {at} from a backup of {when}.',
  'Повернути як було': 'Go back to how it was',
  'Повернуто як було. Вікно перезавантажується…': 'Back to how it was. The window reloads…',
  'Це не резервна копія VerseOrchestrator або файл пошкоджено':
    'This is not a VerseOrchestrator backup, or the file is damaged',
  'Спершу виберіть файл копії ще раз': 'Choose the backup file again first',
  'Повертати вже нічого': 'There is nothing to go back to',
  'Повернеться стан до відновлення. Те, що змінено після нього, буде замінено, але збережеться окремо в папці data/backups/.':
    'The state before the restore comes back. What was changed after it is replaced, but kept apart in the data/backups/ folder.',
  'Налаштування й програми замінено з резервної копії.':
    'Settings and programs were replaced from a backup.',
  'Копія завелика: понад 1 ГБ. Приберіть частину зображень і збережіть ще раз.':
    'The backup is too large: over 1 GB. Remove some images and save again.',
  'Зачекайте, доки збережеться чи відновиться резервна копія, і спробуйте ще раз':
    'Wait until the backup is saved or restored, then try again',
  'Не вдалося відновити: {error}. Закрийте програми, що тримають файли в data/, і спробуйте ще раз.':
    "Couldn't restore: {error}. Close the programs that hold files in data/ and try again.",
  'Не вдалося повернути: {error}. Закрийте програми, що тримають файли в data/, і спробуйте ще раз.':
    "Couldn't go back: {error}. Close the programs that hold files in data/ and try again.",
  '«{query}» — не місце в книзі. Введіть вірш або розділ:вірш, як-от 3:16':
    '“{query}” is not a place in the book. Type a verse, or chapter:verse, like 3:16',
  'Спершу виберіть книгу': 'Choose a book first',
  '{book}: розділу {n} немає': '{book}: there is no chapter {n}',
  '{place}: вірша {n} немає': '{place}: there is no verse {n}',
  'Enter — перейти · {show} — на екран · Esc — скасувати':
    'Enter — go · {show} — to screen · Esc — cancel',
  'Текст ще не завантажився — натисніть «На екран» ще раз':
    'The text hasn’t loaded yet — press “To screen” again',
  'Спершу виберіть розділ': 'Choose a chapter first',
  'У цьому розділі немає віршів': 'This chapter has no verses',
  'Це остання сторінка': 'This is the last page',
  'Це перша сторінка': 'This is the first page',
  'QR для глядачів': 'QR for viewers',
  'На екрані нічого ховати': 'Nothing on screen to hide',
  'Текст сховано — фон лишається': 'Text hidden — the background stays',
  'Текст знову на екрані': 'Text back on screen',
  'Чорний екран знято': 'Black screen off',
  'Показом керує інше вікно керування': 'Another control window runs the show',
  'На екрані не презентація — ховати нічого': 'No presentation on screen — nothing to hide',
  Пульт: 'Remote',
  'Цього елемента вже немає в послідовності': 'This item is no longer in the running order',
  'Нічого додати': 'Nothing to add',
  'Не вибрано вірш': 'No verse selected',
  'Уривок недоступний': 'The passage is unavailable',
  'Такого слайда немає': 'No such slide',
  'Пульт «{remote}» додав у показ: {item}': 'Remote “{remote}” added to the running order: {item}',
  'У передпоказі нічого немає': 'Nothing in the preview',
  'Уже на екрані': 'Already on screen',
  'Пульт «{remote}»: {command}': 'Remote “{remote}”: {command}',
  'не виконано': 'not done',
  пульт: 'remote',
  'Запропоновано: «{remote}»': 'Suggested: “{remote}”',
  'не доставлено': 'not delivered',
  'Немає зв’язку з сервером': 'No connection to the server',
  'Вікно показу відкрито': 'Presentation window opened',
  'Не вдалося відкрити вікно (перевірте блокувальник)':
    "Couldn't open the window (check the pop-up blocker)",
  'Вікно сцени відкрито': 'Stage window opened',
  'Текст сховано': 'Text hidden',
  'На екрані': 'On screen',
  Порожньо: 'Empty',
  'Показати вибір': 'Show the selection',
  'Сховати / показати текст': 'Hide / show text',
  'Прибрати з екрана': 'Take off the screen',
  'Додати уривок у показ': 'Add the passage to the running order',
  'Послідовність показу': 'Running order',
  'Власний текст': 'Custom text',
  'Відкрити вікно показу': 'Open the presentation window',
  Сцена: 'Stage',
  'Глядачі (QR)': 'Viewers (QR)',
  'Пульт доповідача': 'Speaker remote',
  'Вікна виводу': 'Output windows',
  'Налаштування вигляду': 'Settings',
  'Наживо: вимкнути': 'Live: turn off',
  'Наживо: увімкнути': 'Live: turn on',
  'Світла тема': 'Light theme',
  'Темна тема': 'Dark theme',
  'Імпортовано записів: {n}': 'Entries imported: {n}',
  'Не вдалося прочитати файл закладок. Потрібен .json, збережений кнопкою «Експорт»':
    "Couldn't read the bookmarks file. It needs a .json saved with the “Export” button",
  Навігація: 'Navigation',
  Пошук: 'Search',
  'У поточному перекладі; {combo} — в усіх': 'In the current translation; {combo} — in all',
  Вікна: 'Windows',
  'Вихідне вікно для другого монітора чи проєктора':
    'The output window for a second monitor or a projector',
  'Вікно показу': 'Presentation window',
  'Монітор доповідача: зараз, далі, годинник': "The speaker's monitor: now, next, clock",
  'Вікна виводу: відкрито {n}': 'Output windows: {n} open',
  'Екрани, відкриті вікна показу й сцени, розкладка':
    'Screens, open presentation and stage windows, layout',
  'Глядачі: трансляція увімкнена, на зв’язку {n}': 'Viewers: broadcasting, {n} connected',
  Глядачі: 'Viewers',
  'QR, щоб глядачі стежили за текстом з телефона':
    'A QR code so viewers can follow the text on their phones',
  'Телефон-пульт за QR: гортати показ без доступу до налаштувань':
    'A phone as a remote by QR code: step through the show without access to the settings',
  'Вихід на екран': 'Output to screen',
  'Увімкнено: екран одразу повторює вибір. Вимкнено: лише прев’ю, показ кнопкою «На екран»':
    'On: the screen follows the selection at once. Off: the preview only; show with “To screen”',
  'Увімкнено: екран одразу повторює вибір, а вірші, додані з Ctrl чи Shift, — після Enter. Вимкнено: лише прев’ю, показ кнопкою «На екран»':
    'On: the screen follows the selection at once, and verses added with Ctrl or Shift after Enter. Off: the preview only; show with “To screen”',
  'Кілька віршів — на екран після Enter': 'Several verses — to the screen after Enter',
  'Поки «Наживо» увімкнено, вірші, додані з Ctrl (⌘) чи Shift, збираються в прев’ю. Enter, «На екран» чи «Далі» показують їх разом, а далі «Далі» веде по одному.':
    'While “Live” is on, verses added with Ctrl (⌘) or Shift gather in the preview. Enter, “To screen” or “Next” shows them together, then “Next” goes one by one.',
  Наживо: 'Live',
  'Показати текст': 'Show text',
  'Повернути той самий слайд': 'Bring the same slide back',
  'Зняти чорний екран': 'Turn off black screen',
  'Повернути те, що було': 'Bring back what was there',
  'Шрифт, кольори, переходи, шаблон слайда, пресети, клавіші — з пошуком угорі':
    'Font, colors, transitions, slide template, presets, keys — with a search at the top',
  'Панель показу': 'Preview panel',
  Ще: 'More',
  'Кнопки, які не вмістилися у вікні': "Buttons that don't fit in the window",
  '(відкрито)': '(open)',
  'Ширина бічної панелі': 'Side panel width',
  'Фільтр книг…': 'Filter books…',
  'Позначте переклад угорі, щоб побачити його книги': 'Check a translation above to see its books',
  'Немає книг, що збігаються з «{filter}»': 'No books match “{filter}”',
  'У цьому перекладі немає книг': 'This translation has no books',
  'Висота історії': 'History height',
  Історія: 'History',
  Збережене: 'Saved',
  Експорт: 'Export',
  Імпорт: 'Import',
  'Тут з’являтимуться місця, які ви відкривали': 'Places you open will appear here',
  'Збережіть вірш кнопкою-закладкою над прев’ю':
    'Save a verse with the bookmark button above the preview',
  'Показом керує інше вікно керування. Тут можна готувати наступне — на екран іде лише звідти.':
    'Another control window runs the show. You can prepare what comes next here — only that window puts it on screen.',
  'Взяти керування': 'Take control',
  'Застосунок вимкнено: пульти й телефони глядачів відключено, вікна виводу закрито.':
    "The app is switched off: remotes and viewers' phones are disconnected, and the output windows are closed.",
  'Немає зв’язку із сервером застосунку: пульти й телефони глядачів зараз не чують цього вікна, вікна виводу працюють далі. Перевірте, чи запущено застосунок, — зв’язок відновиться сам.':
    "No connection to the app's server: remotes and viewers' phones can't hear this window now; the output windows keep working. Check that the app is running — the connection comes back by itself.",
  'Пульти й телефони глядачів слухають вікно керування в іншому браузері. Звідси показ іде лише на вікна виводу цього браузера.':
    "Remotes and viewers' phones listen to the control window in another browser. From here the show reaches only this browser's output windows.",
  'Слухати тут': 'Listen here',
  'Вікно керування перейшло в {browser}. Звідси показ іде лише на вікна виводу цього браузера.':
    "The control window moved to {browser}. From here the show reaches only this browser's output windows.",
  'Оберіть книгу': 'Choose a book',
  'Що зараз на екрані показу': "What's on the presentation screen now",
  'Попередня сторінка': 'Previous page',
  'Сторінка довгого уривка (← → або PageUp/PageDown)':
    'Page of a long passage (← → or PageUp/PageDown)',
  'Наступна сторінка': 'Next page',
  Розділи: 'Chapters',
  'Оберіть книгу ліворуч — відкриється її перший розділ.':
    'Choose a book on the left — its first chapter opens.',
  'Оберіть розділ угорі.': 'Choose a chapter above.',
  'У цьому розділі немає віршів у головному перекладі.':
    'This chapter has no verses in the main translation.',
  'Ширина правої панелі': 'Right panel width',
  'Висота панелі показу': 'Preview panel height',
  'Програму оновлено: {name}': 'Program updated: {name}',
  'Програму збережено: {name}': 'Program saved: {name}',
  'Відкрито програму: {name}': 'Program opened: {name}',
  // control window parts (ResizeHandle, FloatingPanel, RefList, TranslationPicker, lib/*, api.ts)
  'Бібліотеку й набори презентацій прочитано знову.':
    'The library and presentation bundles were read again.',
  // the archive (1.26.0-beta.2)
  Архів: 'Archive',
  'Архів ({n})': 'Archive ({n})',
  'В архіві': 'Archived',
  'В архів': 'Archive',
  'В архів: у кінці списків, без пошуку': 'Archive: last in the lists, not searched',
  'В архів: у кінці списків і пошуку': 'Archive: last in the lists and in the search',
  'В архів набір «{bundle}»': 'Archive the bundle “{bundle}”',
  'Повернути з архіву': 'Bring back from the archive',
  'Повернути з архіву набір «{bundle}»': 'Bring the bundle “{bundle}” back from the archive',
  'Усю групу в архів': 'Archive the whole group',
  'Усю групу «{name}» в архів': 'Archive the whole group “{name}”',
  'У ваших перекладах нічого — знайдено в архіві.':
    'Nothing in your translations — found in the archive.',
  '{handle}: тягніть; подвійний клік скидає': '{handle}: drag; double-click resets',
  Закрити: 'Close',
  'Змінити розмір панелі (стрілки; подвійний клік — типовий розмір)':
    'Resize the panel (arrow keys; double-click — default size)',
  'Змінити розмір': 'Resize',
  Прибрати: 'Remove',
  'Фільтр перекладів…': 'Filter translations…',
  'Головний переклад': 'Main translation',
  'Зробити головним': 'Make it the main one',
  'Нічого не знайдено': 'Nothing found',
  Споріднене: 'Related',
  Близько: 'Close',
  'Дуже близько': 'Very close',
  'Вікно керування ще не готове': 'The control window is not ready yet',
  'Не вдалося': 'Failed',
  'розділ {n}': 'chapter {n}',
  'Кінець розділу. Натисніть «Далі» ще раз — {place}':
    'End of the chapter. Press “Next” again — {place}',
  'Початок розділу. Натисніть «Назад» ще раз — {place}':
    'Start of the chapter. Press “Back” again — {place}',
  'Кінець пункту. Натисніть «Далі» ще раз — {item}': 'End of the item. Press “Next” again — {item}',
  'Початок пункту. Натисніть «Назад» ще раз — {item}':
    'Start of the item. Press “Back” again — {item}',
  'Це останній вірш перекладу': 'This is the translation’s last verse',
  'Кінець книги. Натисніть «Далі» ще раз — {place}':
    'End of the book. Press “Next” again — {place}',
  'Початок книги. Натисніть «Назад» ще раз — {place}':
    'Start of the book. Press “Back” again — {place}',
  'Це перший вірш перекладу': 'This is the translation’s first verse',
  'Не вдалося прочитати зображення': "Couldn't read the image",
  'сервер недоступний. Перевірте вікно, де запущено застосунок (start.cmd, start.sh або npm run dev)':
    "the server can't be reached. Check the window where the app runs (start.cmd, start.sh, or npm run dev)",
  'сервер відповів помилкою {status}': 'the server answered with error {status}',
  'сервер недоступний. Перевірте, чи запущено застосунок (start.cmd / start.command / ./start.sh)':
    "the server can't be reached. Check that the app is running (start.cmd / start.command / ./start.sh)",
  'Сегментів немає ні на сервері, ні поруч із застосунком':
    'No segments on the server or next to the app',
  'Презентацію не знайдено': 'Presentation not found',
  'Вибір віршів': 'Choosing verses',
  Послідовність: 'Running order',
  'У послідовність': 'To the running order',
  Імпортований: 'Imported',
  // search (web/src/components/SearchPanel.tsx)
  'Пошук: «любов», «Ів 3:16», «"світло життя"», «-темрява», «G2424»':
    'Search: love, John 3:16, "light of life", -darkness, G2424',
  'Поточний (F3)': 'Current (F3)',
  'Усі (F4)': 'All (F4)',
  'Закрити пошук': 'Close search',
  'Можливо:': 'Did you mean:',
  // songs (web/src/components/SongsPanel.tsx)
  'Презентація ще завантажується': 'The presentation is still loading',
  'Кінець презентації': 'End of the presentation',
  'Це останній слайд': 'This is the last slide',
  'Це перший слайд': 'This is the first slide',
  'Назад до пошуку': 'Back to search',
  'Додати у показ': 'Add to the running order',
  'Точний показ': 'As in the file',
  'Простий текст': 'Plain text',
  Заголовок: 'Title',
  'Куплет {n}': 'Stanza {n}',
  'Слайд {n}': 'Slide {n}',
  'Введіть назву': 'Type a name',
  'Перейменувати «{name}»': 'Rename «{name}»',
  'Відпустіть, щоб додати': 'Drop to add',
  'Папка «{name}» порожня': 'The folder «{name}» is empty',
  'Папку «{name}» не знайдено на диску — виберіть її.':
    'The folder «{name}» was not found on the disk — choose it.',
  'Знайдено {n} папку «{name}» — виберіть потрібну.|Знайдено {n} папки «{name}» — виберіть потрібну.|Знайдено {n} папок «{name}» — виберіть потрібну.':
    'Found {n} folder «{name}» — choose the right one.|Found {n} folders «{name}» — choose the right one.',
  'Не вдалося додати альбом: {error}': 'Could not add the album: {error}',
  'Відео «{name}» не знайдено на диску — виберіть його.':
    'The video «{name}» was not found on the disk — choose it.',
  'Не вдалося додати відео: {error}': 'Could not add the video: {error}',
  'Не вдалося прочитати перетягнуту папку': 'Could not read the dropped folder',
  'Не вдалося прочитати перетягнутий файл': 'Could not read the dropped file',
  'З них {n} фото HEIC — застосунок перетворить їх для показу.|З них {n} фото HEIC — застосунок перетворить їх для показу.|З них {n} фото HEIC — застосунок перетворить їх для показу.':
    'Of them, {n} HEIC photo — the app converts it for showing.|Of them, {n} HEIC photos — the app converts them for showing.',
  'Перетворюю {n} фото HEIC…|Перетворюю {n} фото HEIC…|Перетворюю {n} фото HEIC…':
    'Converting {n} HEIC photo…|Converting {n} HEIC photos…',
  'перетворюю…': 'converting…',
  'не вдалося перетворити': 'could not convert',
  'Перетворюю фото HEIC… ({n} з {of})': 'Converting HEIC photos… ({n} of {of})',
  'Перетворення HEIC скасовано': 'HEIC conversion cancelled',
  'Фото HEIC перетворювалося задовго — спробуйте ще раз або збережіть його як JPEG':
    'The HEIC photo took too long to convert — try again or save it as JPEG',
  'Не вдалося перетворити фото HEIC: збережіть його як JPEG і додайте ще раз':
    'Could not convert the HEIC photo: save it as JPEG and add it again',
  'Фото «{name}» ще перетворюється — покажу, щойно буде готове.':
    'The photo «{name}» is still converting — it goes on screen once it is ready.',
  'Копія фото HEIC має бути JPEG до 20 МБ': 'The HEIC photo’s copy must be a JPEG of up to 20 MB',
  'Не вдалося перетворити фото HEIC «{name}»': 'Could not convert the HEIC photo «{name}»',
  'Співвідношення сторін': 'Aspect ratio',
  'Як показувати слайд, коли проєктор чи трансляція має іншу форму, ніж вікно.':
    'How to show the slide when a projector or a broadcast has another shape than the window.',
  'Як екран': 'As the screen',
  Трансляція: 'Broadcast',
  'Текст поверх відео з камери: в OBS чи vMix — за адресою нижче (джерело «Браузер», 1920×1080); через HDMI на мікшер — у вікні на тому екрані, із зеленим чи чорним фоном для ключа.':
    'Text over the camera picture: in OBS or vMix — at the address below (a «Browser» source, 1920×1080); over HDMI to a mixer — in a window on that screen, with a green or black background for the key.',
  'Як на показі': 'As on the show',
  Прозорий: 'Transparent',
  Зелений: 'Green',
  Чорний: 'Black',
  'Плашка під текстом': 'A band under the text',
  'Темна смуга, на якій текст читається поверх будь-якого кадру. Для ключа за яскравістю (чорний фон) вимкніть її.':
    'A dark strip the text reads on over any picture. Turn it off for a luma key (black background).',
  'Адреса для OBS / vMix': 'Address for OBS / vMix',
  'Скопіювати адресу': 'Copy the address',
  'Адреса працює лише на цьому комп’ютері.': 'The address works on this computer only.',
  'Відкрити вікно трансляції': 'Open the broadcast window',
  'Трансляція доступна лише з цього комп’ютера':
    'The broadcast is available from this computer only',
  'Не вдалося перейменувати: {error}': 'Could not rename: {error}',
  'Набір із такою назвою вже є': 'A bundle with this name already exists',
  'Набір «{bundle}» повернуто': 'The bundle “{bundle}” is back',
  'Цей набір наповнює папка «{folder}»: поки там лежать файли .pptx, він з’явиться знову під час наступного запуску.':
    'The “{folder}” folder fills this bundle: while it holds .pptx files, the bundle comes back at the next start.',
  'Нова назва набору': 'The bundle’s new name',
  Перейменувати: 'Rename',
  'Перейменувати набір «{bundle}»': 'Rename the bundle “{bundle}”',
  'Видалити набір': 'Delete the bundle',
  'Видалити набір «{bundle}»': 'Delete the bundle “{bundle}”',
  'Набори презентацій': 'Presentation bundles',
  'Перейменування не змінює презентацій: послідовності показу знаходять їх і далі. Видалений набір можна повернути, доки відкритий цей список. «Теми набору» розкладають презентації за темами.':
    'Renaming doesn’t change the presentations: running orders still find them. A deleted bundle can be brought back while this list is open. “Bundle topics” sorts the presentations by topic.',
  'Наборів ще немає. Щоб додати презентації з файлів, відкрийте «Імпорт презентацій».':
    'No bundles yet. To add presentations from files, open “Import presentations”.',
  'Набори презентацій: перейменувати, видалити': 'Presentation bundles: rename, delete',
  'Імпорт скасовано': 'Import undone',
  'Назва набору — від 1 до 100 символів': 'A bundle’s name is 1 to 100 characters',
  'Набір «{bundle}» уже є — виберіть іншу назву':
    'The bundle “{bundle}” already exists — choose another name',
  'Набір не знайдено — відкрийте список ще раз': 'Bundle not found — open the list again',
  'Набір уже не повернути': 'The bundle can no longer be brought back',
  'Імпорт уже не скасувати': 'The import can no longer be undone',
  'Повернуто версію {to} замість {from} ({when}).':
    'Went back to version {to} from {from} ({when}).',
  'Повернути версію {to} не вдалося.': "Couldn't go back to version {to}.",
  'Попередня версія {version} лишилася в папці застосунку.':
    'The previous version, {version}, is kept in the app’s folder.',
  'Повернути версію {version}': 'Go back to version {version}',
  'Застосунок перезапуститься з версією {version}: це займе до хвилини. Версія {current} лишиться поруч — до неї можна повернутися тут само.':
    'The app restarts as version {version}: it takes up to a minute. Version {current} stays next to it — you can come back to it right here.',
  'Застосунок перезапуститься з версією {version}: це займе до хвилини. Версія {version} ще не вміє повертати версії: щоб знову перейти на {current}, оновіться в «Оновлення» — потрібен інтернет.':
    'The app restarts as version {version}: it takes up to a minute. Version {version} can’t go back to another version yet: to switch to {current} again, update in “Updates” — this needs the internet.',
  'Зачекайте, доки оновлення розпакується': 'Wait until the update is unpacked',
  'Завантаження оновлення зупиниться.': 'The update download stops.',
  'Застосунок уже перезапускається': 'The app is already restarting',
  'Попередньої версії немає': 'There is no previous version',
  'Попередня версія не запустилася — працює та, що була':
    "The previous version didn't start — the one before it runs",
  Заставка: 'Cover',
  логотип: 'logo',
  текст: 'text',
  'порожня — лише фон': 'empty — the background only',
  'Між елементами показу: логотип і рядок тексту на фоні слайда. Клавіша {key} чи кнопка «Заставка» вгорі показує її; ще раз — повертає те, що було.':
    'Between the items of a show: a logo and a line of text on the slide’s background. The {key} key or the “Cover” button at the top shows it; again — brings back what was there.',
  'Текст заставки': 'Cover text',
  'Наприклад, назва події': 'For example, the event’s name',
  Логотип: 'Logo',
  'Прибрати логотип': 'Remove the logo',
  'Логотип і текст між елементами; ще раз — те, що було':
    'A logo and text between items; again — what was there',
  'Заставка поки порожня — лише фон. Додайте логотип чи текст: Налаштування вигляду → Заставка':
    'The cover is empty for now — the background only. Add a logo or text: Settings → Cover',
  'Прибрати заставку': 'Remove the cover',
  // «Відлік» (1.5.0)
  Відлік: 'Countdown',
  'Починаємо за': 'Starting in',
  'Цей час уже минув': 'This time has already passed',
  'Відлік: {time}': 'Countdown: {time}',
  '«Заставка» з часом до початку: «Починаємо за 5:00»':
    'The cover with the time to the start: “Starting in 5:00”',
  'Відлік на екрані': 'Countdown on screen',
  '−1 хв': '−1 min',
  '+1 хв': '+1 min',
  'Лишити заставку без часу': 'Keep the cover without the time',
  'Прибрати відлік': 'Remove the countdown',
  'Після нуля': 'After zero',
  'У мінус': 'Overtime',
  'Стоп на 0:00': 'Stop at 0:00',
  'Прибрати час': 'Hide time',
  'Час вийшов: іде перевищення.': 'Time is up: counting overtime.',
  'Відлік дійшов до нуля: далі йде перевищення.':
    'The countdown reached zero: now counting overtime.',
  'Відлік дійшов до 0:00: час лишається на екрані.':
    'The countdown reached 0:00: the time stays on screen.',
  'Відлік скінчився: заставка лишається на екрані.':
    'The countdown has ended: the cover stays on screen.',
  Скільки: 'How long',
  '{n} хв': '{n} min',
  'до…': 'until…',
  'До котрої години': 'Until what time',
  'Напис біля часу': 'Words with the time',
  'Показати: {caption} {time}': 'Show: {caption} {time}',
  'Показати відлік': 'Show the countdown',
  'Логотип і текст над часом — із розділу «Заставка» в налаштуваннях вигляду.':
    'The logo and text over the time come from the “Cover” section of the settings.',
  // 1.8.1: any length, a pause, a key of its own
  Тривалість: 'Length',
  'Хвилини або хв:сс': 'Minutes or min:sec',
  'Від 0:01 до 12:00:00, наприклад 7 або 7:30': 'From 0:01 to 12:00:00, for example 7 or 7:30',
  Пауза: 'Pause',
  Продовжити: 'Resume',
  'На паузі: час на екрані стоїть.': 'Paused: the time on screen stands still.',
  'Відлік: {time}, пауза': 'Countdown: {time}, paused',
  'Відлік: пауза / далі': 'Countdown: pause / resume',
  'Відлік на екрані — пауза або далі; без нього — новий, на час, вибраний у «Відлік»':
    'Pauses or resumes the countdown on screen; with none, starts one of the length last chosen in Countdown',
  'Відлік: пауза': 'Countdown paused',
  'Відлік іде далі': 'Countdown resumed',
  // 1.8.2: the time's colours (Налаштування вигляду → Відлік)
  'попередження за {n} хв': 'a warning {n} min before',
  'колір після нуля': 'a color past zero',
  'звичайний вигляд': 'the usual look',
  // 1.8.3: the time's look
  'свій вигляд часу': 'a custom time look',
  'Розмір часу': 'Time size',
  Менший: 'Smaller',
  Звичайний: 'Normal',
  Більший: 'Larger',
  Найбільший: 'Largest',
  'Шрифт часу': 'Time font',
  'Як у тексті': 'As the text',
  Моноширинний: 'Monospaced',
  'Як писати час': 'Time format',
  '5 хв, секунди — в останню хвилину': '5 min, seconds in the last minute',
  Напис: 'Words',
  'Над часом': 'Above the time',
  'Під часом': 'Below the time',
  'Без напису': 'No words',
  // 1.8.7: the viewers' countdown in a corner
  'Де показати': 'Where to show',
  'На заставці': 'On the cover',
  'У кутку': 'In a corner',
  'Відлік у кутку': 'Countdown in a corner',
  'Відлік у кутку скінчився.': 'The countdown in the corner has ended.',
  'Показати в кутку: {time}': 'Show in a corner: {time}',
  'У кутку — лише час, поверх того, що на екрані; кут — у налаштуваннях вигляду.':
    'In a corner: the time alone, over what is on screen; the corner is in the appearance settings.',
  'Кут для відліку': 'Countdown corner',
  'Коли відлік показують у кутку, поверх слайда':
    'When the countdown is shown in a corner, over the slide',
  'Угорі праворуч': 'Top right',
  'Угорі ліворуч': 'Top left',
  'Унизу праворуч': 'Bottom right',
  'Унизу ліворуч': 'Bottom left',
  'Розмір у кутку': 'Size in the corner',
  // 1.8.5: the last seconds aloud
  'Звук останніх 5 секунд': 'Sound for the last 5 seconds',
  звук: 'sound',
  '5, 4, 3, 2, 1 — короткий звук, на нулі — довший; грає вікно керування':
    '5, 4, 3, 2, 1 — a short tone, at zero a longer one; the control window plays it',
  // 1.8.4: a speaker's timer on «Сцена»
  'Таймер доповідача': 'Speaker timer',
  'Таймер доповідача: {time}': 'Speaker timer: {time}',
  'Таймер доповідача: {time}, пауза': 'Speaker timer: {time}, paused',
  'Час для доповідача — у вікні «Сцена» і на пульті-телефоні':
    'Time for the speaker — in the Stage window and on their phone remote',
  'Таймер на «Сцені»': 'Timer on Stage',
  'На паузі: час на «Сцені» стоїть.': 'Paused: the time on Stage stands still.',
  'Прибрати таймер': 'Remove the timer',
  'Час бачить лише доповідач — у вікні «Сцена» і на пульті-телефоні; глядачі його не бачать.':
    'Only the speaker sees the time — in the Stage window and on their phone remote; the audience doesn’t.',
  'Запустити на «Сцені»: {time}': 'Start on Stage: {time}',
  'Запустити на «Сцені»': 'Start on Stage',
  'Тут — те, що бачать глядачі. Таймер доповідача має свій розділ нижче.':
    'This is what the viewers see. The speaker timer has a section of its own below.',
  'Час, який бачить лише доповідач — у вікні «Сцена» і на пульті-телефоні. Глядачів ці налаштування не стосуються.':
    'The time only the speaker sees — in the Stage window and on their phone remote. These settings don’t touch the viewers.',
  'Час відліку на екрані, у «Сцені» й на телефонах змінює колір перед кінцем і після нуля.':
    'The countdown time on screen, in Stage, and on the phones changes color before the end and past zero.',
  Попередження: 'Warning',
  'Без попередження': 'No warning',
  'За {n} хв до кінця': '{n} min before the end',
  'Колір попередження': 'Warning color',
  'Інший колір після нуля': 'Another color past zero',
  'Колір після нуля': 'Color past zero',
  // 1.4.1: the logo and the settings' storage (SettingsPanel, lib/settingsSaveNotice.ts)
  'PNG, JPEG або WebP; для чіткого показу — від 1600 пікселів по довшому боці.':
    'PNG, JPEG, or WebP; for a sharp picture, 1600 pixels or more on the longer side.',
  'Виберіть файл PNG, JPEG або WebP. Фото HEIC з iPhone спершу збережіть як JPEG':
    "Choose a PNG, JPEG, or WebP file. Save an iPhone's HEIC photo as JPEG first",
  'Не вдалося зберегти налаштування: у сховищі браузера бракує місця. Виберіть менше зображення або приберіть фон чи логотип (Налаштування вигляду)':
    "Couldn't save the settings: the browser's storage is full. Choose a smaller image or remove the background or the logo (Settings)",
  Приспів: 'Chorus',
  'Приспів {n}': 'Chorus {n}',
  'До приспіву': 'To the chorus',
  'У відкритій презентації: найближчий приспів — одразу на екран':
    'In the open presentation: the nearest chorus, straight on screen',
  'У цій презентації немає приспіву': 'This presentation has no chorus',
  'Далі в презентації приспіву немає': 'No chorus further on in this presentation',
  Кінець: 'End',
  'Порожній слайд: текст сховано, фон лишається':
    'An empty slide: the text hidden, the background stays',
  'Презентація: номер, назва або ~ тема': 'Presentation: number, title or ~ theme',
  'Ще обчислюється ({done} з {total}) — знайдено не все':
    'Still computing ({done} of {total}) — not everything is found yet',
  'Презентації ще не мають векторів: вони обчислюються самі, щойно модель завантажено.':
    'The presentations have no vectors yet: they are computed by themselves once a model is downloaded.',
  'Бібліотека збирається: {step} з {total}': 'The library is being built: {step} of {total}',
  'Бібліотека збирається…': 'The library is being built…',
  'Завантажується модель «{model}»': 'Downloading the model «{model}»',
  'Модель перевіряє ядра процесора…': 'The model is testing the processor cores…',
  'Модель обчислює вектори {abbr}: {done} з {total}':
    'The model is computing vectors of {abbr}: {done} of {total}',
  'Модель обчислює вектори…': 'The model is computing vectors…',
  'Модель обчислює вектори презентацій: {done} з {total}':
    'The model is computing vectors of the presentations: {done} of {total}',
  'Модель обчислює вектори презентацій…': 'The model is computing vectors of the presentations…',
  'Пошук презентацій за змістом готовий: «~ тема» у полі «Презентація»':
    'Search of presentations by meaning is ready: «~ theme» in the «Presentation» field',
  'Фонова робота: {what}': 'Background work: {what}',
  'Презентації: обчислюю вектори, {done} з {total}':
    'Presentations: computing vectors, {done} of {total}',
  'Презентації: вектори є в усіх ({total}) — «~ тема» у полі «Презентація»':
    'Presentations: all have vectors ({total}) — «~ theme» in the «Presentation» field',
  'Презентації: вектори є в {done} з {total}; решта обчислиться сама':
    'Presentations: {done} of {total} have vectors; the rest will be computed by themselves',
  'Набір презентацій': 'Presentation bundle',
  'Усі набори': 'All bundles',
  'Імпорт презентацій з файлів': 'Import presentations from files',
  'Імпорт презентацій': 'Import presentations',
  'Презентацій ще немає. Щоб додати їх з файлів, натисніть «Імпорт презентацій» під пошуком.':
    'No presentations yet. To add them from files, click “Import presentations” below the search.',
  // song import (web/src/components/SongImport.tsx)
  'Файлів, які можна імпортувати, тут немає — виберіть інші або папку':
    'No files to import here — choose others or another folder',
  'Імпортовано в «{bundle}»: нових {added}, оновлено {updated}':
    'Imported into “{bundle}”: {added} new, {updated} updated',
  'Не вдалося імпортувати: {error}': "Couldn't import: {error}",
  Звідки: 'From',
  'Файли…': 'Files…',
  'Підтримувані формати: PowerPoint (.pptx), OpenLyrics (.xml), ChordPro (.cho), текст (.txt).':
    'Supported formats: PowerPoint (.pptx), OpenLyrics (.xml), ChordPro (.cho), text (.txt).',
  'Папка…': 'Folder…',
  'Читаю файли: {done} з {total}': 'Reading files: {done} of {total}',
  'Знайдено {n} презентацію.|Знайдено {n} презентації.|Знайдено {n} презентацій.':
    'Found {n} presentation.|Found {n} presentations.',
  'Презентацій у цих файлах немає.': 'No presentations in these files.',
  'Пропущено (не прочиталися або без тексту): {files}':
    'Skipped (unreadable or without text): {files}',
  'і ще {n}': 'and {n} more',
  Куди: 'To',
  'Новий набір…': 'New bundle…',
  'Виберіть набір': 'Choose a bundle',
  'Назва нового набору': 'New bundle name',
  'Наприклад, Молодіжні': 'For example, Youth',
  'Набір «{bundle}» уже є — виберіть його в списку «Куди»':
    'The bundle “{bundle}” already exists — choose it in the “To” list',
  'Презентація з такою самою назвою файлу, що вже є в наборі, замінюється новою.':
    'A presentation whose file name is already in the bundle is replaced by the new one.',
  'Джерело даних — «у браузері»: презентації з’являться тут після перезбирання сегментів (npm run build:segments). З джерелом «Сервер» вони видні одразу.':
    'The data source is “In the browser”: the presentations appear here after the segments are rebuilt (npm run build:segments). With the “Server” source they show at once.',
  'Імпортувати {n} презентацію|Імпортувати {n} презентації|Імпортувати {n} презентацій':
    'Import {n} presentation|Import {n} presentations',
  Імпортувати: 'Import',
  // custom text (web/src/components/TextPanel.tsx)
  'Текст на екран': 'Text to screen',
  'Заголовок (необов’язково)': 'Title (optional)',
  'Текст слайда — оголошення, примітка, довільний текст… **жирний**, *курсив*, - список':
    'Slide text — an announcement, a note, any text… **bold**, *italic*, - a list',
  'Жирний ({key})': 'Bold ({key})',
  'Курсив ({key})': 'Italic ({key})',
  'Рядок-заголовок': 'Heading line',
  Список: 'List',
  'Нумерований список': 'Numbered list',
  'Лінія-розділювач': 'Divider line',
  'Форматування тексту': 'Text formatting',
  '{label} — ще раз: як у вигляді': '{label} — again: as the look has it',
  'Переносити рядки': 'Wrap lines',
  'Абзаци — окремими слайдами': 'Paragraphs as separate slides',
  'Лінія між перекладами': 'A line between translations',
  'Зберегти діагностику': 'Save diagnostics',
  'Діагностика — файл .zip, який можна додати до відгуку: версія, система, кінець журналу, сповіщення цього сеансу, вікна виводу. Ваших текстів і зображень у ньому немає; у журналі є шляхи до папок цього комп’ютера.':
    'Diagnostics is a .zip file you can attach to a report: the version, the system, the end of the log, this session’s notices, the output windows. None of your texts or pictures are in it; the log names folders of this computer.',
  'Тонка лінія між перекладами, коли на слайді їх кілька':
    'A thin line between the translations when a slide has several',
  'лінія між перекладами': 'a line between translations',
  'Історія · {n}': 'History · {n}',
  'Збережені · {n}': 'Saved · {n}',
  'Щоб зберегти текст, натисніть зірочку біля нього в «Історії» або «Зберегти».':
    'To keep a text, press the star by it in “History” or “Save”.',
  Сьогодні: 'Today',
  Вчора: 'Yesterday',
  Раніше: 'Earlier',
  'Прибрати зі збережених': 'Remove from saved',
  'Текст збережено': 'Text saved',
  'Порожній рядок починає новий слайд; «Далі» показує наступний':
    'An empty line starts a new slide; “Next” shows the next one',
  'Це останній слайд тексту': 'This is the text’s last slide',
  'Це перший слайд тексту': 'This is the text’s first slide',
  'У показ': 'To the running order',
  Нещодавні: 'Recent',
  'Прибрати зі списку': 'Remove from the list',
  // running order (web/src/components/PlaylistPanel.tsx)
  'Видалити програму {name}': 'Delete the program {name}',
  'Видалено: {name}': 'Deleted: {name}',
  'Попередній елемент показу': 'Previous running order item',
  'Програми (зберегти / відкрити)': 'Programs (save / open)',
  Програми: 'Programs',
  'Очистити показ': 'Clear the running order',
  'Назва програми': 'Program name',
  'Відкрито: {name}': 'Opened: {name}',
  'Повернути список, який був до цієї програми': 'Bring back the list from before this program',
  'Показ очищено: {n} елемент.|Показ очищено: {n} елементи.|Показ очищено: {n} елементів.':
    'Running order cleared: {n} item.|Running order cleared: {n} items.',
  'Порожньо. Додавайте уривки, презентації й текст кнопкою «+ у показ».':
    'Empty. Add passages, presentations, and text with the “+ to the running order” button.',
  Перетягнути: 'Drag',
  Вгору: 'Up',
  Вниз: 'Down',
  // the aside: preview, Strong, context (StudyPanels, StrongView, StudyContext, ConcordancePanel)
  'Прибрати зі збереженого': 'Remove from saved',
  'Запропонувати пульту «{remote}»': 'Suggest to the remote “{remote}”',
  'Запропонувати пульту': 'Suggest to a remote',
  'пульт «{remote}»': 'remote “{remote}”',
  'Прев’ю': 'Preview',
  'оберіть вірші': 'choose verses',
  'На екран: передпоказ пульта «{remote}»': 'To screen: the preview of the remote “{remote}”',
  'Перейти сюди у своєму виборі': 'Go there in your own selection',
  'Перейти до передпоказу пульта «{remote}»': 'Go to the preview of the remote “{remote}”',
  'Сховати до наступного вибору на пульті': 'Hide until the next choice on the remote',
  'Сховати передпоказ пульта': "Hide the remote's preview",
  Стронг: "Strong's",
  Контекст: 'Context',
  Вигляд: 'Appearance',
  'Відкріпити прев’ю': 'Unpin the preview',
  'Закріпити прев’ю знизу': 'Pin the preview at the bottom',
  'Закріпити прев’ю': 'Pin the preview',
  'Оберіть вірші у списку.': 'Choose verses in the list.',
  'Номери Стронга': "Strong's numbers",
  'Контекст вірша': 'Verse context',
  'Оберіть вірш у списку.': 'Choose a verse in the list.',
  'Стронг {n}': "Strong's {n}",
  'Без номерів Стронга — доступний лише словник по слову.':
    "No Strong's numbers — only the dictionary by word is available.",
  'На екран зі Стронгом': "To screen with Strong's",
  Граматика: 'Grammar',
  'Немає статті для {n}. Додайте словник Стронга в папку modules/ і натисніть «Пересканувати модулі» (Налаштування вигляду → Дані).':
    "No entry for {n}. Add a Strong's dictionary to the modules/ folder and click “Rescan modules” (Settings → Data).",
  'У словниках нічого не знайдено для цього слова.':
    'Nothing found in the dictionaries for this word.',
  'Де ще вживається · Стронг {n}': "Where else it is used · Strong's {n}",
  'Перехресні посилання': 'Cross-references',
  'Немає перехресних посилань. Додайте модуль {module} у папку modules/ і натисніть «Пересканувати модулі» (Налаштування вигляду → Дані).':
    'No cross-references. Add a {module} module to the modules/ folder and click “Rescan modules” (Settings → Data).',
  Коментарі: 'Commentaries',
  'Немає коментарів для цього вірша.': 'No commentaries for this verse.',
  'Цей переклад': 'This translation',
  Усі: 'All',
  'Показано перші {shown} із {total}.': 'Showing the first {shown} of {total}.',
  'Немає входжень.': 'No occurrences.',
  // command palette (web/src/components/CommandPalette.tsx)
  Перейти: 'Go to',
  'Перейти: {query}': 'Go to: {query}',
  Дії: 'Actions',
  Книги: 'Books',
  'Команда, книга, презентація або посилання…':
    'A command, a book, a presentation, or a reference…',
  '↑↓ — вибір · Enter — виконати · Esc — закрити': '↑↓ — choose · Enter — run · Esc — close',
  '{n} результат|{n} результати|{n} результатів': '{n} result|{n} results',
  // output windows (OutputsPanel, Presenter, Stage, lib/screens, lib/outputs)
  'Відкрите з іншого вікна керування: на весь екран його переведе F або клік у самому вікні':
    'Opened from another control window: F or a click in the window itself makes it full screen',
  'Вікно не озвалося — можливо, браузер його заблокував: дозвольте спливні вікна для цього сайту':
    "The window didn't answer — the browser may have blocked it: allow pop-ups for this site",
  '{window}: вкладка, а не окреме вікно': '{window}: a tab, not a window of its own',
  'Браузер відкрив його вкладкою цього вікна, тож на інший екран його не перенести. Перетягніть вкладку за межі вікна браузера — вона стане окремим вікном. У LibreWolf і Firefox можна відкривати такі вікна окремо завжди: about:config → browser.link.open_newwindow.restriction = 2.':
    "The browser opened it as a tab of this window, so it can't go to another screen. Drag the tab out of the browser window — it becomes a window of its own. In LibreWolf and Firefox you can always get such windows separately: about:config → browser.link.open_newwindow.restriction = 2.",
  'Браузер заблокував вікно — дозвольте спливні вікна для цього сайту':
    'The browser blocked the window — allow pop-ups for this site',
  'Цей браузер не передає жест іншому вікну — натисніть F у самому вікні':
    "This browser doesn't pass the gesture to another window — press F in the window itself",
  '{window}: не вдалося перейти на весь екран': "{window}: couldn't go full screen",
  'Браузер не дозволив. Натисніть F у самому вікні або клацніть у ньому.':
    'The browser refused. Press F in the window itself, or click in it.',
  '{window}: уже не на весь екран': '{window}: no longer full screen',
  'Браузер так робить, коли у вікні керування відкрито вибір файлу. Клацніть будь-де у вікні керування — і «{window}» знову стане на весь екран. Або натисніть F у самому «{window}».':
    'The browser does this while a file chooser is open in the control window. Click anywhere in the control window and “{window}” goes full screen again. Or press F in “{window}” itself.',
  'Браузер так робить, коли у вікні керування відкрито вибір файлу. Натисніть F у самому «{window}» або клацніть у ньому.':
    'The browser does this while a file chooser is open in the control window. Press F in “{window}” itself, or click in it.',
  '{window} не закрилося — браузер не дозволяє закрити його звідси. Закрийте вручну':
    "{window} didn't close — the browser won't let it be closed from here. Close it by hand",
  'Розкладку збережено: {n} вікно|Розкладку збережено: {n} вікна|Розкладку збережено: {n} вікон':
    'Layout saved: {n} window|Layout saved: {n} windows',
  'Відкрито вікон: {n}': 'Windows opened: {n}',
  'Відкрито {ok} з {total}: частину заблокував браузер або екрана немає — дозвольте спливні вікна й повторіть':
    'Opened {ok} of {total}: the browser blocked some, or a screen is missing — allow pop-ups and try again',
  Екрани: 'Screens',
  'Браузер покаже всі екрани й відкриватиме вікна на потрібному, якщо дозволите.':
    'If you allow it, the browser shows all the screens and opens windows on the one you choose.',
  'Показати екрани': 'Show screens',
  'Доступ до екранів заборонено — дозвольте «Керування вікнами» в налаштуваннях сайту (значок ліворуч від адреси).':
    'Access to the screens is denied — allow “Window management” in the site settings (the icon left of the address).',
  'Цей браузер не повідомляє про екрани: вікна відкриваються там, де їх поставить браузер. Chrome і Edge уміють відкривати на вибраному екрані.':
    "This browser doesn't tell about screens: windows open wherever the browser puts them. Chrome and Edge can open them on a chosen screen.",
  основний: 'primary',
  'вікон: {n}': 'windows: {n}',
  Показ: 'Presentation',
  'Відкриті вікна': 'Open windows',
  'Вікон виводу не відкрито — відкрийте показ на потрібному екрані вище.':
    'No output windows open — open a presentation on the screen you need above.',
  'екран невідомий': 'screen unknown',
  'на весь екран': 'full screen',
  приховане: 'hidden',
  'не відповідає': 'not responding',
  '{window} не відповідає — закрийте його кнопкою самого вікна':
    '{window} is not responding — close it with the window’s own button',
  'Показати номер на цьому вікні': 'Show the number on this window',
  'Показати номер: {window}': 'Show the number: {window}',
  'Вийти з повного екрана': 'Exit full screen',
  'На весь екран (або F у вікні)': 'Full screen (or F in the window)',
  'На весь екран': 'Full screen',
  'Перейти до вікна': 'Go to the window',
  'Перейти до вікна: {window}': 'Go to the window: {window}',
  'Інший екран не видно — дозвольте доступ до екранів':
    "The other screen isn't visible — allow access to the screens",
  'Перенести на інший екран': 'Move to another screen',
  'Перенести: {window}': 'Move: {window}',
  'Закрити вікно': 'Close the window',
  // «По порядку» (1.23.0-beta.4, F1114-14)
  'По порядку': 'In order',
  'Слова — у тому самому порядку, між ними можуть бути інші. Точна фраза — у "лапках"':
    'The words in the same order, others may stand between them. An exact phrase — in "quotes"',
  // the search's rows (1.23.0-beta.3, F1114-16/17)
  'Відкрити в перекладі {abbr} (Ctrl+Enter — і на екран)':
    'Open in the {abbr} translation (Ctrl+Enter — and on screen)',
  'Відкрити в перекладі {abbr}': 'Open in the {abbr} translation',
  'також:': 'also:',
  // the remote's «Пошук» (1.23.0-beta.6, F1114-02)
  'Пошук: «рим 15 4» чи слова…': 'Search: “rom 15 4” or words…',
  // a new version said at the start (1.23.0-beta.5, F1114-03)
  'Є нова версія {version}': 'Version {version} is out',
  'Зараз у вас {version}.': 'You have {version} now.',
  Оновити: 'Update',
  Пізніше: 'Later',
  // several places on one slide (1.23.0-beta.7, F1114-07)
  'У прев’ю: {ref} — на екран кнопкою «На екран»': 'In the preview: {ref} — “To screen” shows it',
  'Не всі місця знайдено: перевірте посилання через «;»':
    'Not every place was found: check the references between “;”',
  'Не всі місця є в позначених перекладах: позначте переклад угорі':
    'Not every place is in the ticked translations: tick a translation at the top',
  'Кілька місць на одному слайді: {list}. Натисніть Enter.':
    'Several places on one slide: {list}. Press Enter.',
  // cross-references in the verse list (1.23.0-beta.6, F1114-15)
  'Перехресні посилання у списку віршів': 'Cross-references in the verse list',
  'Клацніть посилання, щоб перейти до того місця.': 'Click a reference to go to that place.',
  'Позначка з кількістю в кінці вірша': 'A marker with their count at a verse’s end',
  'Основні посилання в кінці кожного вірша': 'The main references at the end of every verse',
  'Лише в кінці вибраного вірша': 'Only at the end of the selected verse',
  'Не показувати': 'Don’t show',
  'Перехресні посилання: {n}': 'Cross-references: {n}',
  'Відкрити {place}': 'Open {place}',
  // the settings' sections on the left (1.24.0-beta.1, F1114-04)
  'Розділи налаштувань': 'Settings sections',
  // the desktop app's own keys (1.24.0-beta.2)
  'До «Історії»': 'To “History”',
  'Курсор у список «Історія»: ↑ ↓ вибрати, Enter відкрити':
    'The cursor into the “History” list: ↑ ↓ to choose, Enter to open',
  'У «Збережене»': 'To “Saved”',
  'Вибране місце — у «Збережене»': 'The chosen place into “Saved”',
  'Назад по місцях': 'Back through the places',
  'До місця, відкритого перед цим, — як «назад» у браузері':
    'To the place opened before this one — like “back” in a browser',
  'Вперед по місцях': 'Forward through the places',
  'Знову до місця, з якого повернулися': 'Again to the place you came back from',
  'Підказка клавіш': 'Key cheat sheet',
  'Ця підказка (як «?»)': 'This cheat sheet (as “?”)',
  'Вікно керування на весь екран': 'The control window full screen',
  'Вікно керування на весь екран і назад': 'The control window full screen and back',
  'Відкрити налаштування вигляду': 'Open the settings',
  'Відкрити файл': 'Open a file',
  'Презентація, документ, картинка чи відео з диска — як перетягнуті у вікно':
    'A presentation, a document, a picture or a video from the disk — as if dropped on the window',
  '«Історія» поки порожня': '“History” is empty for now',
  'Уже в «Збереженому»: {ref}': 'Already in “Saved”: {ref}',
  'У «Збереженому»: {ref}': 'In “Saved”: {ref}',
  'Далі назад місць немає': 'No more places back',
  'Далі вперед місць немає': 'No more places forward',
  // the keys' settings (1.24.0-beta.4)
  'Пошук: Ів 3:16, любов': 'Search: John 3:16, love',
  'Перехід і пошук': 'Going and searching',
  Режими: 'Modes',
  Стандартний: 'Standard',
  'Клавіші застосунку як від початку': 'The app’s keys as they came',
  'Як у PowerPoint': 'As in PowerPoint',
  'Пробіл і N — далі, P і Backspace — назад, B і . — чорний екран, W і , — сховати текст, F5 — вікно показу':
    'Space and N — next, P and Backspace — back, B and . — black screen, W and , — hide text, F5 — the presentation window',
  Клікер: 'Clicker',
  'Лише те, що надсилає клікер: стрілки, PageUp/PageDown, B, ., F5, Esc — літери без дій, щоб випадковий натиск нічого не зробив':
    'Only what a clicker sends: the arrows, PageUp/PageDown, B, ., F5, Esc — letters without actions, so a stray press does nothing',
  'Знайти дію чи клавішу': 'Find an action or a key',
  'працює й у полі введення': 'works in a text field too',
  'типово лише в застосунку': 'by default in the app only',
  'без клавіші': 'no key',
  'Прибрати клавішу {key}': 'Remove the key {key}',
  'Прибрати клавішу {key}: {action}': 'Remove the key {key}: {action}',
  'Додати клавішу': 'Add a key',
  'Додати клавішу: {action}': 'Add a key: {action}',
  'Набір клавіш відкрито': 'Key set opened',
  'Це не файл набору клавіш (.vokeys.json)': 'This is not a key set file (.vokeys.json)',
  'Набір клавіш': 'Key set',
  'Готовий набір замінює всі клавіші; кожну потім можна змінити.':
    'A ready set replaces every key; each can be changed after.',
  'Вибрати набір…': 'Choose a set…',
  'Зберегти набір у файл': 'Save the set to a file',
  'Відкрити набір з файлу': 'Open a set from a file',
  // more keys (1.24.0-beta.3)
  'Новий «Текст на екран»': 'New “Text on screen”',
  'Курсор у поле «Текст на екран»': 'The cursor into the “Text on screen” field',
  'Вікно «Сцена»': 'The “Stage” window',
  'Відкрити «Сцену» на вільному екрані': 'Open “Stage” on a free screen',
  'Закрити вікна показу': 'Close the presentation windows',
  'Закрити всі вікна «Показ»': 'Close every “Presentation” window',
  'Показ іде на: усі': 'The show goes to: all',
  'Відкріпити всі вікна показу — вони знову йдуть за показом':
    'Unpin every presentation window — they follow the show again',
  'Текст більший': 'Bigger text',
  'Текст на екрані більший — до найбільшого, що вміщається':
    'The text on screen bigger — up to the largest that fits',
  'Текст менший': 'Smaller text',
  'Текст на екрані менший': 'The text on screen smaller',
  'Текст звичайний': 'Text as usual',
  'Текст на екрані знову найбільший, що вміщається':
    'The text on screen the largest that fits again',
  'Попередній розділ': 'Previous chapter',
  'Відкрити попередній розділ книги': 'Open the book’s previous chapter',
  'Наступний розділ': 'Next chapter',
  'Відкрити наступний розділ книги': 'Open the book’s next chapter',
  'Попередня книга': 'Previous book',
  'Відкрити попередню книгу': 'Open the previous book',
  'Наступна книга': 'Next book',
  'Відкрити наступну книгу': 'Open the next book',
  'До поля «Вірш»': 'To the “Verse” field',
  'Курсор у поле «Вірш» біля розділів': 'The cursor into the “Verse” field by the chapters',
  'QR на екран і назад': 'The QR on screen and back',
  'Відео: без звуку': 'Video: no sound',
  'Вимкнути й увімкнути звук відео з файлу': 'Turn a file video’s sound off and on',
  'Вікон показу не відкрито': 'No presentation windows are open',
  'Показ іде на всі вікна': 'The show goes to every window',
  'Закріплених вікон немає': 'No pinned windows',
  'Розмір тексту: {n}%': 'Text size: {n}%',
  'Це останній розділ': 'This is the last chapter',
  'Це перший розділ': 'This is the first chapter',
  'Це остання книга': 'This is the last book',
  'Це перша книга': 'This is the first book',
  'Поле «Вірш» сховане: Налаштування вигляду → Список віршів → Поле «Вірш» біля розділів':
    'The “Verse” field is hidden: Settings → Verse list → The “Verse” field by the chapters',
  'Звук YouTube вмикайте й вимикайте в його плеєрі':
    'Turn YouTube’s sound on and off in its player',
  'Відео без звуку': 'Video muted',
  'Звук відео увімкнено': 'Video sound on',
  '100% — найбільший, що вміщається. Менше — текст дрібніший, з полями довкола. У застосунку — Ctrl+«+», Ctrl+«−», Ctrl+0.':
    '100% — the largest that fits. Less — smaller text with room around it. In the app — Ctrl+“+”, Ctrl+“−”, Ctrl+0.',
  // a 2nd screen plugged back in (1.24.0-beta.2)
  'Коли другий екран під’єднано знову': 'When the second screen is plugged back in',
  'Вікно показу, яке перейшло на перший екран, повертається на другий на весь екран. Що на ньому показати:':
    'The presentation window that moved to the first screen goes back to the second, full screen. What it shows:',
  'Те, що й було': 'What it showed',
  'Нічого — очистити екран': 'Nothing — clear the screen',
  // what the screen shows at the app's start (1.28.0-beta.1)
  'Після запуску на екрані': 'On screen at the start',
  'Лише коли застосунок запускається. Перезавантаження вікна посеред показу не змінює того, що на екрані. Клавіша «Заставка» повертає останній кадр.':
    'Only when the app starts. Reloading a window during a show does not change what is on screen. The “Cover” key brings the last frame back.',
  'Останній кадр': 'The last frame',
  // full-screen outputs above all or giving way (1.28.0-beta.2)
  'Поверх інших вікон': 'Above other windows',
  'Плеєр чи інша програма, відкриті на весь екран на екрані показу, лишаються поверх показу, і новий слайд їх не перекриває. Щоб повернути показ — «Вікно показу» або кнопка на панелі задач.':
    'A player or another program opened full screen on the show’s screen stays over the show, and a new slide doesn’t cover it. To bring the show back — “Presentation window” or its taskbar button.',
  'Вікно показу на весь екран завжди поверх інших вікон. Щоб показати відео в іншій програмі — «Вікна» → «Звільнити екран».':
    'A full-screen presentation window is always above other windows. To show a video in another program — “Windows” → “Free the screen”.',
  'Поступатися іншим програмам': 'Give way to other programs',
  // F5 in the desktop app (1.24.0-beta.2)
  'Відкрити вікно показу на другому екрані — як F5 у презентаціях':
    'Open the presentation window on the second screen — like F5 in presentations',
  // «Наживо» from the keyboard (1.23.0-beta.2, F1114-12)
  'Наживо: увімкнути / вимкнути': 'Live: on / off',
  'Увімкнено — екран одразу повторює вибір; вимкнено — лише прев’ю до «На екран»':
    'On — the screen follows your choice at once; off — only the preview until “To screen”',
  'Наживо: увімкнено — екран одразу повторює вибір':
    'Live on — the screen follows your choice at once',
  'Наживо: вимкнено — вибір лише в прев’ю, на екран кнопкою «На екран»':
    'Live off — your choice goes to the preview; “To screen” shows it',
  // «Закріпити» / «Показ іде на» (1.23.0-beta.1, F1107-11b)
  'Показ іде на': 'The show goes to',
  'Вікно показу закріплене — «На екран» його не змінить':
    'The presentation window is pinned — “To screen” won’t change it',
  'Усі вікна показу закріплені — «На екран» їх не змінить':
    'All presentation windows are pinned — “To screen” won’t change them',
  'Закріплене: {what}': 'Pinned: {what}',
  'Відкріпити — вікно знову йтиме за показом': 'Unpin — the window follows the show again',
  'Закріпити — вікно лишить свій слайд, показ піде на інші':
    'Pin — the window keeps its slide, the show goes on to the others',
  'Відкріпити: {window}': 'Unpin: {window}',
  'Закріпити: {window}': 'Pin: {window}',
  'чорний екран': 'black screen',
  'порожній екран': 'empty screen',
  'Закрити: {window}': 'Close: {window}',
  'Кілька вікон показу': 'Several presentation windows',
  '«Вікно показу» відкриває ще одне, а не повертає вже відкрите':
    '“Presentation window” opens another one instead of bringing back the open one',
  'Відкривати на весь екран': 'Open in full screen',
  'З окремими процесами вікно стає на весь екран клавішею F або кліком у ньому самому':
    'With separate processes, a window goes full screen with the F key or a click in the window itself',
  'Нове вікно стає на весь екран з вашим наступним кліком у цьому вікні — по одному вікну на клік (Chrome, Edge); в інших браузерах — F у самому вікні':
    'A new window goes full screen with your next click in this window — one window per click (Chrome, Edge); in other browsers, F in the window itself',
  'Окремий процес для кожного вікна': 'A separate process for each window',
  'Збій одного вікна виводу не зачепить вікно керування й інші вікна (Chrome, Edge). Діє для нових вікон; на весь екран — F або клік у самому вікні':
    "A crash in one output window won't touch the control window or the other windows (Chrome, Edge). Applies to new windows; full screen — F or a click in the window itself",
  'Зберегти розкладку': 'Save the layout',
  'Відкрити розкладку': 'Open the layout',
  'Перемкнути повний екран': 'Toggle full screen',
  'Клік або «F» — на весь екран · ← → гортають слайди':
    'Click or “F” — full screen · ← → step through slides',
  'Основний екран': 'Primary screen',
  'Екран {n}': 'Screen {n}',
  'Цей екран': 'This screen',
  // viewers' phones (web/src/pages/Follow.tsx)
  'Показ завершено: застосунок вимкнено.': 'The show is over: the app is switched off.',
  'Немає зв’язку з показом. Перепідключаюся…': 'No connection to the show. Reconnecting…',
  'Трансляцію призупинено': 'Broadcast paused',
  'Текст з’явиться тут, щойно оператор її ввімкне. Сторінку можна не закривати.':
    'The text appears here as soon as the operator turns it on. You can leave this page open.',
  'Налаштування тексту': 'Text settings',
  Розмір: 'Size',
  'Менший текст': 'Smaller text',
  'Більший текст': 'Larger text',
  Жирніше: 'Bolder',
  'Легше читати': 'Easier reading',
  '«Легше читати» — шрифт Andika, ширші проміжки, текст ліворуч (зручніше при дислексії). Зберігається лише на цьому телефоні.':
    '“Easier reading” — the Andika font, wider spacing, text on the left (easier with dyslexia). Saved on this phone only.',
  Скинути: 'Reset',
  // the speaker's remote (web/src/pages/Remote.tsx)
  'Оператор відкликав цей пульт.': 'The operator revoked this remote.',
  'Команду не виконано': 'The command was not done',
  'Немає зв’язку — надішлю, щойно підключуся':
    "No connection — I'll send it as soon as I'm connected",
  'Немає відповіді. Команду, можливо, не виконано.':
    'No answer. The command may not have been done.',
  'Розділ ще завантажується': 'The chapter is still loading',
  'Це останній вірш розділу': 'This is the last verse of the chapter',
  'Це перший вірш розділу': 'This is the first verse of the chapter',
  'Не вдалося відкрити розділ — перевірте зв’язок':
    "Couldn't open the chapter — check the connection",
  'слайд {n}/{total}': 'slide {n}/{total}',
  'Пульт недоступний': 'The remote is unavailable',
  'Відскануйте QR у вікні керування: Пульт доповідача → Створити пульт.':
    'Scan the QR code in the control window: Speaker remote → Create a remote.',
  'Підключення…': 'Connecting…',
  '· застосунок вимкнено': '· the app is switched off',
  '· немає зв’язку, перепідключаюся': '· no connection, reconnecting',
  'відповідь {ms} мс': 'reply {ms} ms',
  'зараз: {item}': 'now: {item}',
  '{n} елем.|{n} елем.|{n} елем.': '{n} item|{n} items',
  'Далі: {item}': 'Next: {item}',
  'Список…': 'List…',
  'Наступне на екран': 'Next to screen',
  'Наступне в передпоказ': 'Next to preview',
  'Пропозиція оператора': "The operator's suggestion",
  'Оператор пропонує': 'The operator suggests',
  'Відхилити пропозицію': 'Dismiss the suggestion',
  'У передпоказ': 'To preview',
  'Ваш передпоказ': 'Your preview',
  'на екрані': 'on screen',
  'Скинути: гортати разом з оператором': 'Reset: step along with the operator',
  'Вибрати…': 'Choose…',
  'Вибрати вірш або презентацію…': 'Choose a verse or a presentation…',
  'Вибрати презентацію…': 'Choose a presentation…',
  'Вибрати вірш…': 'Choose a verse…',
  Передпоказ: 'Preview',
  'уже на екрані': 'already on screen',
  порожньо: 'empty',
  'Зняти чорне': 'Black off',
  // the speaker's remote on the operator's side (RemotePanel, RemotePicker, RemotePlaylist)
  'Не вдалося змінити налаштування: {error}': "Couldn't change the setting: {error}",
  'Не вдалося змінити дозволи: {error}': "Couldn't change the permissions: {error}",
  'Не вдалося перевипустити код: {error}': "Couldn't reissue the code: {error}",
  'Не вдалося створити пульт: {error}': "Couldn't create the remote: {error}",
  'Пульт «{remote}» відкликано': 'Remote “{remote}” revoked',
  'Не вдалося відкликати: {error}': "Couldn't revoke: {error}",
  'Новий код для «{remote}»': 'A new code for “{remote}”',
  'Пульт «{remote}» готовий': 'Remote “{remote}” is ready',
  'Телефон зі старим кодом уже відключено.': 'The phone with the old code is already disconnected.',
  'Доповідач сканує цей QR своїм телефоном (та сама мережа Wi-Fi). Код показується лише зараз; загубили — перевипустіть.':
    'The speaker scans this QR code with their phone (the same Wi-Fi network). The code shows only now; if it is lost, reissue it.',
  'Дайте доповідачу телефон-пульт: він зможе гортати показ, але не бачитиме налаштувань.':
    'Give the speaker a phone as a remote: they can step through the show but see no settings.',
  Назва: 'Name',
  'Наприклад, «Доповідач»': 'For example, “Speaker”',
  'Що дозволено': 'Allowed',
  'Створити пульт': 'Create a remote',
  Пульти: 'Remotes',
  'Поки немає.': 'None yet.',
  'на зв’язку': 'connected',
  'не на зв’язку': 'not connected',
  'ще не підключався': 'not connected yet',
  Перевипустити: 'Reissue',
  Ні: 'No',
  'Що дозволено цьому пульту': 'What this remote may do',
  'Дозволи: {remote}': 'Permissions: {remote}',
  'Що дозволено «{remote}»': 'What “{remote}” may do',
  'Телефон отримає зміни одразу, без нового QR.':
    'The phone gets the changes at once, without a new QR code.',
  'Перевипустити код: новий QR, старий телефон втратить керування':
    'Reissue the code: a new QR code; the old phone loses control',
  'Перевипустити код {remote}': 'Reissue the code of {remote}',
  'Відкликати: телефон одразу втратить керування': 'Revoke: the phone loses control at once',
  'Відкликати {remote}': 'Revoke {remote}',
  'Пам’ятати пульти після перезапуску сервера': 'Remember remotes after a server restart',
  'Зберігаються в data/secrets.json (лише хеш коду, не сам код).':
    "Kept in data/secrets.json (only the code's hash, not the code).",
  'Перезапуск сервера відкличе всі пульти.': 'A server restart revokes all remotes.',
  Книга: 'Book',
  'Вибір вірша або презентації': 'Choosing a verse or a presentation',
  'Що вибрати': 'What to choose',
  'Номер або слова презентації…': 'A presentation number or words…',
  'Бібліотека недоступна з цього телефона.': "The library isn't reachable from this phone.",
  '+ У послідовність': '+ To the running order',
  Т: 'T',
  зараз: 'now',
  // viewers on the operator side (FollowPanel, PhoneLink, QrCard)
  'Трансляція на телефони глядачів': "Broadcast to viewers' phones",
  'Поточний слайд дзеркалиться на сервер; глядачі читають за QR нижче.':
    'The current slide is mirrored to the server; viewers read it through the QR code below.',
  'Поки ніхто не підключився': 'Nobody has connected yet',
  'На зв’язку: {n} телефон|На зв’язку: {n} телефони|На зв’язку: {n} телефонів':
    'Connected: {n} phone|Connected: {n} phones',
  'Відскануйте або відкрийте на телефоні (та сама мережа Wi-Fi):':
    'Scan or open on a phone (the same Wi-Fi network):',
  'Прибрати QR з екрана': 'Take the QR code off the screen',
  'QR на екран': 'QR code to screen',
  'QR у кутку екрана': 'A QR code in the corner of the screen',
  'Маленький QR на кожному слайді, щоб підключитися могли й ті, хто прийшов пізніше':
    'A small QR code on every slide, so that those who come later can connect too',
  'Вигляд QR на екрані': 'QR code style on screen',
  Класичний: 'Classic',
  Округлий: 'Rounded',
  Крапки: 'Dots',
  'Увімкніть, щоб показати QR-код. Працює в межах локальної мережі.':
    'Turn it on to show the QR code. Works within the local network.',
  Скопійовано: 'Copied',
  Копіювати: 'Copy',
  'Телефон має бути в тій самій мережі Wi-Fi. Якщо не відкривається, відкрийте керування за IP-адресою комп’ютера ({ip}).':
    "The phone must be on the same Wi-Fi network. If it doesn't open, open the control window by the computer's IP address ({ip}).",
  'Не знайдено мережевої адреси. Підключіть комп’ютер до Wi-Fi чи LAN, щоб телефон міг приєднатися.':
    'No network address found. Connect the computer to Wi-Fi or LAN so that a phone can join.',
  'Читайте з телефона': 'Read on your phone',
  'Відскануйте камерою телефона — та сама мережа Wi-Fi':
    "Scan with your phone's camera — the same Wi-Fi network",
  'Текст на телефоні': 'The text on your phone',
  // the server: API errors (server/src/index.ts, songs.ts, autostart.ts)
  'Керування доступне лише з цього комп’ютера': 'Control is available only from this computer',
  'Очікую { key, value, at }': 'Expected { key, value, at }',
  'Пульт не знайдено': 'Remote not found',
  'Сегменти ще не зібрано. Запустіть: npm run build:segments':
    'The segments are not built yet. Run: npm run build:segments',
  'Порт — ціле число від 1024 до 65535, крім 5173 і 8787':
    'The port is a whole number from 1024 to 65535, except 5173 and 8787',
  'Порт {port} уже зайнятий іншою програмою — виберіть інший':
    'Port {port} is already taken by another program — choose another one',
  'Порт {port} зайнятий іншою програмою — змініть порт':
    'Port {port} is taken by another program — change the port',
  'Бібліотека саме перебудовується — спробуйте за хвилину':
    'The library is being rebuilt — try again in a minute',
  'Набір не знайдено — відкрийте імпорт ще раз': 'Bundle not found — open the import again',
  'Набір «{bundle}» уже є — виберіть його в списку':
    'The bundle “{bundle}” already exists — choose it in the list',
  'Не вдалося запустити збірку: {error}': "Couldn't start the build: {error}",
  'Збірка завершилась з кодом {code}': 'The build ended with code {code}',
  'Збирач мовчав {minutes} хв — його зупинено. Спробуйте ще раз':
    'The builder was silent for {minutes} min and was stopped. Try again',
  'Бібліотека саме перебудовується — дочекайтеся кінця або зупиніть перебудову':
    'The library is being rebuilt — wait for the end or stop the rebuild',
  Зупинити: 'Stop',
  'Не вдалося зупинити перебудову: {error}': "Couldn't stop the rebuild: {error}",
  'Перебудову зупинено': 'Rebuild stopped',
  'Перебудову зупинено — бібліотека лишилася як була': 'Rebuild stopped — the library is as it was',
  'Готую перебудову…': 'Preparing the rebuild…',
  'Завершую перебудову…': 'Finishing the rebuild…',
  'Збираю… {module}, {step} з {total}': 'Building… {module}, {step} of {total}',
  презентації: 'presentations',
  'Імпорт презентацій: незрозумілий вигляд слайда':
    'Presentation import: a slide style that makes no sense',
  'Імпорт презентацій: вкажіть набір або назву нового':
    'Presentation import: name a bundle or a new one',
  'Імпорт презентацій: немає презентацій': 'Presentation import: no presentations',
  'Імпорт презентацій: забагато презентацій за раз (до 5000)':
    'Presentation import: too many presentations at once (up to 5000)',
  'Імпорт презентацій: презентація без назви файлу':
    'Presentation import: a presentation without a file name',
  'Імпорт презентацій: у «{song}» незрозуміла назва':
    'Presentation import: “{song}” has a title that makes no sense',
  'Імпорт презентацій: у «{song}» незрозумілий номер':
    'Presentation import: “{song}” has a number that makes no sense',
  'Імпорт презентацій: у «{song}» незрозумілі слайди':
    'Presentation import: “{song}” has slides that make no sense',
  'Імпорт презентацій: у «{song}» незрозумілий текст слайда':
    'Presentation import: “{song}” has slide text that makes no sense',
  'Автозапуск не підтримується на цій системі':
    'Starting with the computer is not supported on this system',
  'Набір не знайдено': 'Bundle not found',
  // the hub: what a remote is told (server/src/live.ts)
  'Код цього пульта перевипущено. Відскануйте новий QR у вікні керування.':
    "This remote's code was reissued. Scan the new QR code in the control window.",
  'Пульт не знайдено або його відкликано': 'The remote was not found or was revoked',
  'Немає доступу': 'No access',
  'Ця дія пульту не дозволена': 'This remote may not do that',
  'Неправильний уривок': 'An invalid passage',
  'Неправильний слайд': 'An invalid slide',
  'Неправильний елемент': 'An invalid item',
  'Вибір віршів пульту не дозволено': 'This remote may not choose verses',
  'Презентації пульту не дозволено': 'This remote may not use presentations',
  'Послідовність пульту не дозволено': 'This remote may not use the running order',
  'Забагато натискань': 'Too many presses',
  'Вікно керування не відкрите': 'The control window is not open',
  'Вікно керування не відповіло': "The control window didn't answer",
  'Нічого не вибрано': 'Nothing chosen',
  'Цьому пульту не дозволено вірші': 'This remote may not use verses',
  'Цьому пульту не дозволено презентації': 'This remote may not use presentations',
  'Пульт не на зв’язку': 'The remote is not connected',
  // modules (shared/src/library/moduleFormat.ts)
  'Це не модуль .SQLite3, який можна імпортувати (Біблія, словник, коментарі, перехресні посилання чи підзаголовки)':
    'This is not an .SQLite3 module that can be imported (a Bible, a dictionary, commentaries, or cross-references)',
  'У модулі немає книг або віршів': 'The module has no books or verses',
  'Забагато віршів у модулі ({n})': 'Too many verses in the module ({n})',
  'Словник порожній': 'The dictionary is empty',
  'У модулі немає підзаголовків': 'The module has no section titles',
  // a remote without a name (web/src/components/RemotePanel.tsx)
  'Пульт {n}': 'Remote {n}',
  // the launcher console (server/src/launcher.ts)
  'Порт — ціле число від 1024 до 65535, наприклад: --port 4748':
    'The port is a whole number from 1024 to 65535, for example: --port 4748',
  '{s} с': '{s} s',
  'Відкрийте в браузері: {url}': 'Open in a browser: {url}',
  перевірка: 'check',
  вимкнення: 'switching off',
  'Застосунок на :{port} не зупинився. Закрийте вікно, де його запущено.':
    "The app on :{port} didn't stop. Close the window it runs in.",
  'Застосунок зупинено (працював на :{port})': 'The app stopped (it ran on :{port})',
  'На :{port} застосунок не працював': 'The app was not running on :{port}',
  'Автозапуск разом з комп’ютером прибрано': 'Starting with the computer removed',
  'Автозапуску не було': 'Starting with the computer was not set up',
  'Поза папкою застосунку лишилися тільки дані браузера для {url}: копії\nналаштувань і кеш бібліотеки (самі налаштування — у data/). Щоб стерти й їх, запустіть застосунок і в\nНалаштування вигляду → Застосунок виберіть «Вимкнути повністю» з позначкою «стерти\nдані браузера» — або видаліть дані цього сайту в налаштуваннях браузера. Після цього\nпапку застосунку можна просто видалити.':
    "Outside the app folder only the browser's data for {url} is left: copies of the\nsettings and the library cache (the settings themselves are in data/). To erase them too, start the app and\nin Settings → App choose “Switch off completely” with “Also erase the browser's\ndata” checked — or delete this site's data in the browser settings. After that\nyou can simply delete the app folder.",
  'Ярлик на робочому столі: {file}': 'Desktop shortcut: {file}',
  'Він запускає застосунок і відкриває вікно керування окремим вікном — у браузері на основі Chromium, вибраному в Налаштування вигляду → Застосунок, або в Chrome чи Edge.':
    'It starts the app and opens the control window as its own window — in the Chromium-based browser chosen in Settings → App, or in Chrome or Edge.',
  '{browser} на цьому комп’ютері не знайдено — відкриваю браузер системи (Налаштування вигляду → Застосунок).':
    '{browser} was not found on this computer — opening the system browser (Settings → App).',
  '{browser} на цьому комп’ютері не знайдено — відкриваю окремим вікном у Chrome або Edge (Налаштування вигляду → Застосунок).':
    '{browser} was not found on this computer — opening a separate window in Chrome or Edge (Settings → App).',
  'Застосунок уже працює: {url}': 'The app is already running: {url}',
  'Працює інша збірка: {label}. Щоб запустити цю, вимкніть застосунок («Вимкнути повністю…» або --off) і запустіть знову.':
    'Another build is running: {label}. To run this one, switch the app off (“Switch off completely…” or --off) and start it again.',
  'Працює інша копія застосунку: {folder}. Вікно керування відкриється в ній — з її даними й налаштуваннями (і браузером, вибраним у ній). Щоб працювала ця копія, вимкніть ту («Вимкнути повністю…» або --off) і запустіть цей файл знову.':
    'Another copy of the app is running: {folder}. The control window opens in it — with its data and settings (and the browser chosen there). To run this copy, switch that one off (“Switch off completely…” or --off) and start this file again.',
  'Залежності на місці': 'Dependencies in place',
  'Залежності: не встановлено (npm ci)': 'Dependencies: not installed (npm ci)',
  'Залежності: встановлено для іншої системи (npm ci)':
    'Dependencies: installed for another system (npm ci)',
  'Встановлюю залежності (npm ci; перший раз — кілька хвилин, потрібен інтернет)':
    'Installing dependencies (npm ci; the first time takes a few minutes and needs the internet)',
  'Залежності встановлено для іншої системи — перевстановлюю (npm ci)':
    'Dependencies were installed for another system — reinstalling (npm ci)',
  'Не вдалося встановити залежності. Перевірте інтернет і запустіть ще раз.':
    "Couldn't install the dependencies. Check the internet and start again.",
  'Залежності встановлено за {time}': 'Dependencies installed in {time}',
  'Модуль SQLite зібрано для іншої версії Node — перебудовую':
    'The SQLite module was built for another Node version — rebuilding',
  'Модуль SQLite працює': 'The SQLite module works',
  'Модуль SQLite не завантажується: {error}': "The SQLite module doesn't load: {error}",
  'невідома помилка': 'unknown error',
  'Спробуйте: npm ci': 'Try: npm ci',
  'Бібліотека на місці': 'Library in place',
  'Бібліотеку буде зібрано з {modules}': 'The library will be built from {modules}',
  'Збираю бібліотеку з модулів ({modules}; кілька хвилин)':
    'Building the library from .SQLite3 modules ({modules}; a few minutes)',
  'Бібліотеку зібрано за {time}': 'Library built in {time}',
  'Бібліотеку не вдалося зібрати — застосунок запуститься без неї (див. вище).':
    "Couldn't build the library — the app starts without it (see above).",
  'Бібліотеки сервера немає: тексти читатиме браузер (Налаштування вигляду →\n  Застосунок → Джерело даних → «у браузері»); телефони й пульт їх не побачать.':
    "No server library: the browser will read the texts (Settings →\n  App → Data source → “In the browser”); phones and remotes won't see them.",
  'Бібліотеки немає: покладіть модулі (*.SQLite3) у папку modules/ і\n  запустіть ще раз. Застосунок запуститься, але без текстів.':
    'No library: put modules (*.SQLite3) into the modules/ folder and\n  start again. The app starts, but without texts.',
  'Інтерфейс зібрано': 'Interface built',
  'Інтерфейс буде зібрано (npm run build --workspace @vo/web)':
    'The interface will be built (npm run build --workspace @vo/web)',
  'Збираю інтерфейс (до хвилини)': 'Building the interface (up to a minute)',
  'Інтерфейс не зібрано (див. вище). Спробуйте: npm ci, тоді запустіть ще раз.':
    'The interface was not built (see above). Try: npm ci, then start again.',
  'Інтерфейс зібрано за {time}': 'Interface built in {time}',
  'Порт {port} зайнятий іншою програмою. Запустіть з іншим: --port 4748':
    'Port {port} is taken by another program. Start with another one: --port 4748',
  '(або змініть його в data/settings.json → standby → port).':
    '(or change it in data/settings.json → standby → port).',
  'Порт {port} вільний. Перевірку завершено за {time}.':
    'Port {port} is free. Check finished in {time}.',
  'Застосунок вимкнено («Вимкнути повністю»). Щоб запустити знову, запустіть цей файл.':
    'The app is switched off (“Switch off completely”). To start it again, run this file.',
  '«Запуск за адресою» вимкнено в налаштуваннях — застосунок зупинено.':
    '“Start on open” was turned off in the settings — the app stopped.',
  'Не вдалося перейти на новий порт: {error}': "Couldn't move to the new port: {error}",
  'Застосунок працює ({time}). Вікно керування: {url}':
    'The app is running ({time}). Control window: {url}',
  'Телефони в тій самій мережі Wi-Fi: {url}': 'Phones on the same Wi-Fi network: {url}',
  'Мережі не видно: телефони під’єднаються, коли комп’ютер буде в мережі.':
    'No network in sight: phones can connect once the computer is on a network.',
  'Зупинити: Ctrl+C або закрийте це вікно.': 'To stop: Ctrl+C or close this window.',
  'Застосунок не запустився: {error}': "The app didn't start: {error}",
  'Зупиняю…': 'Stopping…',
  'Потрібен Node.js 22.18 або новіший (зараз {version}): https://nodejs.org':
    'Node.js 22.18 or newer is needed (this is {version}): https://nodejs.org',
  // the waiter (server/src/standby.ts)
  'Запуск…': 'Starting…',
  'VerseOrchestrator запускається…': 'VerseOrchestrator is starting…',
  'Застосунок не відповідає': "The app doesn't answer",
  Хвилинку: 'Just a moment',
  '{command}: код {code}': '{command}: code {code}',
  'Перший запуск після оновлення: готую інтерфейс (до хвилини)…':
    'The first start after an update: preparing the interface (up to a minute)…',
  'Запускаю сервер…': 'Starting the server…',
  'сервер не запустився за 60 с': "the server didn't start within 60 s",
  'сервер завершився з кодом {code}': 'the server ended with code {code}',
  // the portable build (server/src/portable.ts)
  'немає {file} — потрібен Node.js з npm': 'no {file} — Node.js with npm is needed',
  'немає npm поруч із {node} — потрібен Node.js з npm':
    'no npm next to {node} — Node.js with npm is needed',
  '{node} — Node.js, що залежить від бібліотек поруч (так його встановлює Homebrew): у копії він не запуститься. Запустіть npm run portable з Node.js з nodejs.org (або встановленим через fnm чи nvm).':
    '{node} is a Node.js that depends on libraries next to it (Homebrew installs it that way): it won’t start in a copy. Run npm run portable with Node.js from nodejs.org (or installed with fnm or nvm).',
  'двічі клацніть VerseOrchestrator.exe (або start.cmd, якщо її немає)':
    'double-click VerseOrchestrator.exe (or start.cmd if it isn’t there)',
  'двічі клацніть start.command — далі можна відкривати й VerseOrchestrator.app':
    'double-click start.command — after that you can open VerseOrchestrator.app too',
  'виконайте ./start.sh у терміналі': 'run ./start.sh in a terminal',
  'VerseOrchestrator {version} — портативна копія для {system} ({arch})':
    'VerseOrchestrator {version} — a portable copy for {system} ({arch})',
  'Node.js та інтернет не потрібні: усе потрібне — у цій папці.':
    'No Node.js or internet needed: everything is in this folder.',
  'Запуск: {launcher}. Відкриється вікно керування;\nадреса для телефонів — у «Глядачі».':
    'To start: {launcher}. The control window opens;\nthe address for phones is in “Viewers”.',
  'Зупинити: закрийте вікно застосунку. Вимкнути все й прибрати автозапуск: {off}.':
    'To stop: close the app’s window. To switch everything off and remove the autostart: {off}.',
  'Тексти: бібліотеку вже додано.': 'Texts: the library is already included.',
  'Тексти: покладіть модулі (*.SQLite3, USFM, OSIS, Zefania, VPL) у папку modules/ — застосунок збере\nбібліотеку сам (кілька хвилин).':
    'Texts: put modules (*.SQLite3, USFM, OSIS, Zefania, VPL) into the modules/ folder — the app builds\nthe library itself (a few minutes).',
  'Невідомий параметр «{arg}». Можна: --with-library, --release':
    'Unknown option “{arg}”. Options: --with-library, --release',
  'Портативна копія {name}': 'Portable copy {name}',
  'Файли проєкту: {n}': 'Project files: {n}',
  'Збираю інтерфейс': 'Building the interface',
  'Встановлюю залежності для роботи (без засобів розробки)':
    'Installing the runtime dependencies (no development tools)',
  'Не вдалося встановити залежності (потрібен інтернет або кеш npm).':
    "Couldn't install the dependencies (the internet or the npm cache is needed).",
  'Модуль SQLite не завантажується в копії.': "The SQLite module doesn't load in the copy.",
  'Бібліотеки немає ({file}). Зберіть її: npm run build:library':
    'No library ({file}). Build it: npm run build:library',
  'Бібліотеку додано': 'Library added',
  'Налаштування вигляду й послідовність': 'Appearance settings and the running order',
  'ЯК ЗАПУСТИТИ.txt': 'HOW TO START.txt',
  'Готово за {time}: {folder} ({mb} МБ)': 'Done in {time}: {folder} ({mb} MB)',
  'Скопіюйте цю папку на інший комп’ютер з такою самою системою — і запускайте.':
    'Copy this folder to another computer with the same system — and start it there.',
  // measurements: /bench (Bench.tsx, BenchPeer.tsx, lib/bench/*)
  '{n} мс': '{n} ms',
  Вимірювання: 'Measurements',
  'Бази даних': 'Databases',
  'Синхронізація вікон': 'Window sync',
  'Список сегментів недоступний: {error}': 'The segment list is unavailable: {error}',
  'CSV скопійовано': 'CSV copied',
  'Ті самі сегменти й ті самі запити на кожному рушії: сервер (SQLite через HTTP), SQLite у браузері й PostgreSQL у браузері (PGlite). Браузерні рушії запускаються начисто, по черзі, у власних воркерах — бібліотека застосунку не змінюється.':
    "The same segments and the same queries on every engine: the server (SQLite over HTTP), SQLite in the browser, and PostgreSQL in the browser (PGlite). The browser engines start clean, one by one, in their own workers — the app's library is not changed.",
  Сегменти: 'Segments',
  Рушії: 'Engines',
  'сервер не запущено': 'the server is not running',
  'Повторів кожного запиту': 'Repeats of each query',
  Запустити: 'Run',
  'Кожен запит: перший (холодний) прохід, розігрів, далі {n} замірів — медіана й p95. PostgreSQL завантажується довше: кілька секунд на переклад.':
    'Each query: a first (cold) pass, a warm-up, then {n} measurements — the median and p95. PostgreSQL loads longer: a few seconds per translation.',
  '{n} повторів · {cores} ядер · v{app}': '{n} repeats · {cores} cores · v{app}',
  'Копіювати CSV': 'Copy CSV',
  'Помилка: {error}': 'Error: {error}',
  'Рушій і дані': 'Engine and data',
  'Запуск рушія': 'Engine start',
  'воркер, WebAssembly, ініціалізація бази': 'worker, WebAssembly, database initialization',
  'Завантаження сегментів': 'Loading segments',
  'розпаковка, злиття, повнотекстовий індекс': 'unpacking, merging, full-text index',
  'Розмір бази': 'Database size',
  'сервер — файл усієї бібліотеки': 'the server — the file of the whole library',
  'Пам’ять WebAssembly': 'WebAssembly memory',
  'Файли рушія': 'Engine files',
  'завантажені воркером (.wasm, .data)': 'loaded by the worker (.wasm, .data)',
  'Знімок бази: збереження': 'Database snapshot: saving',
  'уся база одним образом': 'the whole database as one image',
  'Знімок бази: відкриття': 'Database snapshot: opening',
  'новий рушій з образу + перший запит': 'a new engine from the image + the first query',
  'не застосовно': 'not applicable',
  'p95 {p95} · 1-й {first} · {count} рез.': 'p95 {p95} · 1st {first} · {count} res.',
  '= ті самі результати, що в SQLite у браузері · ≈ обидва дійшли до межі 300 і по-різному впорядкували (bm25 / ts_rank) · сервер відповідає через HTTP (JSON включно) і тримає всю бібліотеку.':
    '= the same results as SQLite in the browser · ≈ both reached the limit of 300 and ordered them differently (bm25 / ts_rank) · the server answers over HTTP (JSON included) and holds the whole library.',
  'Партнер тесту синхронізації — вікно закриється саме. Відповідей: {n}':
    'The sync test partner — this window closes by itself. Replies: {n}',
  '{n} КБ': '{n} KB',
  '{n} Б': '{n} B',
  'Відкриваю вікно-партнера…': 'Opening the partner window…',
  'Як швидко повідомлення доходить з вікна керування до іншого вікна застосунку (вікна показу, сцени) і назад — та скільки воно при цьому блокує саме вікно керування. Для сервера — шлях телефонів і пульта. Партнер — маленьке окреме вікно, як справжнє вікно показу (якщо спливні вікна заблоковані — прихований фрейм), або одразу фрейм у цій сторінці.':
    'How fast a message gets from the control window to another window of the app (a presentation or stage window) and back — and how long it blocks the control window meanwhile. For the server — the path of the phones and the remote. The partner is a small separate window, like a real presentation window (a hidden frame if pop-ups are blocked), or a frame in this page right away.',
  'Способи передачі': 'Transports',
  Дані: 'Data',
  Партнер: 'Partner',
  'Окреме вікно': 'Separate window',
  Фрейм: 'Frame',
  'Обмінів на кожен вимір': 'Exchanges per measurement',
  'Кожен обмін: дані туди, коротке підтвердження назад; час — на годиннику вікна керування. Далі серія зі 200 команд без очікування.':
    "Each exchange: the data there, a short acknowledgment back; the time is on the control window's clock. Then a burst of 200 commands without waiting.",
  'окреме вікно': 'a separate window',
  'прихований фрейм': 'a hidden frame',
  '{n} обмінів · v{app}': '{n} exchanges · v{app}',
  'Серія команд': 'Command burst',
  '200 без очікування': '200 without waiting',
  '{n} / с': '{n} / s',
  'втрачено {lost} з {sent}': 'lost {lost} of {sent}',
  'Час — повний обмін (дані туди + підтвердження назад), медіана; під ним p95 і «блокує» — скільки вікно керування стоїть усередині відправлення (серіалізація, запис у localStorage): стільки інтерфейс не реагує на кожен показ.':
    'Time — a full exchange (the data there + the acknowledgment back), the median; under it p95 and “blocks” — how long the control window stays inside the send (serialization, writing to localStorage): that long the interface does not respond at every show.',
  'p95 {p95} · блокує {median} (max {max})': 'p95 {p95} · blocks {median} (max {max})',
  'втрачено {n}': 'lost {n}',
  Читання: 'Reading',
  'Повнотекстовий пошук': 'Full-text search',
  'Стронг і довідка': "Strong's and reference",
  'Список перекладів': 'List of translations',
  'Розділ: Від Івана 3': 'Chapter: John 3',
  'Рідкісне слово «никодим»': 'A rare word “никодим”',
  'Слово «любов»': 'The word “любов”',
  'Часте слово «бог»': 'A frequent word “бог”',
  '«бог» у всіх вибраних перекладах': '“бог” in all chosen translations',
  'Фраза «"син чоловічий"»': 'The phrase “"син чоловічий"”',
  'З виключенням «любов -бог»': 'With an exclusion “любов -бог”',
  '«god loved» (англ.)': '“god loved” (English)',
  '«"son of man"» (англ.)': '“"son of man"” (English)',
  'Конкорданс G26': 'Concordance G26',
  'Пошук «H430»': 'Search “H430”',
  'Словник Стронга: 26': "Strong's dictionary: 26",
  'Перехресні посилання Ів 3:16': 'Cross-references John 3:16',
  'Сервер (SQLite)': 'Server (SQLite)',
  'SQLite у браузері': 'SQLite in the browser',
  'PostgreSQL у браузері': 'PostgreSQL in the browser',
  'ті самі результати': 'the same results',
  'обидва ≥ 300 результатів: інше ранжування, інші перші 300':
    'both ≥ 300 results: a different ranking, a different first 300',
  'інші результати': 'different results',
  метрика: 'metric',
  версія: 'version',
  'запуск (мс)': 'start (ms)',
  'завантаження сегментів (мс)': 'loading segments (ms)',
  'розмір бази (МБ)': 'database size (MB)',
  'WASM-пам’ять (МБ)': 'WASM memory (MB)',
  'знімок: збереження (мс)': 'snapshot: saving (ms)',
  'знімок: розмір (МБ)': 'snapshot: size (MB)',
  'знімок: відкриття (мс)': 'snapshot: opening (ms)',
  '{case}: медіана (мс)': '{case}: median (ms)',
  '{case}: p95 (мс)': '{case}: p95 (ms)',
  '{case}: результатів': '{case}: results',
  'localStorage + подія storage': 'localStorage + the storage event',
  'SharedWorker (ретранслятор)': 'SharedWorker (relay)',
  'WebSocket через сервер': 'WebSocket through the server',
  'Сервер не відповів': "The server didn't answer",
  'WebSocket не з’єднався': "The WebSocket didn't connect",
  'Сервер відмовив': 'The server refused',
  'Команда «далі»': 'The command “next”',
  Слайд: 'Slide',
  'Слайд з фоном': 'Slide with a background',
  'Сторінка-партнер не відповіла': "The partner page didn't answer",
  'понад ліміт кадру (256 КБ)': 'over the frame limit (256 KB)',
  '{transport}: серія': '{transport}: burst',
  'не вміщається в localStorage': "doesn't fit into localStorage",
  помилка: 'error',
  'транспорт,дані,байт,RTT медіана (мс),RTT p95 (мс),блокування відправника медіана (мс),блокування max (мс),втрачено,помилка':
    'transport,data,bytes,RTT median (ms),RTT p95 (ms),sender blocking median (ms),blocking max (ms),lost,error',
  '{transport},серія {sent} команд,,,,,,{lost},{perSec} за секунду':
    '{transport},burst of {sent} commands,,,,,,{lost},{perSec} per second',
  'Сегменти…': 'Segments…',
  '{engine}: бібліотека': '{engine}: library',
  'уся бібліотека: {n} переклад|уся бібліотека: {n} переклади|уся бібліотека: {n} перекладів':
    'the whole library: {n} translation|the whole library: {n} translations',
  '{engine}: запуск': '{engine}: start',
  '{engine}: знімок': '{engine}: snapshot',
  // 0.13.0 a slide or a page that fails to draw
  'Не вдалося показати сторінку': "Couldn't show this page",
  'Перезавантажте її. Причина: {error}': 'Reload it. Reason: {error}',
  Перезавантажити: 'Reload',
  '{window}: слайд не вдалося намалювати': "{window}: couldn't draw the slide",
  'Слайд не вдалося намалювати': "Couldn't draw the slide",
  'Там лишився попередній слайд або чорний екран. Причина: {error}':
    'It kept the previous slide, or went black. Reason: {error}',
  'У моніторах лишився попередній слайд. Причина: {error}':
    'The monitors kept the previous slide. Reason: {error}',
  // 0.13.0 a slide of unknown shape from another window
  'слайд із невідомою будовою — можливо, від вікна іншої версії застосунку':
    'a slide of unknown shape — maybe from a window of another app version',
  // 0.13.1 no library yet
  'Бібліотеки ще немає': 'No library yet',
  'У бібліотеці немає перекладів': 'The library has no translations',
  'У браузері ще немає перекладів': 'No translations in the browser yet',
  'Вектори для пошуку за змістом': 'Vectors for search by meaning',
  'За змістом: «{query}»': 'By meaning: “{query}”',
  'Пошук за змістом ще не налаштовано: виберіть і завантажте модель у «Налаштування вигляду → Дані → Пошук за змістом».':
    'Search by meaning isn’t set up yet: choose and download a model in “Settings → Data → Search by meaning”.',
  'Для цих перекладів ще немає векторів: обчисліть їх у «Налаштування вигляду → Дані → Пошук за змістом».':
    'These translations have no vectors yet: make them in “Settings → Data → Search by meaning”.',
  'Пошук за змістом': 'Search by meaning',
  'Почніть запит із ~, наприклад «~ про прощення», — і застосунок знайде вірші за змістом, навіть іншими словами чи іншою мовою.':
    'Start a query with ~, for example “~ about forgiveness”, and the app finds verses by what they say, even in other words or another language.',
  'Модель і вектори готує застосунок на цьому комп’ютері.':
    'The app on this computer prepares the model and the vectors.',
  Вимкнено: 'Off',
  'Модель для пошуку за змістом': 'Model for search by meaning',
  'Швидка: {name}, {size}; ≈ {min} хв на переклад.':
    'Fast: {name}, {size}; ≈ {min} min a translation.',
  'Точна: {name}, {size}; знаходить краще, ≈ {min} хв на переклад.':
    'Precise: {name}, {size}; finds better, ≈ {min} min a translation.',
  частково: 'partly',
  Вектори: 'Vectors',
  '{abbr}: {done} з {total} віршів · {rate} за секунду':
    '{abbr}: {done} of {total} verses · {rate} a second',
  'далі ще {n}': '{n} more after it',
  'Готую модель…': 'Preparing the model…',
  'Видалити модель ({size})': 'Delete the model ({size})',
  'Завантажити модель ({size})': 'Download the model ({size})',
  'З Hugging Face; ліцензія {licence}.': 'From Hugging Face; licence {licence}.',
  'вектори {n} вірша|вектори {n} віршів|вектори {n} віршів':
    'vectors of {n} verse|vectors of {n} verses',
  'Очікую { model }': 'Expected { model }',
  'Немає такої моделі': 'No such model',
  'Зачекайте, доки обчисляться вектори, або зупиніть їх':
    'Wait until the vectors are made, or stop them',
  'Спершу виберіть і завантажте модель': 'Choose and download a model first',
  'Зачекайте, доки бібліотека збереться': 'Wait until the library is built',
  'Модель для пошуку за змістом не вибрано чи не завантажено':
    'No model for search by meaning is chosen or downloaded',
  'Файл моделі пошкоджено під час завантаження. Спробуйте ще раз.':
    'A model file was damaged on the way. Try again.',
  'Не вдалося завантажити модель: {error}': 'Could not download the model: {error}',
  'Зачекайте, доки завантажиться інша модель': 'Wait until the other model is downloaded',
  'Модель саме завантажується': 'The model is downloading',
  'Рушій ONNX не завантажується в копії.': "The ONNX runtime doesn't load in the copy.",
  'Не вдалося обчислити вектори: {error}': 'Could not make the vectors: {error}',
  Швидка: 'Fast',
  Точна: 'Precise',
  'За змістом «~ любіть своїх ворогів»': 'By meaning “~ любіть своїх ворогів”',
  'Для поточного перекладу векторів немає — знайдено за іншим перекладом. Enter відкриє це місце в поточному.':
    'The current translation has no vectors — found through another one. Enter opens this place in the current translation.',
  'Досить одного перекладу: за його векторами пошук знаходить місця за запитом будь-якою мовою й відкриває їх у головному перекладі. Інші переклади додають точності для своїх слів.':
    'One translation is enough: with its vectors the search finds places for a query in any language and opens them in the main translation. Other translations add precision for their own wording.',
  'Вектори є: {list}.': 'Vectors made: {list}.',
  'Векторів ще немає.': 'No vectors yet.',
  'Виберіть переклади, для яких обчислити вектори:': 'Choose the translations to make vectors for:',
  'Увесь процесор': 'The whole processor',
  'Ядра процесора': 'Processor cores',
  'Окремий застосунок': 'The desktop app',
  'У нас є застосунок': 'There is a desktop app',
  'Він уже встановлений поруч: вікно показу саме стає на другий екран і на весь екран, звук іде без кліку.':
    'It is already installed here: the presentation window goes to the second screen and full-screen by itself, and sound plays with no click.',
  'Відкрити в застосунку': 'Open in the app',
  'Лишитися в браузері': 'Stay in the browser',
  'VerseOrchestrator тепер може працювати у власному вікні, без браузера: «Налаштування вигляду» → «Застосунок» → «Окремий застосунок».':
    'VerseOrchestrator can now run in its own window, with no browser: Settings → App → The desktop app.',
  'VerseOrchestrator може працювати у власному вікні, без браузера: вікна виводу самі стають на весь екран на іншому екрані, звук іде без кліку, а вікно керування завжди одне.':
    'VerseOrchestrator can run in its own window, with no browser: output windows go fullscreen on the other screen by themselves, sound plays with no click, and there is always one control window.',
  'У копії-репозиторії застосунок запускається з теки desktop/: npm start.':
    'In a repository copy, the app starts from the desktop/ folder: npm start.',
  'Завантажую застосунок: {got} з {total}': 'Downloading the app: {got} of {total}',
  'Перевіряю архів…': 'Checking the archive…',
  'Встановити застосунок': 'Install the app',
  'Завантажиться архів цієї версії з GitHub (близько 230 МБ), з нього лишиться сам застосунок.':
    'This version’s archive comes from GitHub (about 230 MB); only the app is kept from it.',
  'Відкрити застосунок': 'Open the app',
  'Застосунок відкривається й бере керування на себе. Коли він з’явиться, ця вкладка закриється сама. Щоб цей браузер не зберігав даних застосунку, приберіть їх — налаштування лишаться в застосунку.':
    'The app is opening and takes over. Once it’s there, this tab closes itself. So that this browser keeps none of the app’s data, clear it — the settings stay with the app.',
  'Відтепер файл запуску відкриває застосунок. Перейшовши, приберіть дані застосунку з браузера — налаштування лишаються в застосунку.':
    'From now on the start file opens the app. Once you’ve moved over, clear the app’s data from the browser — the settings stay with the app.',
  'Прибрати дані з цього браузера': 'Clear the data from this browser',
  'Застосунок встановлюється лише в копію-реліз': 'The app installs into a release copy only',
  'Зачекайте, доки закінчиться оновлення': 'Wait until the update ends',
  'Спершу встановіть застосунок': 'Install the app first',
  'Не вдалося завантажити застосунок: немає зв’язку з GitHub':
    'Couldn’t download the app: no connection to GitHub',
  'Для цієї версії й системи в релізі немає застосунку':
    'The release has no app for this version and system',
  'Архів застосунку пошкоджено: контрольна сума не збігається':
    'The app’s archive is damaged: the checksum doesn’t match',
  'Не вдалося встановити застосунок': 'Couldn’t install the app',
  'Зачекайте, доки встановиться застосунок': 'Wait until the app is installed',
  'Ядра процесора: не більше {n} з {all}': 'Processor cores: at most {n} of {all}',
  'Скільки з них брати, застосунок добирає сам: на початку обчислення пробує 1, 2, 3 … ядра й бере найменше число, що дає майже найвищу швидкість, — більше ядер не завжди швидше. Одне ядро завжди лишається вільним, а вектори обчислюються з найнижчим пріоритетом, тож комп’ютер не зависає.':
    'The app finds how many of them to use: at the start it tries 1, 2, 3 … cores and takes the fewest that give nearly the top speed — more cores are not always faster. One core is always left free, and the vectors are made at the lowest priority, so the computer doesn’t freeze.',
  'Найшвидше для цієї моделі: {n} — {rate} віршів за секунду.':
    'Fastest for this model: {n} — {rate} verses a second.',
  'Підібрати ще раз': 'Find again',
  'Добираю число ядер: {done} з {total}…': 'Finding the number of cores: {done} of {total}…',
  'Добираю число ядер…': 'Finding the number of cores…',
  'Перевірка ядер': 'Cores test',
  'Перевірка не вдалася: {error}': 'The test failed: {error}',
  'Зачекайте, доки закінчиться перевірка ядер': 'Wait until the cores test ends',
  'Зачекайте, доки вектори обчисляться': 'Wait until the vectors are made',
  'Швидше: «Точна» — удвічі, «Швидка» — в 1,4 раза. Поки вектори обчислюються, показ може пригальмовувати.':
    'Faster: «Точна» twice, «Швидка» 1.4 times. While the vectors are made, the show may slow down.',
  'Обчислити для вибраних: {n} (≈ {min} хв)': 'Make them for the chosen: {n} (≈ {min} min)',
  'Один на мову': 'One per language',
  'Лише головний': 'Only the main one',
  'лише частина Біблії': 'part of the Bible only',
  'Підзаголовки над віршами': 'Section titles over the verses',
  'Назви розділів тексту — у списку віршів вікна керування: з самого перекладу або з набору підзаголовків.':
    'Section titles in the control window’s verse list: from the translation itself or from a set of section titles.',
  'Підзаголовки для {abbr}': 'Section titles for {abbr}',
  'Власні перекладу або набір із модулів. Набір, зроблений для іншої нумерації, може зсуватися в Псалмах.':
    'The translation’s own or a set from the modules. A set made for another numbering may be off in the Psalms.',
  'Власні перекладу': 'The translation’s own',
  Модулі: 'Modules',
  'У бібліотеці': 'In the library',
  'Пошук серед модулів': 'Search the modules',
  'У бібліотеці {n} з {total}.': '{n} of {total} in the library.',
  'Позначте, які модулі брати, і зберіть бібліотеку.':
    'Tick the modules to take, then build the library.',
  'Зібрати бібліотеку': 'Build the library',
  Біблії: 'Bibles',
  'Паралельні місця': 'Cross-references',
  Підзаголовки: 'Section titles',
  'Інша мова': 'Other language',
  'Вибір модулів працює, коли застосунок запущено на цьому комп’ютері.':
    'Choosing modules works when the app runs on this computer.',
  'Модулі: вибір для бібліотеки…': 'Modules: choice for the library…',
  'Модулі…': 'Modules…',
  'Назва файлу': 'File name',
  'У папці modules/ немає модулів цього виду. Покладіть туди файли .SQLite3 (Біблії — також USFM, OSIS, Zefania, VPL) і зберіть бібліотеку.':
    'The modules/ folder has no modules of this kind. Put .SQLite3 files there (Bibles — USFM, OSIS, Zefania, VPL too) and build the library.',
  'Покладіть модулі (*.SQLite3 або USFM, OSIS, Zefania, VPL) у папку modules/ поруч із застосунком і натисніть «Пересканувати модулі». Які модулі брати до бібліотеки — у вікні «Модулі…» нижче.':
    'Put the modules (*.SQLite3 or USFM, OSIS, Zefania, VPL) in the modules/ folder next to the app and click “Rescan modules”. Which modules the library takes is chosen in the “Modules…” window below.',
  'Очікую { kind, files }': 'Expected { kind, files }',
  'Або відкрийте модуль прямо в браузері: додайте файл у «Джерело даних» (Налаштування вигляду → Дані) і виберіть «У браузері».':
    'Or open a module right in the browser: add the file under “Data source” (Settings → Data) and choose “In the browser”.',
  'Додайте модуль .SQLite3 чи сегмент у «Джерело даних» (Налаштування вигляду → Дані).':
    'Add an .SQLite3 module or a segment under “Data source” (Settings → Data).',
  'Джерело даних…': 'Data source…',
  'Перекладів ще немає': 'No translations yet',
  // 0.13.2 bring back a cleared slide
  'Повернути на екран': 'Bring back to the screen',
  'Скасувати «Очистити»: прибраний слайд — знову на екрані':
    'Undo “Clear”: the cleared slide is back on screen',
  'Екран очищено · {key} повертає': 'Screen cleared · {key} brings it back',
  Повернути: 'Bring back',
  'Немає чого повертати на екран': 'Nothing to bring back',
  'Знову на екрані': 'Back on screen',
  'Повернути прибраний слайд': 'Bring back the cleared slide',
  // 0.14.0 the release layout
  'Ваші дані — у папці data/: налаштування, бібліотека, презентації. Сам застосунок — у папці\napp/: нова версія замінює лише її, а data/ і modules/ лишаються.':
    'Your data is in the data/ folder: settings, the library, presentations. The app itself is in the\napp/ folder: a new version replaces only that folder; data/ and modules/ stay.',
  'Зверху: {start}, modules/, data/; застосунок — у app/':
    'At the top: {start}, modules/, data/; the app is in app/',
  // 0.14.1 release copies
  'У реліз бібліотека не потрапляє: переклади мають власні ліцензії. Приберіть --with-library.':
    'A release never carries the library: the translations have their own licences. Drop --with-library.',
  // 1.0.0 update check
  'У вас остання версія': 'You have the latest version',
  'Перевіряю…': 'Checking…',
  'Доступна версія {version} (у вас {current}).':
    'Version {version} is available (you have {current}).',
  'Ще не перевіряли.': 'Not checked yet.',
  'У вас остання версія ({current}). Перевірено {when}.':
    'You have the latest version ({current}). Checked {when}.',
  Оновлення: 'Updates',
  'Що нового': 'What’s new',
  'Щоб оновити копію репозиторію, виконайте git pull і запустіть застосунок.':
    'To update a clone of the repository, run git pull and start the app.',
  // upd2 (1.6.0)
  'Код застосунку змінився: {from} → {to}.': "The app's code has changed: {from} → {to}.",
  Перезапустити: 'Restart',
  'Застосунок перебудує інтерфейс і запуститься знову у фоні — вікно запуску закриється. Сторінка оновиться сама.':
    'The app rebuilds its interface and starts again in the background — the start window closes. The page reloads by itself.',
  'Перезапускаю застосунок з новим кодом…': 'Restarting the app with the new code…',
  'Застосунок не відповідає після перезапуску. Запустіть його файлом запуску; що сталося — у data/standby.log.':
    "The app doesn't answer after the restart. Start it with the start file; what happened is in data/standby.log.",
  'Код застосунку змінився — див. «Програма» → «Оновлення»':
    "The app's code has changed — see “Program” → “Updates”",
  // upd2 (1.6.1)
  'Копію відкрито не на гілці — отримайте оновлення вручну':
    'The copy is not on a branch — get the updates by hand',
  'Гілка {branch} не стежить за віддаленою — отримайте оновлення вручну':
    "The branch {branch} doesn't track a remote one — get the updates by hand",
  'Git саме зливає чи перебазовує — завершіть це вручну':
    'Git is in the middle of a merge or rebase — finish it by hand',
  'Є незбережені зміни у файлах — отримайте оновлення вручну (git pull)':
    'There are uncommitted changes in the files — get the updates by hand (git pull)',
  'Гілка {branch} розійшлася з {upstream} — злийте зміни вручну':
    'The branch {branch} has diverged from {upstream} — merge the changes by hand',
  'Не вдалося отримати зміни з віддаленого репозиторію':
    "Couldn't fetch the changes from the remote repository",
  'Не вдалося отримати оновлення': "Couldn't get the updates",
  'Git не відповів вчасно — перевірте мережу й спробуйте ще раз':
    "Git didn't answer in time — check the network and try again",
  'Інша програма git саме працює з цією копією — спробуйте за хвилину':
    'Another git program is working with this copy — try again in a minute',
  'Нові файли з віддаленої гілки збігаються з вашими неврахованими — приберіть їх або отримайте оновлення вручну':
    'New files from the remote branch clash with your untracked ones — move them away or get the updates by hand',
  'Нових релізів немає ({current}). Перевірено {when}.':
    'No new releases ({current}). Checked {when}.',
  // upd2 (1.6.2)
  Версія: 'Version',
  '{version} · встановлена': '{version} · installed',
  '{version} · найновіша': '{version} · newest',
  'Інша версія…': 'Another version…',
  'Завантажити версію {version} ({mb} МБ)': 'Download version {version} ({mb} MB)',
  'Перезапустити з версією {version}': 'Restart with version {version}',
  'Ви вибрали версію {current}; поточний реліз — {version}. Перевірено {when}.':
    'You chose version {current}; the current release is {version}. Checked {when}.',
  'Ви вибрали версію {current}; поточний реліз — {version}.':
    'You chose version {current}; the current release is {version}.',
  'Поточний реліз {version} ({mb} МБ)': 'Current release {version} ({mb} MB)',
  'Старіша версія не знає того, що з’явилося пізніше: частину налаштувань вона може скинути до типових. Перш ніж перейти, збережіть резервну копію.':
    'An older version doesn’t know what came later: it may reset some settings to their defaults. Save a backup before you switch.',
  'У версії {version} ще немає «Повернути версію»: з неї можна лише оновитися до найновішої версії, потрібен інтернет.':
    'Version {version} has no “Go back to version” yet: from it you can only update to the newest version, which needs the internet.',
  'Повернутися на {current} можна буде тут само.': 'You can come back to {current} right here.',
  'Такої версії немає серед релізів — натисніть «Перевірити зараз»':
    'There is no such version among the releases — click “Check now”',
  'Ця версія вже встановлена': 'This version is installed already',
  'Гілка {branch}: на {upstream} є {n} нова зміна|Гілка {branch}: на {upstream} є {n} нові зміни|Гілка {branch}: на {upstream} є {n} нових змін':
    'Branch {branch}: {upstream} has {n} new change|Branch {branch}: {upstream} has {n} new changes',
  'Гілка {branch}: нових змін на {upstream} немає.':
    'Branch {branch}: no new changes on {upstream}.',
  'Отримати оновлення': 'Get the updates',
  'Отримано {n} зміну|Отримано {n} зміни|Отримано {n} змін': 'Got {n} change|Got {n} changes',
  'Перезапустіть застосунок, щоб вони запрацювали.': 'Restart the app for them to take effect.',
  'Нових змін немає.': 'No new changes.',
  'Отримувати оновлення сам уміє лише застосунок з копії репозиторію, запущений файлом запуску':
    'Only an app run from a clone of the repository with the start file can get the updates itself',
  'Перезапускати сам уміє лише застосунок з копії репозиторію, запущений файлом запуску':
    'Only an app run from a clone of the repository with the start file can restart itself',
  'Застосунок перезапускається з новим кодом: він запуститься сам, у фоні.':
    'The app is restarting with the new code: it starts by itself, in the background.',
  'Перевірити зараз': 'Check now',
  'Перевіряти оновлення': 'Check for updates',
  Канал: 'Channel',
  'Канал оновлень': 'Update channel',
  Стабільний: 'Stable',
  Бета: 'Beta',
  'Бета-версії приносять нове раніше, але в них можуть бути вади. Повернутися можна будь-коли: перемкніть на «Стабільний» і виберіть стабільну версію в списку.':
    'Betas bring new things sooner but may have flaws. To go back at any time, switch to “Stable” and pick a stable version in the list.',
  'Лише стабільні версії: кожна збирає кілька перевірених бета-версій.':
    'Stable versions only: each one gathers several tested betas.',
  'Доступна версія {version} — див. «Програма» → «Оновлення»':
    'Version {version} is available — see “Program” → “Updates”',
  'Застосунок із цієї папки вже працює на :{port} — відкриваю його, другий не запускаю.':
    'The app in this folder already runs on :{port} — opening it, not starting a second one.',
  'Не вдалося замінити папку app/: застосунок із цієї папки запущено ще раз, на іншій адресі. Закрийте його й спробуйте ще раз. Працює попередня версія':
    'Couldn’t replace the app/ folder: the app in this folder runs a second time, at another address. Close it and try again. The previous version is running',
  'GitHub просить зачекати: з цієї мережі забагато перевірок за годину':
    'GitHub asks to wait: too many checks from this network in an hour',
  'GitHub просить зачекати до {time}: з цієї мережі забагато перевірок за годину.':
    'GitHub asks to wait until {time}: too many checks from this network in an hour.',
  'Не вдалося перевірити оновлення: немає зв’язку з GitHub':
    'Couldn’t check for updates: no connection to GitHub',
  // 1.0.0 installing updates
  'Оновлювати сам уміє лише застосунок з архіву релізу':
    'Only the app from a release archive can update itself',
  'Новішої версії немає': 'There is no newer version',
  'Оновлення ще не завантажено': 'The update hasn’t been downloaded yet',
  'Для цієї системи в релізі немає архіву': 'The release has no archive for this system',
  'Замало місця на диску: потрібно близько {mb} МБ': 'Not enough disk space: about {mb} MB needed',
  // Mac check of 1.10.1: data/ on another volume (VO_DATA_DIR) — the disk that is short
  'Замало місця на диску з папкою {path}: потрібно близько {mb} МБ':
    'Not enough space on the disk with the folder {path}: about {mb} MB needed',
  'Архів оновлення пошкоджено: контрольна сума не збігається':
    'The update archive is damaged: the checksum doesn’t match',
  'Не вдалося завантажити оновлення: немає зв’язку з GitHub':
    'Couldn’t download the update: no connection to GitHub',
  'Не вдалося розпакувати оновлення': 'Couldn’t unpack the update',
  'Архів оновлення має незнайому будову': 'The update archive has an unknown layout',
  'В архіві оновлення не та версія': 'The update archive holds a different version',
  'Не вдалося замінити папку app/ — працює попередня версія':
    'Couldn’t replace the app/ folder — the previous version is running',
  'Не вдалося замінити папку app/: її тримає інша програма — браузер, який відкрив застосунок, вікно Провідника чи термінал у цій папці. Закрийте її й спробуйте ще раз. Працює попередня версія':
    'Couldn’t replace the app/ folder: another program holds it — a browser the app opened, an Explorer window, or a terminal in that folder. Close it and try again. The previous version is running',
  'Нова версія не запустилася — повернуто попередню':
    'The new version didn’t start — the previous one is back',
  'Застосунок оновлюється: нова версія запуститься сама, у фоні.':
    'The app is updating: the new version starts by itself, in the background.',
  'Застосунок не відповідає після оновлення. Запустіть його знову файлом запуску; що сталося — у data/updates/swap.log.':
    'The app doesn’t answer after the update. Start it again with the start file; what happened is in data/updates/swap.log.',
  'Перезапускаю застосунок з версією {version}…': 'Restarting the app with version {version}…',
  'Сторінка оновиться сама, щойно застосунок відповість. Телефони під’єднаються знову.':
    'The page reloads by itself as soon as the app answers. Phones reconnect.',
  'Щогодини й щоразу, як ви відкриваєте цей розділ, застосунок питає GitHub про нові версії. Завантажує й установлює лише тоді, коли ви натиснете кнопку.':
    'Every hour, and each time you open this section, the app asks GitHub about new versions. It downloads and installs only when you click the button.',
  'Оновлено з {from} до {to} ({when}).': 'Updated from {from} to {to} ({when}).',
  'Оновлення до {to} не вдалося.': 'The update to {to} failed.',
  'Подробиці — у data/updates/swap.log.': 'Details are in data/updates/swap.log.',
  'Для цієї системи в релізі немає архіву: завантажте застосунок зі сторінки релізу.':
    'The release has no archive for this system: download the app from the release page.',
  'Завантажую: {got} з {total} МБ': 'Downloading: {got} of {total} MB',
  'Перевіряю контрольну суму…': 'Checking the checksum…',
  'Розпаковую…': 'Unpacking…',
  'Версію {version} завантажено. Перезапустіть застосунок, щоб перейти на неї: це займе до хвилини.':
    'Version {version} is downloaded. Restart the app to switch to it: it takes up to a minute.',
  'Перезапустити й оновити': 'Restart and update',
  'Спершу закрийте вікна виводу — під час показу застосунок не перезапускається.':
    'Close the output windows first — the app doesn’t restart during a show.',
  'Спробувати ще раз': 'Try again',
  'Завантажити оновлення ({mb} МБ)': 'Download the update ({mb} MB)',
  // 1.1.0 preview-only steps
  'Прев’ю: далі': 'Preview: next',
  'Прев’ю: назад': 'Preview: back',
  'Наступний вірш лише в прев’ю — екран стоїть до «На екран»':
    'The next verse in the preview only — the screen stays until “To screen”',
  'Попередній вірш лише в прев’ю — екран стоїть до «На екран»':
    'The previous verse in the preview only — the screen stays until “To screen”',
  'Екран стоїть, прев’ю йде далі. Показати прев’ю — «На екран».':
    'The screen stays, the preview moves on. To show the preview, press “To screen”.',
  // 1.1.0 one control window
  керування: 'control',
  'Закрити це вікно': 'Close this window',
  'Браузер не дає закрити цю вкладку — закрийте її самі ({key}).':
    'The browser keeps this tab open — close it yourself ({key}).',
  'Вікно керування вже відкрите — перемикаю на нього.':
    'The control window is open already — switching to it.',
  'Вікно керування вже відкрите — знайдіть його серед вікон браузера.':
    'The control window is open already — find it among the browser’s windows.',
  'Щоб відкрити ще одне, запустіть з --new-window.':
    'To open another one, start with --new-window.',
  // the open control window brought forward on a Mac (AppleScript)
  'macOS не дозволяє Терміналу керувати {browser}. Щоб дозволити, відкрийте Системні параметри → Приватність і безпека → Автоматизація → Термінал і ввімкніть {browser}.':
    "macOS doesn't let Terminal control {browser}. To allow it, open System Settings → Privacy & Security → Automation → Terminal and turn on {browser}.",
  'macOS не дозволяє програмі, у якій відкрито вікно запуску, керувати {browser}. Щоб дозволити, відкрийте Системні параметри → Приватність і безпека → Автоматизація, знайдіть цю програму й увімкніть під нею {browser}.':
    "macOS doesn't let the app the start window runs in control {browser}. To allow it, open System Settings → Privacy & Security → Automation, find that app and turn on {browser} under it.",
  'Якщо macOS питає дозволу керувати браузером, дозвольте й запустіть ще раз.':
    'If macOS asks for permission to control the browser, allow it and start again.',
  // … in Firefox or a browser built on it (`activate`, no permission): that browser comes forward
  'Вікно керування відкрите у {browser} — показую {browser}.':
    'The control window is open in {browser} — showing {browser}.',
  '{browser} не дає файлу запуску вибрати своє вікно чи вкладку — для цього тримайте вікно керування в Chrome або Safari.':
    "{browser} doesn't let the start file pick its window or tab — for that, keep the control window in Chrome or Safari.",
  'Невідомий параметр «{arg}». Можна: --no-browser, --port N, --check, --off, --app, --shortcut, --new-window, --browser':
    'Unknown option “{arg}”. Available: --no-browser, --port N, --check, --off, --app, --shortcut, --new-window, --browser',
  // 1.1.0 help
  Довідка: 'Help',
  'Посібник користувача — відкривається на GitHub': 'The user guide — opens on GitHub',
  Сповіщення: 'Notifications',
  'Сповіщення: {n} нове|Сповіщення: {n} нові|Сповіщення: {n} нових':
    'Notifications: {n} new|Notifications: {n} new',
  'Що застосунок повідомляв за цей сеанс — якщо щось промайнуло':
    'What the app has told you this session — in case something flashed by',
  'Сповіщення за цей сеанс': 'Notifications this session',
  'Сповіщень ще не було.': 'No notifications yet.',
  // 1.2.0 feedback
  Відгук: 'Feedback',
  'Помітили помилку чи маєте ідею? Форма відкривається на GitHub (потрібен акаунт), з версією, системою й мовою. Відгук видно всім — не пишіть особистих даних.':
    'Found a bug or have an idea? The form opens on GitHub (an account is needed), with the version, system, and language filled in. Feedback is public — don’t include personal data.',
  'Надіслати відгук': 'Send feedback',
  // 1.8.12-beta.6 «Порядок показу» (F1005-06)
  'Наступний елемент показу': 'Next running order item',
  'Наступний елемент послідовності показу — на екран':
    'The running order’s next item — to the screen',
  'Попередній елемент послідовності показу — на екран':
    'The running order’s previous item — to the screen',
  'Усі — далі / назад': 'All — next / back',
  'Усі чотири стрілки крокують показом': 'All four arrows step the show',
  '↑ ↓ екран, ← → прев’ю': '↑ ↓ the screen, ← → the preview',
  Показати: 'Show',
  'У показі: {song}': 'In the running order: {song}',
  'Уся Біблія': 'The whole Bible',
  'Старий Заповіт': 'Old Testament',
  'Новий Заповіт': 'New Testament',
  Євангелія: 'Gospels',
  'Ця книга': 'This book',
  'Вибрані книги…': 'Chosen books…',
  'Виберіть книги': 'Choose books',
  // the narrowed search in the header's field (1.28.0-beta.3)
  СЗ: 'OT',
  НЗ: 'NT',
  'Вибрані книги': 'Chosen books',
  'Шукати в усій Біблії': 'Look in the whole Bible',
  'Книги «{name}» не знайдено — шукаю, як написано': 'No book “{name}” — searching as typed',
  'За Біблією': 'Bible order',
  'За збігом': 'Best match',
  'Порядок знайденого': 'Order of the results',
  'Не вдалося прочитати': 'Could not be read',
  'У цьому перекладі цього місця немає': 'This translation hasn’t this place',
  '…і ще {n}': '…and {n} more',
  '← → ведуть лише прев’ю, екран чекає «На екран»':
    '← → move the preview only, the screen waits for “To screen”',
  '← → екран, ↑ ↓ прев’ю': '← → screen, ↑ ↓ preview',
  '↑ ↓ ведуть лише прев’ю, екран чекає «На екран»':
    '↑ ↓ move only the preview, the screen waits for “To screen”',
  '↑ ↓ вірші, ← → елементи': '↑ ↓ verses, ← → items',
  '← → — попередній / наступний елемент послідовності показу':
    '← → — the running order’s previous / next item',
  Стрілки: 'Arrows',
  Своя: 'Custom',
  'Клавіші кроків змінено вручну — виберіть схему, щоб повернути одну зі звичних':
    'The step keys were changed by hand — pick a scheme to go back to a usual one',
  'Попередній елемент · {keys}': 'Previous item · {keys}',
  'Наступний елемент · {keys}': 'Next item · {keys}',
  'Додати в показ': 'Add to the running order',
  'Додати в показ: {item}': 'Add to the running order: {item}',
  'Показ · {n}': 'Running order · {n}',
  'Послідовність показу порожня — додавайте елементи кнопкою «+ у показ»':
    'The running order is empty — add items with “+ to the running order”',
  'Це останній елемент показу': 'This is the last item of the running order',
  'Це перший елемент показу': 'This is the first item of the running order',
  // 1.8.12-beta.7 «Режими» (F1005-12, F1005-15)
  Режим: 'Mode',
  Медіа: 'Media',
  'Переклади, книги й вірші': 'Translations, books, and verses',
  'Список презентацій ліворуч, презентація посередині':
    'The presentation list on the left, the presentation in the middle',
  'Зображення, альбоми, відео й власний текст': 'Images, albums, videos, and custom text',
  'Виберіть презентацію ліворуч — знайдіть її за номером чи назвою.':
    'Choose a presentation on the left — find it by number or title.',
  'Простий вигляд': 'Simple view',
  'простий вигляд': 'simple view',
  'Сцена, вікна виводу, глядачі, пульт, довідка й тема — у меню «Ще»; праворуч лише прев’ю':
    'Stage, output windows, viewers, remote, help, and theme go to the “More” menu; only the preview on the right',
  'Простий вигляд: вимкнути': 'Simple view: off',
  'Простий вигляд: увімкнути': 'Simple view: on',
  // 1.8.12-beta.8 the phones' theme (F1005-04)
  Тема: 'Theme',
  Світла: 'Light',
  Темна: 'Dark',
  'Як у телефоні': 'As on the phone',
  'Тема: {name}': 'Theme: {name}',
  // 1.8.12-beta.9 search on the remote (F1005-01) and the search field's place (A1007-01)
  'Книга, посилання чи слова…': 'Book, reference, or words…',
  'Шукаю…': 'Searching…',
  'Віршів не знайдено': 'No verses found',
  'Пошук не вдався — спробуйте ще раз': 'The search failed — try again',
  'У перекладах пульта нічого — знайдено в інших':
    'Nothing in the remote’s translations — found in others',
  Вірші: 'Verses',
  'Де поле пошуку': 'Where the search field is',
  'Угорі, після режимів': 'At the top, after the modes',
  'Угорі, посередині': 'At the top, in the middle',
  'Над віршами (у «Біблії»)': 'Above the verses (in “Bible”)',
  'Угорі, перед режимами': 'At the top, before the modes',
  // a control window on another computer (1.9.0-beta.10, server/src/live.ts, web/src/pages/Desk.tsx)
  'Неправильний відлік': 'Invalid countdown',
  'Відліку на екрані немає': 'There is no countdown on screen',
  'Керувати показом звідси — через пульт для комп’ютера':
    'Control the show from here with a computer remote',
  'Повне вікно керування працює лише на комп’ютері, де запущено застосунок. Попросіть оператора створити пульт для цього комп’ютера (Пульт доповідача → Комп’ютер) і вставте його посилання сюди.':
    'The full control window works only on the computer that runs the app. Ask the operator to create a remote for this computer (Speaker remote → Computer) and paste its link here.',
  'Посилання на пульт': 'Remote link',
  Відкрити: 'Open',
  'У цьому посиланні немає коду пульта. Скопіюйте його повністю.':
    'This link has no remote code in it. Copy the whole link.',
  'Лише читати текст разом із показом:': 'Only read the text along with the show:',
  'сторінка для глядачів': 'the viewers’ page',
  '{status} · відповідь за {ms} мс': '{status} · answered in {ms} ms',
  '«Далі» в оператора: {reference}': 'The operator’s “Next”: {reference}',
  '«Починаємо за 5:00» для глядачів: почати, пауза, прибрати':
    '“Starting in 5:00” for the viewers: start, pause, remove',
  'Ви показали це звідси: «Далі» веде далі тут': 'You showed this from here: “Next” goes on here',
  'Виберіть вірші — Enter чи «На екран» покаже їх.':
    'Choose verses — Enter or “To screen” shows them.',
  'Виберіть презентацію ліворуч.': 'Choose a presentation on the left.',
  'Виберіть слайд — Enter чи «На екран» покаже його.':
    'Choose a slide — Enter or “To screen” shows it.',
  'Вставити нове посилання': 'Paste a new link',
  Екран: 'Screen',
  Знайдене: 'Found',
  Монітори: 'Monitors',
  'Назва чи номер презентації…': 'Presentation title or number…',
  'Напишіть, як-от 5 чи 7:30': 'Type it like 5 or 7:30',
  'Наступні вірші того, що ви показали': 'The next verses of what you showed',
  'Не дозволено оператором': 'Not allowed by the operator',
  'Немає презентацій за «{query}»': 'No presentations for “{query}”',
  'Нічого не знайдено за «{query}»': 'Nothing found for “{query}”',
  'Пошук не вдався: {error}': 'The search failed: {error}',
  'Оператор ще нічого не додав.': 'The operator hasn’t added anything yet.',
  'Показати прев’ю': 'Show the preview',
  'Попередні вірші того, що ви показали': 'The previous verses of what you showed',
  Почати: 'Start',
  'Почати відлік': 'Start the countdown',
  'Оператор пропонує: {ref}': 'The operator suggests: {ref}',
  'відкрити в «Пульті»': 'open in “Remote”',
  'далі: {item}': 'next: {item}',
  'далі: кінець послідовності': 'next: the end of the running order',
  'далі: рахує в мінус': 'next: counts past zero',
  'далі: час зникне': 'next: the time goes',
  'далі: зупиниться на 0:00': 'next: stops at 0:00',
  'Почати таймер': 'Start the timer',
  'Зупинити таймер': 'Stop the timer',
  'Неправильний таймер': 'Not a timer request',
  'Таймер доповідача не запущено': 'The speaker timer isn’t running',
  '5 чи 7:30': '5 or 7:30',
  'Пошук: посилання чи слова': 'Search: a reference or words',
  'Презентацій у бібліотеці ще немає': 'There are no presentations in the library yet',
  'Спершу виберіть, що показати': 'First choose what to show',
  'У ваших перекладах нічого — знайдено в інших': 'Nothing in your translations — found in others',
  'У посиланні немає коду пульта. Відкрийте посилання, яке дав оператор.':
    'The link has no remote code. Open the link the operator gave you.',
  'Хвилини: 5 чи 7:30': 'Minutes: 5 or 7:30',
  'Цей пульт не працює': 'This remote doesn’t work',
  'Як «Далі» оператора': 'As the operator’s “Next”',
  'Як «Назад» оператора': 'As the operator’s “Back”',
  'Як збережено': 'As saved',
  'Інший комп’ютер має бути в тій самій мережі. Якщо не відкривається, відкрийте керування за IP-адресою цього комп’ютера ({ip}).':
    'The other computer must be on the same network. If it doesn’t open, open the control window by this computer’s IP address ({ip}).',
  'Відкликати: комп’ютер одразу втратить керування': 'Revoke: the computer loses control at once',
  'Відкрийте це посилання в браузері іншого комп’ютера (та сама мережа): там буде вікно керування з дозволеним вище. Посилання показується лише зараз; загубили — перевипустіть.':
    'Open this link in a browser on the other computer (the same network): it gets a control window with what you allowed above. The link is shown only now; if it’s lost, reissue it.',
  'Вікно керування на іншому комп’ютері мережі: пошук, вірші, переклади й те, що ви дозволите. Налаштувань і вікон виводу там немає.':
    'A control window on another computer of the network: search, verses, translations, and what you allow. It has no settings and no output windows.',
  'Для чого пульт': 'What the remote is for',
  'Комп’ютер': 'Computer',
  'Комп’ютер зі старим посиланням уже відключено.':
    'The computer with the old link is already disconnected.',
  'Комп’ютер отримає зміни одразу, без нового посилання.':
    'The computer gets the changes at once, without a new link.',
  'Перевипустити посилання: нове посилання, старий комп’ютер втратить керування':
    'Reissue the link: a new link, the old computer loses control',
  'Створити посилання': 'Create a link',
  'Не знайдено мережевої адреси. Підключіть комп’ютер до Wi-Fi чи LAN, щоб інший комп’ютер міг приєднатися.':
    'No network address found. Connect the computer to Wi-Fi or LAN so the other computer can join.',
  'Це посилання пульта для телефона. Попросіть оператора створити пульт для комп’ютера (Пульт доповідача → Комп’ютер).':
    'This is a phone remote’s link. Ask the operator to create a computer remote (Speaker remote → Computer).',
  Телефон: 'Phone',
  'Щоб показувати звідти свої вірші, позначте «На екран» і «Вибір віршів».':
    'To show its own verses from there, tick “To screen” and “Choosing verses”.',
  'застосунок вимкнено': 'the app is switched off',
  'підключаюся…': 'connecting…',
  // «Сцена» (1.9.0-beta.11, web/src/pages/Stage.tsx, StageMessageTool, SettingsPanel)
  'Enter — показати, Shift+Enter — новий рядок. Глядачі його не бачать.':
    'Enter shows it, Shift+Enter starts a new line. The viewers don’t see it.',
  'Вигляд «Сцени»': 'The stage window’s look',
  'Вікно для доповідача: що зараз на екрані, що далі, годинник, таймер і ваші повідомлення. Глядачі його не бачать.':
    'The speaker’s window: what is on screen now, what comes next, the clock, the timer, and your messages. Viewers don’t see it.',
  'Годинник із секундами': 'Clock with seconds',
  'Нічого немає': 'Nothing',
  'На екрані нічого немає': 'Nothing on screen',
  'Де ми: «вірш 16 з 36», «слайд 3 з 5»': 'Where we are: “verse 16 of 36”, “slide 3 of 5”',
  Зараз: 'Now',
  'Зараз: «{text}»': 'Now: “{text}”',
  Мініатюри: 'Slides',
  'Наприклад, «Лишилося 5 хвилин»': 'For example, “5 minutes left”',
  'Повідомлення на сцену': 'Message to the stage',
  'Повідомлення на сцені: «{text}»': 'Message on the stage: “{text}”',
  'Показати на «Сцені»': 'Show on the stage',
  'Показувати «Далі»': 'Show “Next”',
  'Послідовність показу внизу': 'The running order at the bottom',
  'Розмір тексту': 'Text size',
  'Розмір тексту на «Сцені»': 'Text size on the stage',
  'Рядок для доповідача — у вікні «Сцена» і на пульті-телефоні':
    'A line for the speaker — in the Stage window and on their phone remote',
  'Слайди такі, як на екрані: з фоном і кольорами.':
    'The slides as the screen shows them: with the background and colours.',
  'Слова слайда великим простим шрифтом — читаються здалеку.':
    'The slide’s words in a large plain font — readable from afar.',
  Таймер: 'Timer',
  'Текст для доповідача': 'Text for the speaker',
  'Тема «Сцени»': 'The stage window’s theme',
  'без «Далі»': 'without “Next”',
  'вірш {n} з {total}': 'verse {n} of {total}',
  'вірші {list} з {total}': 'verses {list} of {total}',
  мініатюри: 'slides',
  пауза: 'paused',
  світла: 'light',
  'слайд {n} з {total}': 'slide {n} of {total}',
  'фото {n} з {total}': 'photo {n} of {total}',
  // a step down that can update back (1.9.0, server/src/installer.ts FIRST_SWAP_SAFE)
  'З версій, старіших за 1.8.8, на Windows не вдається оновитися назад':
    'Versions older than 1.8.8 can’t update back on Windows',
  // 1.10.0-beta.4: «Цикл оголошень»
  'Змінити цикл': 'Edit the loop',
  'Змінювати кожні, с': 'Change every, s',
  'Розібрати цикл': 'Take the loop apart',
  'Цикл слайдів': 'Slide loop',
  'Вибрано {n} слайд|Вибрано {n} слайди|Вибрано {n} слайдів': '{n} slide picked|{n} slides picked',
  'Зібрати в цикл': 'Gather into a loop',
  Згорнути: 'Fold',
  'Слайди циклу': 'The loop’s slides',
  'Вийняти з циклу': 'Take out of the loop',
  'цикли слайдів': 'slide loops',
  'Цикл порожній': 'The loop is empty',
  // 1.10.0-beta.3: «Відлік» items in the running order
  'Змінити відлік': 'Edit the countdown',
  'Хвилини чи хв:сс — 5, 7:30, 1:05:00': 'Minutes or m:ss — 5, 7:30, 1:05:00',
  'Введіть, наприклад, 5 або 7:30': 'Type, for example, 5 or 7:30',
  'Наступний пункт': 'Next item',
  'пункти «Відлік»': 'countdown items',
  // 1.10.0-beta.2: «Заставка» items in the running order
  'Змінити заставку': 'Edit the cover',
  'Без зображення': 'No picture',
  'пункти «Заставка»': 'cover items',
  'Додайте зображення в «Медіа → Зображення»': 'Add pictures in “Media → Images”',
  // 1.10.0-beta.1: «Далі» past a running-order item's end
  'Після кінця пункту «Далі» відкриває наступний': '“Next” past an item’s end opens the next one',
  'Пункт послідовності показу: після його останнього вірша, слайда чи фото «Далі» відкриває наступний пункт, «Назад» на першому — попередній.':
    'A running-order item: after its last verse, slide, or photo, “Next” opens the next item, and “Back” at its first opens the previous one.',
  // 1.9.3: a list file the server couldn't read a moment ago is not written over
  'Не вдалося прочитати {file}, тому його не перезаписано. Спробуйте ще раз.':
    'Couldn’t read {file}, so it wasn’t written over. Try again.',
  // 1.9.1: items of a newer version in the running order
  'Пункт новішої версії': 'An item of a newer version',
  'Пункт новішої версії: {name}': 'An item of a newer version: {name}',
  'Цей пункт додала новіша версія застосунку — оновіть застосунок, щоб показати його':
    'A newer version of the app added this item — update the app to show it',
  'Далі лише пункти новішої версії — оновіть застосунок, щоб показати їх':
    'Only items of a newer version come next — update the app to show them',
  'Перед ним лише пункти новішої версії — оновіть застосунок, щоб показати їх':
    'Only items of a newer version come before it — update the app to show them',
  'У послідовності лише пункти новішої версії — оновіть застосунок, щоб показати їх':
    'The running order holds only items of a newer version — update the app to show them',
  'пункти із зображеннями': 'image items',
  альбоми: 'album items',
  відео: 'video items',
  'пункти новішої версії': 'items of a newer version',
  'Увага: версія {version} не відкриє вікно керування, поки в послідовності показу чи в збережених програмах є {what}. Перш ніж перейти, приберіть їх; програму відкрийте, приберіть пункти й збережіть її знову.':
    'Note: version {version} won’t open the control window while the running order or a saved program holds {what}. Remove them before you switch; for a program, open it, remove the items, and save it again.',
  'Увага: версія {version} на Windows не зможе оновитися назад, поки відкритий браузер, який вона запустить. Коли знадобиться оновитися з неї, закрийте браузер повністю.':
    'Note: on Windows, version {version} can’t update back while a browser it started is open. Before you update from it, close the browser completely.',
  'Версії, старіші за 1.8.8, на Windows недоступні для вибору: з них не вдається оновитися назад, поки відкритий браузер, який вони запустили.':
    'Versions older than 1.8.8 can’t be picked on Windows: they can’t update back while a browser they started is open.',
  // «Перенести з іншої копії…» (1.12.0-beta.2)
  'Вибрати цю папку': 'Choose this folder',
  'Перенесено {at} з копії {folder}.': 'Carried over {at} from the copy {folder}.',
  'Повернеться стан до перенесення. Те, що змінено після нього, буде замінено, але збережеться окремо в папці data/backups/.':
    'The state before the carry-over comes back. What changed since is replaced, but kept separately in the data/backups/ folder.',
  'вигляд і клавіші': 'look and keys',
  '{n} альбом чи відео|{n} альбоми чи відео|{n} альбомів чи відео':
    '{n} album or video|{n} albums or videos',
  '{n} пульт|{n} пульти|{n} пультів': '{n} remote|{n} remotes',
  'версія {version}': 'version {version}',
  'змінено {when}': 'changed {when}',
  'Перенесено. Вікно перезавантажується…': 'Carried over. The window reloads…',
  'Перенесено. Нові налаштування запуску діятимуть з наступного запуску.':
    'Carried over. The new start settings take effect at the next start.',
  'Перенесено.': 'Carried over.',
  'Інша копія': 'Another copy',
  'Якщо поруч є старіша чи інша копія застосунку, перенесіть з неї вигляд, програми, презентації, зображення, налаштування запуску й пульти.':
    'If an older or another copy of the app is on this computer, carry over its look, programs, presentations, pictures, start settings and remotes.',
  'Перенести з іншої копії…': 'Carry over from another copy…',
  'Перенести з іншої копії': 'Carry over from another copy',
  'Вигляд, програми, презентації, зображення, альбоми й відео':
    'Look, programs, presentations, pictures, albums and videos',
  'Налаштування запуску': 'Start settings',
  'браузер ({browser}), адреса, оновлення; модулі лишаються цієї копії':
    'browser ({browser}), address, updates; the modules stay this copy’s',
  'браузер, адреса, оновлення; модулі лишаються цієї копії':
    'browser, address, updates; the modules stay this copy’s',
  'Пульти доповідача ({n})|Пульти доповідача ({n})|Пульти доповідача ({n})':
    'Speaker remotes ({n})|Speaker remotes ({n})',
  'додаються до пультів цієї копії — телефони не треба зв’язувати знову':
    'added to this copy’s remotes — the phones need no pairing again',
  'Та копія новіша ({version}): частину її даних ця версія може не прочитати. Краще спершу оновіть цю копію.':
    'That copy is newer ({version}): this version may not read some of its data. Better update this copy first.',
  'Позначене замінить поточне в цій копії. Поточне збережеться окремо — його можна буде повернути в «Резервна копія». Та копія лишиться як є.':
    'What you tick replaces the current state of this copy. The current state is kept separately — you can bring it back in “Backup”. The other copy stays as it is.',
  Перенести: 'Carry over',
  'Шукаю інші копії…': 'Looking for other copies…',
  'Поруч з цією копією інших не знайдено. Виберіть папку іншої копії вручну.':
    'No other copies found next to this one. Choose another copy’s folder yourself.',
  працює: 'running',
  'даних немає': 'no data',
  'Вибрати папку…': 'Choose a folder…',
  'Тут немає даних VerseOrchestrator. Виберіть папку копії — ту, де лежать app і data.':
    'No VerseOrchestrator data here. Choose a copy’s folder — the one that holds app and data.',
  'Це папка цієї копії. Виберіть іншу.': 'This is this copy’s folder. Choose another one.',
  'Позначте, що перенести': 'Tick what to carry over',
  'Не вдалося перенести: {error}. Закрийте програми, що тримають файли в data/, і спробуйте ще раз.':
    'Couldn’t carry over: {error}. Close the programs holding files in data/ and try again.',
  'Поруч є інша копія застосунку з даними: {folder}.\n  Щоб перенести з неї вигляд, презентації, налаштування й пульти — Налаштування вигляду →\n  Застосунок → «Перенести з іншої копії…».':
    'Another copy of the app with data is next to this one: {folder}.\n  To carry over its look, presentations, settings and remotes — Settings →\n  App → “Carry over from another copy…”.',
  '{n} набір презентацій|{n} набори презентацій|{n} наборів презентацій':
    '{n} presentation bundle|{n} presentation bundles',
  'лише з папки копії застосунку — тієї, де лежать app і data':
    'only from an app copy’s folder — the one that holds app and data',
  '{names} — додаються до пультів цієї копії, телефони не треба зв’язувати знову':
    '{names} — added to this copy’s remotes, the phones need no pairing again',
  'Папка не відповідає. Перевірте диск і спробуйте ще раз.':
    'The folder doesn’t answer. Check the drive and try again.',
  'У тій копії пошкоджено файл налаштувань вигляду чи список зображень — їх не перенести.':
    'In that copy, the look’s settings file or the pictures’ list is damaged — they can’t be carried over.',
  'Переносити нічого: те, що позначено, тут уже є.':
    'Nothing to carry over: what you ticked is here already.',
  'Перенесено, але не все: {error}': 'Carried over, but not all of it: {error}',
  // automatic backups (1.12.0-beta.3)
  щодня: 'daily',
  'перед переходом на {version}': 'before moving to {version}',
  'перед зміною версії': 'before a version change',
  'Робити копії автоматично': 'Make backups automatically',
  'Щодня й перед кожною зміною версії. Зберігаються останні 7 щоденних і 3 перед змінами версії — у data/backups/auto.':
    'Daily and before every version change. The last 7 daily ones and 3 made before version changes are kept — in data/backups/auto.',
  'Автоматичні копії': 'Automatic backups',
  'без зображень': 'without images',
  'Відновити…': 'Restore…',
  'Показати менше': 'Show fewer',
  'Показати всі ({n})|Показати всі ({n})|Показати всі ({n})': 'Show all ({n})|Show all ({n})',
  'Цієї копії вже немає': 'That backup is gone',
  'Застосунок саме готується до зміни версії': 'The app is getting ready for a version change',
  // partial restore (1.12.0-beta.4)
  'Вигляд і клавіші': 'Look and keys',
  'вигляд слайдів, пресети, клавіші, закладки й історія':
    'the slide look, presets, hotkeys, bookmarks and history',
  'Програми й послідовність показу': 'Programs and the running order',
  'браузер «{browser}», порт {port}': 'browser “{browser}”, port {port}',
  'Зображень у цій копії немає — ваші лишаться як є.':
    'This backup has no images — yours stay as they are.',
  'Позначене замінить поточне. Поточне збережеться окремо — його можна буде повернути тут само.':
    'What you tick replaces the current state. The current state is kept separately — you can bring it back right here.',
  'Копія завелика': 'The backup is too big',
  'Зображення займають понад 1 ГБ — з ними копія завелика. Збережіть її без зображень: решта ввійде вся.':
    'The images take over 1 GB — with them the backup is too big. Save it without the images: everything else goes in.',
  'Зберегти без зображень': 'Save without images',
  'Позначте, що відновити': 'Tick what to restore',
  'На диску з застосунком не вистачає місця для копії. Звільніть місце й спробуйте ще раз.':
    'The app’s drive has no room for the backup. Free some space and try again.',
  'Відновлювати нічого: у копії немає того, що позначено.':
    'Nothing to restore: the backup holds nothing of what you ticked.',
  // «Документи» (1.17.0-beta.1)
  Документи: 'Documents',
  документи: 'documents',
  'Документи з папки: абзац за абзацом': 'Documents from the folder, a paragraph at a time',
  'Документ не знайдено — можливо, файл прибрали з папки':
    'Document not found — its file may have been taken out of the folder',
  'Документ ще завантажується': 'The document is still loading',
  'Кінець документа': 'End of the document',
  'Це останній абзац': 'This is the last paragraph',
  'Це перший абзац': 'This is the first paragraph',
  'Не вдалося прочитати: {names}': 'Couldn’t read: {names}',
  'Документи перечитано з папки': 'The documents were read from the folder again',
  'Документ: назва': 'Document: title',
  'Додати файли .docx, .md, .txt або .pdf': 'Add .docx, .md, .txt or .pdf files',
  'Відкрити папку документів': 'Open the documents folder',
  'Перечитати папку документів': 'Read the documents folder again',
  'Нічого не знайдено за «{q}»': 'Nothing found for “{q}”',
  'Документів ще немає. Натисніть «Додати…» або перетягніть файли .docx, .md, .txt чи .pdf у вікно; можна й покласти їх у папку документів (кнопка з текою).':
    'No documents yet. Click “Add…” or drag .docx, .md, .txt or .pdf files into the window; you can also put them into the documents folder (the folder button).',
  'Видалити документ (файл — у кошик папки)':
    'Delete the document (its file goes to the folder’s trash)',
  'Видалити документ': 'Delete the document',
  'Виберіть документ ліворуч — його абзаци стануть тут, як слайди презентації.':
    'Choose a document on the left — its paragraphs appear here, like a presentation’s slides.',
  '«{file}» — не документ: додаються .docx, .md, .txt і .pdf':
    '“{file}” is not a document: .docx, .md, .txt and .pdf files are added',
  '«{file}» уже є в документах': '“{file}” is already in the documents',
  '«{file}» замінено новішим: стару копію відкладено':
    '“{file}” was replaced with the newer one: the old copy was put aside',
  'Документ додано: {file}': 'Document added: {file}',
  'Не вдалося додати «{file}»: {error}': 'Couldn’t add “{file}”: {error}',
  '{n} документ|{n} документи|{n} документів': '{n} document|{n} documents',
  'абзац {n} з {total}': 'paragraph {n} of {total}',
  'Документа «{name}» уже немає в папці документів':
    'The document “{name}” is no longer in the documents folder',
  'Бібліотеки ще немає — спершу пересканіть модулі':
    'There is no library yet — rescan the modules first',
  'Документ має бути .docx, .md, .txt або .pdf':
    'A document must be a .docx, .md, .txt or .pdf file',
  'Не вдалося прочитати «{file}» — у ньому немає тексту або файл пошкоджено':
    'Couldn’t read “{file}” — it holds no text or the file is damaged',
  'Така назва файлу не підходить — перейменуйте його': 'This file name won’t do — rename the file',
  'Не вдалося повернути документ: його місце зайняте або копії вже немає':
    'Couldn’t bring the document back: its place is taken or the copy is gone',
  // 1.17.0-beta.2: Bible references in documents, words in documents
  'Позначте переклад у режимі «Біблія»': 'Tick a translation in «Біблія» (Bible) mode',
  'У документах': 'In documents',
  'Відкрити документ на цьому абзаці': 'Open the document at this paragraph',
  'У тексті документів': 'In the documents’ text',
  'Показати {ref} на екрані': 'Show {ref} on screen',
  // «Місце на диску» (1.17.0-beta.4)
  'Застосунок (app/)': 'The app (app/)',
  'Сама програма.': 'The program itself.',
  'Попередня версія': 'The previous version',
  'Для «Повернути версію» — без неї повернутися не вийде.':
    'For «Повернути версію» (roll back) — without it there is no going back.',
  'Лишки оновлень': 'Update leftovers',
  'Те, що лишилося після оновлення.': 'What an update left behind.',
  'Бібліотека (library.db)': 'The library (library.db)',
  'Збирається з модулів: «Пересканувати модулі».':
    'Built from the modules: «Пересканувати модулі» (Rescan modules).',
  'Модулі й документи (modules/)': 'Modules and documents (modules/)',
  'Ваші файли.': 'Your files.',
  'Сегменти для «У браузері»': 'Segments for «У браузері» (in the browser)',
  'Збираються командою npm run build:segments.': 'Built with npm run build:segments.',
  'Обчислюються знову в «Пошук за змістом».':
    'Computed again in «Пошук за змістом» (Search by meaning).',
  'Модель «{name}»': 'The «{name}» model',
  'Завантажується знову одним клацанням.': 'Downloaded again with one click.',
  'Малі копії фото для телефонів': 'Small copies of photos for phones',
  'Застосунок зробить їх знову, коли знадобляться.':
    'The app makes them again when they are needed.',
  'Обкладинки відео': 'Video posters',
  'Видалені зображення': 'Deleted pictures',
  'Чекають на «Скасувати»; після прибирання повернути не вийде.':
    'They wait for «Скасувати» (Cancel); once removed, they can’t come back.',
  'Видалені й замінені документи': 'Deleted and replaced documents',
  'Резервні копії': 'Backups',
  'Найновіші автоматичні копії й стани перед відновленням.':
    'The newest automatic backups and the states kept before a restore.',
  'Старі автоматичні копії': 'Old automatic backups',
  'Найновіша копія кожного виду лишається.': 'The newest backup of each kind stays.',
  'Старий журнал запуску': 'The old start log',
  'Інші дані': 'Other data',
  'Налаштування, презентації, програми показу й решта папки data/.':
    'Settings, presentations, programs and the rest of the data/ folder.',
  'Прибрано: {what} — звільнено {size}': 'Removed: {what} — {size} freed',
  'Місце на диску': 'Disk space',
  'Порахувати знову': 'Count again',
  'Що застосунок зберігає на цьому комп’ютері: моделі, вектори, кеші, старі копії — і що з цього можна прибрати.':
    'What the app keeps on this computer: models, vectors, caches, old copies — and what of it can go.',
  'Показати, що займає місце': 'Show what takes the space',
  'Рахую…': 'Counting…',
  'Застосунок займає {size}.': 'The app takes {size}.',
  'Так, прибрати': 'Yes, remove',
  'Дані цього браузера': 'This browser’s data',
  'Кеш бібліотеки для «У браузері» (сегменти, знімок PostgreSQL). Налаштування лишаються; вікно перезавантажиться. Інші вікна застосунку в цьому браузері (показ, сцена) спершу закрийте.':
    'The library cache for «У браузері» (in the browser): segments, the PostgreSQL snapshot. The settings stay; the window reloads. Close the app’s other windows in this browser (presentation, stage) first.',
  'Так, очистити': 'Yes, clear',
  'Цього тут немає': 'There is none here',
  'Цього прибрати не можна': 'This can’t be removed',
  // a drop anywhere (1.17.1)
  'Фото, відео, папку — наступним у показі (і в бібліотеку); документ (.docx, .md, .txt, .pdf) — у «Документи», презентацію чи пісню (.pptx, ChordPro, OpenLyrics) — у «Презентації», модуль (.SQLite3, USFM, OSIS, Zefania, VPL) — у бібліотеку, vectors.db — у вектори.':
    'A photo, a video, a folder — next in the show (and into the library); a document (.docx, .md, .txt, .pdf) to «Документи», a presentation or a song (.pptx, ChordPro, OpenLyrics) to «Презентації», a module (.SQLite3, USFM, OSIS, Zefania, VPL) into the library, vectors.db into the vectors.',
  'Цього застосунок не бере — не додано: {names}':
    'The app doesn’t take these — not added: {names}',
  'Додаю модуль {file}…': 'Adding the module {file}…',
  'Модуль «{file}» уже є в modules/': 'The module “{file}” is already in modules/',
  'Модуль додано: {file}': 'Module added: {file}',
  'Бібліотека перебудовується з новими модулями — це триває хвилину-дві.':
    'The library is being rebuilt with the new modules — it takes a minute or two.',
  'Вектори додано: {n} набір ({verses} віршів)|Вектори додано: {n} набори ({verses} віршів)|Вектори додано: {n} наборів ({verses} віршів)':
    'Vectors added: {n} set ({verses} verses)|Vectors added: {n} sets ({verses} verses)',
  'Нових векторів у файлі немає — ці набори тут уже є':
    'No new vectors in the file — these sets are here already',
  'Не вдалося додати вектори: {error}': 'Couldn’t add the vectors: {error}',
  'Файл завеликий': 'The file is too big',
  'Це не модуль, який бере бібліотека: «{file}»': 'This is no module the library takes: “{file}”',
  'У modules/ уже є інший «{file}» — перейменуйте один із них':
    'modules/ already holds another “{file}” — rename one of them',
  'Це не файл векторів (vectors.db з іншої копії застосунку)':
    'This is no vectors file (vectors.db from another copy of the app)',
  'Модуль — це файл .SQLite3 або USFM, OSIS, Zefania, VPL':
    'A module is a .SQLite3, USFM, OSIS, Zefania or VPL file',
  'У файлі немає віршів, які можна прочитати (USFM, OSIS, Zefania, VPL)':
    'The file has no verses that can be read (USFM, OSIS, Zefania, VPL)',
  'Не вдалося прочитати модуль: {error}': 'Couldn’t read the module: {error}',
  'Архів не читається': 'The archive can’t be read',
  'Пропущено невідомі книги: {codes}': 'Unknown books left out: {codes}',
  'Перетворюю «{file}»…': 'Converting «{file}»…',
  'Файл завеликий — до 512 МБ': 'The file is too big — up to 512 MB',
  'Цей формат тут не перетворюється': 'This format isn’t converted here',
  'Не вдалося перетворити «{file}» — можливо, файл пошкоджено':
    'Couldn’t convert «{file}» — the file may be damaged',
  'Не вдалося перетворити «{file}» через {app}: дозвольте керувати ним (Системні параметри → Приватність і безпека → Автоматизація) і спробуйте ще раз':
    'Couldn’t convert «{file}» through {app}: allow controlling it (System Settings → Privacy & Security → Automation) and try again',
  // «Статистика показу» (1.18.0-beta.4)
  'Статистика показу': 'Show statistics',
  'Що й коли було на екрані; очищується на сторінці статистики.':
    'What was on screen and when; cleared on the statistics page.',
  'Відкрити статистику': 'Open the statistics',
  '{n} с': '{n} s',
  '{h} год {m} хв': '{h} h {m} min',
  '{n} показ|{n} покази|{n} показів': '{n} showing|{n} showings',
  '7 днів': '7 days',
  '30 днів': '30 days',
  Рік: 'Year',
  Усе: 'All',
  'Експорт CSV': 'Export CSV',
  'Статистику веде сервер застосунку. Запустіть застосунок (start.cmd, start.command або start.sh) — без нього, у режимі «у браузері», покази не записуються.':
    'The app’s server keeps the statistics. Start the app (start.cmd, start.command or start.sh) — without it, in the “in the browser” mode, showings aren’t recorded.',
  'За цей час нічого не показано. Застосунок записує все, що виходить на екран: уривки, презентації, документи, зображення — з датою й тривалістю.':
    'Nothing was shown in this time. The app records everything that goes on screen: passages, presentations, documents, pictures — with the date and how long.',
  Показів: 'Showings',
  'Днів із показом': 'Days with showings',
  'Покази по днях': 'Showings by day',
  'Покази по місяцях': 'Showings by month',
  'Презентацій за цей час не показували.': 'No presentations were shown in this time.',
  '{shows}, на екрані {time}, востаннє {date}': '{shows}, on screen {time}, last on {date}',
  'Давно не показували': 'Not shown for a while',
  'Презентації, які показували раніше, але не за останні вісім тижнів.':
    'Presentations shown before, but not in the last eight weeks.',
  '{shows}, востаннє {date}': '{shows}, last on {date}',
  'Книги Біблії': 'The Bible’s books',
  'Уривків за цей час не показували.': 'No passages were shown in this time.',
  'Найчастіші уривки': 'Most shown passages',
  'Документів за цей час не показували.': 'No documents were shown in this time.',
  'Що показували': 'What was shown',
  '{shows}, на екрані {time}': '{shows}, on screen {time}',
  'без показів': 'not shown',
  'Звіт показу': 'Show report',
  День: 'Day',
  Час: 'Time',
  Що: 'What',
  'з пульта «{name}»': 'from the remote “{name}”',
  'Очистити статистику': 'Clear the statistics',
  'Видалити всю статистику показу? Повернути її не вийде.':
    'Delete all the show statistics? They can’t be brought back.',
  'Статистику очищено': 'Statistics cleared',
  'Немає такого дня': 'No such day',
  // «Статистика бібліотеки» (1.18.0-beta.5)
  'Що, коли й скільки було на екрані, і що є в бібліотеці: переклади, слова, словники, презентації.':
    'What was on screen, when and for how long, and what the library holds: translations, words, dictionaries, presentations.',
  '{n} слайд|{n} слайди|{n} слайдів': '{n} slide|{n} slides',
  '{songs}, {stanzas}': '{songs}, {stanzas}',
  Абзаців: 'Paragraphs',
  Бібліотека: 'Library',
  Віршів: 'Verses',
  Документів: 'Documents',
  Книг: 'Books',
  'Коментарі й посилання': 'Commentaries and references',
  Мова: 'Language',
  'На диску': 'On disk',
  'Номерів Стронга': "Strong's numbers",
  Переклад: 'Translation',
  Перекладів: 'Translations',
  'Посилань на Біблію': 'Bible references',
  Підзаголовків: 'Section titles',
  'Презентацій у бібліотеці немає.': 'The library has no presentations.',
  Презентацій: 'Presentations',
  'Рахую вірші й слова…': 'Counting the verses and words…',
  'Сегменти для браузера': 'Segments for the browser',
  'Словникових статей': 'Dictionary entries',
  'Словників у бібліотеці немає.': 'The library has no dictionaries.',
  Слів: 'Words',
  Статистика: 'Statistics',
  'У бібліотеці немає перекладів.': 'The library has no translations.',
  'У мегабайтах. Усе, що застосунок зберігає, — у «Налаштування вигляду» → «Дані» → «Місце на диску».':
    'In megabytes. Everything the app keeps is in Settings → Data → Disk space.',
  'словник Стронга': "Strong's dictionary",
  // «Статистика» tabs (1.18.0-beta.5)
  Покази: 'Showings',
  // «Графіки для дипломної» (1.18.0-beta.6)
  'Графік PNG': 'Chart PNG',
  'Графік SVG': 'Chart SVG',
  'Кожен обмін окремим рядком — для власних графіків':
    'Every exchange on a line of its own — for charts of your own',
  'Кожен повтор кожного запиту окремим рядком — для власних графіків':
    'Every run of every query on a line of its own — for charts of your own',
  'Логарифмічна шкала. Прямокутник — середня половина повторів (p25–p75), риска — медіана, вус — від найшвидшого до p95, крапки — повільніші за p95.':
    'Logarithmic scale. The box is the middle half of the runs (p25–p75), the line the median, the whisker from the fastest to p95, the dots slower than p95.',
  'Обміни CSV': 'Exchanges CSV',
  'Повтори CSV': 'Runs CSV',
  'Розподіл часу запитів': 'How long the queries take',
  'Розподіл часу обміну': 'How long an exchange takes',
  'Розподіл часу: медіана, p25–p75, p95': 'Time distribution: median, p25–p75, p95',
  мс: 'ms',
  '{name}: найшвидше {min}, медіана {median}, p95 {p95}, найдовше {max} мс':
    '{name}: fastest {min}, median {median}, p95 {p95}, slowest {max} ms',
  // «Графіки для дипломної» (1.18.0-beta.6), review
  'Не вдалося зберегти графік як PNG — збережіть SVG':
    'Couldn’t save the chart as PNG — save the SVG',
  // «Документи на пульті» (1.18.0-beta.7)
  'Вибрати абзац документа…': 'Choose a paragraph of a document…',
  'Вибрати вірш чи документ…': 'Choose a verse or a document…',
  'Вибрати вірш, презентацію чи документ…': 'Choose a verse, a presentation or a document…',
  'Вибрати презентацію чи документ…': 'Choose a presentation or a document…',
  Документ: 'Document',
  'Документи пульту не дозволено': 'Documents aren’t allowed for this remote',
  'Документів немає.': 'There are no documents.',
  'Назва документа…': 'Document title…',
  'Неправильний абзац': 'Invalid paragraph',
  'Пульту це не дозволено': 'This remote isn’t allowed to do that',
  'Такого абзацу немає': 'There is no such paragraph',
  'абзац {n}/{total}': 'paragraph {n}/{total}',
  // the launcher opens the desktop app (1.18.1)
  'Відкриваю застосунок…': 'Opening the app…',
  // media dropped on «Показ» go next (1.18.2)
  'Наступним у показі: {items}': 'Next in the show: {items}',
  'У кінець показу: {items}': 'To the end of the show: {items}',
  'Додаю зображення…': 'Adding the pictures…',
  'На «Показ» під моніторами — у кінець показу.':
    'Onto “Running order” under the monitors — to the end of the show.',
  'Сюди — в кінець показу': 'Here — to the end of the show',
  'Файл .pptx — у «Презентації»: виберіть набір, а тоді додайте презентацію у показ':
    'A .pptx file goes to “Presentations”: choose a bundle, then add the presentation to the show',
  'Кнопки «Показ»': '“Running order” buttons',
  '◀ і «Далі» над послідовністю показу: як стрілки клавіатури (наступний вірш, слайд, абзац) чи від пункту до пункту.':
    '◀ and “Next” above the running order: like the keyboard arrows (the next verse, slide, paragraph) or from item to item.',
  'Порожній показ — як стрілки, інакше пункти': 'An empty show — like the arrows, else the items',
  'Завжди як стрілки клавіатури': 'Always like the keyboard arrows',
  'Лише пункти показу': 'Only the show’s items',
  'Назад, як стрілка · {keys}': 'Back, like the arrow · {keys}',
  'Далі, як стрілка · {keys}': 'Next, like the arrow · {keys}',
  'Анімації інтерфейсу': 'Interface animations',
  'Плавні появи панелей, підказок і рядків у вікні керування. Без них усе змінюється одразу.':
    'Panels, tooltips and rows fade in smoothly in the control window. Without them everything changes at once.',
  'Зупинити відео': 'Stop the video',
  'Прибрати відео з екрана': 'Take the video off the screen',
  'Режим «Біблія»': 'Mode «Біблія» (Bible)',
  'Режим «Презентації»': 'Mode «Презентації» (Presentations)',
  'Режим «Документи»': 'Mode «Документи» (Documents)',
  'Режим «Медіа»': 'Mode «Медіа» (Media)',
  'Ctrl+цифра (⌘ на Mac) — в окремому застосунку; у браузері Alt+цифра: Ctrl+цифри браузер бере собі':
    'Ctrl+digit (⌘ on a Mac) in the desktop app; in a browser Alt+digit: the browser keeps Ctrl+digits for itself',
  'Наступний режим': 'Next mode',
  'Біблія → Презентації → Документи → Медіа; Ctrl+Tab — лише в окремому застосунку':
    'Bible → Presentations → Documents → Media; Ctrl+Tab only in the desktop app',
  'Попередній режим': 'Previous mode',
  'Назад по режимах; Ctrl+Shift+Tab — лише в окремому застосунку':
    'Back through the modes; Ctrl+Shift+Tab only in the desktop app',
  'Вірш цього розділу, як-от 16 чи 16-18. Вибирається сам; ↑/↓ — гортати, Enter — вибрати й далі, Ctrl+Enter — і на екран':
    'A verse of this chapter, like 16 or 16-18. It selects itself; ↑/↓ — step, Enter — select and move on, Ctrl+Enter — and on screen',
  Вірш: 'Verse',
  'Вірш у розділі': 'Verse in the chapter',
  'З інтернету — за адресою зображення чи сторінки':
    'From the internet — by a picture’s or a page’s address',
  'З інтернету…': 'From the internet…',
  'https://… — адреса зображення чи сторінки': 'https://… — a picture’s or a page’s address',
  'Адреса зображення': 'Picture address',
  Додати: 'Add',
  'Або перетягніть зображення з браузера у вікно чи вставте скопійоване: Ctrl+V.':
    'Or drag a picture from the browser into the window, or paste a copied one: Ctrl+V.',
  'Завантажую зображення з інтернету…': 'Downloading the picture from the internet…',
  'Це не адреса в інтернеті: потрібна http:// чи https://':
    'That is not an internet address: it needs http:// or https://',
  'За цією адресою не зображення': 'There is no picture at this address',
  'Не вдалося завантажити зображення — перевірте адресу й інтернет':
    'Couldn’t download the picture — check the address and the internet connection',
  'Вікна в одному меню': 'Windows in one menu',
  'Налаштування — окремим вікном': 'Settings in a window of their own',
  'Налаштування відкриваються у своєму вікні з розділами ліворуч. Вимкнено — панеллю у вікні керування.':
    'The settings open in their own window, sections on the left. Off: a panel in the control window.',
  'Вікно показу, «Сцена», вікна виводу, глядачі й пульт — під однією кнопкою «Вікна» вгорі':
    'The presentation window, «Сцена» (Stage), the output windows, viewers and the remote — under one «Вікна» (Windows) button at the top',
  'Вікно показу, «Сцена», вікна виводу, глядачі й пульт':
    'The presentation window, «Сцена» (Stage), the output windows, viewers and the remote',
  'Це не адреса відео YouTube': 'That is not a YouTube video address',
  'Додано з YouTube: {name}': 'Added from YouTube: {name}',
  'З YouTube — за адресою відео (потрібен інтернет під час показу)':
    'From YouTube — by the video’s address (the show needs the internet)',
  'З YouTube…': 'From YouTube…',
  'https://youtu.be/… — адреса відео YouTube': 'https://youtu.be/… — a YouTube video’s address',
  'Адреса відео YouTube': 'YouTube video address',
  'Браузер вимкнув звук YouTube у вікні показу — клацніть у ньому один раз':
    'The browser turned off YouTube’s sound in the presentation window — click in it once',
  'Власник цього відео не дозволяє показувати його в інших застосунках':
    'The owner of this video doesn’t let it be shown in other apps',
  'Такого відео на YouTube немає, або воно приватне':
    'There is no such video on YouTube, or it is private',
  'Не вдалося дістатися YouTube — перевірте інтернет':
    'Couldn’t reach YouTube — check the internet connection',
  'Гучність відео у вікні показу': 'Video loudness in the presentation window',
  'YouTube не відповідає — перевірте інтернет':
    'YouTube doesn’t answer — check the internet connection',
  'Керуйте тут кнопками YouTube: пауза, перемотка — вікна показу повторюють. Звук іде з вікна показу.':
    'Control it here with YouTube’s own buttons: pause, seek — the presentation windows follow. The sound comes from the presentation window.',
  'Відео не знайдено': 'Video not found',
  'За посиланням сторінка, а не файл відео — потрібне пряме посилання на файл .mp4 чи .webm':
    'The link leads to a page, not a video file — a direct link to an .mp4 or .webm file is needed',
  'Відео завелике — до 20 ГБ': 'The video is too big — up to 20 GB',
  'На диску забракло місця': 'The disk ran out of space',
  'Сервер за посиланням відповів {status} — перевірте посилання':
    'The link’s server answered {status} — check the link',
  'Не вдалося завантажити — перевірте посилання й інтернет':
    'Couldn’t download — check the link and the internet connection',
  'За посиланням — пряме посилання на файл відео; застосунок завантажить його':
    'By a link — a direct link to a video file; the app downloads it',
  'За посиланням…': 'By a link…',
  'Завантажено: {name}': 'Downloaded: {name}',
  'Завантаження зупинено': 'The download is stopped',
  'Завантажую «{name}»…': 'Downloading “{name}”…',
  'Завантажую відео за посиланням…': 'Downloading the video from the link…',
  'Зупинити завантаження': 'Stop the download',
  'Завантаження відео': 'Video download',
  'https://… — пряме посилання на файл відео': 'https://… — a direct link to a video file',
  'Посилання на файл відео': 'Link to a video file',
  'Завантажити відео': 'Download the video',
  'Відео лишиться на YouTube; додати його можна знову.':
    'The video stays on YouTube; you can add it again.',
  'Файл, завантажений за посиланням, буде видалено з папки застосунку.':
    'The file downloaded from the link will be deleted from the app’s folder.',
  'Це відео YouTube — додайте його кнопкою «З YouTube…»':
    'This is a YouTube video — add it with «З YouTube…» (From YouTube…)',
  'Відео з Telegram за посиланням не завантажити: збережіть його в Telegram і перетягніть файл у вікно':
    'A Telegram video can’t be downloaded by its link: save it in Telegram and drag the file into the window',
  'Завантаження не знайдено': 'Download not found',
  'Відео за посиланням': 'Videos by a link',
  'Завантажені відео; файл іде, коли ви прибираєте відео в «Відео».':
    'Downloaded videos; a file goes when you take its video off in «Відео» (Videos).',
  'Додано: {name}': 'Added: {name}',
  'Що шукати, як-от «гори» чи «sunrise»': 'What to look for, like «гори» or “sunrise”',
  'Пошук зображень': 'Picture search',
  Вікісховище: 'Wikimedia Commons',
  'Де шукати': 'Where to look',
  Шукати: 'Search',
  'Вільні зображення з автором і ліцензією; клацніть, щоб додати. Підпис автора буде на екрані — так вимагає ліцензія.':
    'Free pictures with their author and licence; click one to add it. The author’s credit goes on screen — the licence asks for it.',
  'Додати «{name}»': 'Add “{name}”',
  'Додаю…': 'Adding…',
  'Пошук вільних зображень в інтернеті — з автором і ліцензією':
    'Search the internet for free pictures — with their author and licence',
  'Пошук зображень…': 'Picture search…',
  'Введіть, що шукати': 'Type what to look for',
  'Забагато пошуків за раз — спробуйте за хвилину чи в іншому джерелі':
    'Too many searches at once — try in a minute or in the other source',
  'Пошук не відповідає — перевірте інтернет':
    'The search doesn’t answer — check the internet connection',
  'Слово чи автор, як-от «надія» чи «Франко»': 'A word or an author, like “hope” or «Франко»',
  'Пошук цитат': 'Quote search',
  Українська: 'Ukrainian',
  'Мова цитат': 'Language of the quotes',
  'Цитати з Вікіцитат; клацніть, щоб узяти. Автор і джерело стануть підписом слайда.':
    'Quotes from Wikiquote; click one to take it. Its author and the source become the slide’s caption.',
  'Цитати з Вікіцитат — з автором (потрібен інтернет)':
    'Quotes from Wikiquote — with their author (the internet is needed)',
  'Цитати з Вікіцитат…': 'Quotes from Wikiquote…',
  'YouTube: мій вхід у браузері (Premium)': 'YouTube: my sign-in in the browser (Premium)',
  'Плеєр YouTube бачитиме ваш вхід у Google у цьому браузері: з YouTube Premium — без реклами, а перегляди потраплять у вашу історію YouTube. Вимкнено — приватний режим YouTube. В окремому застосунку входу в Google немає.':
    'YouTube’s player will see your Google sign-in in this browser: with YouTube Premium — no ads, and the views go into your YouTube history. Off — YouTube’s privacy mode. The desktop app has no Google sign-in.',
  'Вікна показу згаснуть на час перезапуску (до хвилини) і повернуться самі.':
    'The output windows go dark for the restart (up to a minute) and come back on their own.',
  'Теми набору: розкласти презентації': 'Bundle topics: sort the presentations',
  'Теми набору «{bundle}»': 'Topics of “{bundle}”',
  'Теми презентації': 'Presentation topics',
  'Теми: додайте або виберіть': 'Topics: add or choose',
  'Розкладено: {sorted} з {songs} презентацій': 'Sorted: {sorted} of {songs} presentations',
  'Назад до наборів': 'Back to the bundles',
  'Модель відносить кожну презентацію до однієї–трьох тем зі списку, за змістом її слайдів. Теми, які ви дали презентації чи забрали в неї самі, модель не змінює.':
    'The model puts each presentation under one to three topics of the list, by what its slides say. Topics you gave a presentation or took from it yourself, the model doesn’t change.',
  'Нехай модель запропонує свої теми': 'Let the model propose its own topics',
  'Модель збере близькі за змістом презентації в групи й назве їх словами, спільними для групи. Потім перейменуйте теми й виправте їх.':
    'The model gathers presentations close in meaning into groups and names them by the words a group shares. Then rename the topics and correct them.',
  Розкласти: 'Sort',
  'З темою: {sorted} з {songs}': 'With a topic: {sorted} of {songs}',
  'Назва теми': 'Topic name',
  'Слова теми для моделі': 'The topic’s words for the model',
  'Слова для моделі, через кому': 'Words for the model, comma-separated',
  'Презентацій із цією темою': 'Presentations with this topic',
  'Видалити тему': 'Delete the topic',
  'Видалити тему «{topic}»': 'Delete the topic “{topic}”',
  'Дві теми з однією назвою — перейменуйте одну': 'Two topics have one name — rename one',
  'Додати тему': 'Add a topic',
  'Зберегти список': 'Save the list',
  'Модель розкладає «{bundle}» за темами…': 'The model is sorting “{bundle}” by topic…',
  'Тем може бути до 60': 'Up to 60 topics',
  'Введіть назву теми': 'Type the topic’s name',
  'Тема «{topic}» уже є в списку': 'The topic “{topic}” is already in the list',
  'Спершу виберіть і завантажте модель у «Налаштування вигляду → Дані → Пошук за змістом»':
    'First choose and download a model in “Appearance settings → Data → Search by meaning”',
  'Модель уже розкладає набір — зачекайте': 'The model is already sorting a bundle — please wait',
  'Модель зараз недоступна — спробуйте за хвилину':
    'The model isn’t available now — try again in a minute',
  'Спершу мають обчислитися вектори презентацій: {done} з {total}':
    'The presentations’ vectors must be computed first: {done} of {total}',
  'Тем може бути до 20': 'Up to 20 topics',
  Хвала: 'Praise',
  'хвала і прославлення Бога, хваліть Господа, алілуя, славте Його':
    'praise and glory to God, praise the Lord, hallelujah, glorify Him',
  Подяка: 'Thanksgiving',
  'подяка Богові, дякуємо Тобі за все, за Твої дари і милість':
    'thanks to God, we thank You for everything, for Your gifts and mercy',
  Молитва: 'Prayer',
  'молитва, прохання до Бога, почуй мене, Господи, у молитві до Тебе':
    'prayer, asking God, hear me, Lord, in prayer to You',
  Спасіння: 'Salvation',
  'спасіння грішника, благодать, прощення гріхів, Христос мене спас':
    'a sinner saved, grace, forgiveness of sins, Christ saved me',
  Покаяння: 'Repentance',
  'покаяння, сповідь гріха, навернися, блудний син повертається до Бога':
    'repentance, confessing sin, turn back, the prodigal son comes home to God',
  Віра: 'Faith',
  'віра і довіра Богові, упевненість у Ньому, вірю, тверда основа':
    'faith and trust in God, assurance in Him, I believe, a firm foundation',
  Надія: 'Hope',
  'надія і розрада в смутку й випробуваннях, втіха, не падай духом':
    'hope and consolation in sorrow and trials, comfort, take heart',
  'Любов Божа': 'God’s love',
  'любов Бога до людини, Бог є любов, так полюбив Бог світ':
    'God’s love for us, God is love, God so loved the world',
  Христос: 'Christ',
  'Ісус Христос, Спаситель і Друг, ім’я Ісуса':
    'Jesus Christ, Saviour and Friend, the name of Jesus',
  Хрест: 'The cross',
  'хрест, Голгофа, кров Христа, страждання і смерть Ісуса за нас':
    'the cross, Calvary, the blood of Christ, the suffering and death of Jesus for us',
  Пасха: 'Easter',
  'воскресіння Христа, Христос воскрес, гріб порожній, Він переміг смерть':
    'the resurrection of Christ, Christ is risen, the empty tomb, He conquered death',
  Різдво: 'Christmas',
  'Різдво Христове, народився Ісус у Вифлеємі, ясла, пастухи, ангели співають, зоря':
    'Christmas, Jesus born in Bethlehem, the manger, shepherds, angels singing, the star',
  'Друге пришестя': 'Second coming',
  'друге пришестя Христа, Він прийде на хмарах, знаки часу, будьте готові':
    'the second coming of Christ, He comes on the clouds, the signs of the times, be ready',
  Небо: 'Heaven',
  'небо, вічна батьківщина, новий Єрусалим, вічний дім, золоті вулиці':
    'heaven, the eternal homeland, the New Jerusalem, the eternal home, streets of gold',
  'Святий Дух': 'Holy Spirit',
  'Святий Дух, сила з висоти, Утішитель, зійди на нас':
    'the Holy Spirit, power from on high, the Comforter, come upon us',
  Хрещення: 'Baptism',
  'хрещення, занурення у воду, поховані з Христом, нове життя, обітниця Богові':
    'baptism, going down into the water, buried with Christ, a new life, a vow to God',
  'Вечеря Господня': 'Lord’s Supper',
  'вечеря Господня, хліб і вино, тіло і кров Христа, причастя, омовіння ніг':
    'the Lord’s Supper, bread and wine, the body and blood of Christ, communion, foot washing',
  Субота: 'Sabbath',
  'субота, день спочинку, святий день Господній, сьомий день':
    'the Sabbath, a day of rest, the Lord’s holy day, the seventh day',
  'Сім’я': 'Family',
  'сім’я, батьки і діти, чоловік і дружина, рідний дім, мама':
    'family, parents and children, husband and wife, home, mother',
  Дитячі: 'Children',
  'пісня для дітей, маленькі діти, Ісус любить дітей':
    'a song for children, little children, Jesus loves the children',
  'Ранок і вечір': 'Morning and evening',
  'ранок і вечір, сонце сходить, новий день, вечірня молитва, нічний спочинок':
    'morning and evening, the sun rises, a new day, evening prayer, the night’s rest',
  Служіння: 'Service',
  'служіння, праця для Бога, місія, іди і проповідуй, жнива':
    'service, work for God, mission, go and preach, the harvest',
  'Шукати в історії; ~ тема — серед усіх показів за змістом':
    'Search the history; ~ topic — every show, by meaning',
  'Шукати в історії': 'Search the history',
  'Місце або ~ тема': 'A place or ~ topic',
  'В історії немає «{query}». Шукайте за змістом: ~ {query}':
    'No “{query}” in the history. Search by meaning: ~ {query}',
  'Показаного ще немає з векторами: вони з’являться, щойно модель обчислить переклад чи презентації.':
    'Nothing shown has vectors yet: they come once the model has computed a translation or the presentations.',
  'Серед показаного нічого близького до цієї теми': 'Nothing shown is close to this topic',
  'показано {n} раз|показано {n} рази|показано {n} разів': 'shown {n} time|shown {n} times',
  'Тем ще немає. Візьміть готовий список і змініть його як вам зручно, або додайте свої теми. Без списку «Розкласти» візьме «За темами».':
    'No topics yet. Take a ready list and change it as suits you, or add your own topics. Without a list, “Sort” takes “By topic”.',
  'За темами: Хвала, Подяка, Різдво…': 'By topic: Praise, Thanksgiving, Christmas…',
  'За порядком служіння: Початок, Суботні, До праці…':
    'By the order of service: Opening, Sabbath, To work…',
  Початок: 'Opening',
  'початок богослужіння, прийдіть, зберімось у домі Божім, Господи, будь з нами':
    'the start of the service, come, let us gather in God’s house, Lord, be with us',
  Суботні: 'Sabbath',
  Прославлення: 'Glorifying',
  'хвала і прославлення Бога, славте Господа, алілуя':
    'praise and glory to God, glorify the Lord, hallelujah',
  'Слово Боже, Біблія, Писання, світло на моїй дорозі':
    'the Word of God, the Bible, the Scriptures, a light on my path',
  Посвячення: 'Consecration',
  'посвячення Богові, віддаю Тобі серце й життя, хочу йти за Тобою':
    'consecration to God, I give You my heart and life, I want to follow You',
  'віра і довіра Богові, вірю, тверда основа':
    'faith and trust in God, I believe, a firm foundation',
  'молитва, почуй мене, Господи, у молитві до Тебе': 'prayer, hear me, Lord, in prayer to You',
  'До праці': 'To work',
  'праця для Бога, жнива, іди і проповідуй, слуги Христові, до праці':
    'work for God, the harvest, go and preach, servants of Christ, to work',
  Прихід: 'Advent',
  'друге пришестя Христа, Він прийде на хмарах, будьте готові':
    'the second coming of Christ, He comes on the clouds, be ready',
  Вечеря: 'Supper',
  'вечеря Господня, хліб і вино, тіло і кров Христа, омовіння ніг':
    'the Lord’s Supper, bread and wine, the body and blood of Christ, foot washing',
  Групувати: 'Group',
  'Без груп': 'No groups',
  Набори: 'Bundles',
  Теми: 'Topics',
  'Пара за номером: {bundle}': 'Paired by number: {bundle}',
  'Пара за номером: той самий номер іншою мовою':
    'Paired by number: the same number in another language',
  'Пара за номером для «{bundle}»': 'Pair by number for “{bundle}”',
  'Той самий номер — та сама пісня в наборі:': 'The same number is the same song in the bundle:',
  'Без пари': 'No pair',
  'Іншою мовою: №{number} {title} · {bundle}':
    'In another language: No. {number} {title} · {bundle}',
  'Іншою мовою: {bundle}': 'In another language: {bundle}',
  'Виберіть набір для пари': 'Choose a bundle to pair with',
  'Оновлено до {version}: що нового': 'Updated to {version}: what’s new',
  Зрозуміло: 'Got it',
  'Звільнити екран': 'Free the screen',
  'Вікна показу відступають, щоб на екрані показу було видно іншу програму — плеєр на весь екран. Повертаються з наступним слайдом чи кнопкою «Вікно показу».':
    'The output windows step aside so another program — a full-screen player — is seen on the show’s screen. They come back with the next slide or “Output window”.',
  'Це вміє застосунок, не браузер': 'The app can do this, not a browser',
  'Кілька місць на одному слайді: додайте вірші, тоді ще, і «Показати». Або перетягніть вірші на прев’ю':
    'Several places on one slide: add verses, then more, and “Show”. Or drag verses onto the preview',
  'На слайд': 'To the slide',
  'На слайді:': 'On the slide:',
  'Прибрати {place}': 'Remove {place}',
  'У рядку книги': 'In the book’s row',
};
