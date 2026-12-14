const STORAGE_KEY = 'focusmate_dragon_v13';
const PREV_STORAGE_KEY = 'focusmate_dragon_v12';
const FALLBACK_MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'];

const PRIO_META = {
  critical: { label: '🔴 Eng kerakli', short: 'Eng kerakli', xp: 40, order: 0 },
  needed:   { label: '🟡 Kerakli', short: 'Kerakli', xp: 25, order: 1 },
  optional: { label: '🟢 Uncha kerakli emas', short: 'Uncha emas', xp: 15, order: 2 }
};

const MOODS = {
  default:  { label: '✨ Star Dragon • Tayyor',    cls: '' },
  focused:  { label: '⚡ Star Dragon • Diqqat',     cls: 'mood-focused' },
  happy:    { label: '🌟 Star Dragon • Xursand',    cls: 'mood-happy' },
  strict:   { label: "🔥 Star Dragon • Qattiqqo'l", cls: 'mood-strict' },
  thinking: { label: '🔮 Star Dragon • Tahlil',     cls: '' },
  relaxed:  { label: '☕ Star Dragon • Dam olish',  cls: 'mood-happy' }
};

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const DEFAULT_STATE = {
  xp: 120,
  streak: 5,
  mood: 'default',
  bg: 'cyber',
  aiKey: '',
  activeModel: '',
  studyTrack: 'IELTS 8.0+ & SAT Math',
  focusSessionsToday: 0,
  chatCountToday: 0,
  tasks: [
    { id: 't1', title: 'IELTS Reading — Passage 1 mashqi', priority: 'critical', targetSeconds: 25 * 60, spentSeconds: 0, done: false },
    { id: 't2', title: 'SAT Math — 15 ta masala yechish', priority: 'needed', targetSeconds: 25 * 60, spentSeconds: 0, done: false },
    { id: 't3', title: "20 ta yangi akademik so'z takrorlash", priority: 'optional', targetSeconds: 15 * 60, spentSeconds: 0, done: false }
  ],
  dailyStats: {},
  activeTimer: null,
  messages: [
    {
      role: 'alya',
      text: "Salom! Task rejimidan biror vazifani bosib boshlang — vaqt to'liq tugagandagina 100% bo'ladi, aks holda o'tgan vaqtga qarab foiz yoziladi.",
      action: { type: 'open-tasks', label: '✅ Task rejimini ochish', xp: 'Boshlash' }
    }
  ]
};

function normalizePriority(p) {
  if (p === 'critical' || p === 'High') return 'critical';
  if (p === 'optional' || p === 'Low') return 'optional';
  return 'needed';
}

function normalizeTask(t) {
  const target = Math.max(60, Number(t.targetSeconds) || 25 * 60);
  let spent = Math.max(0, Number(t.spentSeconds) || 0);
  if (t.done && spent < target) spent = target;
  if (spent >= target) spent = target;
  return {
    id: t.id || 't_' + Date.now() + Math.random().toString(36).slice(2, 5),
    title: String(t.title || 'Vazifa'),
    priority: normalizePriority(t.priority),
    targetSeconds: target,
    spentSeconds: Math.floor(spent),
    done: spent >= target
  };
}

function loadState() {
  try {
    let raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) raw = localStorage.getItem(PREV_STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    const merged = { ...structuredClone(DEFAULT_STATE), ...parsed };
    merged.tasks = Array.isArray(merged.tasks) ? merged.tasks.map(normalizeTask) : structuredClone(DEFAULT_STATE.tasks);
    if (!merged.dailyStats || typeof merged.dailyStats !== 'object') merged.dailyStats = {};
    return merged;
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

let state = loadState();
let aiHistory = [];
let deferredPwaPrompt = null;
let activePrioFilter = 'all';

function saveState() {
  recordTodayStat();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getTaskPct(task) {
  if (!task || !task.targetSeconds) return 0;
  if (task.done || task.spentSeconds >= task.targetSeconds) return 100;
  return Math.min(99, Math.floor((task.spentSeconds / task.targetSeconds) * 100));
}

function computeStats() {
  const tasks = state.tasks || [];
  const totalTasks = tasks.length;
  const fullDone = tasks.filter(t => getTaskPct(t) >= 100).length;
  const sumPct = tasks.reduce((acc, t) => acc + getTaskPct(t), 0);
  const donePct = totalTasks > 0 ? Math.round(sumPct / totalTasks) : 0;
  const remainPct = totalTasks > 0 ? Math.max(0, 100 - donePct) : 100;

  const totalTargetSec = tasks.reduce((acc, t) => acc + t.targetSeconds, 0);
  const totalSpentSec = tasks.reduce((acc, t) => acc + Math.min(t.spentSeconds, t.targetSeconds), 0);
  const totalRemainSec = Math.max(0, totalTargetSec - totalSpentSec);

  const byPrio = {};
  for (const key of ['critical', 'needed', 'optional']) {
    const group = tasks.filter(t => t.priority === key);
    const gDone = group.filter(t => getTaskPct(t) >= 100).length;
    const gPct = group.length ? Math.round(group.reduce((a, t) => a + getTaskPct(t), 0) / group.length) : 0;
    byPrio[key] = {
      count: group.length,
      done: gDone,
      pct: gPct,
      remainPct: group.length ? Math.max(0, 100 - gPct) : 0
    };
  }

  return {
    totalTasks,
    fullDone,
    donePct,
    remainPct,
    spentMins: Math.floor(totalSpentSec / 60),
    remainMins: Math.ceil(totalRemainSec / 60),
    byPrio
  };
}

function recordTodayStat() {
  const s = computeStats();
  if (!state.dailyStats) state.dailyStats = {};
  state.dailyStats[todayKey()] = s.donePct;
}

function getLevelInfo(xp) {
  return { level: Math.floor(xp / 150) + 1 };
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 2800);
}

function setMood(moodKey) {
  if (!MOODS[moodKey]) moodKey = 'default';
  state.mood = moodKey;
  document.getElementById('companionTag').textContent = MOODS[moodKey].label;
  const aura = document.getElementById('companionAura');
  aura.className = 'companion-aura ' + (MOODS[moodKey].cls || '');
  saveState();
}

function setBackground(bgKey) {
  state.bg = bgKey || 'cyber';
  document.querySelectorAll('.scene-bg').forEach(img => {
    img.classList.toggle('active', img.dataset.bg === state.bg);
  });
  document.querySelectorAll('[data-pick-bg]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.pickBg === state.bg);
  });
  saveState();
}

function awardXp(amount, reason) {
  const before = getLevelInfo(state.xp).level;
  state.xp += amount;
  const after = getLevelInfo(state.xp).level;
  saveState();
  renderHud();
  if (after > before) {
    setMood('happy');
    showToast(`🎉 Yangi daraja: Lv.${after}! (+${amount} XP)`);
  } else if (reason) {
    showToast(`${reason} (+${amount} XP)`);
  }
}

function renderHud() {
  const info = getLevelInfo(state.xp);
  const stats = computeStats();
  document.getElementById('hudLevelText').textContent = `Lv.${info.level}`;
  document.getElementById('hudXpText').textContent = `${state.xp} XP`;
  document.getElementById('hudStreakText').textContent = `${state.streak}`;

  const pending = state.tasks.filter(t => getTaskPct(t) < 100).length;
  const badge = document.getElementById('pendingTasksBadge');
  badge.textContent = String(pending);
  badge.hidden = pending === 0;

  document.getElementById('hudPctBadge').textContent = `${stats.donePct}%`;
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, s => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s]));
}

