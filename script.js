/* =============================================
   FOCUSFLOW — script.js
============================================= */

// ─── State ───────────────────────────────────
const STATE = {
  mode: 'study',
  totalSeconds: 1500,
  remainingSeconds: 1500,
  isRunning: false,
  intervalId: null,
  session: 1,
  totalSessions: 4,
  sessionsCompleted: 0,
  minutesFocused: 0,
  streak: 1,
  selectedBg: 0,
  customMinutes: 25
};

// ─── DOM Refs ────────────────────────────────
const timerDisplay    = document.getElementById('timerDisplay');
const timerLabel      = document.getElementById('timerLabel');
const startBtn        = document.getElementById('startBtn');
const resetBtn        = document.getElementById('resetBtn');
const skipBtn         = document.getElementById('skipBtn');
const ringProgress    = document.getElementById('ringProgress');
const sessionDots     = document.getElementById('sessionDots');
const sessionCount    = document.getElementById('sessionCount');
const durVal          = document.getElementById('durVal');
const durMinus        = document.getElementById('durMinus');
const durPlus         = document.getElementById('durPlus');
const statFocus       = document.getElementById('statFocus');
const statMins        = document.getElementById('statMins');
const statStreak      = document.getElementById('statStreak');
const greetingText    = document.querySelector('.greeting-text');
const bgLayer         = document.getElementById('bgLayer');
const bgGrid          = document.getElementById('bgGrid');
const toast           = document.getElementById('toast');
const timerCard       = document.querySelector('.timer-card');
const modeBtns        = document.querySelectorAll('.mode-btn');

// ─── Panels ──────────────────────────────────
function setupPanel(navId, mNavId, panelId, overlayId, closeId) {
  const openTriggers = [document.getElementById(navId), document.getElementById(mNavId)].filter(Boolean);
  const panel   = document.getElementById(panelId);
  const overlay = document.getElementById(overlayId);
  const closeEl = document.getElementById(closeId);
  const open = () => { panel.classList.add('open'); overlay.classList.add('active'); closeMobileNav(); };
  const close = () => { panel.classList.remove('open'); overlay.classList.remove('active'); };
  openTriggers.forEach(t => t.addEventListener('click', e => { e.preventDefault(); open(); }));
  closeEl.addEventListener('click', close);
  overlay.addEventListener('click', close);
}

setupPanel('navSettings', 'mNavSettings', 'settingsPanel', 'settingsOverlay', 'closeSettings');
setupPanel('navTips',     'mNavTips',     'tipsPanel',     'tipsOverlay',     'closeTips');
setupPanel('navFeedback', 'mNavFeedback', 'feedbackPanel', 'feedbackOverlay', 'closeFeedback');

// ─── Mobile Nav ──────────────────────────────
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobileNav');
hamburger.addEventListener('click', () => mobileNav.classList.toggle('open'));
function closeMobileNav() { mobileNav.classList.remove('open'); }

// ─── Greeting ────────────────────────────────
function setGreeting() {
  const h = new Date().getHours();
  const g = h < 12 ? 'Good morning, scholar ✦'
          : h < 18 ? 'Good afternoon, scholar ✦'
          :           'Good evening, scholar ✦';
  greetingText.textContent = g;
}
setGreeting();

// ─── Timer Utils ─────────────────────────────
const CIRCUMFERENCE = 603.19;

function formatTime(s) {
  const m = Math.floor(s / 60).toString().padStart(2, '0');
  const sec = (s % 60).toString().padStart(2, '0');
  return `${m}:${sec}`;
}

function updateDisplay() {
  timerDisplay.textContent = formatTime(STATE.remainingSeconds);
  document.title = `${formatTime(STATE.remainingSeconds)} — FocusFlow`;
  const pct = STATE.remainingSeconds / STATE.totalSeconds;
  const offset = CIRCUMFERENCE * (1 - pct);
  ringProgress.style.strokeDashoffset = offset;
}

function setMode(mode, customSeconds) {
  STATE.mode = mode;
  document.body.className = mode === 'short' ? 'mode-short' : mode === 'long' ? 'mode-long' : '';

  let seconds;
  if (customSeconds !== undefined) {
    seconds = customSeconds;
  } else {
    const defaults = { study: 1500, short: 300, long: 900 };
    seconds = defaults[mode];
  }

  STATE.totalSeconds = seconds;
  STATE.remainingSeconds = seconds;

  const labels = { study: 'Focus Time', short: 'Short Break', long: 'Long Break' };
  timerLabel.textContent = labels[mode];

  // Update custom min display for study mode
  if (mode === 'study') {
    STATE.customMinutes = Math.round(seconds / 60);
    durVal.textContent = `${STATE.customMinutes} min`;
  }

  modeBtns.forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
  clearInterval(STATE.intervalId);
  STATE.isRunning = false;
  timerCard.classList.remove('running');
  startBtn.textContent = 'Start';
  updateDisplay();
}

