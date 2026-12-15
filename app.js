const STORAGE_KEY = 'focusmate_dragon_v15';
const PREV_KEYS = ['focusmate_dragon_v14', 'focusmate_dragon_v13', 'focusmate_dragon_v12'];
const FALLBACK_MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'];

const PRIO_META = {
  critical: { label: '🔴 Eng kerakli', short: 'Eng kerakli', xp: 40, order: 0 },
  needed:   { label: '🟡 Kerakli', short: 'Kerakli', xp: 25, order: 1 },
  optional: { label: '🟢 Uncha kerakli emas', short: 'Uncha emas', xp: 15, order: 2 }
};

const MOODS = {
  default:  { label: '✨ Nova • Tayyor',    cls: '' },
  focused:  { label: '⚡ Nova • Diqqat',     cls: 'mood-focused' },
  happy:    { label: '🌟 Nova • Xursand',    cls: 'mood-happy' },
  strict:   { label: "🔥 Nova • Qattiqqo'l", cls: 'mood-strict' },
  thinking: { label: '🔮 Nova • Tahlil',     cls: '' },
  relaxed:  { label: '☕ Nova • Dam olish',  cls: 'mood-happy' }
};

const DEFAULT_STUDY_APPS = [
  { id: 'app_quizlet', icon: '🧠', name: 'Quizlet', url: 'https://quizlet.com' },
  { id: 'app_ielts',   icon: '📖', name: 'IELTS',   url: 'https://ieltsonlinetests.com' },
  { id: 'app_desmos',  icon: '📐', name: 'SAT Math', url: 'https://www.desmos.com/calculator' },
  { id: 'app_trans',   icon: '🌐', name: 'Tarjimon', url: 'https://translate.google.com' }
];

function isNativeAndroid() {
  try {
    return Boolean(window.AndroidFocus && typeof window.AndroidFocus.isNativeApp === 'function' && window.AndroidFocus.isNativeApp());
  } catch {
    return false;
  }
}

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
  strictLock: true,
  escapeCountToday: 0,
  focusSessionsToday: 0,
  chatCountToday: 0,
  studyApps: DEFAULT_STUDY_APPS,
  nativeAllowedApps: [], // [{ name, pkg, icon }] when inside FocusMate.apk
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
      text: "Salom! Yuqoridagi panelga faqat dars ilovalaringizni tanlab qo'ying. Task boshlaganda Qattiq Qulf yoqiladi — 100% tugagach dam olish ochiladi!",
      action: { type: 'open-tasks', label: '✅ Task rejimini boshlash', xp: '🔒 Qulf' }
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
    if (!raw) {
      for (const k of PREV_KEYS) {
        raw = localStorage.getItem(k);
        if (raw) break;
      }
    }
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    const merged = { ...structuredClone(DEFAULT_STATE), ...parsed };
    merged.tasks = Array.isArray(merged.tasks) ? merged.tasks.map(normalizeTask) : structuredClone(DEFAULT_STATE.tasks);
    merged.studyApps = Array.isArray(merged.studyApps) && merged.studyApps.length ? merged.studyApps : structuredClone(DEFAULT_STUDY_APPS);
    if (!Array.isArray(merged.nativeAllowedApps)) merged.nativeAllowedApps = [];
    if (typeof merged.strictLock !== 'boolean') merged.strictLock = true;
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
let wakeLockSentinel = null;
let authorizedStudyExitUntil = 0;
let installedNativeAppsCache = null;

function saveState() {
  recordTodayStat();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function syncNativeAllowedPackages() {
  if (!isNativeAndroid()) return;
  try {
    const pkgs = (state.nativeAllowedApps || []).map(a => a.pkg);
    window.AndroidFocus.setAllowedApps(JSON.stringify(pkgs));
  } catch {}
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
  return { level: Math.floor(Math.max(0, xp) / 150) + 1 };
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 2800);
}

const DRAGON_ANIM_CLASSES = ['anim-idle','anim-happy','anim-focus','anim-strict','anim-thinking','anim-sleep','anim-spin','anim-dash','anim-dance','anim-listen'];

function spawnDragonParticles(kind = 'star', count = 7) {
  const host = document.getElementById('dragonParticles');
  if (!host) return;
  const sets = {
    star: ['✦', '✨', '⭐', '💫'],
    focus: ['⚡', '✦', '🔷', '✨'],
    fire: ['🔥', '💢', '⚡', '✦'],
    sleep: ['💤', '🌙', '✨'],
    dance: ['🎉', '🌟', '✨', '💫', '⭐'],
    think: ['🔮', '✦', '💫']
  };
  const pool = sets[kind] || sets.star;
  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = 'd-particle';
    el.textContent = pool[i % pool.length];
    const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.5 - 0.25);
    const dist = 42 + Math.random() * 44;
    el.style.setProperty('--tx', `${Math.round(Math.cos(angle) * dist)}px`);
    el.style.setProperty('--ty', `${Math.round(Math.sin(angle) * dist - 22)}px`);
    el.style.setProperty('--rot', `${Math.round(Math.random() * 240 - 120)}deg`);
    host.appendChild(el);
    setTimeout(() => el.remove(), 1200);
  }
}

function playDragonAnim(animName, particleKind = null, revertToIdleMs = 0) {
  const stage = document.getElementById('companionStage');
  if (!stage) return;
  stage.classList.remove(...DRAGON_ANIM_CLASSES);
  void stage.offsetWidth;
  stage.classList.add(`anim-${animName}`);
  if (particleKind) spawnDragonParticles(particleKind, animName === 'dance' ? 12 : 7);
  clearTimeout(playDragonAnim._t);
  if (revertToIdleMs > 0) {
    playDragonAnim._t = setTimeout(() => {
      stage.classList.remove(...DRAGON_ANIM_CLASSES);
      stage.classList.add(focus.running ? 'anim-focus' : 'anim-idle');
    }, revertToIdleMs);
  }
}