function renderChat() {
  const box = document.getElementById('chatMessages');
  box.innerHTML = state.messages.slice(-24).map(m => {
    if (m.role === 'user') {
      return `<div class="msg-row user"><div class="msg-bubble">${escapeHtml(m.text)}</div></div>`;
    }
    let actionHtml = '';
    if (m.action && m.action.type === 'focus') {
      actionHtml = `<button type="button" class="chat-action-card" data-start-focus="${m.action.mins}" data-focus-title="${escapeHtml(m.action.title || "Chuqur o'qish")}">
           <span>${escapeHtml(m.action.label)}</span>
           <span class="chat-action-xp">${escapeHtml(m.action.xp || '+40 XP')}</span>
         </button>`;
    } else if (m.action && m.action.type === 'open-tasks') {
      actionHtml = `<button type="button" class="chat-action-card" data-open-tasks="1">
           <span>${escapeHtml(m.action.label)}</span>
           <span class="chat-action-xp">${escapeHtml(m.action.xp || 'Ochish')}</span>
         </button>`;
    } else if (m.action && m.action.type === 'open-stats') {
      actionHtml = `<button type="button" class="chat-action-card" data-open-stats="1">
           <span>${escapeHtml(m.action.label)}</span>
           <span class="chat-action-xp">${escapeHtml(m.action.xp || 'Ko\'rish')}</span>
         </button>`;
    }
    return `
      <div class="msg-row alya">
        <img src="./assets/dragon-avatar.webp" alt="Star Dragon" class="msg-avatar" />
        <div class="msg-bubble">${escapeHtml(m.text)}</div>
      </div>
      ${actionHtml}
    `;
  }).join('');
  box.scrollTop = box.scrollHeight;
}

function pushMessage(role, text, action = null) {
  state.messages.push({ role, text, action });
  if (state.messages.length > 35) state.messages = state.messages.slice(-35);
  saveState();
  renderChat();
}

/* === TASK REJIMI (3 Priority Tiers, Strict Timer-Only Completion) === */
function renderTasksDrawer() {
  const list = document.getElementById('tasksList');
  const stats = computeStats();
  document.getElementById('tasksSummaryText').textContent =
    `Umumiy: ${stats.donePct}% bajarildi • Qolgan: ${stats.remainPct}%`;

  const sorted = [...state.tasks].sort((a, b) => {
    const da = getTaskPct(a) >= 100 ? 1 : 0;
    const db = getTaskPct(b) >= 100 ? 1 : 0;
    if (da !== db) return da - db;
    return (PRIO_META[a.priority]?.order ?? 1) - (PRIO_META[b.priority]?.order ?? 1);
  });

  const filtered = activePrioFilter === 'all'
    ? sorted
    : sorted.filter(t => t.priority === activePrioFilter);

  if (!filtered.length) {
    list.innerHTML = `<p class="muted-text" style="text-align:center;padding:16px;">Bu bo'limda vazifa yo'q. Yuqoridan qo'shing!</p>`;
  } else {
    list.innerHTML = filtered.map(t => {
      const pct = getTaskPct(t);
      const isDone = pct >= 100;
      const meta = PRIO_META[t.priority] || PRIO_META.needed;
      const spentMin = Math.floor(t.spentSeconds / 60);
      const targetMin = Math.round(t.targetSeconds / 60);
      const btnText = isDone ? '✓ 100%' : (pct > 0 ? '▶ Davom' : '▶ Boshlash');
      return `
        <div class="task-card prio-${t.priority} ${isDone ? 'done' : ''}">
          <div class="task-card-top">
            <div class="task-card-main" data-start-task="${t.id}">
              <div class="task-card-meta">
                <span class="prio-chip ${t.priority}">${meta.label}</span>
                <span class="task-time-chip">⏱ ${spentMin}/${targetMin} daq</span>
              </div>
              <div class="task-text">${escapeHtml(t.title)}</div>
            </div>
            <div class="task-actions">
              <button type="button" class="task-play-btn ${isDone ? 'completed' : ''}" data-start-task="${t.id}" ${isDone ? 'disabled' : ''}>${btnText}</button>
              <button type="button" class="mini-icon-btn" data-del-task="${t.id}" title="O'chirish">✕</button>
            </div>
          </div>
          <div class="task-card-bottom">
            <div class="mini-progress-track">
              <div class="mini-progress-fill ${isDone ? 'done' : ''}" style="width:${pct}%"></div>
            </div>
            <span class="task-pct-badge">${pct}%</span>
          </div>
        </div>
      `;
    }).join('');
  }

  const quests = [
    { title: '1 ta vazifani taymer bilan 100% tugatish', done: stats.fullDone >= 1, xp: '+40 XP' },
    { title: 'Umumiy bajarilishni 50%+ ga yetkazish', done: stats.donePct >= 50, xp: '+30 XP' },
    { title: 'Yordamchi bilan kunlik reja tuzish', done: state.chatCountToday >= 1, xp: '+15 XP' }
  ];
  document.getElementById('questsList').innerHTML = quests.map(q => `
    <div class="quest-item ${q.done ? 'done' : ''}">
      <span style="font-size:0.8rem;">${q.done ? '✅' : '○'} ${q.title}</span>
      <span style="font-size:0.73rem;font-weight:700;color:var(--warm);">${q.xp}</span>
    </div>
  `).join('');
}

