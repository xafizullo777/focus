const STORAGE_KEY = 'focusmate_dragon_v12';
const FALLBACK_MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'];

const MOODS = {
  default:  { label: '✨ Star Dragon • Tayyor',    cls: '' },
  focused:  { label: '⚡ Star Dragon • Diqqat',     cls: 'mood-focused' },
  happy:    { label: '🌟 Star Dragon • Xursand',    cls: 'mood-happy' },
  strict:   { label: "🔥 Star Dragon • Qattiqqo'l", cls: 'mood-strict' },
  thinking: { label: '🔮 Star Dragon • Tahlil',     cls: '' },
  relaxed:  { label: '☕ Star Dragon • Dam olish',  cls: 'mood-happy' }
};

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
    { id: 't1', title: 'IELTS Reading — Passage 1 mashqi', priority: 'High', done: false },
    { id: 't2', title: 'SAT Math — 15 ta masala yechish', priority: 'High', done: false },
    { id: 't3', title: "20 ta yangi akademik so'z yodlash", priority: 'Med', done: true }
  ],
  messages: [
    {
      role: 'alya',
      text: "Salom! Bugungi o'qish rejangiz tayyor. 25 daqiqalik Deep Focus sessiyasini boshlaymizmi?",
      action: { type: 'focus', mins: 25, label: '▶ Fokus taymer (25:00)', xp: '+40 XP' }
    }
  ]
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    return { ...structuredClone(DEFAULT_STATE), ...JSON.parse(raw) };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

let state = loadState();
let aiHistory = [];
let deferredPwaPrompt = null;

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getLevelInfo(xp) {
  return { level: Math.floor(xp / 150) + 1 };
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 2600);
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
  document.getElementById('hudLevelText').textContent = `Lv.${info.level}`;
  document.getElementById('hudXpText').textContent = `${state.xp} XP`;
  document.getElementById('hudStreakText').textContent = `${state.streak} kun`;

  const pending = state.tasks.filter(t => !t.done).length;
  const badge = document.getElementById('pendingTasksBadge');
  badge.textContent = String(pending);
  badge.hidden = pending === 0;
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
    const actionHtml = m.action && m.action.type === 'focus'
      ? `<button type="button" class="chat-action-card" data-start-focus="${m.action.mins}" data-focus-title="${escapeHtml(m.action.title || "Chuqur o'qish")}">
           <span>${escapeHtml(m.action.label)}</span>
           <span class="chat-action-xp">${escapeHtml(m.action.xp || '+40 XP')}</span>
         </button>`
      : '';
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

function renderTasksDrawer() {
  const list = document.getElementById('tasksList');
  if (!state.tasks.length) {
    list.innerHTML = `<p class="muted-text" style="text-align:center;padding:14px;">Hozircha vazifa yo'q. Yuqoridan qo'shing!</p>`;
  } else {
    list.innerHTML = state.tasks.map(t => `
      <div class="task-item ${t.done ? 'done' : ''}">
        <div class="task-left">
          <button type="button" class="task-check-btn ${t.done ? 'checked' : ''}" data-toggle-task="${t.id}">${t.done ? '✓' : ''}</button>
          <span class="task-text">${escapeHtml(t.title)}</span>
        </div>
        <div class="task-btns">
          <button type="button" class="mini-icon-btn" data-focus-from-task="${escapeHtml(t.title)}" title="Fokus">▶</button>
          <button type="button" class="mini-icon-btn" data-del-task="${t.id}" title="O'chirish">✕</button>
        </div>
      </div>
    `).join('');
  }

  const doneCount = state.tasks.filter(t => t.done).length;
  document.getElementById('tasksSummaryText').textContent = `${doneCount} / ${state.tasks.length} vazifa bajarildi`;

  const quests = [
    { title: '1 ta Deep Focus sessiyasini yakunlash', done: state.focusSessionsToday >= 1, xp: '+40 XP' },
    { title: "Kamida 2 ta o'qish vazifasini bajarish", done: doneCount >= 2, xp: '+30 XP' },
    { title: 'Yordamchi bilan kunlik reja tuzish', done: state.chatCountToday >= 1, xp: '+15 XP' }
  ];
  document.getElementById('questsList').innerHTML = quests.map(q => `
    <div class="quest-item ${q.done ? 'done' : ''}">
      <span style="font-size:0.82rem;">${q.done ? '✅' : '○'} ${q.title}</span>
      <span style="font-size:0.74rem;font-weight:700;color:var(--warm);">${q.xp}</span>
    </div>
  `).join('');
}

function addTask(title, priority = 'High') {
  const clean = title.trim();
  if (!clean) return;
  state.tasks.unshift({ id: 't_' + Date.now(), title: clean, priority, done: false });
  saveState();
  renderHud();
  renderTasksDrawer();
}