function setMood(moodKey) {
  if (!MOODS[moodKey]) moodKey = 'default';
  state.mood = moodKey;
  document.getElementById('companionTag').textContent = MOODS[moodKey].label;
  const aura = document.getElementById('companionAura');
  aura.className = 'companion-aura ' + (MOODS[moodKey].cls || '');
  const moodAnimMap = {
    default:  ['idle', null, 0],
    focused:  ['focus', 'focus', 0],
    happy:    ['happy', 'star', 1600],
    strict:   ['strict', 'fire', 1300],
    thinking: ['thinking', 'think', 0],
    relaxed:  ['sleep', 'sleep', 0]
  };
  const [aName, pKind, rev] = moodAnimMap[moodKey] || ['idle', null, 0];
  playDragonAnim(aName, pKind, rev);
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
  state.xp = Math.max(0, state.xp + amount);
  const after = getLevelInfo(state.xp).level;
  saveState();
  renderHud();
  if (after > before) {
    setMood('happy');
    showToast(`🎉 Yangi daraja: Lv.${after}! (+${amount} XP)`);
  } else if (reason) {
    showToast(`${reason} (${amount >= 0 ? '+' : ''}${amount} XP)`);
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

  const lockBtn = document.getElementById('strictLockToggleBtn');
  lockBtn.classList.toggle('active', !!state.strictLock);
  document.getElementById('strictLockLabel').textContent = state.strictLock
    ? (isNativeAndroid() ? '🔒 Android Qulf: ON' : '🔒 Qattiq Qulf: ON')
    : '🔓 Qulf: OFF';
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, s => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s]));
}

/* === STUDY APPS DOCK (NATIVE ANDROID APPS + WEB FALLBACK) === */
function renderStudyDock() {
  const grid = document.getElementById('studyDockGrid');
  const lockRow = document.getElementById('lockAllowedAppsRow');
  const nativeMode = isNativeAndroid();

  if (nativeMode) {
    document.getElementById('studyDockTitle').textContent = '📱 Dars Ilovalari';
    const apps = state.nativeAllowedApps || [];
    const tiles = apps.slice(0, 7).map(a => `
      <button type="button" class="study-app-tile" data-launch-native-pkg="${escapeHtml(a.pkg)}" data-launch-native-name="${escapeHtml(a.name)}">
        <img src="${a.icon}" alt="${escapeHtml(a.name)}" class="study-app-img" />
        <span class="study-app-name">${escapeHtml(a.name)}</span>
      </button>
    `).join('');
    grid.innerHTML = tiles + `
      <button type="button" class="study-app-tile add-tile" id="dockAddTileBtn">
        <span class="study-app-emoji">＋</span>
        <span class="study-app-name">Ilova tanlash</span>
      </button>
    `;
    lockRow.innerHTML = apps.length
      ? apps.map(a => `
          <button type="button" class="lock-app-chip" data-launch-native-pkg="${escapeHtml(a.pkg)}" data-launch-native-name="${escapeHtml(a.name)}">
            <img src="${a.icon}" alt="" class="lock-app-img" />
            <span>${escapeHtml(a.name)}</span>
          </button>
        `).join('')
      : `<span class="muted-text" style="font-size:0.7rem;">Hali dars ilovasi tanlanmagan</span>`;
    return;
  }

  // Web mode fallback
  const apps = state.studyApps || [];
  const tiles = apps.slice(0, 7).map(a => `
    <a class="study-app-tile" href="${escapeHtml(a.url)}" target="_blank" rel="noopener noreferrer" data-study-app-launch="${escapeHtml(a.name)}">
      <span class="study-app-emoji">${escapeHtml(a.icon || '📘')}</span>
      <span class="study-app-name">${escapeHtml(a.name)}</span>
    </a>
  `).join('');
  grid.innerHTML = tiles + `
    <button type="button" class="study-app-tile add-tile" id="dockAddTileBtn">
      <span class="study-app-emoji">＋</span>
      <span class="study-app-name">Qo'shish</span>
    </button>
  `;
  lockRow.innerHTML = apps.map(a => `
    <a class="lock-app-chip" href="${escapeHtml(a.url)}" target="_blank" rel="noopener noreferrer" data-study-app-launch="${escapeHtml(a.name)}">
      <span>${escapeHtml(a.icon || '📘')}</span>
      <span>${escapeHtml(a.name)}</span>
    </a>
  `).join('');
}

function updateNativePermissionButtons() {
  if (!isNativeAndroid()) return;
  try {
    const hasUsage = window.AndroidFocus.hasUsagePermission();
    const hasOverlay = window.AndroidFocus.hasOverlayPermission();
    const uBtn = document.getElementById('permUsageBtn');
    const oBtn = document.getElementById('permOverlayBtn');
    uBtn.textContent = hasUsage ? '1. Usage Access ✓' : '1. Usage Access (Yoqish)';
    uBtn.classList.toggle('ok', hasUsage);
    oBtn.textContent = hasOverlay ? '2. Ustidan chiqish ✓' : '2. Ustidan chiqish (Yoqish)';
    oBtn.classList.toggle('ok', hasOverlay);
  } catch {}
}

function renderNativeInstalledApps(filter = '') {
  const list = document.getElementById('nativeInstalledAppsList');
  if (!isNativeAndroid()) return;
  if (!installedNativeAppsCache) {
    try {
      installedNativeAppsCache = JSON.parse(window.AndroidFocus.getInstalledApps() || '[]');
    } catch {
      installedNativeAppsCache = [];
    }
  }
  const q = filter.trim().toLowerCase();
  const selectedSet = new Set((state.nativeAllowedApps || []).map(a => a.pkg));
  const items = installedNativeAppsCache.filter(a => !q || a.name.toLowerCase().includes(q) || a.pkg.toLowerCase().includes(q));

  // Show selected apps first
  items.sort((a, b) => (selectedSet.has(b.pkg) ? 1 : 0) - (selectedSet.has(a.pkg) ? 1 : 0));

  if (!items.length) {
    list.innerHTML = `<p class="muted-text" style="text-align:center;padding:14px;">Ilova topilmadi.</p>`;
    return;
  }

  list.innerHTML = items.slice(0, 60).map(a => {
    const isSel = selectedSet.has(a.pkg);
    return `
      <div class="native-app-row ${isSel ? 'selected' : ''}">
        <div style="display:flex;align-items:center;gap:10px;min-width:0;">
          <img src="${a.icon}" alt="" class="study-app-img" />
          <div style="min-width:0;">
            <div style="font-size:0.82rem;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(a.name)}</div>
            <div style="font-size:0.64rem;color:var(--text-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(a.pkg)}</div>
          </div>
        </div>
        <button type="button" class="btn-sm ${isSel ? 'btn-primary-glow' : 'btn-glass'}" data-toggle-native-pkg="${escapeHtml(a.pkg)}">
          ${isSel ? '✓ Tanlangan' : '+ Tanlash'}
        </button>
      </div>
    `;
  }).join('');
}