function addTask(title, priority = 'needed', mins = 25) {
  const clean = title.trim();
  if (!clean) return;
  const targetSec = Math.max(5, Math.min(180, Number(mins) || 25)) * 60;
  state.tasks.unshift({
    id: 't_' + Date.now(),
    title: clean,
    priority: normalizePriority(priority),
    targetSeconds: targetSec,
    spentSeconds: 0,
    done: false
  });
  saveState();
  renderHud();
  renderTasksDrawer();
  renderStatsDrawer();
}

/* === STATISTIKA REJIMI === */
const STATS_RING_CIRC = 314.16;

function renderStatsDrawer() {
  const s = computeStats();
  document.getElementById('statsDonePct').textContent = `${s.donePct}%`;
  document.getElementById('statsRemainPct').textContent = `${s.remainPct}%`;
  document.getElementById('statsFullDoneCount').textContent = `${s.fullDone}/${s.totalTasks}`;
  document.getElementById('statsSpentMins').textContent = `${s.spentMins} daq`;
  document.getElementById('statsRemainMins').textContent = `${s.remainMins} daq`;

  const offset = STATS_RING_CIRC * (1 - s.donePct / 100);
  document.getElementById('statsRingArc').style.strokeDashoffset = String(offset.toFixed(2));

  const prioHtml = ['critical', 'needed', 'optional'].map(key => {
    const meta = PRIO_META[key];
    const g = s.byPrio[key];
    return `
      <div class="stats-prio-row">
        <div class="stats-prio-head">
          <span class="prio-chip ${key}">${meta.label} (${g.done}/${g.count})</span>
          <span class="stats-prio-nums"><strong>${g.pct}%</strong> • Qolgan: ${g.remainPct}%</span>
        </div>
        <div class="mini-progress-track">
          <div class="mini-progress-fill ${g.pct >= 100 ? 'done' : ''}" style="width:${g.pct}%"></div>
        </div>
      </div>
    `;
  }).join('');
  document.getElementById('statsPrioList').innerHTML = prioHtml;

  const taskRows = state.tasks.length
    ? state.tasks.map(t => {
        const pct = getTaskPct(t);
        const remPct = Math.max(0, 100 - pct);
        const icon = t.priority === 'critical' ? '🔴' : t.priority === 'optional' ? '🟢' : '🟡';
        return `
          <button type="button" class="stats-task-row" data-start-task="${t.id}">
            <span class="stats-task-name">${icon} ${escapeHtml(t.title)}</span>
            <span class="stats-task-right">
              <span style="color:${pct >= 100 ? 'var(--success)' : 'var(--warm)'}">${pct}%</span>
              <span style="color:var(--text-muted);font-weight:500;">${pct >= 100 ? '✓' : `(-${remPct}%)`}</span>
            </span>
          </button>
        `;
      }).join('')
    : `<p class="muted-text" style="text-align:center;padding:10px;">Vazifa qo'shilmagan</p>`;
  document.getElementById('statsTaskBreakdown').innerHTML = taskRows;

  // 7-day history bars
  const daysShort = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];
  const bars = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const val = i === 0 ? s.donePct : (Number(state.dailyStats?.[key]) || 0);
    bars.push(`
      <div class="week-col">
        <span class="week-bar-pct">${val}%</span>
        <div class="week-bar-track"><div class="week-bar-fill" style="height:${Math.max(4, val)}%"></div></div>
        <span class="week-bar-day">${daysShort[d.getDay()]}</span>
      </div>
    `);
  }
  document.getElementById('statsWeekBars').innerHTML = bars.join('');
}

/* === PERSISTENT TASK-LINKED DEEP FOCUS TIMER === */
const RING_CIRC = 578.05;
const focus = {
  taskId: null,
  total: 25 * 60,
  remaining: 25 * 60,
  running: false,
  endTime: null,
  lastTickMs: null,
  timerId: null,
  taskTitle: "Chuqur o'qish sessiyasi",
  sound: 'none',
  audioCtx: null,
  noiseNode: null
};

function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = String(Math.floor(s / 60)).padStart(2, '0');
  const r = String(s % 60).padStart(2, '0');
  return `${m}:${r}`;
}