/* === DEEP FOCUS POMODORO + OFFLINE AMBIENT SOUND === */
const RING_CIRC = 578.05;
const focus = {
  total: 25 * 60,
  remaining: 25 * 60,
  running: false,
  timerId: null,
  taskTitle: "Chuqur o'qish sessiyasi",
  sound: 'none',
  audioCtx: null,
  noiseNode: null
};

function formatClock(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function updateFocusUI() {
  const str = formatClock(focus.remaining);
  document.getElementById('focusDigits').textContent = str;
  document.getElementById('hudTimerText').textContent = str;
  document.getElementById('hudTimerBtn').classList.toggle('running', focus.running);
  const progress = 1 - focus.remaining / Math.max(1, focus.total);
  document.getElementById('focusRingArc').style.strokeDashoffset = String((RING_CIRC * progress).toFixed(2));
  document.getElementById('focusStartBtn').textContent = focus.running ? '⏸ Pauza' : '▶ Boshlash';
  document.getElementById('focusStateLabel').textContent = focus.running
    ? (focus.total <= 300 ? 'Dam olish vaqti...' : 'Chuqur fokus faol...')
    : 'Tayyor';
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

function openFocusMode(mins = null, taskTitle = null) {
  if (mins) {
    stopFocusTimer();
    focus.total = mins * 60;
    focus.remaining = mins * 60;
    document.querySelectorAll('.preset-pill').forEach(p => {
      p.classList.toggle('active', Number(p.dataset.mins) === mins);
    });
  }
  if (taskTitle) {
    focus.taskTitle = taskTitle;
    document.getElementById('focusTaskSubtitle').textContent = taskTitle;
  }
  setMood(focus.total <= 300 ? 'relaxed' : 'focused');
  updateFocusUI();
  document.getElementById('focusOverlay').hidden = false;
}

function stopFocusTimer() {
  focus.running = false;
  clearInterval(focus.timerId);
  focus.timerId = null;
  stopAmbientSound();
  updateFocusUI();
}

function completeFocusSession() {
  stopFocusTimer();
  const isBreak = focus.total <= 300;
  focus.remaining = focus.total;
  updateFocusUI();
  document.getElementById('focusOverlay').hidden = true;
  if (isBreak) {
    setMood('default');
    pushMessage('alya', "Tanaffus tugadi! Yangi kuch bilan keyingi vazifaga o'tamizmi?");
  } else {
    state.focusSessionsToday += 1;
    setMood('happy');
    awardXp(40, 'Fokus sessiyasi yakunlandi!');
    pushMessage('alya', `Ajoyib natija! "${focus.taskTitle}" yakunlandi (+40 XP). 5 daqiqa dam olasizmi?`, {
      type: 'focus', mins: 5, label: '☕ 5m Tanaffus boshlash', xp: 'Dam olish', title: '5 daqiqalik tanaffus'
    });
    renderTasksDrawer();
  }
}

function toggleFocusRun() {
  if (focus.running) { stopFocusTimer(); return; }
  focus.running = true;
  setMood(focus.total <= 300 ? 'relaxed' : 'focused');
  if (focus.sound !== 'none') startAmbientSound(focus.sound);
  updateFocusUI();
  focus.timerId = setInterval(() => {
    focus.remaining -= 1;
    updateFocusUI();
    if (focus.remaining <= 0) completeFocusSession();
  }, 1000);
}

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
  if (taskMatch) { addTask(taskMatch[1].trim(), 'High'); text = text.replace(taskMatch[0], '').trim(); }

  return { text, mood, action };
}

function runOfflineCoach(prompt) {
  const q = prompt.toLowerCase();
  const taskAdd = prompt.match(/^(?:vazifa qo['’`]?sh|qo['’`]?sh|add task)\s*[:\-]?\s*(.+)$/i);
  if (taskAdd) {
    const title = taskAdd[1].trim();
    addTask(title, 'High');
    setMood('happy');
    return {
      text: `Tayyor! "${title}" qo'shildi. Hozir 25 daqiqa fokus qilamizmi?`,
      action: { type: 'focus', mins: 25, label: '▶ Fokus taymer (25:00)', xp: '+40 XP', title }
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

  if (q.includes('tanaffus') || q.includes('dam') || q.includes('charch')) {
    setMood('relaxed');
    return {
      text: "5 daqiqa ko'zingizga dam bering, keyin yangi kuch bilan davom etamiz.",
      action: { type: 'focus', mins: 5, label: '☕ 5m Tanaffus taymeri', xp: 'Dam olish', title: '5 daqiqalik tanaffus' }
    };
  }

  if (q.includes('dangasa') || q.includes('qattiq') || q.includes("turg'iz") || q.includes('erinyap')) {
    setMood('strict');
    const first = state.tasks.find(t => !t.done);
    return {
      text: first
        ? `Bahonani yig'ishtiramiz! "${first.title}" kutib turibdi — atigi 15 daqiqa Sprint boshlang!`
        : "Vaqt ketmoqda! Bitta aniq vazifa qo'shib hoziroq boshlang.",
      action: { type: 'focus', mins: 15, label: '⚡ 15m Sprint boshlash', xp: '+40 XP', title: first ? first.title : 'Tezkor Sprint' }
    };
  }

  if (q.includes('reja') || q.includes('tahlil') || q.includes('bugun')) {
    setMood('thinking');
    const pending = state.tasks.filter(t => !t.done);
    if (!pending.length) {
      setMood('happy');
      return { text: "Bugungi barcha vazifalar bajarilgan! Ertagangi darsdan 1 ta qo'shib qo'yishingiz mumkin." };
    }
    const listStr = pending.slice(0, 3).map((t, i) => `${i + 1}. ${t.title}`).join('\n');
    return {
      text: `Bugungi eng muhim tartib (${state.studyTrack}):\n${listStr}`,
      action: { type: 'focus', mins: 25, label: `▶ ${pending[0].title.slice(0, 24)}...`, xp: '+40 XP', title: pending[0].title }
    };
  }

  setMood('default');
  return { text: `Menga "25m fokus boshla", "Rejamni tuz" yoki "Vazifa qo'sh: ..." deb yozing. Sozlamalarda Gemini API ulasangiz erkin suhbat ham ochiladi.` };
}

async function sendUserMessage(rawText) {
  const text = rawText.trim();
  if (!text) return;
  state.chatCountToday += 1;
  pushMessage('user', text);

  const key = (state.aiKey || '').trim();
  if (key) {
    setMood('thinking');
    const pending = state.tasks.filter(t => !t.done).map(t => t.title).join(', ') || 'yoq';
    const sys = `You are Star Dragon, a sharp, loyal, supportive AI study companion inside FocusMate.
Reply concisely in Uzbek (2-3 short sentences).
Study track: ${state.studyTrack}. Level ${getLevelInfo(state.xp).level}, ${state.xp} XP, ${state.streak}-day streak. Pending tasks: ${pending}.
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

  const focusCard = e.target.closest('[data-start-focus]');
  if (focusCard) { openFocusMode(Number(focusCard.dataset.startFocus), focusCard.dataset.focusTitle); return; }

  const closeBtn = e.target.closest('[data-close]');
  if (closeBtn) { document.getElementById(closeBtn.dataset.close).hidden = true; return; }

  const toggleTask = e.target.closest('[data-toggle-task]');
  if (toggleTask) {
    const t = state.tasks.find(x => x.id === toggleTask.dataset.toggleTask);
    if (t) {
      t.done = !t.done;
      saveState(); renderHud(); renderTasksDrawer();
      if (t.done) { setMood('happy'); awardXp(t.priority === 'High' ? 30 : 20, `Bajarildi: ${t.title}`); }
    }
    return;
  }

  const focusFromTask = e.target.closest('[data-focus-from-task]');
  if (focusFromTask) { document.getElementById('tasksDrawer').hidden = true; openFocusMode(25, focusFromTask.dataset.focusFromTask); return; }

  const delTask = e.target.closest('[data-del-task]');
  if (delTask) { state.tasks = state.tasks.filter(x => x.id !== delTask.dataset.delTask); saveState(); renderHud(); renderTasksDrawer(); return; }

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
  { mood: 'default', text: "✨ Tayyorman! Bugungi maqsadga qarab oldinga!" },
  { mood: 'focused', text: "⚡ 25 daqiqa Deep Focus yoqamizmi?" },
  { mood: 'happy', text: "🌟 Har bir bajarilgan vazifa — yangi kuch!" },
  { mood: 'strict', text: "🔥 Chalg'imasdan hozir bitta vazifani tugatamiz!" }
];
let tapIdx = 0;
document.getElementById('companionStage').addEventListener('click', () => {
  const item = DRAGON_TAPS[tapIdx % DRAGON_TAPS.length];
  tapIdx++;
  setMood(item.mood);
  showToast(item.text);
});

document.getElementById('hudTimerBtn').addEventListener('click', () => openFocusMode());
document.getElementById('closeFocusBtn').addEventListener('click', () => { document.getElementById('focusOverlay').hidden = true; });
document.getElementById('focusStartBtn').addEventListener('click', toggleFocusRun);
document.getElementById('focusResetBtn').addEventListener('click', () => { stopFocusTimer(); focus.remaining = focus.total; updateFocusUI(); });
document.getElementById('focusFinishBtn').addEventListener('click', completeFocusSession);

document.getElementById('openTasksBtn').addEventListener('click', () => { renderTasksDrawer(); document.getElementById('tasksDrawer').hidden = false; });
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
  addTask(inp.value, document.getElementById('newTaskPrio').value);
  inp.value = '';
  showToast("Vazifa qo'shildi ✓");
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
    try { state = { ...structuredClone(DEFAULT_STATE), ...JSON.parse(r.result) }; saveState(); initApp(); showToast("Ma'lumotlar tiklandi ✓"); }
    catch { showToast("Noto'g'ri fayl"); }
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
  updateFocusUI();
}

initApp();