function openAppsDrawer() {
  const nativeMode = isNativeAndroid();
  document.getElementById('nativeAppsSection').hidden = !nativeMode;
  document.getElementById('webAppsSection').hidden = nativeMode;
  if (nativeMode) {
    document.getElementById('appsDrawerSubtitle').textContent = "Telefoningizdagi dars ilovalarini belgilang — qolganlari bloklanadi";
    updateNativePermissionButtons();
    renderNativeInstalledApps(document.getElementById('nativeAppSearch').value || '');
  } else {
    renderStudyAppsManager();
  }
  document.getElementById('appsDrawer').hidden = false;
}

function renderStudyAppsManager() {
  const list = document.getElementById('studyAppsManagerList');
  const apps = state.studyApps || [];
  if (!apps.length) {
    list.innerHTML = `<p class="muted-text" style="text-align:center;padding:12px;">Hozircha dars havolasi qo'shilmagan.</p>`;
    return;
  }
  list.innerHTML = apps.map(a => `
    <div class="quest-item">
      <div style="display:flex;align-items:center;gap:8px;min-width:0;">
        <span style="font-size:1.15rem;">${escapeHtml(a.icon || '📘')}</span>
        <div style="min-width:0;">
          <div style="font-size:0.82rem;font-weight:700;">${escapeHtml(a.name)}</div>
          <div style="font-size:0.68rem;color:var(--text-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(a.url)}</div>
        </div>
      </div>
      <button type="button" class="mini-icon-btn" data-del-study-app="${a.id}" title="O'chirish">✕</button>
    </div>
  `).join('');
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
           <span class="chat-action-xp">${escapeHtml(m.action.xp || "Ko'rish")}</span>
         </button>`;
    }
    return `
      <div class="msg-row alya">
        <img src="./assets/dragon-avatar.webp?v=2.1" alt="Nova" class="msg-avatar" />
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

/* === TASK REJIMI === */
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
    { title: "Chalg'imasdan (0 marta chiqib) o'qish", done: state.focusSessionsToday >= 1 && state.escapeCountToday === 0, xp: '+35 XP' },
    { title: 'Barcha vazifalarni 100% qilib dam olishni ochish', done: stats.totalTasks > 0 && stats.donePct >= 100, xp: '+60 XP' }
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
  document.getElementById('statsEscapeCount').textContent = String(state.escapeCountToday || 0);

  const offset = STATS_RING_CIRC * (1 - s.donePct / 100);
  document.getElementById('statsRingArc').style.strokeDashoffset = String(offset.toFixed(2));

  document.getElementById('statsPrioList').innerHTML = ['critical', 'needed', 'optional'].map(key => {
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

  document.getElementById('statsTaskBreakdown').innerHTML = state.tasks.length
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

/* === FULLSCREEN, WAKELOCK & NATIVE ANDROID FOCUS LOCK === */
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

function isStrictlyLockedNow() {
  const isBreak = !focus.taskId && focus.total <= 300;
  return Boolean(state.strictLock && focus.running && !isBreak);
}

async function enterLockEnvironment() {
  if (isNativeAndroid()) {
    try {
      syncNativeAllowedPackages();
      window.AndroidFocus.setLockActive(true, focus.taskTitle);
    } catch {}
  }
  try {
    if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
      await document.documentElement.requestFullscreen().catch(() => {});
    }
  } catch {}
  try {
    if ('wakeLock' in navigator && !wakeLockSentinel) {
      wakeLockSentinel = await navigator.wakeLock.request('screen').catch(() => null);
    }
  } catch {}
}

async function exitLockEnvironment() {
  if (isNativeAndroid()) {
    try { window.AndroidFocus.setLockActive(false, ''); } catch {}
  }
  try {
    if (document.fullscreenElement && document.exitFullscreen) {
      await document.exitFullscreen().catch(() => {});
    }
  } catch {}
  try {
    if (wakeLockSentinel) {
      await wakeLockSentinel.release().catch(() => {});
      wakeLockSentinel = null;
    }
  } catch {}
}

// Callback fired from Android FocusGuardService when user tries to open a blocked app!
window.onNativeAppBlocked = function (blockedPkg) {
  state.escapeCountToday = (state.escapeCountToday || 0) + 1;
  awardXp(-10, '');
  setMood('strict');
  const alertEl = document.getElementById('escapeAlert');
  alertEl.textContent = `🔒 Ruxsatsiz ilova bloklandi (${blockedPkg})! -10 XP. Faqat belgilangan dars ilovalariga ruxsat bor.`;
  alertEl.hidden = false;
  document.getElementById('focusOverlay').hidden = false;
  renderStatsDrawer();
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
  const locked = isStrictlyLockedNow();
  const stats = computeStats();

  document.getElementById('focusDigits').textContent = str;
  document.getElementById('hudTimerText').textContent = str;
  if (isNativeAndroid() && typeof window.AndroidFocus.updateFloatingTimer === 'function') {
    try { window.AndroidFocus.updateFloatingTimer(str, focus.taskTitle || 'Nova'); } catch {}
  }
  document.getElementById('hudTimerBtn').classList.toggle('running', focus.running);

  const progress = 1 - focus.remaining / Math.max(1, focus.total);
  document.getElementById('focusRingArc').style.strokeDashoffset = String((RING_CIRC * progress).toFixed(2));

  document.getElementById('focusOverlay').classList.toggle('strict-locked', locked);
  document.getElementById('focusCard').classList.toggle('locked-border', locked);
  document.getElementById('closeFocusBtn').hidden = locked;
  document.getElementById('strictLockBanner').hidden = !locked;
  document.getElementById('strictAllPctBadge').textContent = `Jami: ${stats.donePct}%`;
  document.getElementById('lockAllowedAppsWrap').hidden = !locked;
  document.getElementById('emergencyUnlockWrap').hidden = !locked;
  document.getElementById('focusResetBtn').hidden = locked;
  document.getElementById('focusStartBtn').hidden = locked;

  if (!locked) {
    document.getElementById('focusStartBtn').textContent = focus.running ? '⏸ Pauza va saqlash' : '▶ Boshlash';
  }
  document.getElementById('focusStateLabel').textContent = focus.running
    ? (locked ? '🔒 Qulflangan fokus...' : (focus.total <= 300 && !focus.taskId ? '☕ Dam olish vaqti' : 'Chuqur fokus faol...'))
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
      freeBtn.hidden = locked;
      document.getElementById('focusModeHeading').textContent = locked ? '🔒 Qattiq Fokus Qulfi' : 'Vazifa Taymeri';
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
  presetsRow.hidden = locked;
  freeBtn.hidden = true;
  document.getElementById('focusModeHeading').textContent = locked ? '🔒 Qattiq Fokus Qulfi' : 'Deep Focus Rejimi';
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
  document.getElementById('escapeAlert').hidden = true;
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
  exitLockEnvironment();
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
  exitLockEnvironment();
  focus.taskId = null;
  focus.total = 25 * 60;
  focus.remaining = 25 * 60;
  persistTimerState();
  updateFocusUI();
  document.getElementById('focusOverlay').hidden = true;

  if (isBreak) {
    setMood('default');
    pushMessage('alya', "☕ Dam olish tugadi! Keyingi vazifani boshlashga tayyormisiz?", {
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
    if (stats.totalTasks > 0 && stats.donePct >= 100) {
      playDragonAnim('dance', 'dance', 3500);
      pushMessage(
        'alya',
        `🏆 100% BARCHA MASHQLAR TUGADI! Qulf to'liq ochildi — endi bemalol dam olishingiz va ilovadan chiqishingiz mumkin!`,
        { type: 'focus', mins: 5, label: '🔓 5m Dam olish (Tanaffus)', xp: 'Ozodlik', title: 'Dam olish vaqti' }
      );
    } else {
      pushMessage(
        'alya',
        `🔥 "${completedTitle}" 100% yakunlandi (+${xpGain} XP)! Qolgan mashqlar: ${stats.remainPct}%. 5 daqiqa dam olasizmi?`,
        { type: 'focus', mins: 5, label: '☕ 5m Dam olish taymeri', xp: 'Tanaffus', title: '5 daqiqalik dam olish' }
      );
    }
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
  document.getElementById('escapeAlert').hidden = true;
  focus.running = true;
  focus.lastTickMs = Date.now();
  focus.endTime = Date.now() + focus.remaining * 1000;
  setMood(focus.total <= 300 && !focus.taskId ? 'relaxed' : 'focused');
  if (focus.sound !== 'none') startAmbientSound(focus.sound);
  if (isStrictlyLockedNow()) enterLockEnvironment();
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

/* === WEB-MODE ANTI-ESCAPE GUARD (Native APK uses FocusGuardService instead!) === */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (isStrictlyLockedNow() && !isNativeAndroid()) {
      const isAuthorized = Date.now() < authorizedStudyExitUntil;
      if (!isAuthorized) {
        state.escapeCountToday = (state.escapeCountToday || 0) + 1;
        stopFocusTimer(true);
        awardXp(-10, '');
        setMood('strict');
        const alertEl = document.getElementById('escapeAlert');
        alertEl.textContent = `⚠️ Ruxsatsiz ilovadan chiqib ketdingiz! Taymer to'xtatildi (-10 XP). Faqat yuqoridagi "Dars ilovalari" orqali o'tishga ruxsat bor.`;
        alertEl.hidden = false;
        document.getElementById('focusOverlay').hidden = false;
        updateFocusUI();
      }
    }
  } else {
    if (focus.running) runTimerTick();
    if (!document.getElementById('appsDrawer').hidden) updateNativePermissionButtons();
  }
});

/* === 5-SECOND HOLD-TO-UNLOCK EMERGENCY HANDLER === */
let holdInterval = null;
let holdStartMs = 0;
const HOLD_DURATION_MS = 5000;

function cancelEmergencyHold() {
  clearInterval(holdInterval);
  holdInterval = null;
  document.getElementById('emergencyHoldBar').style.width = '0%';
  document.getElementById('emergencyHoldLabel').textContent = '🔒 Favqulodda chiqish (5 soniya bosib turing)';
}

function startEmergencyHold(e) {
  e.preventDefault();
  if (!isStrictlyLockedNow()) return;
  holdStartMs = Date.now();
  clearInterval(holdInterval);
  holdInterval = setInterval(() => {
    const elapsed = Date.now() - holdStartMs;
    const pct = Math.min(100, (elapsed / HOLD_DURATION_MS) * 100);
    const leftSec = Math.max(0, Math.ceil((HOLD_DURATION_MS - elapsed) / 1000));
    document.getElementById('emergencyHoldBar').style.width = `${pct}%`;
    document.getElementById('emergencyHoldLabel').textContent = `⏳ Qulf ochilmoqda... (${leftSec}s)`;
    if (elapsed >= HOLD_DURATION_MS) {
      cancelEmergencyHold();
      stopFocusTimer(false);
      showToast("Qulf majburan ochildi — faqat o'tgan vaqt foizi saqlandi");
    }
  }, 80);
}

const holdBtn = document.getElementById('emergencyHoldBtn');
holdBtn.addEventListener('pointerdown', startEmergencyHold);
holdBtn.addEventListener('pointerup', cancelEmergencyHold);
holdBtn.addEventListener('pointerleave', cancelEmergencyHold);
holdBtn.addEventListener('pointercancel', cancelEmergencyHold);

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
      text: `Tayyor! "${title}" (Eng kerakli • 25 daq) qo'shildi. Task rejimidan bosib Qattiq Qulf bilan boshlang!`,
      action: { type: 'open-tasks', label: '✅ Task rejimini ochish', xp: '🔒 Boshlash' }
    };
  }

  if (q.includes('dangasa') || q.includes('qattiq') || q.includes("turg'iz") || q.includes('erinyap')) {
    setMood('strict');
    const first = state.tasks.find(t => getTaskPct(t) < 100);
    return {
      text: first
        ? `Bahonani yig'ishtiramiz! Hali ${stats.remainPct}% ish qolgan. "${first.title}" (${getTaskPct(first)}%) ni Qattiq Qulf bilan hozir boshlang!`
        : "Vaqt ketmoqda! Task rejimiga bitta muhim vazifa qo'shib boshlang.",
      action: { type: 'open-tasks', label: '🔒 Vazifani hozir boshlash', xp: `Qoldi: ${stats.remainPct}%` }
    };
  }

  if (q.includes('reja') || q.includes('tahlil') || q.includes('bugun')) {
    setMood('thinking');
    const pending = state.tasks.filter(t => getTaskPct(t) < 100);
    if (!pending.length) {
      setMood('happy');
      return { text: "Bugungi barcha vazifalar 100% bajarilgan! Bemalol dam olishingiz mumkin." };
    }
    const listStr = pending.slice(0, 3).map((t, i) => `${i + 1}. ${t.title} (${getTaskPct(t)}%)`).join('\n');
    return {
      text: `Bugungi tartib (${stats.donePct}% bajarildi, ${stats.remainPct}% qoldi):\n${listStr}`,
      action: { type: 'open-tasks', label: '✅ Taskdan tanlab boshlash', xp: `${pending.length} ta` }
    };
  }

  setMood('default');
  return { text: `Menga "Statistikam qanday?", "Rejamni tuz" yoki "Vazifa qo'sh: ..." deb yozing. Taskni boshlasangiz Qattiq Qulf yoqiladi!` };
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
    const sys = `You are Nova, a sharp, loyal, supportive AI study companion inside FocusMate.
Reply concisely in Uzbek (2-3 short sentences).
Study track: ${state.studyTrack}. Level ${getLevelInfo(state.xp).level}, ${state.xp} XP, ${state.streak}-day streak.
Today's task completion: ${stats.donePct}% done, ${stats.remainPct}% remaining. Strict Lock is ${state.strictLock ? 'ON' : 'OFF'}. Pending tasks: ${pending}.
ALWAYS start with one mood tag: [MOOD:default], [MOOD:focused], [MOOD:happy], [MOOD:strict], [MOOD:thinking], or [MOOD:relaxed].
If suggesting a timer, append [FOCUS:25] (or 15, 50, 5). If user asks to add a task, append [TASK:Task title].`;

    aiHistory.push({ role: 'user', parts: [{ text }] });
    const box = document.getElementById('chatMessages');
    const typing = document.createElement('div');
    typing.className = 'msg-row alya';
    typing.innerHTML = `<img src="./assets/dragon-avatar.webp?v=2.1" class="msg-avatar"/><div class="msg-bubble">Yozmoqda...</div>`;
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
  const nativeLaunch = e.target.closest('[data-launch-native-pkg]');
  if (nativeLaunch && isNativeAndroid()) {
    const pkg = nativeLaunch.dataset.launchNativePkg;
    const ok = window.AndroidFocus.launchApp(pkg);
    if (!ok) showToast('Ilovani ochib bo\'lmadi');
    return;
  }

  const toggleNative = e.target.closest('[data-toggle-native-pkg]');
  if (toggleNative && isNativeAndroid()) {
    const pkg = toggleNative.dataset.toggleNativePkg;
    const exists = state.nativeAllowedApps.some(a => a.pkg === pkg);
    if (exists) {
      state.nativeAllowedApps = state.nativeAllowedApps.filter(a => a.pkg !== pkg);
    } else {
      const found = (installedNativeAppsCache || []).find(a => a.pkg === pkg);
      if (found) state.nativeAllowedApps.push(found);
    }
    saveState();
    syncNativeAllowedPackages();
    renderStudyDock();
    renderNativeInstalledApps(document.getElementById('nativeAppSearch').value || '');
    return;
  }

  const studyAppLaunch = e.target.closest('[data-study-app-launch]');
  if (studyAppLaunch) {
    authorizedStudyExitUntil = Date.now() + 60 * 1000;
    showToast(`📚 Ruxsat etilgan dars ilovasi: ${studyAppLaunch.dataset.studyAppLaunch}`);
    return;
  }

  if (e.target.closest('#dockAddTileBtn')) { openAppsDrawer(); return; }

  const delStudyApp = e.target.closest('[data-del-study-app]');
  if (delStudyApp) {
    state.studyApps = state.studyApps.filter(a => a.id !== delStudyApp.dataset.delStudyApp);
    saveState();
    renderStudyDock();
    renderStudyAppsManager();
    return;
  }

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

document.getElementById('permUsageBtn').addEventListener('click', () => {
  if (isNativeAndroid()) window.AndroidFocus.requestUsagePermission();
});
document.getElementById('permOverlayBtn').addEventListener('click', () => {
  if (isNativeAndroid()) window.AndroidFocus.requestOverlayPermission();
});
document.getElementById('nativeAppSearch').addEventListener('input', (e) => {
  renderNativeInstalledApps(e.target.value);
});

document.getElementById('strictLockToggleBtn').addEventListener('click', () => {
  state.strictLock = !state.strictLock;
  saveState();
  renderHud();
  showToast(state.strictLock ? "🔒 Qattiq Qulf yoqildi" : "🔓 Qattiq Qulf o'chirildi");
});

document.getElementById('collapseDockBtn').addEventListener('click', () => {
  document.getElementById('studyDockCard').classList.toggle('collapsed');
});

document.getElementById('openAppsManagerBtn').addEventListener('click', openAppsDrawer);
document.getElementById('openAppsQuickBtn').addEventListener('click', openAppsDrawer);

document.getElementById('addStudyAppForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const icon = document.getElementById('newAppIcon').value.trim() || '📘';
  const name = document.getElementById('newAppName').value.trim();
  let url = document.getElementById('newAppUrl').value.trim();
  if (!name || !url) return;
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  state.studyApps.push({ id: 'app_' + Date.now(), icon, name, url });
  saveState();
  renderStudyDock();
  renderStudyAppsManager();
  document.getElementById('newAppName').value = '';
  document.getElementById('newAppUrl').value = '';
  showToast(`📚 "${name}" qo'shildi ✓`);
});