function persistTimerState() {
  if (focus.running && focus.endTime) {
    state.activeTimer = {
      running: true,
      taskId: focus.taskId,
      taskTitle: focus.taskTitle,
      total: focus.total,
      remaining: focus.remaining,
      endTime: focus.endTime,
      lastSavedMs: Date.now()
    };
  } else {
    state.activeTimer = null;
  }
  saveState();
}

function updateFocusUI() {
  const str = formatClock(focus.remaining);
  document.getElementById('focusDigits').textContent = str;
  document.getElementById('hudTimerText').textContent = str;
  document.getElementById('hudTimerBtn').classList.toggle('running', focus.running);

  const progress = 1 - focus.remaining / Math.max(1, focus.total);
  document.getElementById('focusRingArc').style.strokeDashoffset = String((RING_CIRC * progress).toFixed(2));
  document.getElementById('focusStartBtn').textContent = focus.running ? '⏸ Pauza va saqlash' : '▶ Boshlash';
  document.getElementById('focusStateLabel').textContent = focus.running
    ? (focus.total <= 300 && !focus.taskId ? 'Dam olish vaqti...' : 'Chuqur fokus faol...')
    : 'Tayyor';

  const taskBanner = document.getElementById('focusTaskBanner');
  const presetsRow = document.getElementById('focusPresetsRow');
  const freeBtn = document.getElementById('focusFreeModeBtn');

  if (focus.taskId) {
    const task = state.tasks.find(t => t.id === focus.taskId);
    if (task) {
      const pct = getTaskPct(task);
      const meta = PRIO_META[task.priority] || PRIO_META.needed;
      taskBanner.hidden = false;
      presetsRow.hidden = true;
      freeBtn.hidden = false;
      document.getElementById('focusModeHeading').textContent = 'Vazifa Taymeri';
      document.getElementById('focusTaskSubtitle').textContent = task.title;
      const chip = document.getElementById('focusTaskPrioChip');
      chip.textContent = meta.label;
      chip.className = `prio-chip ${task.priority}`;
      document.getElementById('focusTaskPctText').textContent = `${pct}% bajarildi`;
      document.getElementById('focusTaskBarFill').style.width = `${pct}%`;
      return;
    }
  }
  taskBanner.hidden = true;
  presetsRow.hidden = false;
  freeBtn.hidden = true;
  document.getElementById('focusModeHeading').textContent = 'Deep Focus Rejimi';
  document.getElementById('focusTaskSubtitle').textContent = focus.taskTitle;
}

function stopAmbientSound() {
  try {
    if (focus.noiseNode) { focus.noiseNode.stop(); focus.noiseNode.disconnect(); focus.noiseNode = null; }
  } catch {}
}

function startAmbientSound(type) {
  stopAmbientSound();
  focus.sound = type;
  if (type === 'none') return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!focus.audioCtx) focus.audioCtx = new AudioCtx();
    const ctx = focus.audioCtx;
    if (ctx.state === 'suspended') ctx.resume();

    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (type === 'brown') {
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 2.8;
      } else {
        data[i] = (lastOut + 0.08 * white) / 1.08;
        lastOut = data[i];
        data[i] *= 1.4;
      }
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = type === 'rain' ? 1100 : 380;
    const gain = ctx.createGain();
    gain.gain.value = 0.14;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
    focus.noiseNode = src;
  } catch {}
}

function startTaskFocus(taskId) {
  const task = state.tasks.find(t => t.id === taskId);
  if (!task) return;
  if (getTaskPct(task) >= 100) {
    showToast('Bu vazifa allaqachon 100% bajarilgan ✓');
    return;
  }
  stopFocusTimer(true);
  focus.taskId = task.id;
  focus.taskTitle = task.title;
  focus.total = task.targetSeconds;
  focus.remaining = Math.max(1, task.targetSeconds - task.spentSeconds);
  document.getElementById('tasksDrawer').hidden = true;
  document.getElementById('statsDrawer').hidden = true;
  setMood('focused');
  updateFocusUI();
  document.getElementById('focusOverlay').hidden = false;
  toggleFocusRun();
}

function openFocusMode(mins = null, taskTitle = null) {
  if (mins) {
    stopFocusTimer(true);
    focus.taskId = null;
    focus.total = mins * 60;
    focus.remaining = mins * 60;
    document.querySelectorAll('.preset-pill').forEach(p => {
      p.classList.toggle('active', Number(p.dataset.mins) === mins);
    });
  }
  if (taskTitle) focus.taskTitle = taskTitle;
  setMood(focus.total <= 300 && !focus.taskId ? 'relaxed' : 'focused');
  updateFocusUI();
  document.getElementById('focusOverlay').hidden = false;
}

function applyElapsedToTask(elapsedSec) {
  if (!focus.taskId || elapsedSec <= 0) return;
  const task = state.tasks.find(t => t.id === focus.taskId);
  if (!task) return;
  task.spentSeconds = Math.min(task.targetSeconds, task.spentSeconds + elapsedSec);
  if (task.spentSeconds >= task.targetSeconds) task.done = true;
}

function stopFocusTimer(silent = false) {
  if (focus.running && focus.lastTickMs) {
    const delta = Math.max(0, Math.floor((Date.now() - focus.lastTickMs) / 1000));
    if (delta > 0) applyElapsedToTask(delta);
  }
  const hadTask = focus.taskId;
  focus.running = false;
  focus.endTime = null;
  focus.lastTickMs = null;
  clearInterval(focus.timerId);
  focus.timerId = null;
  stopAmbientSound();
  persistTimerState();
  renderHud();
  renderTasksDrawer();
  renderStatsDrawer();
  updateFocusUI();
  if (!silent && hadTask) {
    const task = state.tasks.find(t => t.id === hadTask);
    if (task && getTaskPct(task) < 100) {
      showToast(`Pauza: "${task.title}" — ${getTaskPct(task)}% saqlandi`);
    }
  }
}