// ─── Mode buttons ────────────────────────────
modeBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    setMode(btn.dataset.mode, parseInt(btn.dataset.time, 10));
  });
});

// ─── Duration controls ───────────────────────
const MIN_MINS = 1, MAX_MINS = 90;

function updateCustomDuration(delta) {
  STATE.customMinutes = Math.min(MAX_MINS, Math.max(MIN_MINS, STATE.customMinutes + delta));
  durVal.textContent = `${STATE.customMinutes} min`;
  if (STATE.mode === 'study') {
    STATE.totalSeconds = STATE.customMinutes * 60;
    STATE.remainingSeconds = STATE.totalSeconds;
    clearInterval(STATE.intervalId);
    STATE.isRunning = false;
    timerCard.classList.remove('running');
    startBtn.textContent = 'Start';
    updateDisplay();
  }
}

durMinus.addEventListener('click', () => updateCustomDuration(-5));
durPlus.addEventListener('click',  () => updateCustomDuration(+5));

// ─── Start / Pause ───────────────────────────
startBtn.addEventListener('click', () => {
  if (STATE.isRunning) {
    clearInterval(STATE.intervalId);
    STATE.isRunning = false;
    timerCard.classList.remove('running');
    startBtn.textContent = 'Resume';
  } else {
    STATE.isRunning = true;
    timerCard.classList.add('running');
    startBtn.textContent = 'Pause';
    STATE.intervalId = setInterval(tick, 1000);
  }
});

function tick() {
  STATE.remainingSeconds--;
  updateDisplay();
  if (STATE.remainingSeconds <= 0) {
    timerComplete();
  }
}

// ─── Reset ───────────────────────────────────
resetBtn.addEventListener('click', () => {
  clearInterval(STATE.intervalId);
  STATE.isRunning = false;
  STATE.remainingSeconds = STATE.totalSeconds;
  timerCard.classList.remove('running');
  startBtn.textContent = 'Start';
  updateDisplay();
});

// ─── Skip ────────────────────────────────────
skipBtn.addEventListener('click', () => {
  clearInterval(STATE.intervalId);
  STATE.isRunning = false;
  timerCard.classList.remove('running');
  advanceSession();
});

// ─── Timer Complete ──────────────────────────
function timerComplete() {
  clearInterval(STATE.intervalId);
  STATE.isRunning = false;
  timerCard.classList.remove('running');
  startBtn.textContent = 'Start';

  playCompletionSound();
  timerCard.classList.add('complete');
  setTimeout(() => timerCard.classList.remove('complete'), 2000);

  if (STATE.mode === 'study') {
    STATE.sessionsCompleted++;
    STATE.minutesFocused += Math.round(STATE.totalSeconds / 60);
    updateStats();
    showToast('🎉 Session complete! Time to breathe.');
  } else {
    showToast('⚡ Break over. Let\'s get back to it!');
  }

  // Auto-start?
  const autoBreak   = document.getElementById('autoBreak').checked;
  const autoSession = document.getElementById('autoSession').checked;

  setTimeout(() => {
    advanceSession();
    if ((STATE.mode !== 'study' && autoBreak) || (STATE.mode === 'study' && autoSession)) {
      startBtn.click();
    }
  }, 1200);
}

function advanceSession() {
  if (STATE.mode === 'study') {
    STATE.session++;
    if (STATE.session > STATE.totalSessions) STATE.session = 1;
    updateSessionDots();
    if (STATE.session % 4 === 0) {
      setMode('long');
    } else {
      setMode('short');
    }
  } else {
    setMode('study');
  }
}

// ─── Session Dots ────────────────────────────
function updateSessionDots() {
  sessionCount.textContent = `Session ${STATE.session} of ${STATE.totalSessions}`;
  const dots = sessionDots.querySelectorAll('.dot');
  dots.forEach((dot, i) => {
    dot.classList.remove('active', 'done');
    if (i < STATE.session - 1) dot.classList.add('done');
    else if (i === STATE.session - 1) dot.classList.add('active');
  });
}
updateSessionDots();

// ─── Stats ───────────────────────────────────
function updateStats() {
  statFocus.textContent = STATE.sessionsCompleted;
  statMins.textContent  = STATE.minutesFocused;
  statStreak.textContent = `${STATE.streak}🔥`;
}

// ─── Sound ───────────────────────────────────
function playCompletionSound() {
  if (!document.getElementById('soundPref').checked) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.22);
      gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.22);
      gain.gain.linearRampToValueAtTime(0.28, ctx.currentTime + i * 0.22 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.22 + 0.7);
      osc.start(ctx.currentTime + i * 0.22);
      osc.stop(ctx.currentTime + i * 0.22 + 0.7);
    });
  } catch (e) { console.warn('Audio failed:', e); }
}

// ─── Toast ───────────────────────────────────
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
}

