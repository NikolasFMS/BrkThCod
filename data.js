/* ==========================================================================
   Взломай код / Break the Code — Static Data, Translations & Inline SVG Icons
   ========================================================================== */
(function (global) {
  'use strict';

  var POSITION_LABELS = {
    ru: ['А', 'Б', 'В', 'Г', 'Д'],
    en: ['A', 'B', 'C', 'D', 'E'],
  };

  var QUESTION_CARDS = [
    {
      id: 1,
      ru: 'На каких местах числа идут последовательно?',
      en: 'Which neighboring tiles have consecutive numbers?',
      hintRu:
        'Назовите пары соседних мест (например, А–Б, В–Г), где цифры отличаются ровно на 1 (например, 3 и 4). Одинаковые цифры не считаются.',
      hintEn:
        'Name pairs of adjacent positions (e.g. A–B, C–D) whose numbers differ by exactly 1 (e.g. 3 and 4). Identical numbers do not count.',
      category: 'logic',
    },
    {
      id: 2,
      ru: 'Где находятся 1 или 2?',
      en: 'Where are your 1 or 2 tiles?',
      hintRu:
        'Спрашивающий сначала выбирает ОДНУ цифру: 1 или 2. Отвечающие называют все места этой цифры (или «нет»).',
      hintEn:
        'The asker picks ONE number first: 1 or 2. Answering players name all positions of that number (or "none").',
      category: 'position',
      requiresChoice: true,
    },
    {
      id: 3,
      ru: 'Где находятся 5?',
      en: 'Where are your 5 tiles?',
      hintRu: 'Назовите позиции всех зелёных пятёрок в вашем коде (или «нет»).',
      hintEn: 'Announce the positions of all green 5 tiles in your code (or "none").',
      category: 'position',
    },
    {
      id: 4,
      ru: 'Сумма чёрных чисел?',
      en: 'What is the sum of your black tiles?',
      hintRu: 'Сложите все чёрные жетоны. Зелёные 5 НЕ считаются ни чёрными, ни белыми.',
      hintEn: 'Add up all black tiles. Green 5 tiles count as neither black nor white.',
      category: 'sum',
    },
    {
      id: 5,
      ru: 'Сколько одинаковых чисел?',
      en: 'How many pairs of identical numbers do you have?',
      hintRu:
        'Сколько пар жетонов с одинаковой цифрой у вас есть (например, чёрная 4 и белая 4 = 1 пара).',
      hintEn:
        'Count how many pairs share the exact same digit (e.g. black 4 and white 4 = 1 pair).',
      category: 'count',
    },
    {
      id: 6,
      ru: 'Сумма белых чисел?',
      en: 'What is the sum of your white tiles?',
      hintRu: 'Сложите все белые жетоны. Зелёные 5 НЕ учитываются.',
      hintEn: 'Add up all white tiles. Green 5 tiles are NOT counted.',
      category: 'sum',
    },
    {
      id: 7,
      ru: 'Сколько нечётных чисел?',
      en: 'How many odd tiles do you have?',
      hintRu: 'Посчитайте все жетоны с цифрами 1, 3, 5, 7 или 9.',
      hintEn: 'Count all tiles with digits 1, 3, 5, 7, or 9.',
      category: 'count',
    },
    {
      id: 8,
      ru: 'Где находятся 6 или 7?',
      en: 'Where are your 6 or 7 tiles?',
      hintRu:
        'Спрашивающий сначала выбирает ОДНУ цифру: 6 или 7. Отвечающие называют все позиции этой цифры.',
      hintEn:
        'The asker picks ONE number first: 6 or 7. Answering players announce all positions of that number.',
      category: 'position',
      requiresChoice: true,
    },
    {
      id: 9,
      ru: 'Сумма всех чисел?',
      en: 'What is the sum of all your tiles?',
      hintRu: 'Сложите значения всех ваших жетонов любого цвета.',
      hintEn: 'Add up the values of all your tiles regardless of color.',
      category: 'sum',
    },
    {
      id: 10,
      ru: 'Где соседние числа одного цвета?',
      en: 'Which neighboring tiles have the same color?',
      hintRu:
        'Назовите соседние позиции одного цвета (например, А–Б–В или Г–Д). Две зелёные 5 рядом тоже считаются!',
      hintEn:
        'Name adjacent positions of the same color (e.g. A–B–C or D–E). Two adjacent green 5s also count!',
      category: 'logic',
    },
    {
      id: 11,
      ru: 'Число В больше 4?',
      en: 'Is tile C greater than 4?',
      hintRu: 'Ответьте «Да» (если на позиции В цифра 5–9) или «Нет» (если 0–4).',
      hintEn: 'Answer "Yes" (if tile C is 5–9) or "No" (if tile C is 0–4).',
      category: 'logic',
    },
    {
      id: 12,
      ru: 'Где находятся 8 или 9?',
      en: 'Where are your 8 or 9 tiles?',
      hintRu:
        'Спрашивающий сначала выбирает ОДНУ цифру: 8 или 9. Отвечающие называют все позиции этой цифры.',
      hintEn:
        'The asker picks ONE number first: 8 or 9. Answering players announce all positions of that number.',
      category: 'position',
      requiresChoice: true,
    },
    {
      id: 13,
      ru: 'Сколько белых чисел?',
      en: 'How many white tiles do you have?',
      hintRu: 'Посчитайте только белые жетоны. Зелёные 5 не учитываются.',
      hintEn: 'Count only white tiles. Green 5 tiles do not count.',
      category: 'count',
    },
    {
      id: 14,
      ru: 'Сумма 3-х левых чисел?',
      en: 'What is the sum of your 3 left-most tiles?',
      hintRu: 'Сложите значения жетонов на позициях А + Б + В.',
      hintEn: 'Add the values of tiles on positions A + B + C.',
      category: 'sum',
    },
    {
      id: 15,
      ru: 'Сколько чёрных чисел?',
      en: 'How many black tiles do you have?',
      hintRu: 'Посчитайте только чёрные жетоны. Зелёные 5 не учитываются.',
      hintEn: 'Count only black tiles. Green 5 tiles do not count.',
      category: 'count',
    },
    {
      id: 16,
      ru: 'Разница между числами Д и А?',
      en: 'Difference between tiles E and A?',
      ru4p: 'Разница между числами Г и А?',
      en4p: 'Difference between tiles D and A?',
      hintRu: 'Вычтите самую левую цифру (А) из самой правой (Д).',
      hintEn: 'Subtract your lowest left-most tile (A) from your highest right-most tile (E).',
      hintRu4p: 'В игре на 4-х вычтите левую цифру (А) из правой (Г).',
      hintEn4p: 'In a 4-player game, subtract your left-most tile (A) from your right-most tile (D).',
      category: 'logic',
    },
    {
      id: 17,
      ru: 'Где находится 0?',
      en: 'Where are your 0 tiles?',
      hintRu: 'Назовите позиции всех нулей (например, А, или А и Б, или «нет»).',
      hintEn: 'Announce the positions of all 0 tiles (e.g. A, A & B, or "none").',
      category: 'position',
    },
    {
      id: 18,
      ru: 'Сколько чётных чисел? (0 тоже)',
      en: 'How many even tiles? (0 counts)',
      hintRu: 'Посчитайте жетоны с цифрами 0, 2, 4, 6 или 8. Ноль — чётное число!',
      hintEn: 'Count tiles with digits 0, 2, 4, 6, or 8. Zero counts as even!',
      category: 'count',
    },
    {
      id: 19,
      ru: 'Сумма центральных чисел?',
      en: 'What is the sum of your central tiles?',
      hintRu: 'Сложите три средних жетона: Б + В + Г.',
      hintEn: 'Add your three middle tiles: B + C + D.',
      hintRu4p: 'В игре на 4-х сложите два средних жетона: Б + В.',
      hintEn4p: 'In a 4-player game, add your two middle tiles: B + C.',
      category: 'sum',
    },
    {
      id: 20,
      ru: 'Где находятся 3 или 4?',
      en: 'Where are your 3 or 4 tiles?',
      hintRu:
        'Спрашивающий сначала выбирает ОДНУ цифру: 3 или 4. Отвечающие называют все позиции этой цифры.',
      hintEn:
        'The asker picks ONE number first: 3 or 4. Answering players announce all positions of that number.',
      category: 'position',
      requiresChoice: true,
    },
    {
      id: 21,
      ru: 'Сумма 3-х правых чисел?',
      en: 'What is the sum of your 3 right-most tiles?',
      hintRu: 'Сложите три правых жетона: В + Г + Д.',
      hintEn: 'Add your three right-most tiles: C + D + E.',
      hintRu4p: 'В игре на 4-х сложите три правых жетона: Б + В + Г.',
      hintEn4p: 'In a 4-player game, add your three right-most tiles: B + C + D.',
      category: 'sum',
    },
  ];

  var QUESTION_MAP = {};
  for (var i = 0; i < QUESTION_CARDS.length; i++) {
    QUESTION_MAP[QUESTION_CARDS[i].id] = QUESTION_CARDS[i];
  }

  function getQuestionText(card, lang, playerCount) {
    if (playerCount === 4) {
      if (lang === 'ru' && card.ru4p) return card.ru4p;
      if (lang === 'en' && card.en4p) return card.en4p;
    }
    return lang === 'ru' ? card.ru : card.en;
  }

  function getQuestionHint(card, lang, playerCount) {
    if (playerCount === 4) {
      if (lang === 'ru' && card.hintRu4p) return card.hintRu4p;
      if (lang === 'en' && card.hintEn4p) return card.hintEn4p;
    }
    return lang === 'ru' ? card.hintRu : card.hintEn;
  }

  var TRANSLATIONS = {
    ru: {
      appName: 'Взломай код',
      appSubtitle: 'Компаньон настольной игры за одним экраном',
      stepLabels: {
        mode: 'Режим',
        rules: 'Правила',
        deal: 'Раздача',
        play: 'Вопросы',
        result: 'Итог',
      },
      mode: {
        selectTitle: 'Выберите режим игры',
        selectSubtitle:
          'Игра идёт на бумажных листах — телефон раздаёт жетоны, ведёт колоду вопросов и хранит ответ.',
        playersUnit: 'игрока',
        resumeBannerTitle: 'Незавершённая партия сохранена',
        resumeBannerSub: 'Прогресс защищён от случайной перезагрузки',
        resumeBtn: 'Продолжить',
        discardBtn: 'Сбросить',
        modes: {
          2: {
            title: '2 игрока',
            meta: 'По 5 жетонов · Дуэль',
            desc: 'Отгадайте 5 жетонов соперника (цифра, цвет и порядок слева направо).',
          },
          3: {
            title: '3 игрока',
            meta: 'По 5 жетонов · 5 в центре',
            desc: 'Раскройте 5 скрытых центральных жетонов раньше остальных.',
          },
          4: {
            title: '4 игрока',
            meta: 'По 4 жетона · 4 в центре',
            desc: 'Отвечают ВСЕ игроки, включая задавшего вопрос. 4 жетона в центре.',
          },
        },
        statsTitle: 'Статистика партий',
        wins: 'Победы',
        losses: 'Поражения',
        draws: 'Ничьи',
        games: 'Партий',
        winRate: 'Побед',
        installAppBtn: 'Установить офлайн',
        offlineReady: 'Готово к игре без интернета',
        playerNamesLabel: 'Имена игроков (необязательно)',
        playerDefault: 'Игрок',
      },
      rules: {
        titlePrefix: 'Правила режима:',
        subtitle: 'Краткая памятка перед раздачей жетонов',
        setupLabel: 'Раздача',
        goalLabel: 'Цель игры',
        turnLabel: 'В свой ход',
        guessLabel: 'Попытка угадать',
        sortingTitle: 'Правило раскладки жетонов',
        sortingBody:
          'Жетоны уже отсортированы слева направо по возрастанию (от 0 до 9). При одинаковых цифрах ЧЁРНЫЙ всегда левее БЕЛОГО. Обе пятёрки — зелёные.',
        startDealBtn: 'Перейти к раздаче жетонов',
        backBtn: 'Назад',
        modeDetails: {
          2: {
            setup: 'Каждый игрок получает по 5 жетонов (А–Д). Остальные 10 жетонов в партии не участвуют.',
            goal: 'Первым полностью угадать 5 жетонов соперника: номинал, цвет и точный порядок.',
            turn: 'Выберите 1 из 6 открытых вопросов (соперник отвечает честно) ИЛИ назовите код соперника.',
            guess:
              'Ошибка — ход переходит дальше, вы остаётесь в игре. Угадали первым? У второго игрока есть 1 ответный шанс на ничью.',
          },
          3: {
            setup: 'Каждый получает по 5 жетонов (А–Д). Оставшиеся 5 жетонов образуют скрытый код в центре.',
            goal: 'Угадать 5 скрытых жетонов в центре (цифра, цвет, порядок).',
            turn: 'Выберите 1 из 6 вопросов — отвечают ДВОЕ других игроков. Или тайно проверьте догадку.',
            guess:
              'Только 1 попытка за игру! Угадали — скажите «Я угадал!», больше не ходите (но отвечаете на вопросы), а круг доигрывается до равного числа ходов (возможна ничья). Ошиблись — выбываете, но отвечаете на вопросы. Если выбыли все или кончились 21 вопрос — победителей нет.',
          },
          4: {
            setup: 'Каждый получает по 4 жетона (А–Г). Оставшиеся 4 жетона образуют скрытый код в центре.',
            goal: 'Угадать 4 скрытых жетона в центре (цифра, цвет, порядок).',
            turn: 'Выберите 1 из 6 вопросов — отвечают ВСЕ игроки, включая вас! Или тайно проверьте догадку.',
            guess:
              'Только 1 попытка за игру! Угадали — скажите «Я угадал!», больше не ходите (но отвечаете на вопросы), а круг доигрывается до равного числа ходов (возможна ничья). Ошиблись — выбываете, но отвечаете на вопросы. Если выбыли все или кончились 21 вопрос — победителей нет.',
          },
        },
      },
      deal: {
        title: 'Скрытая раздача',
        progressLabel: 'Игрок',
        passTitle: 'Передайте телефон игроку:',
        passSubtitle: 'Убедитесь, что остальные игроки не смотрят на экран.',
        revealBtn: 'Показать мои жетоны',
        hideAndNextBtn: 'Скрыть и передать следующему',
        hideAndStartBtn: 'Скрыть и открыть вопросы',
        yourCodeLabel: 'Ваш код (слева направо)',
        writePaperHint: 'Перепишите цифры и цвета в свой лист игрока — после скрытия экран очистится.',
        centralNote: 'Оставшиеся жетоны уже спрятаны в центре — их никто не видел.',
        tipsTitle: 'Подсказка игры',
        tips: [
          'В наборе 20 жетонов: цифры 0–9 по две штуки (чёрная и белая), а обе пятёрки — зелёные.',
          'Если в коде две одинаковые цифры (например, 4 и 4), чёрный жетон ВСЕГДА стоит левее белого.',
          'Зелёные 5 НЕ считаются ни чёрными, ни белыми в вопросах про цвет и сумму по цвету.',
          'Ноль (0) считается чётным числом! Не забудьте учитывать его в вопросе #18.',
          'В вопросах «Где находятся X или Y?» спрашивающий сначала выбирает ОДНУ из двух цифр.',
          'Сразу вычёркивайте свои собственные жетоны в верхней таблице бумажного листа — это ускорит дедукцию.',
        ],
        colorLegendBlack: 'Чёрный',
        colorLegendWhite: 'Белый',
        colorLegendGreen: 'Зелёный (5)',
      },
      play: {
        title: 'Стол вопросов',
        openQuestionsTab: 'Открытые (6)',
        usedQuestionsTab: 'Сыгранные',
        deckRemaining: 'В колоде',
        askedCount: 'Сыграно',
        pickQuestionTitle: 'Использовать этот вопрос?',
        askConfirmBtn: 'Задать вопрос и открыть новый',
        cancelBtn: 'Отмена',
        chooseNumberNote: 'Спрашивающий выбирает одну из двух цифр вслух!',
        undoLastBtn: 'Вернуть последний',
        noMoreCardsTitle: 'Колода вопросов закончилась',
        noMoreCardsDesc: 'Все 21 вопрос использованы. Можно открыть ответы и завершить партию.',
        noUsedYet: 'Пока не задано ни одного вопроса. Нажмите на любую карточку на вкладке «Открытые».',
        checkCodeBtn: 'Проверить код',
        finishMatchBtn: 'Открыть ответы',
        peekModalTitle: 'Тайная проверка кода',
        peekCentralTitle: 'Скрытый центральный код',
        peekCentralWarn: 'Смотрит ТОЛЬКО проверяющий игрок! Убедитесь, что никто больше не видит экран.',
        peekPlayerTitle: 'Посмотреть свой код',
        peekPlayerWarn: 'Забыли свои жетоны? Откройте тайно, чтобы не видели соперники.',
        revealSecretBtn: 'Показать секретный код',
        hideSecretBtn: 'Скрыть код',
        markWonBtn: 'Я угадал!',
        markEliminatedBtn: 'Не угадал (выбыл)',
        centralHiddenNote: 'После проверки обязательно скройте код перед передачей телефона.',
        playerForgotHint: 'Или напомнить жетоны игрока:',
        statusWon: 'Угадал',
        statusEliminated: 'Выбыл',
        statusActive: 'В игре',
        cardNumberPrefix: '№',
        tapToAskHint: 'Нажмите на карту, чтобы прочитать подсказку и разыграть вопрос',
        finalRoundTitle: 'Последний круг! Доиграйте до равного числа ходов',
        finalRoundDesc:
          'Угадавшие и выбывшие игроки больше не ходят, но продолжают отвечать на вопросы. Если кто-то ещё угадает в этом круге — будет ничья!',
        allEliminatedTitle: 'Партия завершена — все игроки выбыли',
        allEliminatedDesc:
          'Все ошиблись в своей единственной попытке. По правилам победителей нет — откройте коды.',
        allFinishedTitle: 'Партия завершена — все сделали попытку',
        allFinishedSingleWinner: 'Победитель',
        allFinishedTieWinners: 'Ничья! Победители',
        noMoreCardsNoWinnerDesc:
          'Все 21 вопрос использованы, и никто не угадал код. По правилам партия завершается без победителя.',
        alreadyGuessedNote:
          'Этот игрок уже использовал свою единственную попытку за партию (но продолжает отвечать на вопросы).',
        undoGuessStatusBtn: 'Сбросить отметку',
        guessRuleReminder:
          '1 попытка за игру: угадали — объявите «Я угадал!», ждите конца круга; ошиблись — выбываете. В обоих случаях отвечайте на вопросы остальных.',
        finishConfirmBody:
          'На следующем экране откроются все жетоны игроков и центральный код для финальной проверки.',
      },
      result: {
        title: 'Вскрытие кодов',
        subtitle: 'Сверьте записи на листах с настоящими жетонами',
        centralCodeTitle: 'Центральный код',
        playerCodeSuffix: '— жетоны',
        outcomeWinnerLabel: 'Победитель партии',
        outcomeTieLabel: 'Ничья — разделили победу',
        outcomeNoWinnerLabel: 'Победителей нет',
        recordTitle: 'Записать результат в статистику',
        recordSubtitle: 'Отметьте исход партии для вашего счёта',
        recordWin: 'Победа',
        recordLoss: 'Поражение',
        recordDraw: 'Ничья',
        recordedDone: 'Результат сохранён в статистике',
        newGameSameMode: 'Новая партия (тот же режим)',
        backToMenu: 'К выбору режима',
        questionsUsedSummary: 'Задано вопросов',
      },
      settings: {
        title: 'Настройки и правила',
        tabGeneral: 'Опции',
        tabRules: 'Правила',
        tabApp: 'Приложение',
        languageLabel: 'Язык интерфейса / Language',
        themeLabel: 'Тема оформления',
        themeDark: 'Тёмная',
        themeLight: 'Светлая',
        testFeedbackBtn: 'Проверить звук и тактильный отклик',
        soundLabel: 'Звуковые эффекты',
        soundDesc: 'Тактильные щелчки карт и сигналов (работает офлайн)',
        hapticsLabel: 'Тактильная отдача (вибрация)',
        hapticsDesc: 'Лёгкий виброотклик при нажатиях и открытии карт',
        wakeLockLabel: 'Не выключать экран',
        wakeLockDesc: 'Держать дисплей включённым во время партии',
        wakeLockActive: 'Экран удерживается активным',
        wakeLockUnsupported: 'Не поддерживается текущим браузером',
        installTitle: 'Установка на устройство (PWA)',
        installDesc: 'Установите на экран «Домой» для мгновенного запуска и полной работы без интернета.',
        installNowBtn: 'Установить приложение',
        installedLabel: 'Приложение установлено в автономном режиме',
        iosInstallTitle: 'Установка на iPhone / iPad (Safari)',
        iosInstallSteps: [
          'Нажмите кнопку «Поделиться» (квадрат со стрелкой вверх) внизу экрана Safari.',
          'Пролистайте меню и выберите «На экран „Домой“».',
          'Нажмите «Добавить» — приложение появится как отдельная иконка и будет работать офлайн.',
        ],
        chromeHint: 'В Chrome / Edge также доступна кнопка «Установить приложение» в меню браузера.',
        reinstallTitle: 'Переустановить приложение (сохранив игру)',
        reinstallDesc:
          'Обновляет кэш и Service Worker ТОЛЬКО этого приложения. Текущая партия, настройки и статистика останутся нетронутыми.',
        reinstallBtn: 'Переустановить с сохранением статуса',
        reinstallConfirmTitle: 'Переустановить приложение?',
        reinstallConfirmBody:
          'Будет обновлён кэш только «Взломай код». Текущая партия, открытые вопросы и статистика сохранятся, а другие приложения на GitHub Pages не будут затронуты.',
        reinstallConfirmOk: 'Обновить и перезагрузить',
        reinstallBusy: 'Обновление кэша...',
        isolationNote:
          'Хранилище и кэш изолированы префиксом break_the_code_v1 и относительным scope — другие ваши программы на GitHub Pages и их сохранения в полной безопасности.',
        resetGameBtn: 'Сбросить текущую партию',
        resetStatsBtn: 'Очистить статистику',
        resetStatsConfirmTitle: 'Очистить статистику?',
        resetStatsConfirmBody: 'Счётчик побед, поражений и ничьих будет обнулён.',
        resetGameConfirmTitle: 'Сбросить текущую партию?',
        resetGameConfirmBody: 'Разданные жетоны и текущая колода вопросов будут удалены.',
        confirmCancel: 'Отмена',
        confirmProceed: 'Подтвердить',
        fullRulesSections: [
          {
            heading: '1. Состав жетонов',
            body: 'В игре 20 жетонов с цифрами от 0 до 9 (по 2 копии каждой цифры). Все цифры, кроме 5, представлены по одному чёрному и одному белому жетону. Обе пятёрки — зелёные (они не считаются ни чёрными, ни белыми).',
          },
          {
            heading: '2. Порядок сортировки',
            body: 'Жетоны всегда выкладываются слева направо по возрастанию (позиции А–Д или А–Г в игре на 4-х). Если попались две одинаковые цифры, чёрный жетон всегда ставится левее белого.',
          },
          {
            heading: '3. Ход игры',
            body: 'В центре стола открыто 6 карт вопросов из 21. В свой ход игрок либо выбирает 1 открытый вопрос и получает честный ответ (после чего карта уходит в сброс и открывается новая), либо пытается назвать скрытый код.',
          },
          {
            heading: '4. Режим на 2 игрока',
            body: 'По 5 жетонов каждому (10 не используются). Задача — угадать 5 жетонов соперника. При ошибке попытка сгорает, но вы продолжаете играть. Если первый игрок угадал, второй получает 1 последний шанс на ничью.',
          },
          {
            heading: '5. Режим на 3 игрока',
            body: 'По 5 жетонов каждому и 5 скрытых жетонов в центре. На вопрос отвечают двое других игроков. Попытка угадать центр — только ОДНА за игру: игрок записывает код на лист и тайно сверяет его.\n• Угадал: объявляет «Я угадал!» (не называя цифр), больше не делает ходов, но продолжает отвечать на вопросы.\n• Ошибся: выбывает и проигрывает, но продолжает отвечать на вопросы.',
          },
          {
            heading: '6. Режим на 4 игрока',
            body: 'По 4 жетона каждому (А–Г) и 4 скрытых в центре. Главное отличие: на заданный вопрос отвечают ВСЕ игроки, включая самого задавшего! Правила проверки кода и конца игры такие же, как на 3-х.',
          },
          {
            heading: '7. Конец игры (3 и 4 игрока)',
            body: 'Партия заканчивается в одном из 3 случаев:\n• Кто-то угадал центральный код, И все игроки сделали равное число ходов (текущий круг доигрывается). Побеждают ВСЕ, кто верно назвал код (при нескольких победителях — ничья).\n• Все игроки ошиблись и выбыли — игра сразу заканчивается без победителя.\n• Закончились все 21 карта вопросов и никто не угадал — победителей нет.',
          },
          {
            heading: '8. Частые нюансы вопросов',
            body: '• Ноль (0) — чётное число.\n• Зелёные 5 не входят в чёрные или белые.\n• В вопросах с «или» (1 или 2, 3 или 4, 6 или 7, 8 или 9) спрашивающий сначала выбирает ОДНУ цифру.\n• Если все 21 вопрос исчерпаны и никто не угадал — партия заканчивается без победителя.',
          },
        ],
      },
    },
    en: {
      appName: 'Break the Code',
      appSubtitle: 'Single-screen tabletop game companion',
      stepLabels: {
        mode: 'Mode',
        rules: 'Rules',
        deal: 'Deal',
        play: 'Questions',
        result: 'Result',
      },
      mode: {
        selectTitle: 'Choose Game Mode',
        selectSubtitle:
          'Play on paper sheets while your phone deals secret tiles, runs the 21-card question deck, and verifies the code.',
        playersUnit: 'players',
        resumeBannerTitle: 'Saved game in progress',
        resumeBannerSub: 'Auto-saved against accidental page reloads',
        resumeBtn: 'Resume',
        discardBtn: 'Discard',
        modes: {
          2: {
            title: '2 Players',
            meta: '5 tiles each · Head-to-head',
            desc: "Deduce your opponent's 5 tiles (number, color, and left-to-right order).",
          },
          3: {
            title: '3 Players',
            meta: '5 tiles each · 5 in center',
            desc: 'Deduce the 5 face-down central tiles before anyone else.',
          },
          4: {
            title: '4 Players',
            meta: '4 tiles each · 4 in center',
            desc: 'ALL players answer every question, including the asker. 4 central tiles.',
          },
        },
        statsTitle: 'Match Statistics',
        wins: 'Wins',
        losses: 'Losses',
        draws: 'Ties',
        games: 'Matches',
        winRate: 'Win rate',
        installAppBtn: 'Install Offline',
        offlineReady: 'Ready for offline play',
        playerNamesLabel: 'Player names (optional)',
        playerDefault: 'Player',
      },
      rules: {
        titlePrefix: 'Mode Rules:',
        subtitle: 'Quick briefing before dealing tiles',
        setupLabel: 'Setup',
        goalLabel: 'Objective',
        turnLabel: 'On Your Turn',
        guessLabel: 'Guessing',
        sortingTitle: 'Tile Sorting Rule',
        sortingBody:
          'Tiles are automatically sorted left to right from 0 to 9. When two tiles share the same number, BLACK always goes to the left of WHITE. Both 5 tiles are green.',
        startDealBtn: 'Proceed to Secret Deal',
        backBtn: 'Back',
        modeDetails: {
          2: {
            setup: 'Each player receives 5 tiles (A–E). The remaining 10 tiles are not used.',
            goal: "Be the first to correctly guess all 5 of your opponent's tiles (number, color, and position).",
            turn: 'Pick 1 of the 6 open questions (opponent answers honestly) OR guess their full code aloud.',
            guess:
              'Wrong guess ends your turn, but you stay in. If the 1st player guesses right, the 2nd player gets 1 immediate tie-breaker guess.',
          },
          3: {
            setup: 'Each player gets 5 tiles (A–E). The remaining 5 tiles form the hidden central code.',
            goal: 'Correctly deduce all 5 hidden central tiles (number, color, and order).',
            turn: 'Ask 1 of the 6 open questions — the OTHER 2 players answer honestly. Or secretly verify a guess.',
            guess:
              'Only 1 guess per game! Right: say "I got it!", stop taking turns (still answer questions), and finish the round for equal turns (ties share the win). Wrong: eliminated, still answer questions. All eliminated or all 21 cards used = no winner.',
          },
          4: {
            setup: 'Each player gets 4 tiles (A–D). The remaining 4 tiles form the hidden central code.',
            goal: 'Correctly deduce all 4 hidden central tiles (number, color, and order).',
            turn: 'Ask 1 of the 6 open questions — ALL players answer, including you! Or secretly verify a guess.',
            guess:
              'Only 1 guess per game! Right: say "I got it!", stop taking turns (still answer questions), and finish the round for equal turns (ties share the win). Wrong: eliminated, still answer questions. All eliminated or all 21 cards used = no winner.',
          },
        },
      },
      deal: {
        title: 'Secret Deal',
        progressLabel: 'Player',
        passTitle: 'Pass the phone to:',
        passSubtitle: 'Make sure other players cannot see the screen.',
        revealBtn: 'Show My Tiles',
        hideAndNextBtn: 'Hide & Pass to Next Player',
        hideAndStartBtn: 'Hide & Open Question Board',
        yourCodeLabel: 'Your Code (left to right)',
        writePaperHint: 'Copy your numbers and colors onto your paper sheet — the screen clears once hidden.',
        centralNote: 'The remaining tiles are already hidden as the central code.',
        tipsTitle: 'Gameplay Tip',
        tips: [
          'There are 20 tiles: two of each digit 0–9 (one black, one white), except both 5s are green.',
          'If you hold two identical numbers (e.g. two 4s), the black tile ALWAYS sits to the left of the white one.',
          'Green 5 tiles count as NEITHER black nor white for color counts or color sums.',
          'Zero (0) counts as an even number! Remember this for Question #18.',
          'For "Where are X or Y?" cards, the asker picks ONE of the two numbers aloud first.',
          'Cross out your own dealt tiles on your paper tracking grid right away to narrow deductions.',
        ],
        colorLegendBlack: 'Black',
        colorLegendWhite: 'White',
        colorLegendGreen: 'Green (5)',
      },
      play: {
        title: 'Question Board',
        openQuestionsTab: 'Open (6)',
        usedQuestionsTab: 'Used',
        deckRemaining: 'In deck',
        askedCount: 'Asked',
        pickQuestionTitle: 'Use this question?',
        askConfirmBtn: 'Ask Question & Draw Next',
        cancelBtn: 'Cancel',
        chooseNumberNote: 'Asker chooses one of the two numbers aloud!',
        undoLastBtn: 'Undo last',
        noMoreCardsTitle: 'Question Deck Empty',
        noMoreCardsDesc: 'All 21 questions have been played. Reveal the codes to finish the match.',
        noUsedYet: 'No questions asked yet. Tap any card in the Open tab to play it.',
        checkCodeBtn: 'Verify Code',
        finishMatchBtn: 'Reveal Answers',
        peekModalTitle: 'Secret Code Check',
        peekCentralTitle: 'Hidden Central Code',
        peekCentralWarn: 'For the guessing player ONLY! Ensure nobody else can see the screen.',
        peekPlayerTitle: 'Peek at Your Own Code',
        peekPlayerWarn: 'Need a reminder of your tiles? View privately away from opponents.',
        revealSecretBtn: 'Reveal Secret Code',
        hideSecretBtn: 'Hide Code',
        markWonBtn: 'I Got It!',
        markEliminatedBtn: 'Wrong Guess (Out)',
        centralHiddenNote: 'Always hide the code before handing the phone back.',
        playerForgotHint: 'Or privately view a player hand:',
        statusWon: 'Solved',
        statusEliminated: 'Out',
        statusActive: 'Active',
        cardNumberPrefix: '#',
        tapToAskHint: 'Tap a card to view its rule hint and play the question',
        finalRoundTitle: 'Final Round! Finish equal turns',
        finalRoundDesc:
          'Solved and eliminated players stop taking turns, but MUST still answer questions. Multiple correct guesses in this round tie for the win!',
        allEliminatedTitle: 'Game Over — All Players Eliminated',
        allEliminatedDesc:
          'Everyone missed their single guess. By the rules there is no winner — reveal the codes.',
        allFinishedTitle: 'Game Over — All Players Have Guessed',
        allFinishedSingleWinner: 'Winner',
        allFinishedTieWinners: 'Tie! Shared winners',
        noMoreCardsNoWinnerDesc:
          'All 21 question cards are used with no correct guess. By the rules the match ends with no winner.',
        alreadyGuessedNote:
          'This player already used their single guess for this game (they still answer questions).',
        undoGuessStatusBtn: 'Reset mark',
        guessRuleReminder:
          '1 guess per game: if right, announce "I got it!" and finish the round; if wrong, you are out. Either way, keep answering questions.',
        finishConfirmBody:
          'The next screen will reveal all player tiles and the central code for final verification.',
      },
      result: {
        title: 'Code Reveal',
        subtitle: 'Verify paper sheets against the real dealt tiles',
        centralCodeTitle: 'Central Code',
        playerCodeSuffix: '— tiles',
        outcomeWinnerLabel: 'Match Winner',
        outcomeTieLabel: 'Tie — Shared Victory',
        outcomeNoWinnerLabel: 'No Winner',
        recordTitle: 'Log Match Result',
        recordSubtitle: 'Update your win / loss statistics',
        recordWin: 'Victory',
        recordLoss: 'Defeat',
        recordDraw: 'Tie',
        recordedDone: 'Result saved to statistics',
        newGameSameMode: 'New Match (Same Mode)',
        backToMenu: 'Mode Selection',
        questionsUsedSummary: 'Questions played',
      },
      settings: {
        title: 'Settings & Rules',
        tabGeneral: 'Options',
        tabRules: 'Rules',
        tabApp: 'App',
        languageLabel: 'Interface Language / Язык',
        themeLabel: 'Appearance',
        themeDark: 'Dark',
        themeLight: 'Light',
        testFeedbackBtn: 'Test Sound & Haptics',
        soundLabel: 'Sound Effects',
        soundDesc: 'Tactile card clicks and chimes (100% offline)',
        hapticsLabel: 'Haptic Feedback',
        hapticsDesc: 'Subtle vibration on taps and card reveals',
        wakeLockLabel: 'Keep Screen Awake',
        wakeLockDesc: 'Prevent display sleep while playing',
        wakeLockActive: 'Screen wake lock active',
        wakeLockUnsupported: 'Not supported by this browser',
        installTitle: 'Install on Device (PWA)',
        installDesc: 'Add to your Home Screen for full-screen offline tabletop play.',
        installNowBtn: 'Install App',
        installedLabel: 'Installed and running in standalone mode',
        iosInstallTitle: 'Install on iPhone / iPad (Safari)',
        iosInstallSteps: [
          'Tap the Share icon (square with upward arrow) at the bottom of Safari.',
          'Scroll down and tap "Add to Home Screen".',
          'Tap "Add" — the app launches full-screen and works without internet.',
        ],
        chromeHint: 'In Chrome / Edge you can also choose "Install App" from the browser menu.',
        reinstallTitle: 'Reinstall App (Preserve Game)',
        reinstallDesc:
          'Refreshes ONLY this app’s cache & Service Worker. Your active match, settings, and stats remain completely intact.',
        reinstallBtn: 'Reinstall Keeping Game State',
        reinstallConfirmTitle: 'Reinstall application?',
        reinstallConfirmBody:
          'Only Break the Code caches will be refreshed. Your active match and stats are preserved, and other GitHub Pages apps are never touched.',
        reinstallConfirmOk: 'Refresh & Reload',
        reinstallBusy: 'Refreshing cache...',
        isolationNote:
          'Storage and cache are strictly isolated with prefix break_the_code_v1 and relative scope — your other GitHub Pages apps and saves are never affected.',
        resetGameBtn: 'Reset Current Match',
        resetStatsBtn: 'Clear Statistics',
        resetStatsConfirmTitle: 'Clear all statistics?',
        resetStatsConfirmBody: 'All recorded wins, losses, and ties will be reset to zero.',
        resetGameConfirmTitle: 'Reset current match?',
        resetGameConfirmBody: 'Dealt tiles and current question deck progress will be discarded.',
        confirmCancel: 'Cancel',
        confirmProceed: 'Confirm',
        fullRulesSections: [
          {
            heading: '1. The 20 Cipher Tiles',
            body: 'Digits 0 through 9 appear twice each: one Black and one White, except both 5 tiles are Green (green 5s count as neither black nor white).',
          },
          {
            heading: '2. Sorting Order',
            body: 'Tiles are always arranged left to right in ascending order (A–E, or A–D in 4-player mode). If two tiles have the same number, Black always sits to the left of White.',
          },
          {
            heading: '3. Playing a Turn',
            body: '6 of the 21 Question cards lie face-up. On your turn, either pick 1 open question (discard it and reveal a replacement) or attempt to guess the hidden code.',
          },
          {
            heading: '4. 2-Player Mode',
            body: "Deal 5 tiles each (10 unused). Guess your opponent's 5 tiles. Wrong guesses end your turn without elimination. If the starting player wins, the 2nd player gets 1 immediate guess to tie.",
          },
          {
            heading: '5. 3-Player Mode',
            body: 'Deal 5 tiles each and 5 face-down central tiles. The other 2 players answer each question. Only ONE guess per game: write your answer and privately check the central tiles.\n• Right: announce "I got it!" (say nothing else), stop taking turns, but keep answering questions.\n• Wrong: you are out and lose, but keep answering questions.',
          },
          {
            heading: '6. 4-Player Mode',
            body: 'Deal 4 tiles each (A–D) and 4 central tiles. Key twist: ALL players answer every question, including the asker! Guessing and end-of-game rules match 3-player mode.',
          },
          {
            heading: '7. End of Game (3 & 4 Players)',
            body: 'The game ends in one of 3 ways:\n• At least one player guesses the central code AND every player has taken the same number of turns (finish the current round). ALL players who guessed right win (tie if multiple).\n• All players guess wrong and are eliminated — the game ends immediately with no winner.\n• All 21 question cards are used without a correct guess — no winner.',
          },
          {
            heading: '8. Key Question Nuances',
            body: '• Zero (0) is an even number.\n• Green 5s do not count as black or white.\n• On "X or Y" cards, the asker picks ONE digit aloud before anyone answers.\n• If all 21 cards run out without a correct guess, the game ends with no winner.',
          },
        ],
      },
    },
  };

  /* Crisp inline Lucide-compatible SVG icons — 0 external requests */
  var SVG_PATHS = {
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronUp: '<path d="m18 15-6-6-6 6"/>',
    home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    play: '<polygon points="6 3 20 12 6 21 6 3" fill="currentColor"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    helpCircle: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    checkCircle: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    shieldAlert: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
    shieldCheck: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>',
    lightbulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    refreshCw: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    rotateCcw: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    rotateCw: '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    xCircle: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
    minusCircle: '<circle cx="12" cy="12" r="10"/><path d="M8 12h8"/>',
    alertTriangle: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    sliders: '<line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/>',
    bookOpen: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    smartphone: '<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>',
    volume2: '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/>',
    vibrate: '<path d="m2 8 2 2-2 2 2 2-2 2"/><path d="m22 8-2 2 2 2-2 2 2 2"/><rect width="8" height="14" x="8" y="5" rx="1"/>',
    sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/>',
    share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/>',
  };

  function iconSvg(name, size, extraClass) {
    var s = size || 20;
    var cls = 'icon' + (extraClass ? ' ' + extraClass : '');
    return (
      '<svg class="' +
      cls +
      '" width="' +
      s +
      '" height="' +
      s +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (SVG_PATHS[name] || '') +
      '</svg>'
    );
  }

  global.BTC_DATA = {
    POSITION_LABELS: POSITION_LABELS,
    QUESTION_CARDS: QUESTION_CARDS,
    QUESTION_MAP: QUESTION_MAP,
    getQuestionText: getQuestionText,
    getQuestionHint: getQuestionHint,
    TRANSLATIONS: TRANSLATIONS,
    iconSvg: iconSvg,
  };
})(window);