function completeFocusSession() {
  const completedTaskId = focus.taskId;
  const completedTitle = focus.taskTitle;
  const isBreak = !completedTaskId && focus.total <= 300;

  if (completedTaskId) {
    const task = state.tasks.find(t => t.id === completedTaskId);
    if (task) {
      task.spentSeconds = task.targetSeconds;
      task.done = true;
    }
  }

  focus.running = false;
  focus.endTime = null;
  focus.lastTickMs = null;
  clearInterval(focus.timerId);
  focus.timerId = null;
  stopAmbientSound();
  focus.taskId = null;
  focus.total = 25 * 60;
  focus.remaining = 25 * 60;
  persistTimerState();
  updateFocusUI();
  document.getElementById('focusOverlay').hidden = true;

  if (isBreak) {
    setMood('default');
    pushMessage('alya', "Tanaffus tugadi! Endi keyingi vazifani 100% qilamizmi?", {
      type: 'open-tasks', label: '✅ Tasklarga qaytish', xp: 'Davom'
    });
  } else {
    state.focusSessionsToday += 1;
    setMood('happy');
    let xpGain = 40;
    if (completedTaskId) {
      const task = state.tasks.find(t => t.id === completedTaskId);
      xpGain = task ? (PRIO_META[task.priority]?.xp || 30) : 40;
    }
    awardXp(xpGain, completedTaskId ? `100% Bajarildi: ${completedTitle}` : 'Fokus sessiyasi yakunlandi!');
    const stats = computeStats();
    pushMessage(
      'alya',
      `🔥 Ajoyib! "${completedTitle}" 100% yakunlandi (+${xpGain} XP). Umumiy statistika: ${stats.donePct}% bajarildi, yana ${stats.remainPct}% qoldi!`,
      { type: 'open-stats', label: `📊 Statistikani ko'rish (${stats.donePct}%)`, xp: `Qoldi: ${stats.remainPct}%` }
    );
  }
  renderHud();
  renderTasksDrawer();
  renderStatsDrawer();
}

function runTimerTick() {
  if (!focus.running || !focus.endTime) return;
  const now = Date.now();
  const prevMs = focus.lastTickMs || now;
  const elapsed = Math.floor((now - prevMs) / 1000);
  if (elapsed > 0) {
    focus.lastTickMs = prevMs + elapsed * 1000;
    applyElapsedToTask(elapsed);
  }
  focus.remaining = Math.max(0, Math.ceil((focus.endTime - now) / 1000));
  if (focus.remaining <= 0) {
    completeFocusSession();
    return;
  }
  persistTimerState();
  renderHud();
  updateFocusUI();
}

function toggleFocusRun() {
  if (focus.running) { stopFocusTimer(false); return; }
  focus.running = true;
  focus.lastTickMs = Date.now();
  focus.endTime = Date.now() + focus.remaining * 1000;
  setMood(focus.total <= 300 && !focus.taskId ? 'relaxed' : 'focused');
  if (focus.sound !== 'none') startAmbientSound(focus.sound);
  persistTimerState();
  updateFocusUI();
  focus.timerId = setInterval(runTimerTick, 1000);
}

function syncActiveTimerOnLoad() {
  const saved = state.activeTimer;
  if (!saved || !saved.running || !saved.endTime) return;
  const now = Date.now();
  const elapsedSinceSave = Math.max(0, Math.floor((now - (saved.lastSavedMs || now)) / 1000));
  focus.taskId = saved.taskId || null;
  focus.taskTitle = saved.taskTitle || "Chuqur o'qish sessiyasi";
  focus.total = saved.total || 25 * 60;
  if (elapsedSinceSave > 0) applyElapsedToTask(elapsedSinceSave);

  const rem = Math.ceil((saved.endTime - now) / 1000);
  if (rem <= 0) {
    completeFocusSession();
  } else {
    focus.remaining = rem;
    focus.running = true;
    focus.endTime = saved.endTime;
    focus.lastTickMs = now;
    focus.timerId = setInterval(runTimerTick, 1000);
    updateFocusUI();
  }
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && focus.running) runTimerTick();
});

/* === DYNAMIC LISTMODELS GEMINI AI + SMART OFFLINE COACH === */
async function discoverGeminiModels(apiKey) {
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data?.error?.message || `HTTP ${res.status}` };
    const models = (data.models || [])
      .filter(m =>
        Array.isArray(m.supportedGenerationMethods) &&
        m.supportedGenerationMethods.includes('generateContent') &&
        /gemini/i.test(m.name) &&
        !/(embedding|aqa|tts|image|vision|robotics|computer-use)/i.test(m.name)
      )
      .map(m => m.name.replace(/^models\//, ''));
    models.sort((a, b) => {
      const score = (n) => (/flash/i.test(n) ? 20 : 0) + (/3\.|2\.5/.test(n) ? 15 : 0) + (/2\.0/.test(n) ? 10 : 0);
      return score(b) - score(a);
    });
    return { ok: true, models: models.length ? models : FALLBACK_MODELS };
  } catch (e) {
    return { ok: false, error: e?.message || 'Network error' };
  }
}

