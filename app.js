/* ==========================================================================
   Взломай код / Break the Code — Pure Vanilla HTML5 / JS Application
   Zero external libraries, zero build step, GitHub Pages (root) ready.
   ========================================================================== */
(function () {
  'use strict';

  var DATA = window.BTC_DATA;
  var QUESTION_CARDS = DATA.QUESTION_CARDS;
  var QUESTION_MAP = DATA.QUESTION_MAP;
  var POSITION_LABELS = DATA.POSITION_LABELS;
  var TRANSLATIONS = DATA.TRANSLATIONS;
  var getQuestionText = DATA.getQuestionText;
  var getQuestionHint = DATA.getQuestionHint;
  var icon = DATA.iconSvg;

  /* ========================================================================
     1. STORAGE (Strictly isolated with break_the_code_v1_ prefix)
     ======================================================================== */
  var KEY_PREFIX = 'break_the_code_v1_';
  var GAME_STATE_KEY = KEY_PREFIX + 'game_state';
  var SETTINGS_KEY = KEY_PREFIX + 'settings';
  var STATS_KEY = KEY_PREFIX + 'stats';

  var DEFAULT_SETTINGS = {
    language: 'ru',
    theme: 'dark',
    soundEnabled: true,
    hapticsEnabled: true,
    keepScreenAwake: true,
  };

  function createDefaultStats() {
    return {
      totalGames: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      byMode: {
        2: {wins: 0, losses: 0, draws: 0},
        3: {wins: 0, losses: 0, draws: 0},
        4: {wins: 0, losses: 0, draws: 0},
      },
      lastPlayedAt: null,
    };
  }

  function loadSettings() {
    try {
      var raw = window.localStorage.getItem(SETTINGS_KEY);
      if (!raw) return Object.assign({}, DEFAULT_SETTINGS);
      var parsed = JSON.parse(raw) || {};
      return {
        language: parsed.language === 'en' ? 'en' : 'ru',
        theme: parsed.theme === 'light' ? 'light' : 'dark',
        soundEnabled:
          typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
        hapticsEnabled:
          typeof parsed.hapticsEnabled === 'boolean'
            ? parsed.hapticsEnabled
            : true,
        keepScreenAwake:
          typeof parsed.keepScreenAwake === 'boolean'
            ? parsed.keepScreenAwake
            : true,
      };
    } catch (_e) {
      return Object.assign({}, DEFAULT_SETTINGS);
    }
  }

  function saveSettings(s) {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
    } catch (_e) {}
  }

  function loadGameState() {
    try {
      var raw = window.localStorage.getItem(GAME_STATE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (
        !parsed ||
        typeof parsed.id !== 'string' ||
        !Array.isArray(parsed.players) ||
        !Array.isArray(parsed.openQuestionIds)
      ) {
        return null;
      }
      return parsed;
    } catch (_e) {
      return null;
    }
  }

  function saveGameState(gs) {
    try {
      if (!gs) {
        window.localStorage.removeItem(GAME_STATE_KEY);
      } else {
        window.localStorage.setItem(GAME_STATE_KEY, JSON.stringify(gs));
      }
    } catch (_e) {}
  }

  function loadStats() {
    try {
      var raw = window.localStorage.getItem(STATS_KEY);
      if (!raw) return createDefaultStats();
      var parsed = JSON.parse(raw) || {};
      var def = createDefaultStats();
      return {
        totalGames: parsed.totalGames || 0,
        wins: parsed.wins || 0,
        losses: parsed.losses || 0,
        draws: parsed.draws || 0,
        byMode: {
          2: (parsed.byMode && parsed.byMode[2]) || def.byMode[2],
          3: (parsed.byMode && parsed.byMode[3]) || def.byMode[3],
          4: (parsed.byMode && parsed.byMode[4]) || def.byMode[4],
        },
        lastPlayedAt: parsed.lastPlayedAt || null,
      };
    } catch (_e) {
      return createDefaultStats();
    }
  }

  function saveStats(st) {
    try {
      window.localStorage.setItem(STATS_KEY, JSON.stringify(st));
    } catch (_e) {}
  }

  function reinstallAppPreservingState() {
    saveGameState(state.gameState);
    saveSettings(state.settings);
    saveStats(state.stats);

    var currentScopeUrl = new URL('./', window.location.href).href;
    var tasks = [];

    if ('serviceWorker' in navigator) {
      tasks.push(
        navigator.serviceWorker
          .getRegistrations()
          .then(function (regs) {
            return Promise.all(
              regs.map(function (reg) {
                if (reg.scope === currentScopeUrl) {
                  return reg.unregister();
                }
                return Promise.resolve();
              }),
            );
          })
          .catch(function () {}),
      );
    }

    if ('caches' in window) {
      var dirPath = window.location.pathname.replace(/\/[^/]*$/, '/');
      tasks.push(
        window.caches
          .keys()
          .then(function (names) {
            return Promise.all(
              names.map(function (name) {
                var isMine =
                  name.indexOf('break-the-code-v1') !== -1 ||
                  name.indexOf('btc-') === 0 ||
                  (name.indexOf('workbox-precache') !== -1 &&
                    name.indexOf(dirPath) !== -1);
                return isMine ? window.caches.delete(name) : Promise.resolve();
              }),
            );
          })
          .catch(function () {}),
      );
    }

    return Promise.all(tasks).then(function () {
      window.location.reload();
    });
  }

  /* ========================================================================
     2. OFFLINE WEB AUDIO + HAPTICS (Android & iOS Taptic) + WAKE LOCK
     ======================================================================== */
  var sharedAudioCtx = null;
  var audioUnlocked = false;
  var iosSwitchLabel = null;
  var wakeLockSentinel = null;

  function getAudioContext() {
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(function () {});
    }
    return sharedAudioCtx;
  }

  function unlockAudioOnFirstGesture() {
    if (audioUnlocked) return;
    function unlock() {
      var ctx = getAudioContext();
      if (ctx) {
        if (ctx.state === 'suspended') {
          ctx.resume().catch(function () {});
        }
        try {
          var buf = ctx.createBuffer(1, 1, 22050);
          var src = ctx.createBufferSource();
          src.buffer = buf;
          src.connect(ctx.destination);
          src.start(0);
        } catch (_e) {}
      }
      audioUnlocked = true;
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('click', unlock);
    }
    window.addEventListener('touchstart', unlock, {passive: true});
    window.addEventListener('pointerdown', unlock, {passive: true});
    window.addEventListener('click', unlock, {passive: true});
  }

  function triggerIOSTaptic() {
    try {
      if (!iosSwitchLabel) {
        var label = document.createElement('label');
        label.setAttribute('aria-hidden', 'true');
        label.style.position = 'fixed';
        label.style.left = '-9999px';
        label.style.top = '-9999px';
        label.style.opacity = '0';
        label.style.pointerEvents = 'none';
        var input = document.createElement('input');
        input.type = 'checkbox';
        input.setAttribute('switch', '');
        input.tabIndex = -1;
        label.appendChild(input);
        document.body.appendChild(label);
        iosSwitchLabel = label;
      }
      iosSwitchLabel.click();
    } catch (_e) {}
  }

  function playSound(type, enabled) {
    if (!enabled) return;
    var ctx = getAudioContext();
    if (!ctx) return;

    try {
      var now = ctx.currentTime;
      if (type === 'tap') {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(640, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.045);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.06);
      } else if (type === 'reveal') {
        [440, 659.25].forEach(function (freq, idx) {
          var o = ctx.createOscillator();
          var g = ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(freq, now + idx * 0.065);
          g.gain.setValueAtTime(0.22, now + idx * 0.065);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.065 + 0.18);
          o.connect(g);
          g.connect(ctx.destination);
          o.start(now + idx * 0.065);
          o.stop(now + idx * 0.065 + 0.19);
        });
      } else if (type === 'hide') {
        var oh = ctx.createOscillator();
        var gh = ctx.createGain();
        oh.type = 'sine';
        oh.frequency.setValueAtTime(480, now);
        oh.frequency.exponentialRampToValueAtTime(240, now + 0.11);
        gh.gain.setValueAtTime(0.18, now);
        gh.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        oh.connect(gh);
        gh.connect(ctx.destination);
        oh.start(now);
        oh.stop(now + 0.13);
      } else if (type === 'pick') {
        [392, 587.33].forEach(function (freq, idx) {
          var o = ctx.createOscillator();
          var g = ctx.createGain();
          o.type = 'triangle';
          o.frequency.setValueAtTime(freq, now + idx * 0.05);
          g.gain.setValueAtTime(0.2, now + idx * 0.05);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.12);
          o.connect(g);
          g.connect(ctx.destination);
          o.start(now + idx * 0.05);
          o.stop(now + idx * 0.05 + 0.13);
        });
      } else if (type === 'undo') {
        [440, 311.13].forEach(function (freq, idx) {
          var o = ctx.createOscillator();
          var g = ctx.createGain();
          o.type = 'triangle';
          o.frequency.setValueAtTime(freq, now + idx * 0.055);
          g.gain.setValueAtTime(0.17, now + idx * 0.055);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.1);
          o.connect(g);
          g.connect(ctx.destination);
          o.start(now + idx * 0.055);
          o.stop(now + idx * 0.055 + 0.11);
        });
      } else if (type === 'success') {
        [523.25, 659.25, 783.99].forEach(function (freq, idx) {
          var o = ctx.createOscillator();
          var g = ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(freq, now + idx * 0.08);
          g.gain.setValueAtTime(0.24, now + idx * 0.08);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.28);
          o.connect(g);
          g.connect(ctx.destination);
          o.start(now + idx * 0.08);
          o.stop(now + idx * 0.08 + 0.3);
        });
      }
    } catch (_e) {}
  }

  function triggerHaptic(pattern, enabled) {
    if (!enabled || typeof navigator === 'undefined') return;
    try {
      if ('vibrate' in navigator && typeof navigator.vibrate === 'function') {
        var ok =
          pattern === 'light'
            ? navigator.vibrate(14)
            : pattern === 'medium'
              ? navigator.vibrate(28)
              : navigator.vibrate([22, 45, 36]);
        if (ok) return;
      }
      triggerIOSTaptic();
    } catch (_e) {
      triggerIOSTaptic();
    }
  }

  function feedback(sound, haptic) {
    playSound(sound, state.settings.soundEnabled);
    triggerHaptic(haptic || 'light', state.settings.hapticsEnabled);
  }

  function syncWakeLock() {
    var supported = typeof navigator !== 'undefined' && 'wakeLock' in navigator;
    state.wakeLockSupported = supported;
    if (!supported) {
      state.wakeLockActive = false;
      return;
    }

    if (state.settings.keepScreenAwake) {
      if (wakeLockSentinel && !wakeLockSentinel.released) return;
      navigator.wakeLock
        .request('screen')
        .then(function (sentinel) {
          wakeLockSentinel = sentinel;
          state.wakeLockActive = true;
          if (state.ui.settingsOpen) render();
        })
        .catch(function () {
          state.wakeLockActive = false;
        });
    } else if (wakeLockSentinel && !wakeLockSentinel.released) {
      wakeLockSentinel
        .release()
        .catch(function () {})
        .finally(function () {
          wakeLockSentinel = null;
          state.wakeLockActive = false;
          if (state.ui.settingsOpen) render();
        });
    }
  }

  /* ========================================================================
     3. GAME LOGIC ALGORITHMS (Official Break the Code Rules)
     ======================================================================== */
  function createFullTileSet() {
    var tiles = [];
    for (var n = 0; n <= 9; n++) {
      if (n === 5) {
        tiles.push({id: '5-green-a', value: 5, color: 'green'});
        tiles.push({id: '5-green-b', value: 5, color: 'green'});
      } else {
        tiles.push({id: n + '-black', value: n, color: 'black'});
        tiles.push({id: n + '-white', value: n, color: 'white'});
      }
    }
    return tiles;
  }

  function shuffleArray(items) {
    var arr = items.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function sortCipherTiles(tiles) {
    var colorRank = {black: 0, green: 1, white: 2};
    return tiles.slice().sort(function (a, b) {
      if (a.value !== b.value) return a.value - b.value;
      return colorRank[a.color] - colorRank[b.color];
    });
  }

  function createNewGameState(playerCount, language, customNames) {
    var tilesPerPlayer = playerCount === 4 ? 4 : 5;
    var shuffledTiles = shuffleArray(createFullTileSet());
    var defaultPrefix = TRANSLATIONS[language].mode.playerDefault;

    var players = [];
    var cursor = 0;
    for (var i = 0; i < playerCount; i++) {
      var hand = sortCipherTiles(
        shuffledTiles.slice(cursor, cursor + tilesPerPlayer),
      );
      cursor += tilesPerPlayer;
      var trimmed =
        customNames && customNames[i] ? String(customNames[i]).trim() : '';
      players.push({
        index: i,
        name: trimmed || defaultPrefix + ' ' + (i + 1),
        tiles: hand,
        status: 'active',
      });
    }

    var centralTiles =
      playerCount === 2
        ? []
        : sortCipherTiles(shuffledTiles.slice(cursor, cursor + tilesPerPlayer));

    var questionIds = QUESTION_CARDS.map(function (q) {
      return q.id;
    });
    var shuffledQuestions = shuffleArray(questionIds);

    return {
      id: 'btc-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
      step: 'rules',
      playerCount: playerCount,
      players: players,
      centralTiles: centralTiles,
      openQuestionIds: shuffledQuestions.slice(0, 6),
      deckQuestionIds: shuffledQuestions.slice(6),
      usedQuestions: [],
      dealPlayerIndex: 0,
      startedAt: Date.now(),
      resultRecorded: false,
      recordedOutcome: null,
    };
  }

  /* ========================================================================
     4. APPLICATION STATE
     ======================================================================== */
  var initialGame = loadGameState();
  var standaloneMode =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;
  var ua = window.navigator.userAgent || '';
  var isIOSDevice =
    (/iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) &&
    !standaloneMode;

  var state = {
    settings: loadSettings(),
    stats: loadStats(),
    gameState: initialGame,
    viewingMenu: !initialGame || initialGame.step === 'mode',
    wakeLockSupported: typeof navigator !== 'undefined' && 'wakeLock' in navigator,
    wakeLockActive: false,
    pwa: {
      deferredPrompt: null,
      isInstalled: standaloneMode,
      isIOS: isIOSDevice,
    },
    ui: {
      showNames: false,
      customNames: ['', '', '', ''],
      confirmDiscard: false,
      dealRevealed: false,
      dealTipIndex: 0,
      boardTab: 'open',
      selectedQuestionId: null,
      showPeekModal: false,
      peekTarget: null, // { kind: 'central' } | { kind: 'player', playerIndex }
      peekRevealed: false,
      checkingPlayerIdx: 0,
      showFinishConfirm: false,
      settingsOpen: false,
      settingsTab: 'general',
      settingsConfirm: null, // 'reinstall' | 'resetGame' | 'clearStats' | null
      reinstalling: false,
    },
  };

  var DEMO_TILES_5 = [
    {id: 'r-2b', value: 2, color: 'black'},
    {id: 'r-4b', value: 4, color: 'black'},
    {id: 'r-4w', value: 4, color: 'white'},
    {id: 'r-5g', value: 5, color: 'green'},
    {id: 'r-9w', value: 9, color: 'white'},
  ];

  var DEMO_TILES_4 = [
    {id: 'r-1w', value: 1, color: 'white'},
    {id: 'r-4b', value: 4, color: 'black'},
    {id: 'r-4w', value: 4, color: 'white'},
    {id: 'r-5g', value: 5, color: 'green'},
  ];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function syncDocumentThemeAndLang() {
    document.documentElement.lang = state.settings.language;
    document.documentElement.dataset.theme = state.settings.theme;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute(
        'content',
        state.settings.theme === 'light' ? '#f2f1e8' : '#181f22',
      );
    }
  }

  function getActiveStep() {
    return state.viewingMenu || !state.gameState
      ? 'mode'
      : state.gameState.step;
  }

  function scrollTopInstant() {
    window.scrollTo(0, 0);
  }

  /* ========================================================================
     5. RENDER HELPERS
     ======================================================================== */
  function renderCipherTile(tile, posLabel, size) {
    var needsUnderline = tile.value === 6 || tile.value === 9;
    var underlineCls =
      tile.color === 'white'
        ? 'cipher-underline--dark'
        : 'cipher-underline--light';
    return (
      '<div class="cipher-tile-wrap cipher-tile-wrap--' +
      size +
      '">' +
      (posLabel
        ? '<span class="cipher-pos">' + escapeHtml(posLabel) + '</span>'
        : '') +
      '<div class="cipher-tile cipher-tile--' +
      tile.color +
      '" aria-label="' +
      escapeHtml((posLabel ? posLabel + ': ' : '') + tile.value + ' (' + tile.color + ')') +
      '">' +
      '<span class="cipher-digit">' +
      tile.value +
      '</span>' +
      (needsUnderline
        ? '<span class="cipher-underline ' + underlineCls + '"></span>'
        : '') +
      '</div></div>'
    );
  }

  function renderTopBar(step) {
    var lang = state.settings.language;
    var t = TRANSLATIONS[lang];
    var leftBtn = '';
    if (step === 'rules') {
      leftBtn =
        '<button type="button" class="icon-btn-ghost" data-action="go-home" aria-label="' +
        escapeHtml(t.rules.backBtn) +
        '">' +
        icon('chevronLeft', 24) +
        '</button>';
    } else if (step !== 'mode') {
      leftBtn =
        '<button type="button" class="icon-btn-ghost" data-action="go-home" aria-label="' +
        escapeHtml(t.result.backToMenu) +
        '">' +
        icon('home', 20) +
        '</button>';
    }

    var title = step === 'mode' ? t.appName : t.stepLabels[step];
    var themeIcon =
      state.settings.theme === 'dark'
        ? icon('sun', 20, 'sun-icon')
        : icon('moon', 20, 'moon-icon');

    return (
      '<header class="topbar">' +
      '<div class="topbar-inner">' +
      '<div class="topbar-left">' +
      leftBtn +
      '</div>' +
      '<div class="topbar-center"><span class="topbar-title">' +
      escapeHtml(title) +
      '</span></div>' +
      '<div class="topbar-actions">' +
      '<button type="button" class="topbar-btn" data-action="toggle-theme" aria-label="' +
      escapeHtml(t.settings.themeLabel) +
      '">' +
      themeIcon +
      '</button>' +
      '<button type="button" class="topbar-btn topbar-lang-btn font-mono-num" data-action="toggle-lang" aria-label="' +
      escapeHtml(t.settings.languageLabel) +
      '">' +
      (lang === 'ru' ? 'RU' : 'EN') +
      '</button>' +
      '<button type="button" class="topbar-btn" data-action="open-settings" aria-label="' +
      escapeHtml(t.settings.title) +
      '">' +
      icon('settings', 20) +
      '</button>' +
      '</div></div></header>'
    );
  }

  /* ---------- STEP 1: MODE SELECT ---------- */
  function renderStepModeSelect() {
    var lang = state.settings.language;
    var t = TRANSLATIONS[lang];
    var stats = state.stats;
    var gs = state.gameState;
    var hasSaved = gs !== null && gs.step !== 'mode';
    var winRate =
      stats.totalGames > 0
        ? Math.round((stats.wins / stats.totalGames) * 100)
        : 0;
    var canPrompt = Boolean(state.pwa.deferredPrompt) && !state.pwa.isInstalled;

    var resumeHtml = '';
    if (hasSaved) {
      var resumeBtns = !state.ui.confirmDiscard
        ? '<button type="button" class="btn btn-primary" style="flex:1" data-action="resume-game">' +
          icon('play', 16) +
          '<span>' +
          escapeHtml(t.mode.resumeBtn) +
          '</span></button>' +
          '<button type="button" class="btn btn-secondary" style="min-width:44px;padding:0 0.75rem" data-action="ask-discard" aria-label="' +
          escapeHtml(t.mode.discardBtn) +
          '">' +
          icon('trash', 16) +
          '</button>'
        : '<button type="button" class="btn btn-danger" style="flex:1;font-size:0.75rem" data-action="confirm-discard">' +
          escapeHtml(t.mode.discardBtn) +
          '</button>' +
          '<button type="button" class="btn btn-secondary" style="flex:1;font-size:0.75rem" data-action="cancel-discard">' +
          escapeHtml(t.settings.confirmCancel) +
          '</button>';

      resumeHtml =
        '<section class="card-tint">' +
        '<div class="resume-row">' +
        '<div class="min-w-0">' +
        '<p class="card-heading">' +
        escapeHtml(t.mode.resumeBannerTitle) +
        '</p>' +
        '<p class="body-xs" style="color:var(--btc-green-tint-text);margin-top:2px">' +
        gs.playerCount +
        ' ' +
        escapeHtml(t.mode.playersUnit) +
        ' · ' +
        escapeHtml(t.stepLabels[gs.step]) +
        ' · ' +
        escapeHtml(t.mode.resumeBannerSub) +
        '</p></div>' +
        '<div class="resume-actions">' +
        resumeBtns +
        '</div></div></section>';
    }

    var modeCardsHtml = [2, 3, 4]
      .map(function (count) {
        var info = t.mode.modes[count];
        return (
          '<button type="button" class="mode-card" data-action="select-mode" data-count="' +
          count +
          '">' +
          '<div class="mode-card-left">' +
          '<div class="mode-count-box">' +
          count +
          '</div>' +
          '<div class="min-w-0">' +
          '<div class="mode-meta-row">' +
          '<span class="mode-title">' +
          escapeHtml(info.title) +
          '</span>' +
          '<span class="mode-meta">' +
          escapeHtml(info.meta) +
          '</span>' +
          '</div>' +
          '<p class="mode-desc">' +
          escapeHtml(info.desc) +
          '</p></div></div>' +
          icon('chevronRight', 20, 'text-faint') +
          '</button>'
        );
      })
      .join('');

    var namesInputsHtml = '';
    if (state.ui.showNames) {
      namesInputsHtml =
        '<div class="names-grid">' +
        [0, 1, 2, 3]
          .map(function (idx) {
            return (
              '<input type="text" class="text-input" maxlength="18" data-name-idx="' +
              idx +
              '" value="' +
              escapeHtml(state.ui.customNames[idx] || '') +
              '" placeholder="' +
              escapeHtml(t.mode.playerDefault + ' ' + (idx + 1)) +
              '" />'
            );
          })
          .join('') +
        '</div>';
    }

    var winRateBlock = '';
    if (stats.totalGames > 0) {
      winRateBlock =
        '<div class="stack-2" style="padding-top:0.5rem;border-top:1px solid var(--btc-border-subtle)">' +
        '<div class="flex-between body-xs text-muted">' +
        '<span>' +
        escapeHtml(t.mode.winRate) +
        '</span>' +
        '<span class="font-mono-num" style="font-weight:700;color:var(--btc-text)">' +
        winRate +
        '%</span></div>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' +
        winRate +
        '%"></div></div>' +
        '<div class="mode-stats-row font-mono-num">' +
        [2, 3, 4]
          .map(function (m) {
            var bm = stats.byMode[m] || {wins: 0, losses: 0};
            return '<div>' + m + 'P: ' + bm.wins + 'W / ' + bm.losses + 'L</div>';
          })
          .join('') +
        '</div></div>';
    }

    var installHtml = '';
    if (!state.pwa.isInstalled && (canPrompt || state.pwa.isIOS)) {
      installHtml =
        '<button type="button" class="install-banner" data-action="trigger-install">' +
        '<div class="flex-row min-w-0" style="gap:0.75rem">' +
        icon('download', 20, 'text-green') +
        '<div class="min-w-0">' +
        '<p class="font-display" style="font-weight:700;font-size:0.875rem">' +
        escapeHtml(t.mode.installAppBtn) +
        '</p>' +
        '<p class="body-xs truncate" style="color:var(--btc-green-tint-text)">' +
        escapeHtml(t.mode.offlineReady) +
        '</p></div></div>' +
        icon('chevronRight', 16, 'text-green') +
        '</button>';
    }

    return (
      '<div class="page page-wide stack-6">' +
      '<section class="card-lg stack-2">' +
      '<h1 class="hero-title">' +
      escapeHtml(t.appName) +
      '</h1>' +
      '<p class="body-sm text-muted" style="max-width:42rem">' +
      escapeHtml(t.mode.selectSubtitle) +
      '</p></section>' +
      resumeHtml +
      '<div class="mode-layout">' +
      '<section class="stack-3">' +
      '<div style="padding:0 0.25rem"><h2 class="section-title">' +
      escapeHtml(t.mode.selectTitle) +
      '</h2></div>' +
      '<div class="stack-3">' +
      modeCardsHtml +
      '</div>' +
      '<div class="accordion">' +
      '<button type="button" class="accordion-trigger" data-action="toggle-names">' +
      '<span class="flex-row">' +
      icon('users', 16, 'text-green') +
      '<span>' +
      escapeHtml(t.mode.playerNamesLabel) +
      '</span></span>' +
      icon(state.ui.showNames ? 'chevronUp' : 'chevronDown', 16, 'text-faint') +
      '</button>' +
      namesInputsHtml +
      '</div></section>' +
      '<aside class="stack-4">' +
      '<div class="card stack-4">' +
      '<div class="stats-header">' +
      '<div class="flex-row">' +
      icon('trophy', 20, 'text-green') +
      '<h2 class="card-heading">' +
      escapeHtml(t.mode.statsTitle) +
      '</h2></div>' +
      '<span class="font-mono-num body-xs text-muted">' +
      stats.totalGames +
      ' ' +
      escapeHtml(t.mode.games.toLowerCase()) +
      '</span></div>' +
      '<div class="stats-grid">' +
      '<div class="stat-box"><div class="stat-value text-green">' +
      stats.wins +
      '</div><div class="stat-label">' +
      escapeHtml(t.mode.wins) +
      '</div></div>' +
      '<div class="stat-box"><div class="stat-value text-danger">' +
      stats.losses +
      '</div><div class="stat-label">' +
      escapeHtml(t.mode.losses) +
      '</div></div>' +
      '<div class="stat-box"><div class="stat-value" style="color:#c9971a">' +
      stats.draws +
      '</div><div class="stat-label">' +
      escapeHtml(t.mode.draws) +
      '</div></div></div>' +
      winRateBlock +
      '</div>' +
      installHtml +
      '</aside></div></div>'
    );
  }

  /* ---------- STEP 2: MODE RULES ---------- */
  function renderStepModeRules() {
    var gs = state.gameState;
    if (!gs) return '';
    var lang = state.settings.language;
    var t = TRANSLATIONS[lang];
    var details = t.rules.modeDetails[gs.playerCount];
    var modeTitle = t.mode.modes[gs.playerCount].title;
    var demoTiles = gs.playerCount === 4 ? DEMO_TILES_4 : DEMO_TILES_5;
    var posLabels = POSITION_LABELS[lang];

    var rows = [
      {ic: 'layers', label: t.rules.setupLabel, text: details.setup},
      {ic: 'target', label: t.rules.goalLabel, text: details.goal},
      {ic: 'helpCircle', label: t.rules.turnLabel, text: details.turn},
      {ic: 'checkCircle', label: t.rules.guessLabel, text: details.guess},
    ];

    return (
      '<div class="page-rules stack-5" style="margin:0 auto">' +
      '<div class="stack-2" style="gap:0.25rem">' +
      '<p class="eyebrow">' +
      escapeHtml(t.rules.titlePrefix) +
      '</p>' +
      '<h1 class="page-title">' +
      escapeHtml(modeTitle) +
      '</h1>' +
      '<p class="body-sm text-muted">' +
      escapeHtml(t.rules.subtitle) +
      '</p></div>' +
      '<div class="rules-grid">' +
      rows
        .map(function (r) {
          return (
            '<div class="card">' +
            '<div class="rule-row-head">' +
            icon(r.ic, 16) +
            '<h2 class="rule-row-title">' +
            escapeHtml(r.label) +
            '</h2></div>' +
            '<p class="body-sm text-secondary">' +
            escapeHtml(r.text) +
            '</p></div>'
          );
        })
        .join('') +
      '</div>' +
      '<section class="card-alt stack-4">' +
      '<div class="stack-2">' +
      '<h2 class="card-heading">' +
      escapeHtml(t.rules.sortingTitle) +
      '</h2>' +
      '<p class="body-xs text-muted">' +
      escapeHtml(t.rules.sortingBody) +
      '</p></div>' +
      '<div class="tiles-grid ' +
      (gs.playerCount === 4
        ? 'tiles-grid-4 tiles-max-sm'
        : 'tiles-grid-5 tiles-max-md') +
      '">' +
      demoTiles
        .map(function (tile, idx) {
          return renderCipherTile(tile, posLabels[idx], 'md');
        })
        .join('') +
      '</div></section>' +
      '<div class="bottom-sticky"><div class="bottom-sticky-inner page-narrow">' +
      '<button type="button" class="btn btn-primary btn-full btn-tall" data-action="start-deal">' +
      '<span>' +
      escapeHtml(t.rules.startDealBtn) +
      '</span>' +
      icon('arrowRight', 20) +
      '</button></div></div></div>'
    );
  }

  /* ---------- STEP 3: SECRET DEAL ---------- */
  function renderStepSecretDeal() {
    var gs = state.gameState;
    if (!gs) return '';
    var lang = state.settings.language;
    var t = TRANSLATIONS[lang];
    var currentPlayer = gs.players[gs.dealPlayerIndex];
    if (!currentPlayer) return '';

    var isLast = gs.dealPlayerIndex >= gs.playerCount - 1;
    var posLabels = POSITION_LABELS[lang];
    var tipIdx = state.ui.dealTipIndex % t.deal.tips.length;

    var stepsHtml = gs.players
      .map(function (p, idx) {
        var cls =
          idx < gs.dealPlayerIndex
            ? 'is-done'
            : idx === gs.dealPlayerIndex
              ? 'is-current'
              : '';
        return '<div class="deal-step-box ' + cls + '">' + (idx + 1) + '</div>';
      })
      .join('');

    var mainCardHtml = '';
    if (!state.ui.dealRevealed) {
      mainCardHtml =
        '<section class="card-lg text-center stack-5">' +
        '<div class="shield-box">' +
        icon('shieldAlert', 32) +
        '</div>' +
        '<div class="stack-2">' +
        '<p class="body-sm text-muted" style="font-weight:500">' +
        escapeHtml(t.deal.passTitle) +
        '</p>' +
        '<p class="font-display" style="font-weight:900;font-size:1.875rem;line-height:1.15">' +
        escapeHtml(currentPlayer.name) +
        '</p>' +
        '<p class="body-sm text-muted" style="max-width:24rem;margin-left:auto;margin-right:auto">' +
        escapeHtml(t.deal.passSubtitle) +
        '</p></div>' +
        '<button type="button" class="btn btn-primary btn-full btn-xl" style="max-width:24rem;margin-left:auto;margin-right:auto" data-action="deal-reveal">' +
        icon('eye', 20) +
        '<span>' +
        escapeHtml(t.deal.revealBtn) +
        '</span></button></section>';
    } else {
      mainCardHtml =
        '<section class="card-lg stack-5" style="border:2px solid var(--btc-green);padding-left:0.75rem;padding-right:0.75rem">' +
        '<div class="text-center stack-2" style="padding:0 0.25rem">' +
        '<p class="font-display text-green" style="font-weight:700;font-size:0.875rem;text-transform:uppercase;letter-spacing:0.05em">' +
        escapeHtml(t.deal.yourCodeLabel) +
        '</p>' +
        '<p class="body-xs text-muted">' +
        escapeHtml(t.deal.writePaperHint) +
        '</p></div>' +
        '<div class="tiles-grid ' +
        (currentPlayer.tiles.length === 4
          ? 'tiles-grid-4 tiles-max-sm'
          : 'tiles-grid-5 tiles-max-lg') +
        '" style="padding:0.5rem 0">' +
        currentPlayer.tiles
          .map(function (tile, idx) {
            return renderCipherTile(tile, posLabels[idx], 'lg');
          })
          .join('') +
        '</div>' +
        '<div class="color-legend">' +
        '<span class="legend-item"><span class="legend-swatch legend-swatch--black"></span>' +
        escapeHtml(t.deal.colorLegendBlack) +
        '</span>' +
        '<span class="legend-item"><span class="legend-swatch legend-swatch--white"></span>' +
        escapeHtml(t.deal.colorLegendWhite) +
        '</span>' +
        '<span class="legend-item"><span class="legend-swatch legend-swatch--green"></span>' +
        escapeHtml(t.deal.colorLegendGreen) +
        '</span></div>' +
        (gs.centralTiles.length > 0
          ? '<p class="text-center body-xs text-faint">' +
            escapeHtml(t.deal.centralNote) +
            '</p>'
          : '') +
        '</section>';
    }

    var stickyHtml = state.ui.dealRevealed
      ? '<div class="bottom-sticky"><div class="bottom-sticky-inner page-narrow">' +
        '<button type="button" class="btn btn-invert btn-full btn-xl" data-action="deal-next">' +
        icon('eyeOff', 20) +
        '<span>' +
        escapeHtml(isLast ? t.deal.hideAndStartBtn : t.deal.hideAndNextBtn) +
        '</span>' +
        icon('arrowRight', 20) +
        '</button></div></div>'
      : '';

    return (
      '<div class="page-deal stack-5" style="margin:0 auto">' +
      '<div class="deal-header">' +
      '<div>' +
      '<p class="eyebrow">' +
      escapeHtml(t.deal.progressLabel) +
      ' ' +
      (gs.dealPlayerIndex + 1) +
      ' / ' +
      gs.playerCount +
      '</p>' +
      '<h1 class="page-title" style="margin-top:2px">' +
      escapeHtml(currentPlayer.name) +
      '</h1></div>' +
      '<div class="deal-steps">' +
      stepsHtml +
      '</div></div>' +
      mainCardHtml +
      '<section class="card-alt tip-card">' +
      '<div class="tip-icon-box">' +
      icon('lightbulb', 20) +
      '</div>' +
      '<div class="min-w-0" style="flex:1">' +
      '<div class="flex-between" style="margin-bottom:0.25rem">' +
      '<span class="font-display text-green" style="font-weight:700;font-size:0.75rem;text-transform:uppercase;letter-spacing:0.05em">' +
      escapeHtml(t.deal.tipsTitle) +
      ' · ' +
      (tipIdx + 1) +
      '/' +
      t.deal.tips.length +
      '</span>' +
      '<button type="button" class="close-btn" style="min-width:36px;min-height:36px;margin:-0.5rem -0.5rem -0.5rem 0" data-action="next-tip" aria-label="Next tip">' +
      icon('refreshCw', 16) +
      '</button></div>' +
      '<p class="body-sm text-secondary">' +
      escapeHtml(t.deal.tips[tipIdx]) +
      '</p></div></section>' +
      stickyHtml +
      '</div>'
    );
  }

  /* ---------- STEP 4: GAME BOARD ---------- */
  function renderStepGameBoard() {
    var gs = state.gameState;
    if (!gs) return '';
    var lang = state.settings.language;
    var t = TRANSLATIONS[lang];
    var hasCentral = gs.centralTiles.length > 0;

    var wonPlayers = hasCentral
      ? gs.players.filter(function (p) {
          return p.status === 'won';
        })
      : [];
    var activePlayers = hasCentral
      ? gs.players.filter(function (p) {
          return p.status === 'active';
        })
      : [];
    var allEliminated =
      hasCentral && activePlayers.length === 0 && wonPlayers.length === 0;
    var allPlayersGuessed =
      hasCentral && activePlayers.length === 0 && wonPlayers.length > 0;
    var isFinalRound =
      hasCentral && wonPlayers.length > 0 && activePlayers.length > 0;
    var allQuestionsUsed =
      gs.openQuestionIds.length === 0 && gs.deckQuestionIds.length === 0;
    var matchEnded = allEliminated || allPlayersGuessed || allQuestionsUsed;

    var gameOverBannerHtml = '';
    if (allEliminated || allPlayersGuessed) {
      var bannerSub = allEliminated
        ? t.play.allEliminatedDesc
        : wonPlayers.length === 1
          ? t.play.allFinishedSingleWinner + ': ' + wonPlayers[0].name
          : t.play.allFinishedTieWinners +
            ': ' +
            wonPlayers
              .map(function (p) {
                return p.name;
              })
              .join(', ');

      gameOverBannerHtml =
        '<section class="' +
        (allEliminated ? 'card-danger-banner' : 'card-green-banner') +
        ' stack-3">' +
        '<div class="flex-row" style="align-items:flex-start;gap:0.625rem">' +
        icon(
          allEliminated ? 'alertTriangle' : 'trophy',
          20,
          allEliminated ? 'text-danger-soft' : 'text-green',
        ) +
        '<div class="min-w-0 stack-2">' +
        '<h2 class="card-heading">' +
        escapeHtml(
          allEliminated ? t.play.allEliminatedTitle : t.play.allFinishedTitle,
        ) +
        '</h2>' +
        '<p class="body-xs text-secondary">' +
        escapeHtml(bannerSub) +
        '</p></div></div>' +
        '<button type="button" class="btn btn-primary btn-full" data-action="finish-now">' +
        icon('flag', 16) +
        '<span>' +
        escapeHtml(t.play.finishMatchBtn) +
        '</span></button></section>';
    }

    var deckBarHtml =
      '<div class="deck-bar">' +
      '<div class="segmented">' +
      '<button type="button" class="segmented-btn ' +
      (state.ui.boardTab === 'open' ? 'is-active' : '') +
      '" data-action="board-tab" data-tab="open">' +
      (lang === 'ru'
        ? 'Открытые (' + gs.openQuestionIds.length + ')'
        : 'Open (' + gs.openQuestionIds.length + ')') +
      '</button>' +
      '<button type="button" class="segmented-btn ' +
      (state.ui.boardTab === 'used' ? 'is-active' : '') +
      '" data-action="board-tab" data-tab="used">' +
      escapeHtml(t.play.usedQuestionsTab) +
      ' (' +
      gs.usedQuestions.length +
      ')</button></div>' +
      '<div class="deck-counters">' +
      '<span class="text-muted">' +
      escapeHtml(t.play.deckRemaining) +
      ': <strong class="font-mono-num" style="color:var(--btc-text)">' +
      gs.deckQuestionIds.length +
      '</strong></span>' +
      '<span style="color:var(--btc-border-strong)">·</span>' +
      '<span class="text-muted">' +
      escapeHtml(t.play.askedCount) +
      ': <strong class="font-mono-num text-green">' +
      gs.usedQuestions.length +
      '</strong><span class="font-mono-num text-faint">/21</span></span>' +
      '</div></div>';

    var tabContentHtml = '';
    if (state.ui.boardTab === 'open') {
      var cardsBlock = '';
      if (gs.openQuestionIds.length > 0) {
        cardsBlock =
          '<div class="questions-grid">' +
          gs.openQuestionIds
            .map(function (qId) {
              var card = QUESTION_MAP[qId];
              if (!card) return '';
              return (
                '<button type="button" class="question-card" data-action="open-question" data-qid="' +
                card.id +
                '">' +
                '<div class="question-card-top">' +
                '<span class="question-num">' +
                escapeHtml(t.play.cardNumberPrefix) +
                card.id +
                '</span>' +
                (card.requiresChoice
                  ? '<span class="question-pick-tag">' +
                    (lang === 'ru' ? 'Выбор' : 'Pick 1') +
                    '</span>'
                  : '') +
                '</div>' +
                '<p class="question-text">' +
                escapeHtml(getQuestionText(card, lang, gs.playerCount)) +
                '</p></button>'
              );
            })
            .join('') +
          '</div>';
      } else {
        var emptyDesc =
          wonPlayers.length > 0
            ? (wonPlayers.length === 1
                ? t.play.allFinishedSingleWinner
                : t.play.allFinishedTieWinners) +
              ': ' +
              wonPlayers
                .map(function (p) {
                  return p.name;
                })
                .join(', ')
            : t.play.noMoreCardsNoWinnerDesc;
        cardsBlock =
          '<div class="card-lg text-center stack-3">' +
          icon('flag', 36, 'text-green') +
          '<h2 class="section-title">' +
          escapeHtml(t.play.noMoreCardsTitle) +
          '</h2>' +
          '<p class="body-sm text-muted" style="max-width:28rem;margin-left:auto;margin-right:auto">' +
          escapeHtml(emptyDesc) +
          '</p>' +
          '<div><button type="button" class="btn btn-primary" data-action="finish-now">' +
          icon('flag', 16) +
          '<span>' +
          escapeHtml(t.play.finishMatchBtn) +
          '</span></button></div></div>';
      }

      var finalRoundHtml = '';
      if (isFinalRound) {
        finalRoundHtml =
          '<section class="card-tint stack-2" style="padding:0.875rem">' +
          '<div class="flex-row text-green">' +
          icon('trophy', 16) +
          '<span class="font-display" style="font-weight:700;font-size:0.8125rem">' +
          escapeHtml(t.play.finalRoundTitle) +
          '</span></div>' +
          '<p class="body-xs text-secondary"><strong>' +
          escapeHtml(t.play.statusWon) +
          ':</strong> ' +
          escapeHtml(
            wonPlayers
              .map(function (p) {
                return p.name;
              })
              .join(', '),
          ) +
          '. ' +
          escapeHtml(t.play.finalRoundDesc) +
          '</p></section>';
      }

      var statusStripHtml = '';
      if (hasCentral) {
        statusStripHtml =
          '<div class="status-strip">' +
          gs.players
            .map(function (p) {
              var stCls =
                p.status === 'won'
                  ? 'text-green'
                  : p.status === 'eliminated'
                    ? 'text-danger line-through'
                    : 'text-muted';
              var stLabel =
                p.status === 'won'
                  ? t.play.statusWon
                  : p.status === 'eliminated'
                    ? t.play.statusEliminated
                    : t.play.statusActive;
              return (
                '<div class="status-item"><span style="font-weight:600">' +
                escapeHtml(p.name) +
                ':</span><span class="' +
                stCls +
                '" style="font-weight:' +
                (p.status === 'active' ? '400' : '700') +
                '">' +
                escapeHtml(stLabel) +
                '</span></div>'
              );
            })
            .join('') +
          '</div>';
      }

      tabContentHtml =
        '<div class="stack-3">' +
        cardsBlock +
        (gs.openQuestionIds.length > 0
          ? '<p class="body-xs text-center text-faint">' +
            escapeHtml(t.play.tapToAskHint) +
            '</p>'
          : '') +
        finalRoundHtml +
        deckBarHtml +
        statusStripHtml +
        '</div>';
    } else {
      var usedListHtml = '';
      if (gs.usedQuestions.length === 0) {
        usedListHtml =
          '<div class="card-alt text-center body-sm text-muted" style="padding:1.5rem">' +
          escapeHtml(t.play.noUsedYet) +
          '</div>';
      } else {
        usedListHtml =
          '<div class="stack-2">' +
          gs.usedQuestions
            .slice()
            .reverse()
            .map(function (entry) {
              var card = QUESTION_MAP[entry.questionId];
              if (!card) return '';
              return (
                '<div class="used-item">' +
                '<div class="min-w-0">' +
                '<span class="font-mono-num body-xs text-green" style="font-weight:700">' +
                escapeHtml(t.play.cardNumberPrefix) +
                card.id +
                '</span>' +
                '<p class="body-sm" style="font-weight:500;margin-top:2px">' +
                escapeHtml(getQuestionText(card, lang, gs.playerCount)) +
                '</p></div>' +
                '<span class="font-mono-num body-xs text-faint">#' +
                entry.turnNumber +
                '</span></div>'
              );
            })
            .join('') +
          '</div>';
      }

      tabContentHtml =
        '<div class="stack-3">' +
        deckBarHtml +
        (gs.usedQuestions.length > 0
          ? '<div style="display:flex;justify-content:flex-end">' +
            '<button type="button" class="btn btn-secondary" style="font-size:0.75rem" data-action="undo-question">' +
            icon('rotateCcw', 16, 'text-green') +
            '<span>' +
            escapeHtml(t.play.undoLastBtn) +
            '</span></button></div>'
          : '') +
        usedListHtml +
        '</div>';
    }

    return (
      '<div class="page-board stack-3" style="margin:0 auto">' +
      gameOverBannerHtml +
      tabContentHtml +
      '<div class="bottom-sticky"><div class="board-cta-grid">' +
      '<button type="button" class="btn btn-secondary" style="min-height:52px" data-action="open-peek">' +
      icon('lock', 16, 'text-green') +
      '<span class="truncate">' +
      escapeHtml(t.play.checkCodeBtn) +
      '</span></button>' +
      '<button type="button" class="btn btn-primary" style="min-height:52px" data-action="' +
      (matchEnded ? 'finish-now' : 'ask-finish') +
      '">' +
      icon('flag', 16) +
      '<span class="truncate">' +
      escapeHtml(t.play.finishMatchBtn) +
      '</span></button></div></div></div>'
    );
  }

  /* ---------- STEP 5: RESULT ---------- */
  function renderStepResult() {
    var gs = state.gameState;
    if (!gs) return '';
    var lang = state.settings.language;
    var t = TRANSLATIONS[lang];
    var posLabels = POSITION_LABELS[lang];
    var hasCentral = gs.centralTiles.length > 0;
    var wonPlayers = hasCentral
      ? gs.players.filter(function (p) {
          return p.status === 'won';
        })
      : [];
    var allEliminated =
      hasCentral &&
      gs.players.every(function (p) {
        return p.status === 'eliminated';
      });
    var deckEmptyNoWinner =
      hasCentral &&
      wonPlayers.length === 0 &&
      gs.openQuestionIds.length === 0 &&
      gs.deckQuestionIds.length === 0;
    var showOutcome =
      hasCentral && (wonPlayers.length > 0 || allEliminated || deckEmptyNoWinner);

    var outcomeHtml = '';
    if (showOutcome) {
      var label =
        wonPlayers.length === 1
          ? t.result.outcomeWinnerLabel
          : wonPlayers.length > 1
            ? t.result.outcomeTieLabel
            : t.result.outcomeNoWinnerLabel;
      var body =
        wonPlayers.length > 0
          ? wonPlayers
              .map(function (p) {
                return p.name;
              })
              .join(' · ')
          : allEliminated
            ? t.play.allEliminatedDesc
            : t.play.noMoreCardsNoWinnerDesc;
      outcomeHtml =
        '<section class="' +
        (wonPlayers.length > 0 ? 'card-green-banner' : 'card-danger-banner') +
        ' flex-row" style="gap:0.75rem">' +
        icon(
          wonPlayers.length > 0 ? 'trophy' : 'xCircle',
          20,
          wonPlayers.length > 0 ? 'text-green' : 'text-danger-soft',
        ) +
        '<div class="min-w-0">' +
        '<p class="body-xs text-muted" style="font-weight:700;text-transform:uppercase;letter-spacing:0.05em">' +
        escapeHtml(label) +
        '</p>' +
        '<p class="card-heading" style="margin-top:2px">' +
        escapeHtml(body) +
        '</p></div></section>';
    }

    var centralHtml = '';
    if (hasCentral) {
      centralHtml =
        '<section class="card-tint-strong stack-3">' +
        '<h2 class="card-heading text-green text-center" style="text-transform:uppercase;letter-spacing:0.05em">' +
        escapeHtml(t.result.centralCodeTitle) +
        '</h2>' +
        '<div class="tiles-grid ' +
        (gs.centralTiles.length === 4
          ? 'tiles-grid-4 tiles-max-sm'
          : 'tiles-grid-5 tiles-max-md') +
        '">' +
        gs.centralTiles
          .map(function (tile, idx) {
            return renderCipherTile(tile, posLabels[idx], 'md');
          })
          .join('') +
        '</div></section>';
    }

    var handsHtml =
      '<div class="result-hands-grid">' +
      gs.players
        .map(function (p) {
          var badge =
            p.status !== 'active'
              ? '<span class="body-xs ' +
                (p.status === 'won' ? 'text-green' : 'text-danger') +
                '" style="font-weight:700">' +
                escapeHtml(
                  p.status === 'won'
                    ? t.play.statusWon
                    : t.play.statusEliminated,
                ) +
                '</span>'
              : '';
          return (
            '<section class="card stack-3" style="padding:1rem 0.75rem">' +
            '<div class="flex-between" style="padding:0 2px">' +
            '<h3 class="card-heading truncate">' +
            escapeHtml(p.name) +
            '</h3>' +
            badge +
            '</div>' +
            '<div class="tiles-grid ' +
            (p.tiles.length === 4 ? 'tiles-grid-4' : 'tiles-grid-5') +
            '">' +
            p.tiles
              .map(function (tile, idx) {
                return renderCipherTile(tile, posLabels[idx], 'sm');
              })
              .join('') +
            '</div></section>'
          );
        })
        .join('') +
      '</div>';

    var recordHtml = !gs.resultRecorded
      ? '<div class="outcome-grid">' +
        '<button type="button" class="outcome-btn outcome-btn--win" data-action="record-outcome" data-outcome="win">' +
        icon('trophy', 16) +
        '<span>' +
        escapeHtml(t.result.recordWin) +
        '</span></button>' +
        '<button type="button" class="outcome-btn outcome-btn--loss" data-action="record-outcome" data-outcome="loss">' +
        icon('xCircle', 16) +
        '<span>' +
        escapeHtml(t.result.recordLoss) +
        '</span></button>' +
        '<button type="button" class="outcome-btn outcome-btn--draw" data-action="record-outcome" data-outcome="draw">' +
        icon('minusCircle', 16) +
        '<span>' +
        escapeHtml(t.result.recordDraw) +
        '</span></button></div>'
      : '<div class="card-tint flex-row body-sm" style="padding:0.75rem 1rem;color:var(--btc-green-tint-text);font-weight:600">' +
        icon('checkCircle', 20) +
        '<span>' +
        escapeHtml(
          t.result.recordedDone +
            ' (' +
            (gs.recordedOutcome === 'win'
              ? t.result.recordWin
              : gs.recordedOutcome === 'loss'
                ? t.result.recordLoss
                : t.result.recordDraw) +
            ')',
        ) +
        '</span></div>';

    return (
      '<div class="page-result stack-5" style="margin:0 auto">' +
      '<div class="resume-row" style="padding:0 0.25rem">' +
      '<div>' +
      '<h1 class="page-title">' +
      escapeHtml(t.result.title) +
      '</h1>' +
      '<p class="body-sm text-muted" style="margin-top:2px">' +
      escapeHtml(t.result.subtitle) +
      '</p></div>' +
      '<span class="font-mono-num body-xs text-faint">' +
      escapeHtml(t.result.questionsUsedSummary) +
      ': ' +
      gs.usedQuestions.length +
      '/21</span></div>' +
      outcomeHtml +
      centralHtml +
      handsHtml +
      '<section class="card stack-3">' +
      '<div><h2 class="card-heading">' +
      escapeHtml(t.result.recordTitle) +
      '</h2><p class="body-xs text-muted">' +
      escapeHtml(t.result.recordSubtitle) +
      '</p></div>' +
      recordHtml +
      '</section>' +
      '<div class="result-cta-grid">' +
      '<button type="button" class="btn btn-primary btn-tall" data-action="new-same-mode">' +
      icon('rotateCw', 20) +
      '<span>' +
      escapeHtml(t.result.newGameSameMode) +
      '</span></button>' +
      '<button type="button" class="btn btn-secondary btn-tall" data-action="back-to-menu">' +
      icon('home', 20) +
      '<span>' +
      escapeHtml(t.result.backToMenu) +
      '</span></button></div></div>'
    );
  }

  /* ---------- MODALS ---------- */
  function renderModals() {
    var html = '';
    var lang = state.settings.language;
    var t = TRANSLATIONS[lang];
    var gs = state.gameState;
    var posLabels = POSITION_LABELS[lang];

    // 1. Question Detail Sheet
    if (gs && state.ui.selectedQuestionId !== null) {
      var qCard = QUESTION_MAP[state.ui.selectedQuestionId];
      if (qCard) {
        html +=
          '<div class="modal-backdrop" data-action="close-question">' +
          '<div class="modal-sheet stack-4" data-stop="1">' +
          '<div class="sheet-handle"></div>' +
          '<div class="modal-head">' +
          '<span class="font-mono-num text-green" style="font-weight:700;font-size:0.875rem">' +
          escapeHtml(t.play.cardNumberPrefix) +
          qCard.id +
          ' · ' +
          escapeHtml(t.play.pickQuestionTitle) +
          '</span>' +
          '<button type="button" class="close-btn" data-action="close-question" aria-label="' +
          escapeHtml(t.play.cancelBtn) +
          '">' +
          icon('x', 20) +
          '</button></div>' +
          '<div class="question-preview-box"><p class="question-preview-text">' +
          escapeHtml(getQuestionText(qCard, lang, gs.playerCount)) +
          '</p></div>' +
          (qCard.requiresChoice
            ? '<p class="body-xs text-warn" style="font-weight:600">' +
              escapeHtml(t.play.chooseNumberNote) +
              '</p>'
            : '') +
          '<div class="hint-box">' +
          icon('helpCircle', 16, 'text-green') +
          '<p class="body-xs text-secondary">' +
          escapeHtml(getQuestionHint(qCard, lang, gs.playerCount)) +
          '</p></div>' +
          '<div class="stack-2">' +
          '<button type="button" class="btn btn-primary btn-full" style="min-height:52px" data-action="confirm-ask">' +
          icon('check', 20) +
          '<span>' +
          escapeHtml(t.play.askConfirmBtn) +
          '</span></button>' +
          '<button type="button" class="btn btn-ghost btn-full" data-action="close-question">' +
          escapeHtml(t.play.cancelBtn) +
          '</button></div></div></div>';
      }
    }

    // 2. Secret Peek / Code Check Modal
    if (gs && state.ui.showPeekModal) {
      var hasCentral = gs.centralTiles.length > 0;
      var target = state.ui.peekTarget;
      var checkPlayer = gs.players[state.ui.checkingPlayerIdx] || gs.players[0];

      var peekBodyHtml = '';
      if (target) {
        if (!state.ui.peekRevealed) {
          peekBodyHtml =
            '<div class="peek-box text-center stack-3" style="padding:1.25rem 0.875rem">' +
            '<p class="body-sm text-warn" style="font-weight:600">' +
            escapeHtml(
              target.kind === 'central'
                ? t.play.peekCentralWarn
                : t.play.peekPlayerWarn,
            ) +
            '</p>' +
            '<button type="button" class="btn btn-primary btn-full" style="min-height:50px" data-action="peek-reveal">' +
            icon('eye', 16) +
            '<span>' +
            escapeHtml(t.play.revealSecretBtn) +
            '</span></button></div>';
        } else {
          var tiles =
            target.kind === 'central'
              ? gs.centralTiles
              : gs.players[target.playerIndex].tiles;

          var centralCheckBlock = '';
          if (target.kind === 'central' && checkPlayer) {
            var chips = gs.players
              .map(function (p) {
                var suf =
                  p.status === 'won'
                    ? ' ✓'
                    : p.status === 'eliminated'
                      ? ' ✕'
                      : '';
                return (
                  '<button type="button" class="player-chip ' +
                  (state.ui.checkingPlayerIdx === p.index ? 'is-selected' : '') +
                  '" data-action="select-check-player" data-idx="' +
                  p.index +
                  '">' +
                  escapeHtml(p.name) +
                  suf +
                  '</button>'
                );
              })
              .join('');

            var guessControls =
              checkPlayer.status === 'active'
                ? '<p class="body-xs text-muted" style="font-size:11px">' +
                  escapeHtml(t.play.guessRuleReminder) +
                  '</p>' +
                  '<div class="grid-2">' +
                  '<button type="button" class="btn btn-primary" style="font-size:0.8125rem" data-action="mark-guess" data-status="won">' +
                  escapeHtml(t.play.markWonBtn) +
                  '</button>' +
                  '<button type="button" class="btn btn-danger" style="font-size:0.8125rem" data-action="mark-guess" data-status="eliminated">' +
                  escapeHtml(t.play.markEliminatedBtn) +
                  '</button></div>'
                : '<div class="card stack-2" style="padding:0.75rem">' +
                  '<p class="body-xs text-secondary">' +
                  escapeHtml(t.play.alreadyGuessedNote) +
                  '</p>' +
                  '<button type="button" class="body-xs text-green" style="font-weight:600;text-decoration:underline;text-align:left" data-action="reset-player-guess" data-idx="' +
                  checkPlayer.index +
                  '">' +
                  escapeHtml(t.play.undoGuessStatusBtn) +
                  '</button></div>';

            centralCheckBlock =
              '<div class="stack-2" style="padding-top:0.625rem;border-top:1px solid var(--btc-border-subtle)">' +
              '<div class="flex-wrap">' +
              chips +
              '</div>' +
              guessControls +
              '</div>';
          }

          peekBodyHtml =
            '<div class="peek-box stack-4">' +
            '<div class="tiles-grid ' +
            (tiles.length === 4 ? 'tiles-grid-4' : 'tiles-grid-5') +
            '">' +
            tiles
              .map(function (tile, idx) {
                return renderCipherTile(tile, posLabels[idx], 'md');
              })
              .join('') +
            '</div>' +
            centralCheckBlock +
            '<button type="button" class="btn btn-invert btn-full" style="min-height:46px" data-action="peek-hide">' +
            icon('eyeOff', 16) +
            '<span>' +
            escapeHtml(t.play.hideSecretBtn) +
            '</span></button></div>';
        }
      }

      html +=
        '<div class="modal-backdrop" data-action="close-peek">' +
        '<div class="modal-sheet modal-sheet--peek stack-4" data-stop="1">' +
        '<div class="sheet-handle"></div>' +
        '<div class="modal-head">' +
        '<div class="flex-row">' +
        icon('shieldCheck', 20, 'text-green') +
        '<h2 class="section-title">' +
        escapeHtml(t.play.peekModalTitle) +
        '</h2></div>' +
        '<button type="button" class="close-btn" data-action="close-peek" aria-label="' +
        escapeHtml(t.play.cancelBtn) +
        '">' +
        icon('x', 20) +
        '</button></div>' +
        '<div class="stack-2">' +
        (hasCentral
          ? '<button type="button" class="peek-target-btn peek-central-btn ' +
            (target && target.kind === 'central' ? 'is-selected' : '') +
            '" data-action="peek-target-central"><span>' +
            escapeHtml(t.play.peekCentralTitle) +
            '</span>' +
            icon('lock', 16, 'text-green') +
            '</button>'
          : '') +
        '<p class="body-xs text-faint" style="padding-top:0.25rem">' +
        escapeHtml(t.play.playerForgotHint) +
        '</p>' +
        '<div class="grid-2">' +
        gs.players
          .map(function (p) {
            var isSel =
              target &&
              target.kind === 'player' &&
              target.playerIndex === p.index;
            return (
              '<button type="button" class="peek-target-btn ' +
              (isSel ? 'is-selected' : '') +
              '" data-action="peek-target-player" data-idx="' +
              p.index +
              '">' +
              escapeHtml(p.name) +
              '</button>'
            );
          })
          .join('') +
        '</div></div>' +
        peekBodyHtml +
        '<p class="body-xs text-center text-faint">' +
        escapeHtml(t.play.centralHiddenNote) +
        '</p></div></div>';
    }

    // 3. Finish Match Confirm Dialog
    if (gs && state.ui.showFinishConfirm) {
      html +=
        '<div class="modal-backdrop modal-backdrop--center" data-action="cancel-finish">' +
        '<div class="modal-dialog stack-4" data-stop="1">' +
        '<h3 class="section-title">' +
        escapeHtml(t.play.finishMatchBtn) +
        '?</h3>' +
        '<p class="body-sm text-muted">' +
        escapeHtml(t.play.finishConfirmBody) +
        '</p>' +
        '<div class="grid-2-gap">' +
        '<button type="button" class="btn btn-inset" style="min-height:46px" data-action="cancel-finish">' +
        escapeHtml(t.play.cancelBtn) +
        '</button>' +
        '<button type="button" class="btn btn-primary" style="min-height:46px" data-action="finish-now">' +
        escapeHtml(t.settings.confirmProceed) +
        '</button></div></div></div>';
    }

    // 4. Settings Modal
    if (state.ui.settingsOpen) {
      html += renderSettingsModal();
    }

    return html;
  }

  function renderToggleRow(action, icName, title, desc, checked) {
    return (
      '<button type="button" role="switch" aria-checked="' +
      (checked ? 'true' : 'false') +
      '" class="toggle-row" data-action="' +
      action +
      '">' +
      '<div class="flex-row min-w-0" style="align-items:flex-start;gap:0.75rem">' +
      '<div style="margin-top:2px">' +
      icon(icName, 20, 'text-green') +
      '</div>' +
      '<div class="min-w-0">' +
      '<p class="font-display" style="font-weight:700;font-size:0.875rem">' +
      escapeHtml(title) +
      '</p>' +
      '<p class="body-xs text-muted" style="margin-top:2px">' +
      escapeHtml(desc) +
      '</p></div></div>' +
      '<span class="switch-track ' +
      (checked ? 'is-on' : '') +
      '"><span class="switch-thumb"></span></span></button>'
    );
  }

  function renderSettingsModal() {
    var lang = state.settings.language;
    var s = state.settings;
    var t = TRANSLATIONS[lang].settings;
    var tab = state.ui.settingsTab;
    var canPrompt = Boolean(state.pwa.deferredPrompt) && !state.pwa.isInstalled;

    var tabContent = '';
    if (tab === 'general') {
      var wakeDesc = !state.wakeLockSupported
        ? t.wakeLockUnsupported
        : s.keepScreenAwake && state.wakeLockActive
          ? t.wakeLockDesc + ' · ' + t.wakeLockActive
          : t.wakeLockDesc;

      tabContent =
        '<div class="stack-3">' +
        '<div class="card flex-between">' +
        '<span class="font-display" style="font-weight:700;font-size:0.875rem">' +
        escapeHtml(t.themeLabel) +
        '</span>' +
        '<div class="segmented" style="flex-shrink:0">' +
        '<button type="button" class="segmented-btn ' +
        (s.theme === 'dark' ? 'is-active' : '') +
        '" style="min-height:38px;font-size:0.75rem" data-action="set-theme" data-val="dark">' +
        icon('moon', 14) +
        '<span>' +
        escapeHtml(t.themeDark) +
        '</span></button>' +
        '<button type="button" class="segmented-btn ' +
        (s.theme === 'light' ? 'is-active' : '') +
        '" style="min-height:38px;font-size:0.75rem" data-action="set-theme" data-val="light">' +
        icon('sun', 14) +
        '<span>' +
        escapeHtml(t.themeLight) +
        '</span></button></div></div>' +
        '<div class="card flex-between">' +
        '<span class="font-display" style="font-weight:700;font-size:0.875rem">' +
        escapeHtml(t.languageLabel) +
        '</span>' +
        '<div class="segmented" style="flex-shrink:0">' +
        ['ru', 'en']
          .map(function (code) {
            return (
              '<button type="button" class="segmented-btn font-mono-num ' +
              (s.language === code ? 'is-active' : '') +
              '" style="min-height:38px;min-width:50px;font-size:0.75rem;text-transform:uppercase" data-action="set-lang" data-val="' +
              code +
              '">' +
              code +
              '</button>'
            );
          })
          .join('') +
        '</div></div>' +
        renderToggleRow(
          'toggle-sound',
          'volume2',
          t.soundLabel,
          t.soundDesc,
          s.soundEnabled,
        ) +
        renderToggleRow(
          'toggle-haptics',
          'vibrate',
          t.hapticsLabel,
          t.hapticsDesc,
          s.hapticsEnabled,
        ) +
        '<button type="button" class="btn btn-tint btn-full" style="min-height:46px" data-action="test-feedback">' +
        icon('sparkles', 16) +
        '<span>' +
        escapeHtml(t.testFeedbackBtn) +
        '</span></button>' +
        renderToggleRow(
          'toggle-wakelock',
          'sun',
          t.wakeLockLabel,
          wakeDesc,
          s.keepScreenAwake,
        ) +
        '</div>';
    } else if (tab === 'rules') {
      tabContent =
        '<div class="stack-3">' +
        t.fullRulesSections
          .map(function (sec) {
            return (
              '<section class="card stack-2">' +
              '<h3 class="font-display text-green" style="font-weight:700;font-size:0.875rem">' +
              escapeHtml(sec.heading) +
              '</h3>' +
              '<p class="body-sm text-secondary pre-line">' +
              escapeHtml(sec.body) +
              '</p></section>'
            );
          })
          .join('') +
        '</div>';
    } else {
      var installControl = state.pwa.isInstalled
        ? '<div class="card-tint flex-row body-xs" style="padding:0.625rem 0.875rem;color:var(--btc-green-tint-text);font-weight:600">' +
          icon('checkCircle', 16) +
          '<span>' +
          escapeHtml(t.installedLabel) +
          '</span></div>'
        : canPrompt
          ? '<button type="button" class="btn btn-primary btn-full" style="min-height:48px" data-action="install-now">' +
            icon('download', 16) +
            '<span>' +
            escapeHtml(t.installNowBtn) +
            '</span></button>'
          : '<div class="peek-box stack-2">' +
            '<div class="flex-row text-green font-display" style="font-weight:700;font-size:0.75rem">' +
            icon('share', 16) +
            '<span>' +
            escapeHtml(t.iosInstallTitle) +
            '</span></div>' +
            '<ol class="body-xs text-secondary stack-2" style="padding-left:1.25rem">' +
            t.iosInstallSteps
              .map(function (st) {
                return '<li>' + escapeHtml(st) + '</li>';
              })
              .join('') +
            '</ol>' +
            (!state.pwa.isIOS
              ? '<p class="text-faint" style="font-size:11px;padding-top:0.25rem">' +
                escapeHtml(t.chromeHint) +
                '</p>'
              : '') +
            '</div>';

      tabContent =
        '<div class="stack-4">' +
        '<section class="card stack-3">' +
        '<div class="flex-row" style="align-items:flex-start;gap:0.75rem">' +
        icon('download', 20, 'text-green') +
        '<div class="stack-2" style="gap:0.25rem">' +
        '<h3 class="font-display" style="font-weight:700;font-size:0.875rem">' +
        escapeHtml(t.installTitle) +
        '</h3>' +
        '<p class="body-xs text-muted">' +
        escapeHtml(t.installDesc) +
        '</p></div></div>' +
        installControl +
        '</section>' +
        '<section class="card stack-3">' +
        '<div class="flex-row" style="align-items:flex-start;gap:0.75rem">' +
        icon('refreshCw', 20, 'text-green') +
        '<div class="stack-2" style="gap:0.25rem">' +
        '<h3 class="font-display" style="font-weight:700;font-size:0.875rem">' +
        escapeHtml(t.reinstallTitle) +
        '</h3>' +
        '<p class="body-xs text-muted">' +
        escapeHtml(t.reinstallDesc) +
        '</p></div></div>' +
        '<button type="button" class="btn btn-inset btn-full" style="min-height:48px;border-color:var(--btc-border-strong);font-family:Rubik,Manrope,sans-serif;font-weight:700" data-action="ask-settings-confirm" data-kind="reinstall"' +
        (state.ui.reinstalling ? ' disabled' : '') +
        '>' +
        icon(
          'refreshCw',
          16,
          'text-green' + (state.ui.reinstalling ? ' spin' : ''),
        ) +
        '<span>' +
        escapeHtml(state.ui.reinstalling ? t.reinstallBusy : t.reinstallBtn) +
        '</span></button>' +
        '<div class="flex-row text-faint" style="align-items:flex-start;font-size:11px;line-height:1.45;padding-top:0.25rem">' +
        icon('shield', 16, 'text-green') +
        '<span>' +
        escapeHtml(t.isolationNote) +
        '</span></div></section>' +
        '<div class="reset-grid" style="display:grid;gap:0.625rem">' +
        (state.gameState
          ? '<button type="button" class="btn btn-danger-soft" style="min-height:46px" data-action="ask-settings-confirm" data-kind="resetGame">' +
            icon('trash', 16) +
            '<span>' +
            escapeHtml(t.resetGameBtn) +
            '</span></button>'
          : '') +
        '<button type="button" class="btn btn-danger-soft" style="min-height:46px" data-action="ask-settings-confirm" data-kind="clearStats">' +
        icon('trash', 16) +
        '<span>' +
        escapeHtml(t.resetStatsBtn) +
        '</span></button></div></div>';
    }

    var confirmDialog = '';
    var act = state.ui.settingsConfirm;
    if (act) {
      var cTitle =
        act === 'reinstall'
          ? t.reinstallConfirmTitle
          : act === 'resetGame'
            ? t.resetGameConfirmTitle
            : t.resetStatsConfirmTitle;
      var cBody =
        act === 'reinstall'
          ? t.reinstallConfirmBody
          : act === 'resetGame'
            ? t.resetGameConfirmBody
            : t.resetStatsConfirmBody;
      var cBtn =
        act === 'reinstall'
          ? state.ui.reinstalling
            ? t.reinstallBusy
            : t.reinstallConfirmOk
          : t.confirmProceed;
      confirmDialog =
        '<div class="modal-backdrop modal-backdrop--center" data-action="cancel-settings-confirm">' +
        '<div class="modal-dialog stack-4" data-stop="1">' +
        '<h3 class="section-title">' +
        escapeHtml(cTitle) +
        '</h3>' +
        '<p class="body-sm text-muted">' +
        escapeHtml(cBody) +
        '</p>' +
        '<div class="grid-2-gap">' +
        '<button type="button" class="btn btn-inset" style="min-height:46px" data-action="cancel-settings-confirm"' +
        (state.ui.reinstalling ? ' disabled' : '') +
        '>' +
        escapeHtml(t.confirmCancel) +
        '</button>' +
        '<button type="button" class="btn ' +
        (act === 'reinstall' ? 'btn-primary' : 'btn-danger') +
        '" style="min-height:46px" data-action="proceed-settings-confirm"' +
        (state.ui.reinstalling ? ' disabled' : '') +
        '>' +
        escapeHtml(cBtn) +
        '</button></div></div></div>';
    }

    var tabs = [
      {id: 'general', label: t.tabGeneral, ic: 'sliders'},
      {id: 'rules', label: t.tabRules, ic: 'bookOpen'},
      {id: 'app', label: t.tabApp, ic: 'smartphone'},
    ];

    return (
      '<div class="modal-backdrop" data-action="close-settings">' +
      '<div class="modal-sheet modal-sheet--settings" data-stop="1">' +
      '<div class="settings-head">' +
      '<div class="sheet-handle"></div>' +
      '<div class="modal-head">' +
      '<h2 class="section-title">' +
      escapeHtml(t.title) +
      '</h2>' +
      '<button type="button" class="close-btn" data-action="close-settings" aria-label="Close">' +
      icon('x', 20) +
      '</button></div>' +
      '<div class="segmented segmented-3" style="margin-top:0.75rem">' +
      tabs
        .map(function (tb) {
          return (
            '<button type="button" class="segmented-btn ' +
            (tab === tb.id ? 'is-active' : '') +
            '" data-action="settings-tab" data-tab="' +
            tb.id +
            '">' +
            icon(tb.ic, 16) +
            '<span class="truncate">' +
            escapeHtml(tb.label) +
            '</span></button>'
          );
        })
        .join('') +
      '</div></div>' +
      '<div class="settings-body">' +
      tabContent +
      '</div></div>' +
      confirmDialog +
      '</div>'
    );
  }

  /* ========================================================================
     6. MAIN RENDER & EVENT DELEGATION
     ======================================================================== */
  var appRoot = document.getElementById('app');

  function render() {
    syncDocumentThemeAndLang();
    var step = getActiveStep();
    var mainHtml = '';
    if (step === 'mode') mainHtml = renderStepModeSelect();
    else if (step === 'rules') mainHtml = renderStepModeRules();
    else if (step === 'deal') mainHtml = renderStepSecretDeal();
    else if (step === 'play') mainHtml = renderStepGameBoard();
    else if (step === 'result') mainHtml = renderStepResult();

    appRoot.innerHTML =
      renderTopBar(step) +
      '<main class="app-main">' +
      mainHtml +
      '</main>' +
      renderModals();
  }

  // Handle text inputs without re-rendering so mobile keyboard stays open
  appRoot.addEventListener('input', function (e) {
    var input = e.target;
    if (input && input.hasAttribute('data-name-idx')) {
      var idx = Number(input.getAttribute('data-name-idx'));
      state.ui.customNames[idx] = input.value;
    }
  });

  appRoot.addEventListener('click', function (e) {
    var target = e.target;
    var actionEl = target.closest ? target.closest('[data-action]') : null;
    if (!actionEl) return;

    // If click happened inside a modal content card marked data-stop="1",
    // ignore clicks that bubbled up to the backdrop's close action.
    var stopEl = target.closest ? target.closest('[data-stop="1"]') : null;
    if (stopEl && !stopEl.contains(actionEl)) {
      return;
    }

    var action = actionEl.getAttribute('data-action');
    handleAction(action, actionEl);
  });

  function updateSettings(patch) {
    var nextSound =
      typeof patch.soundEnabled === 'boolean'
        ? patch.soundEnabled
        : state.settings.soundEnabled;
    var nextHaptics =
      typeof patch.hapticsEnabled === 'boolean'
        ? patch.hapticsEnabled
        : state.settings.hapticsEnabled;
    playSound('tap', nextSound);
    triggerHaptic('light', nextHaptics);
    state.settings = Object.assign({}, state.settings, patch);
    saveSettings(state.settings);
    syncWakeLock();
    render();
  }

  function handleAction(action, el) {
    var gs = state.gameState;

    switch (action) {
      case 'toggle-theme':
        feedback('tap', 'medium');
        state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
        saveSettings(state.settings);
        render();
        break;

      case 'toggle-lang':
        feedback('tap', 'light');
        state.settings.language = state.settings.language === 'ru' ? 'en' : 'ru';
        saveSettings(state.settings);
        render();
        break;

      case 'open-settings':
        feedback('tap', 'light');
        state.ui.settingsTab = 'general';
        state.ui.settingsConfirm = null;
        state.ui.settingsOpen = true;
        render();
        break;

      case 'close-settings':
        if (state.ui.reinstalling) return;
        feedback('tap', 'light');
        state.ui.settingsOpen = false;
        state.ui.settingsConfirm = null;
        render();
        break;

      case 'settings-tab':
        feedback('tap', 'light');
        state.ui.settingsTab = el.getAttribute('data-tab') || 'general';
        render();
        break;

      case 'set-theme':
        updateSettings({theme: el.getAttribute('data-val') === 'light' ? 'light' : 'dark'});
        break;

      case 'set-lang':
        updateSettings({language: el.getAttribute('data-val') === 'en' ? 'en' : 'ru'});
        break;

      case 'toggle-sound':
        updateSettings({soundEnabled: !state.settings.soundEnabled});
        break;

      case 'toggle-haptics':
        updateSettings({hapticsEnabled: !state.settings.hapticsEnabled});
        break;

      case 'toggle-wakelock':
        updateSettings({keepScreenAwake: !state.settings.keepScreenAwake});
        break;

      case 'test-feedback':
        feedback('success', 'success');
        break;

      case 'go-home':
        feedback('tap', 'light');
        state.viewingMenu = true;
        state.ui.confirmDiscard = false;
        render();
        scrollTopInstant();
        break;

      case 'select-mode': {
        var count = Number(el.getAttribute('data-count'));
        feedback('pick', 'medium');
        state.gameState = createNewGameState(
          count,
          state.settings.language,
          state.ui.customNames,
        );
        saveGameState(state.gameState);
        state.viewingMenu = false;
        state.ui.dealRevealed = false;
        state.ui.dealTipIndex = 0;
        state.ui.boardTab = 'open';
        state.ui.confirmDiscard = false;
        render();
        scrollTopInstant();
        break;
      }

      case 'resume-game':
        feedback('pick', 'medium');
        state.viewingMenu = false;
        state.ui.dealRevealed = false;
        render();
        scrollTopInstant();
        break;

      case 'ask-discard':
        feedback('tap', 'light');
        state.ui.confirmDiscard = true;
        render();
        break;

      case 'cancel-discard':
        feedback('tap', 'light');
        state.ui.confirmDiscard = false;
        render();
        break;

      case 'confirm-discard':
        feedback('undo', 'light');
        state.gameState = null;
        saveGameState(null);
        state.viewingMenu = true;
        state.ui.confirmDiscard = false;
        render();
        break;

      case 'toggle-names':
        feedback('tap', 'light');
        state.ui.showNames = !state.ui.showNames;
        render();
        break;

      case 'trigger-install':
        feedback('tap', 'light');
        if (state.pwa.deferredPrompt) {
          state.pwa.deferredPrompt.prompt();
          state.pwa.deferredPrompt.userChoice.then(function (choice) {
            if (choice && choice.outcome === 'accepted') {
              state.pwa.isInstalled = true;
            }
            state.pwa.deferredPrompt = null;
            render();
          });
        } else {
          state.ui.settingsTab = 'app';
          state.ui.settingsOpen = true;
          render();
        }
        break;

      case 'install-now':
        feedback('tap', 'light');
        if (state.pwa.deferredPrompt) {
          state.pwa.deferredPrompt.prompt();
          state.pwa.deferredPrompt.userChoice.then(function (choice) {
            if (choice && choice.outcome === 'accepted') {
              state.pwa.isInstalled = true;
            }
            state.pwa.deferredPrompt = null;
            render();
          });
        }
        break;

      case 'start-deal':
        if (!gs) return;
        feedback('pick', 'medium');
        gs.step = 'deal';
        gs.dealPlayerIndex = 0;
        state.ui.dealRevealed = false;
        state.ui.dealTipIndex = 0;
        saveGameState(gs);
        render();
        scrollTopInstant();
        break;

      case 'deal-reveal':
        feedback('reveal', 'medium');
        state.ui.dealRevealed = true;
        render();
        break;

      case 'deal-next':
        if (!gs) return;
        feedback('hide', 'medium');
        state.ui.dealRevealed = false;
        state.ui.dealTipIndex = state.ui.dealTipIndex + 1;
        if (gs.dealPlayerIndex + 1 >= gs.playerCount) {
          gs.step = 'play';
          gs.dealPlayerIndex = gs.playerCount - 1;
          state.ui.boardTab = 'open';
        } else {
          gs.dealPlayerIndex += 1;
        }
        saveGameState(gs);
        render();
        scrollTopInstant();
        break;

      case 'next-tip':
        feedback('tap', 'light');
        state.ui.dealTipIndex = state.ui.dealTipIndex + 1;
        render();
        break;

      case 'board-tab':
        feedback('tap', 'light');
        state.ui.boardTab = el.getAttribute('data-tab') === 'used' ? 'used' : 'open';
        render();
        break;

      case 'open-question':
        feedback('tap', 'light');
        state.ui.selectedQuestionId = Number(el.getAttribute('data-qid'));
        render();
        break;

      case 'close-question':
        feedback('tap', 'light');
        state.ui.selectedQuestionId = null;
        render();
        break;

      case 'confirm-ask': {
        if (!gs || state.ui.selectedQuestionId === null) return;
        var qId = state.ui.selectedQuestionId;
        var idx = gs.openQuestionIds.indexOf(qId);
        state.ui.selectedQuestionId = null;
        if (idx !== -1) {
          feedback('pick', 'medium');
          if (gs.deckQuestionIds.length > 0) {
            gs.openQuestionIds[idx] = gs.deckQuestionIds.shift();
          } else {
            gs.openQuestionIds.splice(idx, 1);
          }
          gs.usedQuestions.push({
            questionId: qId,
            turnNumber: gs.usedQuestions.length + 1,
            askedAt: Date.now(),
          });
          saveGameState(gs);
        }
        render();
        break;
      }

      case 'undo-question': {
        if (!gs || gs.usedQuestions.length === 0) return;
        feedback('undo', 'light');
        var last = gs.usedQuestions.pop();
        if (gs.openQuestionIds.length >= 6) {
          gs.deckQuestionIds.unshift(gs.openQuestionIds.pop());
        }
        gs.openQuestionIds.unshift(last.questionId);
        saveGameState(gs);
        render();
        break;
      }

      case 'open-peek': {
        if (!gs) return;
        feedback('tap', 'light');
        var hasCentral = gs.centralTiles.length > 0;
        state.ui.peekRevealed = false;
        state.ui.peekTarget = hasCentral ? {kind: 'central'} : null;
        if (hasCentral) {
          var firstAct = gs.players.find(function (p) {
            return p.status === 'active';
          });
          state.ui.checkingPlayerIdx = firstAct ? firstAct.index : 0;
        }
        state.ui.showPeekModal = true;
        render();
        break;
      }

      case 'close-peek':
        feedback(state.ui.peekRevealed ? 'hide' : 'tap', 'light');
        state.ui.peekRevealed = false;
        state.ui.peekTarget = null;
        state.ui.showPeekModal = false;
        render();
        break;

      case 'peek-target-central':
        feedback('tap', 'light');
        state.ui.peekRevealed = false;
        state.ui.peekTarget = {kind: 'central'};
        render();
        break;

      case 'peek-target-player':
        feedback('tap', 'light');
        state.ui.peekRevealed = false;
        state.ui.peekTarget = {
          kind: 'player',
          playerIndex: Number(el.getAttribute('data-idx')),
        };
        render();
        break;

      case 'peek-reveal':
        feedback('reveal', 'medium');
        state.ui.peekRevealed = true;
        render();
        break;

      case 'peek-hide':
        feedback('hide', 'light');
        state.ui.peekRevealed = false;
        render();
        break;

      case 'select-check-player':
        feedback('tap', 'light');
        state.ui.checkingPlayerIdx = Number(el.getAttribute('data-idx'));
        render();
        break;

      case 'mark-guess': {
        if (!gs) return;
        var stVal = el.getAttribute('data-status');
        feedback(stVal === 'won' ? 'success' : 'hide', 'medium');
        gs.players = gs.players.map(function (p) {
          return p.index === state.ui.checkingPlayerIdx
            ? Object.assign({}, p, {status: stVal})
            : p;
        });
        saveGameState(gs);
        state.ui.peekRevealed = false;
        state.ui.peekTarget = null;
        state.ui.showPeekModal = false;
        render();
        break;
      }

      case 'reset-player-guess': {
        if (!gs) return;
        var pIdx = Number(el.getAttribute('data-idx'));
        feedback('undo', 'light');
        gs.players = gs.players.map(function (p) {
          return p.index === pIdx
            ? Object.assign({}, p, {status: 'active'})
            : p;
        });
        saveGameState(gs);
        render();
        break;
      }

      case 'ask-finish':
        feedback('tap', 'light');
        state.ui.showFinishConfirm = true;
        render();
        break;

      case 'cancel-finish':
        feedback('tap', 'light');
        state.ui.showFinishConfirm = false;
        render();
        break;

      case 'finish-now':
        if (!gs) return;
        feedback('success', 'success');
        state.ui.showFinishConfirm = false;
        gs.step = 'result';
        saveGameState(gs);
        render();
        scrollTopInstant();
        break;

      case 'record-outcome': {
        if (!gs || gs.resultRecorded) return;
        var outcome = el.getAttribute('data-outcome');
        feedback(outcome === 'win' ? 'success' : 'pick', 'success');
        var mode = gs.playerCount;
        state.stats.totalGames += 1;
        if (outcome === 'win') {
          state.stats.wins += 1;
          state.stats.byMode[mode].wins += 1;
        } else if (outcome === 'loss') {
          state.stats.losses += 1;
          state.stats.byMode[mode].losses += 1;
        } else {
          state.stats.draws += 1;
          state.stats.byMode[mode].draws += 1;
        }
        state.stats.lastPlayedAt = Date.now();
        gs.resultRecorded = true;
        gs.recordedOutcome = outcome;
        saveStats(state.stats);
        saveGameState(gs);
        render();
        break;
      }

      case 'new-same-mode': {
        if (!gs) return;
        feedback('pick', 'medium');
        var names = gs.players.map(function (p) {
          return p.name;
        });
        state.gameState = createNewGameState(
          gs.playerCount,
          state.settings.language,
          names,
        );
        saveGameState(state.gameState);
        state.viewingMenu = false;
        state.ui.dealRevealed = false;
        state.ui.boardTab = 'open';
        render();
        scrollTopInstant();
        break;
      }

      case 'back-to-menu':
        feedback('tap', 'light');
        state.gameState = null;
        saveGameState(null);
        state.viewingMenu = true;
        render();
        scrollTopInstant();
        break;

      case 'ask-settings-confirm':
        feedback('tap', 'light');
        state.ui.settingsConfirm = el.getAttribute('data-kind');
        render();
        break;

      case 'cancel-settings-confirm':
        if (state.ui.reinstalling) return;
        feedback('tap', 'light');
        state.ui.settingsConfirm = null;
        render();
        break;

      case 'proceed-settings-confirm': {
        var kind = state.ui.settingsConfirm;
        if (kind === 'reinstall') {
          state.ui.reinstalling = true;
          render();
          reinstallAppPreservingState();
        } else if (kind === 'resetGame') {
          feedback('undo', 'light');
          state.gameState = null;
          saveGameState(null);
          state.viewingMenu = true;
          state.ui.settingsConfirm = null;
          state.ui.settingsOpen = false;
          render();
        } else if (kind === 'clearStats') {
          feedback('undo', 'light');
          state.stats = createDefaultStats();
          saveStats(state.stats);
          state.ui.settingsConfirm = null;
          render();
        }
        break;
      }
    }
  }

  /* ========================================================================
     7. LIFECYCLE HOOKS (Reload Guard, PWA Install, Wake Lock, Scoped SW)
     ======================================================================== */
  unlockAudioOnFirstGesture();
  syncWakeLock();

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && state.settings.keepScreenAwake) {
      syncWakeLock();
    }
  });

  window.addEventListener('beforeunload', function (e) {
    var active =
      state.gameState !== null &&
      !state.viewingMenu &&
      (state.gameState.step === 'deal' || state.gameState.step === 'play');
    if (!active) return;
    e.preventDefault();
    e.returnValue = '';
  });

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    state.pwa.deferredPrompt = e;
    render();
  });

  window.addEventListener('appinstalled', function () {
    state.pwa.isInstalled = true;
    state.pwa.deferredPrompt = null;
    render();
  });

  // Register isolated scoped Service Worker when served over HTTP(S)
  if (
    'serviceWorker' in navigator &&
    (window.location.protocol === 'https:' ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1')
  ) {
    window.addEventListener('load', function () {
      navigator.serviceWorker
        .register('./sw.js', {scope: './'})
        .catch(function () {});
    });
  }

  // Initial render
  render();
})();
