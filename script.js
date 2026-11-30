/* ==========================================
   SCRIPT.JS — A Little Gift For You ♡
   ========================================== */

'use strict';

// ============================================
// GLOBAL STATE
// ============================================
const state = {
  musicStarted: false,
  isPlaying: false,
  isMuted: false,
  letterOpened: false,
  pomodoroRunning: false,
  pomodoroMode: 'focus',
  pomodoroSeconds: 25 * 60,
  pomodoroInterval: null,
  pomodoroSession: 1,
  pomodoroMaxSessions: 4,
};

const FOCUS_DURATION = 25 * 60;
const BREAK_DURATION = 5 * 60;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * 88;

// ============================================
// UTILITY
// ============================================
function $(id) { return document.getElementById(id); }
function qs(sel, ctx = document) { return ctx.querySelector(sel); }

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function rand(min, max) { return Math.random() * (max - min) + min; }
function randInt(min, max) { return Math.floor(rand(min, max)); }
function clamp(val, min, max) { return Math.max(min, Math.min(max, val)); }

// ============================================
// SVG GRADIENT INJECTION
// ============================================
function injectSvgGradient() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.style.position = 'absolute';
  svg.innerHTML = `<defs>
    <linearGradient id="circleGradient" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%"   stop-color="#E05F7C"/>
      <stop offset="100%" stop-color="#9B4DCA"/>
    </linearGradient>
  </defs>`;
  document.body.prepend(svg);
}