async function callGeminiLive(apiKey, systemText, contents) {
  let candidateModels = state.activeModel ? [state.activeModel] : [];
  if (!candidateModels.length) {
    const disc = await discoverGeminiModels(apiKey);
    if (!disc.ok) return { ok: false, error: disc.error };
    candidateModels = disc.models;
  }

  let errors = [];
  for (const model of candidateModels.slice(0, 6)) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemText }] },
          contents
        })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const reply = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim();
        if (reply) {
          state.activeModel = model;
          saveState();
          return { ok: true, reply, model };
        }
      }
      const msg = data?.error?.message || `HTTP ${res.status}`;
      errors.push(`${model}: ${msg}`);
      if (res.status === 400 && /API key/i.test(msg)) break;
      if (res.status === 403) break;
    } catch (e) {
      errors.push(`${model}: ${e?.message || 'Network error'}`);
    }
  }

  if (state.activeModel) {
    state.activeModel = '';
    saveState();
    return callGeminiLive(apiKey, systemText, contents);
  }
  return { ok: false, error: errors[0] || 'No supported Gemini model found' };
}

function parseDirectives(rawText) {
  let text = rawText;
  let mood = null;
  let action = null;

  const moodMatch = text.match(/\[MOOD:(default|focused|happy|strict|thinking|relaxed)\]/i);
  if (moodMatch) { mood = moodMatch[1].toLowerCase(); text = text.replace(moodMatch[0], '').trim(); }

  const focusMatch = text.match(/\[FOCUS:(\d{1,2})\]/i);
  if (focusMatch) {
    const mins = Math.min(60, Math.max(5, Number(focusMatch[1])));
    action = { type: 'focus', mins, label: `▶ Fokus taymer (${mins}:00)`, xp: mins <= 5 ? 'Dam olish' : '+40 XP' };
    text = text.replace(focusMatch[0], '').trim();
  }

  const taskMatch = text.match(/\[TASK:([^\]]+)\]/i);
  if (taskMatch) { addTask(taskMatch[1].trim(), 'needed', 25); text = text.replace(taskMatch[0], '').trim(); }

  return { text, mood, action };
}

function runOfflineCoach(prompt) {
  const q = prompt.toLowerCase();
  const stats = computeStats();

  if (q.includes('stat') || q.includes('foiz') || q.includes('natija')) {
    setMood('thinking');
    return {
      text: `Bugungi natijangiz: ${stats.donePct}% bajarildi, yana ${stats.remainPct}% qilishingiz kerak (${stats.fullDone}/${stats.totalTasks} vazifa 100%).`,
      action: { type: 'open-stats', label: '📊 Statistika rejimini ochish', xp: `${stats.donePct}%` }
    };
  }

  const taskAdd = prompt.match(/^(?:vazifa qo['’`]?sh|qo['’`]?sh|add task)\s*[:\-]?\s*(.+)$/i);
  if (taskAdd) {
    const title = taskAdd[1].trim();
    addTask(title, 'critical', 25);
    setMood('happy');
    return {
      text: `Tayyor! "${title}" (Eng kerakli • 25 daq) qo'shildi. Task rejimidan bosib boshlang!`,
      action: { type: 'open-tasks', label: '✅ Task rejimini ochish', xp: 'Boshlash' }
    };
  }

  const minMatch = q.match(/(\d{1,2})\s*(?:daqiqa|min|m\b)/);
  if (q.includes('fokus') || q.includes('focus') || q.includes('taymer') || q.includes('boshla')) {
    const mins = minMatch ? Math.min(60, Math.max(5, Number(minMatch[1]))) : 25;
    setMood('focused');
    return {
      text: `Zo'r qaror! ${mins} daqiqa faqat natija uchun ishlaymiz.`,
      action: { type: 'focus', mins, label: `▶ Fokus taymer (${mins}:00)`, xp: '+40 XP', title: `${mins} daqiqalik chuqur fokus` }
    };
  }

  if (q.includes('dangasa') || q.includes('qattiq') || q.includes("turg'iz") || q.includes('erinyap')) {
    setMood('strict');
    const first = state.tasks.find(t => getTaskPct(t) < 100);
    return {
      text: first
        ? `Bahonani yig'ishtiramiz! Hali ${stats.remainPct}% ish qolgan. "${first.title}" (${getTaskPct(first)}%) kutib turibdi!`
        : "Vaqt ketmoqda! Task rejimiga bitta muhim vazifa qo'shib boshlang.",
      action: { type: 'open-tasks', label: '✅ Vazifani hozir boshlash', xp: `Qoldi: ${stats.remainPct}%` }
    };
  }

  if (q.includes('reja') || q.includes('tahlil') || q.includes('bugun')) {
    setMood('thinking');
    const pending = state.tasks.filter(t => getTaskPct(t) < 100);
    if (!pending.length) {
      setMood('happy');
      return { text: "Bugungi barcha vazifalar 100% bajarilgan! Yangi vazifa qo'shishingiz mumkin." };
    }
    const listStr = pending.slice(0, 3).map((t, i) => `${i + 1}. ${t.title} (${getTaskPct(t)}%)`).join('\n');
    return {
      text: `Bugungi tartib (${stats.donePct}% bajarildi, ${stats.remainPct}% qoldi):\n${listStr}`,
      action: { type: 'open-tasks', label: '✅ Taskdan tanlab boshlash', xp: `${pending.length} ta` }
    };
  }

  setMood('default');
  return { text: `Menga "Statistikam qanday?", "Rejamni tuz" yoki "Vazifa qo'sh: ..." deb yozing. Task rejimidan vazifani bosib taymer bilan 100% qiling!` };
}

async function sendUserMessage(rawText) {
  const text = rawText.trim();
  if (!text) return;
  state.chatCountToday += 1;
  pushMessage('user', text);

  const key = (state.aiKey || '').trim();
  if (key) {
    setMood('thinking');
    const stats = computeStats();
    const pending = state.tasks.filter(t => getTaskPct(t) < 100).map(t => `${t.title} (${PRIO_META[t.priority].short}, ${getTaskPct(t)}%)`).join('; ') || 'yoq';
    const sys = `You are Star Dragon, a sharp, loyal, supportive AI study companion inside FocusMate.
Reply concisely in Uzbek (2-3 short sentences).
Study track: ${state.studyTrack}. Level ${getLevelInfo(state.xp).level}, ${state.xp} XP, ${state.streak}-day streak.
Today's task completion: ${stats.donePct}% done, ${stats.remainPct}% remaining. Pending tasks: ${pending}.
Note: Tasks can only reach 100% by running their Focus Timer to completion.
ALWAYS start with one mood tag: [MOOD:default], [MOOD:focused], [MOOD:happy], [MOOD:strict], [MOOD:thinking], or [MOOD:relaxed].
If suggesting a timer, append [FOCUS:25] (or 15, 50, 5). If user asks to add a task, append [TASK:Task title].`;

    aiHistory.push({ role: 'user', parts: [{ text }] });
    const box = document.getElementById('chatMessages');
    const typing = document.createElement('div');
    typing.className = 'msg-row alya';
    typing.innerHTML = `<img src="./assets/dragon-avatar.webp" class="msg-avatar"/><div class="msg-bubble">Yozmoqda...</div>`;
    box.appendChild(typing);
    box.scrollTop = box.scrollHeight;

    const res = await callGeminiLive(key, sys, aiHistory.slice(-12));
    typing.remove();

    if (res.ok) {
      aiHistory.push({ role: 'model', parts: [{ text: res.reply }] });
      const parsed = parseDirectives(res.reply);
      if (parsed.mood) setMood(parsed.mood);
      pushMessage('alya', parsed.text, parsed.action);
      renderTasksDrawer();
      renderStatsDrawer();
      return;
    } else {
      aiHistory.pop();
      setMood('strict');
      pushMessage('alya', `⚠️ Gemini ulanmadi (${res.error}). Sozlamalarda "Test" ni bosing.`);
      return;
    }
  }

  const local = runOfflineCoach(text);
  pushMessage('alya', local.text, local.action || null);
  renderTasksDrawer();
}

/* === EVENT WIRING === */
document.getElementById('chatForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const inp = document.getElementById('chatInput');
  const val = inp.value;
  inp.value = '';
  sendUserMessage(val);
});