const DRAGON_TAPS = [
  { anim: 'spin',   p: 'star',  text: "🌀 Sehrli aylanish! Maqsadga qarab oldinga!" },
  { anim: 'dash',   p: 'focus', text: "⚡ Tezkor parvoz! 25 daqiqa fokus boshlaymizmi?" },
  { anim: 'dance',  p: 'dance', text: "🎉 G'alaba raqsi! Har bir vazifa 100% bo'ladi!" },
  { anim: 'happy',  p: 'star',  text: "🌟 Barakalla, energiyangiz zo'r!" },
  { anim: 'strict', p: 'fire',  text: "🔥 Chalg'imang — diqqatni jamlang!" },
  { anim: 'sleep',  p: 'sleep', text: "💤 Charchasangiz 5 daqiqa dam olish mumkin..." }
];
let tapIdx = 0;
document.getElementById('companionStage').addEventListener('click', (e) => {
  if (e.currentTarget.dataset.wasDragged) return;
  const item = DRAGON_TAPS[tapIdx % DRAGON_TAPS.length];
  tapIdx++;
  playDragonAnim(item.anim, item.p, 1900);
  showToast(item.text);
});

/* Floating Dragon Overlay Toggle (Android System-Wide Bubble) */
function syncFloatingBtnUI() {
  const btn = document.getElementById('floatingDragonBtn');
  if (!btn) return;
  let active = false;
  if (isNativeAndroid() && typeof window.AndroidFocus.isFloatingDragonActive === 'function') {
    try { active = window.AndroidFocus.isFloatingDragonActive(); } catch {}
  }
  btn.classList.toggle('active', active);
  btn.textContent = active ? '🫧 Suzmoqda ✓' : '🫧 Suzuvchi';
}