// ─── Backgrounds ─────────────────────────────
const BG_SECTIONS = [
  {
    label: '✦ Ghibli & Cozy Anime',
    items: [
      { name: 'Totoro Forest',   url: 'https://images.alphacoders.com/132/thumb-1920-1323579.jpg' },
      { name: 'Rainy Café',      url: 'https://images.alphacoders.com/134/thumb-1920-1345431.jpg' },
      { name: 'Spirited Away',   url: 'https://images.alphacoders.com/130/thumb-1920-1308559.png' },
      { name: 'Howl\'s Castle',  url: 'https://images.alphacoders.com/134/thumb-1920-1341396.jpg' },
      { name: 'Kiki\'s Evening', url: 'https://images.alphacoders.com/133/thumb-1920-1336528.jpg' },
      { name: 'Cozy Anime Room', url: 'https://images.alphacoders.com/131/thumb-1920-1317971.jpg' },
    ]
  },
  {
    label: '◎ Nature & Scenery',
    items: [
      { name: 'Forest Mist',  url: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1920&q=80' },
      { name: 'Mountains',    url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1920&q=80' },
      { name: 'Ocean Calm',   url: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=1920&q=80' },
      { name: 'Autumn Road',  url: 'https://images.unsplash.com/photo-1504701954957-2010ec3bcec1?w=1920&q=80' },
      { name: 'Night Sky',    url: 'https://images.unsplash.com/photo-1435224668334-0f82ec57b605?w=1920&q=80' },
      { name: 'Sakura',       url: 'https://images.unsplash.com/photo-1522383225653-ed111181a951?w=1920&q=80' },
    ]
  },
  {
    label: '◌ Interiors & Minimal',
    items: [
      { name: 'Study Desk',   url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1920&q=80' },
      { name: 'Rain Window',  url: 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?w=1920&q=80' },
      { name: 'City Lights',  url: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=1920&q=80' },
      { name: 'Minimal Dark', url: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=1920&q=80' },
      { name: 'Library',      url: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1920&q=80' },
      { name: 'Cozy Room',    url: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1920&q=80' },
    ]
  }
];

// Flatten for index-based selection
const BACKGROUNDS = BG_SECTIONS.flatMap(s => s.items);

function buildBgGrid() {
  bgGrid.innerHTML = '';
  let globalIdx = 0;
  BG_SECTIONS.forEach(section => {
    // Section label
    const secLabel = document.createElement('div');
    secLabel.className = 'bg-section-label';
    secLabel.textContent = section.label;
    bgGrid.appendChild(secLabel);

    // Grid wrapper for this section
    const gridWrap = document.createElement('div');
    gridWrap.className = 'bg-section-grid';
    bgGrid.appendChild(gridWrap);

    section.items.forEach(bg => {
      const idx = globalIdx++;
      const div = document.createElement('div');
      div.className = 'bg-thumb' + (idx === STATE.selectedBg ? ' selected' : '');
      div.style.backgroundImage = `url('${bg.url}')`;
      div.innerHTML = `<span class="bg-check">✓</span><span class="bg-name">${bg.name}</span>`;
      div.addEventListener('click', () => selectBg(idx));
      gridWrap.appendChild(div);
    });
  });
}

function selectBg(i) {
  STATE.selectedBg = i;
  bgLayer.style.opacity = '0';
  setTimeout(() => {
    bgLayer.style.backgroundImage = `url('${BACKGROUNDS[i].url}')`;
    bgLayer.style.opacity = '1';
  }, 300);
  document.querySelectorAll('.bg-thumb').forEach((el, j) => {
    el.classList.toggle('selected', j === i);
  });
  showToast(`🖼 Background: ${BACKGROUNDS[i].name}`);
}

// Init with first background
selectBg(0);
buildBgGrid();

// ─── Feedback Stars ──────────────────────────
let starRating = 0;
document.querySelectorAll('.star').forEach(s => {
  s.addEventListener('click', () => {
    starRating = parseInt(s.dataset.val, 10);
    document.querySelectorAll('.star').forEach((st, i) => {
      st.classList.toggle('lit', i < starRating);
    });
  });
  s.addEventListener('mouseover', () => {
    const val = parseInt(s.dataset.val, 10);
    document.querySelectorAll('.star').forEach((st, i) => {
      st.classList.toggle('lit', i < val);
    });
  });
  s.addEventListener('mouseout', () => {
    document.querySelectorAll('.star').forEach((st, i) => {
      st.classList.toggle('lit', i < starRating);
    });
  });
});

document.getElementById('fbSubmit').addEventListener('click', () => {
  const textarea = document.querySelector('.fb-textarea');
  if (!textarea.value.trim() && starRating === 0) {
    showToast('⚠️ Please rate or leave a comment first.');
    return;
  }
  document.getElementById('fbThanks').classList.remove('hidden');
  textarea.value = '';
  starRating = 0;
  document.querySelectorAll('.star').forEach(s => s.classList.remove('lit'));
  setTimeout(() => document.getElementById('fbThanks').classList.add('hidden'), 4000);
});

// ─── Init Display ────────────────────────────
updateDisplay();
updateStats();