document.addEventListener('click', (e) => {
  const qBtn = e.target.closest('[data-prompt]');
  if (qBtn) { sendUserMessage(qBtn.dataset.prompt); return; }

  if (e.target.closest('[data-open-tasks]')) { renderTasksDrawer(); document.getElementById('tasksDrawer').hidden = false; return; }
  if (e.target.closest('[data-open-stats]')) { renderStatsDrawer(); document.getElementById('statsDrawer').hidden = false; return; }

  const focusCard = e.target.closest('[data-start-focus]');
  if (focusCard) { openFocusMode(Number(focusCard.dataset.startFocus), focusCard.dataset.focusTitle); return; }

  const closeBtn = e.target.closest('[data-close]');
  if (closeBtn) { document.getElementById(closeBtn.dataset.close).hidden = true; return; }

  const startTaskBtn = e.target.closest('[data-start-task]');
  if (startTaskBtn && !e.target.closest('[data-del-task]')) {
    startTaskFocus(startTaskBtn.dataset.startTask);
    return;
  }

  const delTask = e.target.closest('[data-del-task]');
  if (delTask) {
    const id = delTask.dataset.delTask;
    if (focus.taskId === id) { stopFocusTimer(true); focus.taskId = null; }
    state.tasks = state.tasks.filter(x => x.id !== id);
    saveState(); renderHud(); renderTasksDrawer(); renderStatsDrawer();
    return;
  }

  const prioTab = e.target.closest('[data-prio-filter]');
  if (prioTab) {
    activePrioFilter = prioTab.dataset.prioFilter;
    document.querySelectorAll('[data-prio-filter]').forEach(b => b.classList.toggle('active', b === prioTab));
    renderTasksDrawer();
    return;
  }

  const pickBg = e.target.closest('[data-pick-bg]');
  if (pickBg) { setBackground(pickBg.dataset.pickBg); document.getElementById('themesDrawer').hidden = true; return; }

  const preset = e.target.closest('.preset-pill');
  if (preset) { openFocusMode(Number(preset.dataset.mins)); return; }

  const amb = e.target.closest('.ambient-pill');
  if (amb) {
    document.querySelectorAll('.ambient-pill').forEach(b => b.classList.toggle('active', b === amb));
    focus.sound = amb.dataset.sound;
    if (focus.running) startAmbientSound(focus.sound);
  }
});

const DRAGON_TAPS = [
  { mood: 'default', text: "✨ Vazifani bosib boshlang — 100% ga yetkazamiz!" },
  { mood: 'focused', text: "⚡ Har bir daqiqa statistikangizga foiz qo'shadi!" },
  { mood: 'happy', text: "🌟 Barakalla, maqsad sari qat'iy davom eting!" },
  { mood: 'strict', text: "🔥 Eng kerakli vazifadan boshlang, chalg'imang!" }
];
let tapIdx = 0;
document.getElementById('companionStage').addEventListener('click', () => {
  const item = DRAGON_TAPS[tapIdx % DRAGON_TAPS.length];
  tapIdx++;
  setMood(item.mood);
  showToast(item.text);
});

document.getElementById('hudLevelBtn').addEventListener('click', () => { renderStatsDrawer(); document.getElementById('statsDrawer').hidden = false; });
document.getElementById('hudTimerBtn').addEventListener('click', () => openFocusMode());
document.getElementById('closeFocusBtn').addEventListener('click', () => { document.getElementById('focusOverlay').hidden = true; });
document.getElementById('focusStartBtn').addEventListener('click', toggleFocusRun);
document.getElementById('focusResetBtn').addEventListener('click', () => {
  stopFocusTimer(true);
  if (focus.taskId) {
    const t = state.tasks.find(x => x.id === focus.taskId);
    focus.remaining = t ? Math.max(1, t.targetSeconds - t.spentSeconds) : focus.total;
  } else {
    focus.remaining = focus.total;
  }
  updateFocusUI();
});
document.getElementById('focusFreeModeBtn').addEventListener('click', () => {
  stopFocusTimer(false);
  openFocusMode(25, "Erkin chuqur o'qish");
});