document.getElementById('floatingDragonBtn').addEventListener('click', () => {
  if (isNativeAndroid()) {
    if (typeof window.AndroidFocus.setFloatingDragon !== 'function') {
      playDragonAnim('strict', 'fire', 1200);
      showToast("⚠️ Eski APK (v1.5)! GitHub Actions'dan yangi v1.9 FocusMate.apk ni o'rnating.");
      return;
    }
    const currentlyOn = window.AndroidFocus.isFloatingDragonActive();
    const ok = window.AndroidFocus.setFloatingDragon(!currentlyOn, formatClock(focus.remaining), focus.taskTitle || 'Nova');
    if (!currentlyOn && !ok) {
      showToast('Ruxsat bering: FocusMate → "Ustidan chiqish" ni yoqing!');
      return;
    }
    playDragonAnim(!currentlyOn ? 'dash' : 'star', 'star', 1200);
    setTimeout(syncFloatingBtnUI, 250);
    showToast(!currentlyOn ? '🫧 Nova endi barcha ilovalar ustida suzadi!' : 'Suzuvchi oyna yopildi');
  } else {
    playDragonAnim('spin', 'star', 1100);
    showToast("🫧 Boshqa ilovalar ustida suzish uchun FocusMate.apk (v1.9) ni o'rnating!");
  }
});