// ============================================
// SPARKLE KEYFRAME (inject once)
// ============================================
(function () {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes sparkleOut {
      0%   { opacity:1; transform: translate(-50%,-50%) scale(0.5); }
      100% { opacity:0; transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(1.3); }
    }
  `;
  document.head.appendChild(style);
})();

// ============================================
// PETALS
// ============================================
function createPetal(container, symbols) {
  symbols = symbols || ['🌸', '🌷', '🌺', '✿'];
  const el = document.createElement('div');
  el.className = 'petal';
  el.textContent = symbols[randInt(0, symbols.length)];
  el.style.left = rand(0, 100) + 'vw';
  el.style.animationDuration = rand(5, 12) + 's';
  el.style.animationDelay = rand(0, 8) + 's';
  el.style.fontSize = rand(0.9, 1.8) + 'rem';
  container.appendChild(el);
  el.addEventListener('animationiteration', function () {
    el.style.left = rand(0, 100) + 'vw';
  });
}

function spawnPetals(containerId, count, symbols) {
  count = count || 18;
  const c = $(containerId);
  if (!c) return;
  for (let i = 0; i < count; i++) createPetal(c, symbols);
}

// ============================================
// FLOATING HEARTS
// ============================================
function spawnFloatingHearts(containerId, count) {
  count = count || 18;
  const c = $(containerId);
  if (!c) return;
  const symbols = ['♡', '♥', '💕', '💗', '💖', '💓', '💞'];
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'float-heart';
    el.textContent = symbols[randInt(0, symbols.length)];
    el.style.left = rand(0, 100) + 'vw';
    el.style.bottom = rand(-20, 20) + 'px';
    el.style.animationDuration = rand(5, 10) + 's';
    el.style.animationDelay = rand(0, 8) + 's';
    el.style.fontSize = rand(0.9, 1.6) + 'rem';
    c.appendChild(el);
    el.addEventListener('animationend', function () {
      el.style.left = rand(0, 100) + 'vw';
      el.style.animationDelay = '0s';
      el.style.animationName = 'none';
      requestAnimationFrame(function () { el.style.animationName = ''; });
    });
  }
}

// ============================================
// STARS
// ============================================
function spawnStars(containerId, count) {
  count = count || 30;
  const c = $(containerId);
  if (!c) return;
  const symbols = ['✦', '✧', '⭐', '✨', '★'];
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'star-particle';
    el.textContent = symbols[randInt(0, symbols.length)];
    el.style.left = rand(0, 100) + 'vw';
    el.style.top = rand(0, 100) + 'vh';
    el.style.animationDuration = rand(2, 5) + 's';
    el.style.animationDelay = rand(0, 5) + 's';
    el.style.fontSize = rand(0.6, 1.4) + 'rem';
    c.appendChild(el);
  }
}

// ============================================
// SPARKLE ON CLICK
// ============================================
function spawnClickSparkle(el) {
  const rect = el.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const symbols = ['✨', '💖', '🌸', '⭐', '💕'];
  for (let i = 0; i < 12; i++) {
    const s = document.createElement('div');
    s.textContent = symbols[randInt(0, symbols.length)];
    const tx = rand(-120, 120);
    const ty = rand(-140, -20);
    s.style.cssText =
      'position:fixed;left:' + cx + 'px;top:' + cy + 'px;pointer-events:none;z-index:9999;' +
      'font-size:' + rand(1, 2) + 'rem;transform:translate(-50%,-50%);' +
      'animation:sparkleOut 0.9s ease forwards;' +
      '--tx:' + tx + 'px;--ty:' + ty + 'px;';
    document.body.appendChild(s);
    setTimeout(function () { s.remove(); }, 1000);
  }
}

// ============================================
// SCROLL REVEAL
// ============================================
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach(function (el) { observer.observe(el); });
}

// ============================================
// NAVBAR SCROLL
// ============================================
function initNavbar() {
  window.addEventListener('scroll', function () {
    const nav = $('navbar');
    if (!nav) return;
    nav.style.background = window.scrollY > 60
      ? 'rgba(255,240,243,0.92)'
      : 'rgba(255,240,243,0.75)';
  });
}

// ============================================
// AUDIO / MUSIC PLAYER
// ============================================
let audio = null;

function initMusic() {
  audio = $('audio-player');
  if (!audio) return;

  // Update total time when metadata loads
  audio.addEventListener('loadedmetadata', function () {
    const totalEl = $('time-total');
    if (totalEl) totalEl.textContent = formatTime(Math.floor(audio.duration));
  });

  // Update progress bar
  audio.addEventListener('timeupdate', function () {
    if (!audio.duration) return;
    const pct = (audio.currentTime / audio.duration) * 100;
    const fill = $('progress-fill');
    const thumb = $('progress-thumb');
    const cur = $('time-current');
    if (fill) fill.style.width = pct + '%';
    if (thumb) thumb.style.setProperty('--pct', pct + '%');
    if (cur) cur.textContent = formatTime(Math.floor(audio.currentTime));
  });

  // Loop when ended
  audio.addEventListener('ended', function () {
    audio.currentTime = 0;
    audio.play().catch(function () {});
    state.isPlaying = true;
    updatePlayUI();
  });

  // Progress bar click to seek
  const progressBar = $('progress-bar');
  if (progressBar) {
    progressBar.addEventListener('click', function (e) {
      if (!audio.duration) return;
      const rect = progressBar.getBoundingClientRect();
      const pct = clamp((e.clientX - rect.left) / rect.width, 0, 1);
      audio.currentTime = pct * audio.duration;
    });
  }

  // Play/Pause button
  const playPauseBtn = $('play-pause-btn');
  if (playPauseBtn) {
    playPauseBtn.addEventListener('click', togglePlay);
  }

  // Nav play button
  const navPlayBtn = $('nav-play-btn');
  if (navPlayBtn) {
    navPlayBtn.addEventListener('click', togglePlay);
  }

  // Mute button
  const muteBtn = $('mute-btn');
  if (muteBtn) {
    muteBtn.addEventListener('click', function () {
      state.isMuted = !state.isMuted;
      audio.muted = state.isMuted;
      muteBtn.textContent = state.isMuted ? '🔇' : '🔊';
    });
  }

  // Volume slider
  const volSlider = $('volume-slider');
  if (volSlider) {
    volSlider.addEventListener('input', function (e) {
      audio.volume = parseFloat(e.target.value);
      const isSilent = parseFloat(e.target.value) === 0;
      state.isMuted = isSilent;
      audio.muted = isSilent;
      const muteBtn = $('mute-btn');
      if (muteBtn) muteBtn.textContent = isSilent ? '🔇' : '🔊';
    });
  }
}

function startMusic() {
  if (!audio) return;
  if (state.musicStarted) return;
  state.musicStarted = true;
  audio.volume = 0.7;
  var playPromise = audio.play();
  if (playPromise !== undefined) {
    playPromise.then(function () {
      state.isPlaying = true;
      updatePlayUI();
    }).catch(function (err) {
      console.warn('Audio play failed:', err);
      state.isPlaying = false;
      updatePlayUI();
    });
  }
}

function togglePlay() {
  if (!audio) return;
  if (state.isPlaying) {
    audio.pause();
    state.isPlaying = false;
  } else {
    audio.play().catch(function () {});
    state.isPlaying = true;
  }
  updatePlayUI();
}

function updatePlayUI() {
  const playIcon = $('play-icon');
  const eq = $('equalizer');
  const miniEq = $('mini-eq');
  const vinyl = qs('.music-vinyl');
  const navBtn = $('nav-play-btn');

  if (state.isPlaying) {
    if (playIcon) playIcon.textContent = '⏸';
    if (eq) eq.classList.add('playing');
    if (miniEq) miniEq.classList.add('playing');
    if (vinyl) vinyl.classList.add('playing');
    if (navBtn) navBtn.textContent = '⏸';
  } else {
    if (playIcon) playIcon.textContent = '▶';
    if (eq) eq.classList.remove('playing');
    if (miniEq) miniEq.classList.remove('playing');
    if (vinyl) vinyl.classList.remove('playing');
    if (navBtn) navBtn.textContent = '▶';
  }
}

// ============================================
// MOTIVATION QUOTES
// ============================================
const quotes = [
  'You are stronger than you think. ✨',
  "Don't give up. Your hard work will pay off. 💪",
  'One step at a time, beautiful. 🌸',
  "Believe in yourself. You've got this! 🌟",
  'Take a deep breath. Everything will be okay. 🌷',
  'A little progress is still progress. 💕',
  'Jangan takut gagal, yang penting kamu sudah berusaha. ♡',
  'Semangat belajarnya, aku percaya kamu bisa! 🎉',
  'Every small effort counts. Keep going! ✦',
  'You are doing amazing. Never forget that. 💖',
  'Rest if you must, but don\'t you quit. 🌙',
  'Your best is always enough. 🌸',
];
let lastQuoteIdx = -1;

function initMotivation() {
  const btn = $('motivation-btn');
  if (!btn) return;
  btn.addEventListener('click', function () {
    let idx;
    do { idx = randInt(0, quotes.length); } while (idx === lastQuoteIdx);
    lastQuoteIdx = idx;

    const qt = $('quote-text');
    if (!qt) return;
    qt.classList.add('fade-out');
    setTimeout(function () {
      qt.textContent = quotes[idx];
      qt.classList.remove('fade-out');
      qt.classList.add('fade-in');
      setTimeout(function () { qt.classList.remove('fade-in'); }, 500);
    }, 350);
    spawnClickSparkle(btn);
  });
}

// ============================================
// POMODORO TIMER
// ============================================
function initPomodoro() {
  const circleProgress = $('circle-progress');
  if (!circleProgress) return;

  function updateCircle(secondsLeft, totalSeconds) {
    const fraction = secondsLeft / totalSeconds;
    const offset = CIRCLE_CIRCUMFERENCE * (1 - fraction);
    circleProgress.style.strokeDashoffset = offset;
    circleProgress.style.stroke = 'url(#circleGradient)';
  }

  function updatePomoDisplay() {
    const timeEl = $('pomodoro-time');
    if (timeEl) timeEl.textContent = formatTime(state.pomodoroSeconds);
    const total = state.pomodoroMode === 'focus' ? FOCUS_DURATION : BREAK_DURATION;
    updateCircle(state.pomodoroSeconds, total);
  }

  function updateSessionDots() {
    for (let i = 1; i <= 4; i++) {
      const dot = $('dot-' + i);
      if (!dot) continue;
      dot.classList.remove('active', 'done');
      if (i < state.pomodoroSession) dot.classList.add('done');
      if (i === state.pomodoroSession) dot.classList.add('active');
    }
  }

  function advanceSession() {
    if (state.pomodoroSession < state.pomodoroMaxSessions) {
      state.pomodoroSession++;
    } else {
      state.pomodoroSession = 1;
    }
    updateSessionDots();
  }

  function onPomoComplete() {
    const notif = $('pomo-notification');
    if (state.pomodoroMode === 'focus') {
      const emoji = $('pomo-notif-emoji');
      const title = $('pomo-notif-title');
      const msg   = $('pomo-notif-msg');
      const label = $('pomodoro-mode-label');
      if (emoji) emoji.textContent = '🎉';
      if (title) title.textContent = 'Great job, beautiful!';
      if (msg)   msg.textContent = 'You completed a focus session! Time for a little break. ☕💕';
      state.pomodoroMode = 'break';
      state.pomodoroSeconds = BREAK_DURATION;
      if (label) label.textContent = 'Break Time ☕';
    } else {
      const emoji = $('pomo-notif-emoji');
      const title = $('pomo-notif-title');
      const msg   = $('pomo-notif-msg');
      const label = $('pomodoro-mode-label');
      if (emoji) emoji.textContent = '📚';
      if (title) title.textContent = 'Break over!';
      if (msg)   msg.textContent = 'Ready for the next session? You can do it! 💪✨';
      state.pomodoroMode = 'focus';
      state.pomodoroSeconds = FOCUS_DURATION;
      if (label) label.textContent = 'Focus Time 🧠';
      advanceSession();
    }
    if (notif) notif.classList.remove('hidden');
    updatePomoDisplay();
  }

  function startPomo() {
    if (state.pomodoroRunning) return;
    state.pomodoroRunning = true;
    const msgEl = $('pomodoro-message');
    if (msgEl) msgEl.textContent = state.pomodoroMode === 'focus'
      ? 'You got this! Stay focused! 🧠✨'
      : 'Enjoy your break, you deserve it! ☕';

    state.pomodoroInterval = setInterval(function () {
      state.pomodoroSeconds--;
      updatePomoDisplay();
      if (state.pomodoroSeconds <= 0) {
        clearInterval(state.pomodoroInterval);
        state.pomodoroRunning = false;
        onPomoComplete();
      }
    }, 1000);
  }

  function pausePomo() {
    if (!state.pomodoroRunning) return;
    clearInterval(state.pomodoroInterval);
    state.pomodoroRunning = false;
    const msgEl = $('pomodoro-message');
    if (msgEl) msgEl.textContent = 'Paused. Take a breather! 💕';
  }

  function resetPomo() {
    clearInterval(state.pomodoroInterval);
    state.pomodoroRunning = false;
    state.pomodoroMode = 'focus';
    state.pomodoroSeconds = FOCUS_DURATION;
    const label = $('pomodoro-mode-label');
    const msgEl = $('pomodoro-message');
    const notif = $('pomo-notification');
    if (label) label.textContent = 'Focus Time 🧠';
    if (msgEl) msgEl.textContent = 'Ready to study? You can do it! ♡';
    if (notif) notif.classList.add('hidden');
    updatePomoDisplay();
    updateSessionDots();
  }

  const startBtn = $('pomo-start');
  const pauseBtn = $('pomo-pause');
  const resetBtn = $('pomo-reset');
  const notifBtn = $('pomo-notif-btn');

  if (startBtn) startBtn.addEventListener('click', startPomo);
  if (pauseBtn) pauseBtn.addEventListener('click', pausePomo);
  if (resetBtn) resetBtn.addEventListener('click', resetPomo);
  if (notifBtn) notifBtn.addEventListener('click', function () {
    const notif = $('pomo-notification');
    if (notif) notif.classList.add('hidden');
    const msgEl = $('pomodoro-message');
    if (msgEl) msgEl.textContent = state.pomodoroMode === 'focus'
      ? 'Focus time! You can do this! 🌟'
      : 'Break time! Rest a little. ☕';
  });

  updatePomoDisplay();
}

// ============================================
// SURPRISE LETTER
// ============================================
function initLetter() {
  const openBtn = $('open-letter-btn');
  if (!openBtn) return;

  openBtn.addEventListener('click', function () {
    if (state.letterOpened) return;
    state.letterOpened = true;

    const envelope = $('envelope');
    if (envelope) envelope.classList.add('opened');

    setTimeout(function () {
      openBtn.classList.add('hidden');
      const letterContent = $('letter-content');
      if (letterContent) letterContent.classList.remove('hidden');
      spawnLetterHearts();
    }, 900);
  });
}

function spawnLetterHearts() {
  const wrap = qs('.envelope-wrap');
  if (!wrap) return;
  const symbols = ['💕', '💗', '💖', '♡', '🌸'];
  wrap.style.position = 'relative';
  for (let i = 0; i < 15; i++) {
    const h = document.createElement('div');
    h.textContent = symbols[randInt(0, symbols.length)];
    h.style.cssText =
      'position:absolute;font-size:' + rand(1, 2) + 'rem;pointer-events:none;' +
      'left:' + rand(10, 90) + '%;top:' + rand(10, 80) + '%;' +
      'opacity:0;animation:heartFloat ' + rand(2, 4) + 's ease forwards;' +
      'animation-delay:' + rand(0, 1) + 's;z-index:10;';
    wrap.appendChild(h);
    setTimeout(function () { h.remove(); }, 5000);
  }
}

// ============================================
// VIRTUAL HUG
// ============================================
function triggerHug() {
  const overlay = $('hug-overlay');
  if (!overlay) return;
  overlay.classList.remove('hidden');

  const symbols = ['💕', '💗', '💖', '♡', '🌸', '💓', '💞', '😘'];
  for (let i = 0; i < 40; i++) {
    const h = document.createElement('div');
    h.className = 'burst-heart';
    h.textContent = symbols[randInt(0, symbols.length)];
    const angle = rand(0, 360);
    const dist  = rand(120, 380);
    const tx    = Math.cos(angle * Math.PI / 180) * dist;
    const ty    = Math.sin(angle * Math.PI / 180) * dist - 100;
    h.style.cssText =
      'left:50%;top:50%;' +
      '--tx:' + tx + 'px;--ty:' + ty + 'px;' +
      '--rot:' + rand(-180, 180) + 'deg;' +
      'animation-delay:' + rand(0, 0.6) + 's;' +
      'font-size:' + rand(1.2, 2.5) + 'rem;';
    overlay.appendChild(h);
  }

  const msg = $('hug-message');
  if (msg) msg.classList.remove('hidden');

  setTimeout(function () {
    overlay.classList.add('hidden');
    overlay.innerHTML = '';
  }, 3500);
}

function initHug() {
  const hugBtn = $('hug-btn');
  const finalHugBtn = $('final-hug-btn');
  if (hugBtn) hugBtn.addEventListener('click', triggerHug);
  if (finalHugBtn) finalHugBtn.addEventListener('click', triggerHug);
}

// ============================================
// LOADING + OPENING + MAIN FLOW
// ============================================
function initLoading() {
  setTimeout(function () {
    const loading = $('loading-screen');
    if (!loading) return;
    loading.style.transition = 'opacity 0.6s ease';
    loading.style.opacity = '0';
    setTimeout(function () {
      loading.classList.add('hidden');
      showOpeningPage();
    }, 600);
  }, 2200);
}

function showOpeningPage() {
  const page = $('opening-page');
  if (!page) return;
  page.classList.remove('hidden');
  page.style.opacity = '0';
  page.style.transition = 'opacity 0.8s ease';
  requestAnimationFrame(function () {
    page.style.opacity = '1';
  });

  spawnPetals('petals-container', 20);
  spawnFloatingHearts('hearts-container', 20);
  spawnStars('stars-container', 25);
}

function showMainContent() {
  const main = $('main-content');
  if (!main) return;

  // Remove hidden — this makes #main-content visible in DOM
  main.classList.remove('hidden');
  main.style.opacity = '0';
  main.style.transition = 'opacity 0.8s ease';

  // Now all child elements exist → safe to init everything
  initMusic();
  initMotivation();
  initPomodoro();
  initLetter();
  initHug();
  initReveal();
  initNavbar();

  // Start background decorations
  spawnPetals('bg-petals', 15, ['🌸', '🌷', '✿', '🌺']);
  spawnFloatingHearts('bg-hearts-float', 10);
  spawnPetals('final-petals', 12);

  // Smooth scroll for nav
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(a.getAttribute('href'));
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  setTimeout(function () { main.style.opacity = '1'; }, 50);
}

// ============================================
// OPEN BUTTON (opening page → main)
// ============================================
document.addEventListener('DOMContentLoaded', function () {
  injectSvgGradient();

  // Grab audio NOW (it's in DOM even when parent is hidden)
  audio = $('audio-player');
  if (audio) audio.load();

  initLoading();

  var openBtn = $('open-btn');
  if (openBtn) {
    openBtn.addEventListener('click', function () {
      // ⚡ Play audio IMMEDIATELY inside click handler
      // (must be synchronous — browser blocks play() inside setTimeout)
      if (audio && !state.musicStarted) {
        state.musicStarted = true;
        audio.volume = 0.7;
        var p = audio.play();
        if (p !== undefined) {
          p.then(function () {
            state.isPlaying = true;
            updatePlayUI();
          }).catch(function (e) {
            console.warn('Play blocked:', e);
          });
        }
      }

      spawnClickSparkle(openBtn);

      var page = $('opening-page');
      if (page) {
        page.classList.add('closing');
        setTimeout(function () {
          page.classList.add('hidden');
          showMainContent();
        }, 900);
      }
    });
  }
});