document.getElementById('openTasksBtn').addEventListener('click', () => { renderTasksDrawer(); document.getElementById('tasksDrawer').hidden = false; });
document.getElementById('openStatsBtn').addEventListener('click', () => { renderStatsDrawer(); document.getElementById('statsDrawer').hidden = false; });
document.getElementById('jumpToStatsBtn').addEventListener('click', () => {
  document.getElementById('tasksDrawer').hidden = true;
  renderStatsDrawer();
  document.getElementById('statsDrawer').hidden = false;
});
document.getElementById('jumpToTasksBtn').addEventListener('click', () => {
  document.getElementById('statsDrawer').hidden = true;
  renderTasksDrawer();
  document.getElementById('tasksDrawer').hidden = false;
});

document.getElementById('openThemesBtn').addEventListener('click', () => { setBackground(state.bg); document.getElementById('themesDrawer').hidden = false; });
document.getElementById('openSettingsBtn').addEventListener('click', () => {
  document.getElementById('apiKeyInput').value = state.aiKey || '';
  document.getElementById('studyTrackSelect').value = state.studyTrack || 'IELTS 8.0+ & SAT Math';
  document.getElementById('settingsDrawer').hidden = false;
});

document.getElementById('toggleChatBtn').addEventListener('click', () => {
  const zone = document.getElementById('floatingChatZone');
  const dragon = document.getElementById('companionStage');
  const collapsed = zone.classList.toggle('collapsed');
  dragon.classList.toggle('expanded-space', collapsed);
});

document.getElementById('clearChatBtn').addEventListener('click', () => {
  aiHistory = [];
  state.messages = [DEFAULT_STATE.messages[0]];
  saveState(); renderChat(); setMood('default');
  document.getElementById('settingsDrawer').hidden = true;
  showToast('Suhbat yangilandi');
});

document.getElementById('addTaskForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const inp = document.getElementById('newTaskInput');
  const prio = document.getElementById('newTaskPrio').value;
  const mins = Number(document.getElementById('newTaskMins').value) || 25;
  addTask(inp.value, prio, mins);
  inp.value = '';
  showToast(`Vazifa qo'shildi (${mins} daq) ✓`);
});

document.getElementById('saveKeyBtn').addEventListener('click', () => {
  state.aiKey = document.getElementById('apiKeyInput').value.trim();
  state.activeModel = '';
  saveState();
  document.getElementById('apiTestStatus').textContent = state.aiKey ? 'Kalit saqlandi ✓ ("Test" ni bosing)' : "Kalit o'chirildi";
});

document.getElementById('testKeyBtn').addEventListener('click', async () => {
  const key = document.getElementById('apiKeyInput').value.trim();
  const statusEl = document.getElementById('apiTestStatus');
  if (!key) { statusEl.textContent = 'Avval API kalitni kiriting'; return; }
  state.aiKey = key;
  state.activeModel = '';
  saveState();
  statusEl.textContent = 'Tekshirilmoqda...';
  const res = await callGeminiLive(key, 'Reply with OK.', [{ role: 'user', parts: [{ text: 'Say OK' }] }]);
  if (res.ok) {
    statusEl.textContent = `✓ Ulandi! Faol model: ${res.model}`;
    setMood('happy');
  } else {
    statusEl.textContent = `⚠️ Xato: ${res.error}`;
  }
});

document.getElementById('studyTrackSelect').addEventListener('change', (e) => {
  state.studyTrack = e.target.value;
  saveState();
  showToast(`Yo'nalish: ${state.studyTrack}`);
});

document.getElementById('exportBtn').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'focusmate-backup.json'; a.click();
  URL.revokeObjectURL(url);
});

document.getElementById('importInput').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const parsed = JSON.parse(r.result);
      state = { ...structuredClone(DEFAULT_STATE), ...parsed };
      state.tasks = (state.tasks || []).map(normalizeTask);
      saveState(); initApp(); showToast("Ma'lumotlar tiklandi ✓");
    } catch { showToast("Noto'g'ri fayl"); }
  };
  r.readAsText(file);
});

document.getElementById('voiceBtn').addEventListener('click', () => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { showToast("Bu brauzerda ovozli yozish qo'llab-quvvatlanmaydi"); return; }
  const rec = new SR();
  rec.lang = 'uz-UZ';
  const btn = document.getElementById('voiceBtn');
  btn.classList.add('listening');
  rec.onresult = (ev) => { document.getElementById('chatInput').value = ev.results[0][0].transcript; btn.classList.remove('listening'); };
  rec.onerror = () => btn.classList.remove('listening');
  rec.onend = () => btn.classList.remove('listening');
  rec.start();
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPwaPrompt = e; });
document.getElementById('installPwaBtn').addEventListener('click', async () => {
  if (deferredPwaPrompt) { deferredPwaPrompt.prompt(); await deferredPwaPrompt.userChoice; deferredPwaPrompt = null; }
  else { showToast('Chrome menyusidan "Add to Home screen" ni bosing'); }
});

function initApp() {
  setMood(state.mood || 'default');
  setBackground(state.bg || 'cyber');
  renderHud();
  renderChat();
  renderTasksDrawer();
  renderStatsDrawer();
  updateFocusUI();
  syncActiveTimerOnLoad();
}

initApp();