/* Smooth touch-drag for Nova inside the app */
(function initInAppCoreDrag() {
  const stage = document.getElementById('companionStage');
  const app = document.getElementById('appStage');
  if (!stage || !app) return;
  let dragging = false, moved = false, startX = 0, startY = 0, initLeft = 0, initTop = 0;

  stage.addEventListener('pointerdown', (e) => {
    dragging = true;
    moved = false;
    const rect = stage.getBoundingClientRect();
    const appRect = app.getBoundingClientRect();
    startX = e.clientX;
    startY = e.clientY;
    initLeft = rect.left - appRect.left;
    initTop = rect.top - appRect.top;
    stage.setPointerCapture(e.pointerId);
  });

  stage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      moved = true;
      stage.dataset.wasDragged = '1';
      const maxX = app.clientWidth - stage.offsetWidth - 6;
      const maxY = app.clientHeight - stage.offsetHeight - 80;
      const nx = Math.max(6, Math.min(maxX, initLeft + dx));
      const ny = Math.max(64, Math.min(maxY, initTop + dy));
      stage.style.right = 'auto';
      stage.style.bottom = 'auto';
      stage.style.left = nx + 'px';
      stage.style.top = ny + 'px';
    }
  });

  stage.addEventListener('pointerup', () => {
    dragging = false;
    if (moved) setTimeout(() => { stage.dataset.wasDragged = ''; }, 80);
  });
})();

// Trigger Voice Input directly when user taps Gemini Live on Floating Dragon Overlay
window.startVoiceFromNative = function () {
  playDragonAnim('listen', 'focus', 0);
  document.getElementById('voiceBtn').click();
};

document.getElementById('hudLevelBtn').addEventListener('click', () => { renderStatsDrawer(); document.getElementById('statsDrawer').hidden = false; });
document.getElementById('hudTimerBtn').addEventListener('click', () => openFocusMode());
document.getElementById('closeFocusBtn').addEventListener('click', () => {
  if (isStrictlyLockedNow()) { showToast("🔒 Qulf faol! Tugashini kuting."); return; }
  document.getElementById('focusOverlay').hidden = true;
});
document.getElementById('focusStartBtn').addEventListener('click', toggleFocusRun);
document.getElementById('focusResetBtn').addEventListener('click', () => {
  if (isStrictlyLockedNow()) return;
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
  if (isStrictlyLockedNow()) return;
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
  btn.classList.add('listening'); playDragonAnim('listen', 'focus', 0);
  rec.onresult = (ev) => { document.getElementById('chatInput').value = ev.results[0][0].transcript; btn.classList.remove('listening'); };
  rec.onerror = () => btn.classList.remove('listening');
  rec.onend = () => { btn.classList.remove('listening'); playDragonAnim(focus.running ? 'focus' : 'idle', null, 0); };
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
  syncNativeAllowedPackages();
  renderHud();
  renderStudyDock();
  renderChat();
  renderTasksDrawer();
  renderStatsDrawer();
  updateFocusUI();
  syncActiveTimerOnLoad();
  syncFloatingBtnUI();
}

initApp();


// ===== NOVA WAKE-WORD & GEMINI OVERLAY BRIDGE (v1.9) =====
(function initNovaWakeBridge() {
  const novaBtn = document.getElementById('novaWakeBtn');

  function syncNovaBtnState() {
    if (!novaBtn) return;
    const active = !!(window.AndroidFocus && typeof window.AndroidFocus.isNovaWakeWordActive === 'function' && window.AndroidFocus.isNovaWakeWordActive());
    novaBtn.classList.toggle('active', active);
    novaBtn.textContent = active ? '✨ Nova: ON' : '✨ Nova';
  }

  if (novaBtn) {
    novaBtn.addEventListener('click', () => {
      if (!window.AndroidFocus || typeof window.AndroidFocus.setNovaWakeWord !== 'function') {
        if (typeof showToast === 'function') {
          showToast("✨ 'Nova' ovozli chaqiruvi uchun GitHub Actions'dan yangi FocusMate.apk (v1.9) ni o'rnating!");
        }
        return;
      }
      const currentlyActive = window.AndroidFocus.isNovaWakeWordActive();
      const next = !currentlyActive;
      const ok = window.AndroidFocus.setNovaWakeWord(next);
      if (next && !ok) {
        if (typeof showToast === 'function') {
          showToast("🎙️ Mikrofon va 'Ustidan chiqish' ruxsatlarini yoqing, so'ng yana bosing!");
        }
      } else if (next && ok) {
        if (typeof showToast === 'function') {
          showToast("✨ Nova yoqildi! Endi xohlagan joyda 'Nova' deb chaqiring.");
        }
      } else {
        if (typeof showToast === 'function') {
          showToast("Nova fon tinglashi o'chirildi.");
        }
      }
      setTimeout(syncNovaBtnState, 250);
    });
    setTimeout(syncNovaBtnState, 600);
  }

  window.onNativeMicGranted = function () {
    if (window.AndroidFocus && typeof window.AndroidFocus.setNovaWakeWord === 'function') {
      const ok = window.AndroidFocus.setNovaWakeWord(true);
      if (ok && typeof showToast === 'function') {
        showToast("✨ Nova yoqildi! Endi 'Nova' deb chaqiring.");
      }
      setTimeout(syncNovaBtnState, 250);
    }
  };

  window.onNovaVoiceCommand = function (action, payload) {
    try {
      if (action === 'START_TIMER') {
        const mins = parseInt(payload, 10);
        if (!isNaN(mins) && mins >= 1 && mins <= 180 && typeof state !== 'undefined') {
          state.timerDuration = mins * 60;
          state.timerRemaining = mins * 60;
        }
        if (typeof startTimer === 'function') startTimer();
        else {
          const btn = document.getElementById('timerToggleBtn') || document.getElementById('startFocusBtn');
          if (btn) btn.click();
        }
        if (typeof showToast === 'function') showToast(`⏱ Nova: ${payload || 25} daqiqalik taymer boshlandi!`);
      } else if (action === 'PAUSE_TIMER') {
        if (typeof pauseTimer === 'function') pauseTimer();
        if (typeof showToast === 'function') showToast("⏸ Nova: Taymer to'xtatildi.");
      } else if (action === 'LOCK_ON') {
        const lockBtn = document.getElementById('lockToggleBtn');
        if (lockBtn && !lockBtn.classList.contains('active')) lockBtn.click();
        if (typeof showToast === 'function') showToast("🔒 Nova: Qattiq Qulf yoqildi!");
      } else if (action === 'LOCK_OFF') {
        if (typeof showToast === 'function') showToast("🔓 Qulfni ochish uchun vazifani tugating yoki 5s ushlab turing.");
      } else if (action === 'OPEN_STATS') {
        const statsBtn = document.getElementById('statsModalBtn');
        if (statsBtn) statsBtn.click();
      } else if (action === 'ADD_TASK' && payload) {
        if (typeof state !== 'undefined' && Array.isArray(state.tasks)) {
          state.tasks.unshift({
            id: 't_' + Date.now(),
            title: payload,
            priority: 'high',
            durationMin: 25,
            elapsedSec: 0,
            progress: 0,
            completed: false
          });
          if (typeof saveState === 'function') saveState();
          if (typeof renderTasks === 'function') renderTasks();
          if (typeof showToast === 'function') showToast(`✅ Nova vazifa qo'shdi: ${payload}`);
        }
      } else if (action === 'FOCUS_HOME') {
        if (typeof showToast === 'function') showToast("⚡ Nova: FocusMate ochildi!");
      }
    } catch (e) {
      console.warn('Nova voice command error:', e);
    }
  };

  window.onNovaVoiceQuery = function (queryText) {
    if (!queryText) return;
    try {
      const input = document.getElementById('chatInput');
      const sendBtn = document.getElementById('sendBtn');
      if (input && sendBtn) {
        input.value = queryText;
        sendBtn.click();
      }
    } catch (e) {
      console.warn('Nova voice query error:', e);
    }
  };
})();


// ===== NOVA ACCESSIBILITY (AVTO) PILL BRIDGE (v2.0) =====
(function initNovaAutoBtn() {
  const autoBtn = document.getElementById('novaAutoBtn');
  if (!autoBtn) return;

  function syncAutoBtn() {
    const on = !!(window.AndroidFocus && typeof window.AndroidFocus.isAccessibilityEnabled === 'function' && window.AndroidFocus.isAccessibilityEnabled());
    autoBtn.classList.toggle('active', on);
    autoBtn.textContent = on ? '⚡ Avto: ON' : '⚡ Avto';
  }

  autoBtn.addEventListener('click', () => {
    if (!window.AndroidFocus || typeof window.AndroidFocus.requestAccessibilityPermission !== 'function') {
      if (typeof showToast === 'function') {
        showToast("⚡ Avto (Telegram xabar yozish) uchun FocusMate.apk (v2.0) ni o'rnating!");
      }
      return;
    }
    if (window.AndroidFocus.isAccessibilityEnabled()) {
      if (typeof showToast === 'function') {
        showToast("✅ Nova Avto yoniq! 'Nova' -> 'Telegramda [Ism] ga [xabar] deb yoz' deng.");
      }
    } else {
      window.AndroidFocus.requestAccessibilityPermission();
      if (typeof showToast === 'function') {
        showToast("⚙️ Ro'yxatdan 'FocusMate (Nova)' ni topib yoqing!");
      }
    }
    setTimeout(syncAutoBtn, 800);
  });

  window.addEventListener('focus', syncAutoBtn);
  setTimeout(syncAutoBtn, 700);
})();


// ===== v2.1: 60FPS SELECTABLE LIVE BACKGROUND ANIMATION ENGINE =====
(function initLiveBackgroundEngine() {
  const canvas = document.getElementById('liveBgCanvas');
  const grid = document.getElementById('bgAnimPickerGrid');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const STORAGE_KEY = 'focusmate_live_bg_anim';
  let currentMode = localStorage.getItem(STORAGE_KEY) || 'rain';
  let w = 0, h = 0, dpr = 1;
  let rafId = null;
  let items = [];
  let shootingStar = null;
  let t = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedParticles();
  }

  function seedParticles() {
    items = [];
    shootingStar = null;
    if (currentMode === 'rain') {
      for (let i = 0; i < 65; i++) {
        items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          len: 12 + Math.random() * 20,
          speed: 7 + Math.random() * 6,
          alpha: 0.16 + Math.random() * 0.28,
          hue: Math.random() > 0.35 ? '147,197,253' : '192,132,252'
        });
      }
    } else if (currentMode === 'neural') {
      for (let i = 0; i < 30; i++) {
        items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          r: 1.6 + Math.random() * 2.2,
          c: Math.random() > 0.5 ? '34,211,238' : '167,139,250'
        });
      }
    } else if (currentMode === 'stars') {
      for (let i = 0; i < 75; i++) {
        items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.7 + Math.random() * 1.7,
          phase: Math.random() * Math.PI * 2,
          speed: 0.015 + Math.random() * 0.025,
          vy: -0.06 - Math.random() * 0.12
        });
      }
    } else if (currentMode === 'snow') {
      for (let i = 0; i < 55; i++) {
        items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 1.2 + Math.random() * 2.8,
          vy: 0.55 + Math.random() * 1.1,
          phase: Math.random() * Math.PI * 2,
          amp: 0.3 + Math.random() * 0.6,
          alpha: 0.3 + Math.random() * 0.55
        });
      }
    } else if (currentMode === 'embers') {
      for (let i = 0; i < 42; i++) {
        items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 1.3 + Math.random() * 2.6,
          vy: -(0.5 + Math.random() * 1.15),
          phase: Math.random() * Math.PI * 2,
          alpha: 0.35 + Math.random() * 0.55,
          warm: Math.random() > 0.35 ? '251,191,36' : '249,115,22'
        });
      }
    }
  }

  function drawFrame() {
    if (document.hidden || currentMode === 'none') {
      rafId = null;
      return;
    }
    t += 0.016;
    ctx.clearRect(0, 0, w, h);

    if (currentMode === 'rain') {
      ctx.lineWidth = 1.15;
      ctx.lineCap = 'round';
      for (let i = 0; i < items.length; i++) {
        const d = items[i];
        ctx.strokeStyle = `rgba(${d.hue},${d.alpha})`;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.len * 0.18, d.y + d.len);
        ctx.stroke();
        d.x -= d.speed * 0.18;
        d.y += d.speed;
        if (d.y > h + 20 || d.x < -20) {
          d.x = Math.random() * (w + 60);
          d.y = -20 - Math.random() * 40;
        }
      }
    } else if (currentMode === 'neural') {
      const maxDist = 115;
      for (let i = 0; i < items.length; i++) {
        const p = items[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        for (let j = i + 1; j < items.length; j++) {
          const q = items[j];
          const dx = p.x - q.x, dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const a = (1 - dist / maxDist) * 0.28;
            ctx.strokeStyle = `rgba(139,92,246,${a.toFixed(3)})`;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
        ctx.fillStyle = `rgba(${p.c},0.75)`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (currentMode === 'stars') {
      for (let i = 0; i < items.length; i++) {
        const s = items[i];
        s.phase += s.speed;
        s.y += s.vy;
        if (s.y < -4) { s.y = h + 4; s.x = Math.random() * w; }
        const a = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.fillStyle = `rgba(226,232,240,${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!shootingStar && Math.random() < 0.008) {
        shootingStar = {
          x: w * (0.3 + Math.random() * 0.7),
          y: h * (0.05 + Math.random() * 0.35),
          vx: -9 - Math.random() * 5,
          vy: 4 + Math.random() * 3,
          life: 1.0
        };
      }
      if (shootingStar) {
        const st = shootingStar;
        ctx.strokeStyle = `rgba(147,197,253,${(st.life * 0.85).toFixed(3)})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(st.x - st.vx * 3.5, st.y - st.vy * 3.5);
        ctx.stroke();
        st.x += st.vx;
        st.y += st.vy;
        st.life -= 0.032;
        if (st.life <= 0) shootingStar = null;
      }
    } else if (currentMode === 'aurora') {
      const bands = [
        { y: h * 0.26, amp: 36, freq: 0.006, spd: 0.7, c1: 'rgba(34,211,238,0.18)', c2: 'rgba(52,211,153,0.0)' },
        { y: h * 0.36, amp: 44, freq: 0.005, spd: -0.55, c1: 'rgba(139,92,246,0.20)', c2: 'rgba(99,102,241,0.0)' },
        { y: h * 0.45, amp: 30, freq: 0.007, spd: 0.45, c1: 'rgba(56,189,248,0.14)', c2: 'rgba(155,114,203,0.0)' }
      ];
      bands.forEach((b, idx) => {
        const grad = ctx.createLinearGradient(0, b.y - 90, 0, b.y + 130);
        grad.addColorStop(0, b.c2);
        grad.addColorStop(0.45, b.c1);
        grad.addColorStop(1, b.c2);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, b.y + 130);
        for (let x = 0; x <= w; x += 24) {
          const yOff = Math.sin(x * b.freq + t * b.spd + idx) * b.amp + Math.cos(x * b.freq * 0.5 - t * 0.4) * 18;
          ctx.lineTo(x, b.y + yOff);
        }
        ctx.lineTo(w, b.y + 130);
        ctx.closePath();
        ctx.fill();
      });
    } else if (currentMode === 'snow') {
      for (let i = 0; i < items.length; i++) {
        const f = items[i];
        f.y += f.vy;
        f.x += Math.sin(t + f.phase) * f.amp;
        if (f.y > h + 8) { f.y = -8; f.x = Math.random() * w; }
        ctx.fillStyle = `rgba(241,245,249,${f.alpha})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (currentMode === 'embers') {
      for (let i = 0; i < items.length; i++) {
        const e = items[i];
        e.y += e.vy;
        e.x += Math.sin(t * 1.4 + e.phase) * 0.45;
        if (e.y < -10) { e.y = h + 10; e.x = Math.random() * w; }
        const glow = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 3 + e.phase));
        ctx.fillStyle = `rgba(${e.warm},${(e.alpha * glow).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    rafId = requestAnimationFrame(drawFrame);
  }

  function startLoop() {
    if (currentMode === 'none') {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      ctx.clearRect(0, 0, w, h);
      return;
    }
    if (!rafId) rafId = requestAnimationFrame(drawFrame);
  }

  function setAnimMode(mode, notify) {
    currentMode = mode || 'rain';
    localStorage.setItem(STORAGE_KEY, currentMode);
    if (grid) {
      grid.querySelectorAll('.bg-anim-card').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.pickAnim === currentMode);
      });
    }
    seedParticles();
    startLoop();
    if (notify && typeof showToast === 'function') {
      const names = {
        rain: "🌧️ Neon Yomg'ir yoqildi",
        neural: "✨ Kiber Tarmoq yoqildi",
        stars: "🌌 Yulduzlar yoqildi",
        aurora: "🌈 Aurora yoqildi",
        snow: "❄️ Tungi Qor yoqildi",
        embers: "🔥 Uchqunlar yoqildi",
        none: "⭕ Orqa fon animatsiyasi o'chirildi"
      };
      showToast(names[currentMode] || "Fon animatsiyasi yangilandi");
    }
  }

  if (grid) {
    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('.bg-anim-card');
      if (!btn) return;
      setAnimMode(btn.dataset.pickAnim, true);
    });
  }

  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) startLoop();
  });

  resize();
  setAnimMode(currentMode, false);
})();
