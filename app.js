const STORAGE_KEY = 'focusweek_state_v1';

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SHORT_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const DEFAULT_STATE = {
  weekOffset: 0,
  theme: 'dark',
  accent: 'sage',
  initials: 'EM',
  showWeekend: false,
  selectedMobileDay: 0,
  activeFilter: 'all',
  searchQuery: '',
  weeklyFocus: {
    title: 'Launch UI Redesign',
    objectives: [
      { id: 'obj1', text: 'Finalize design system tokens', done: true },
      { id: 'obj2', text: 'Deploy v2.4 staging build', done: true },
      { id: 'obj3', text: 'Complete user testing sessions', done: true },
      { id: 'obj4', text: 'Synthesize client feedback', done: true },
      { id: 'obj5', text: 'Publish Q1 project roadmap', done: false }
    ]
  },
  days: [
    {
      note: 'Key focus: Launching new design tokens. Sync with David at 4 PM.',
      tasks: [
        { id: 't1', time: '08:30', title: 'Weekly sync with team', priority: 'High', done: true },
        { id: 't2', time: '11:00', title: 'Review design system specs', priority: 'Med', done: true },
        { id: 't3', time: '14:00', title: 'Deploy v2.4 staging build', priority: 'High', done: true },
        { id: 't4', time: '16:30', title: 'Client feedback synthesis', priority: 'Low', done: true },
        { id: 't5', time: '18:00', title: 'Draft Q1 project roadmap', priority: 'Med', done: false }
      ]
    },
    {
      note: 'All major milestones achieved. Ready for sprint demo tomorrow.',
      tasks: [
        { id: 't6', time: '09:00', title: 'Standup & task grooming', priority: 'Low', done: true },
        { id: 't7', time: '10:30', title: 'UI/UX design critique', priority: 'High', done: true },
        { id: 't8', time: '13:00', title: 'Architecture review meeting', priority: 'Med', done: true },
        { id: 't9', time: '15:30', title: 'Bug triage & backlog review', priority: 'Low', done: true },
        { id: 't10', time: '17:00', title: 'Prepare weekly status report', priority: 'Med', done: true }
      ]
    },
    {
      note: 'Document user testing insights before Thursday morning sync.',
      tasks: [
        { id: 't11', time: '08:30', title: 'Product marketing alignment', priority: 'Med', done: true },
        { id: 't12', time: '10:00', title: 'Refactor navigation component', priority: 'High', done: true },
        { id: 't13', time: '12:30', title: 'Lunch & learn session', priority: 'Low', done: true },
        { id: 't14', time: '14:00', title: 'User testing: Session 1-3', priority: 'High', done: false },
        { id: 't15', time: '16:30', title: 'Write release documentation', priority: 'Low', done: false }
      ]
    },
    {
      note: 'Schedule marketing follow-up. Finalize Q4 budget draft.',
      tasks: [
        { id: 't16', time: '09:15', title: 'Design system token update', priority: 'Med', done: true },
        { id: 't17', time: '11:00', title: 'Sprint planning prep', priority: 'High', done: true },
        { id: 't18', time: '14:00', title: 'Front-end code review', priority: 'Med', done: true },
        { id: 't19', time: '15:30', title: 'Finalize Q4 budget draft', priority: 'High', done: false },
        { id: 't20', time: '17:00', title: 'Team 1-on-1 check-ins', priority: 'Low', done: false },
        { id: 't21', time: '18:00', title: 'Clean inbox & task triage', priority: 'Low', done: false }
      ]
    },
    {
      note: 'Wrap up weekly deliverables and prepare Monday kickoff.',
      tasks: [
        { id: 't22', time: '09:30', title: 'Sprint demo presentation', priority: 'High', done: true },
        { id: 't23', time: '13:00', title: 'QA regression verification', priority: 'Med', done: false },
        { id: 't24', time: '16:00', title: 'Weekly retrospective notes', priority: 'Low', done: false }
      ]
    },
    {
      note: 'Deep reading & personal skill growth.',
      tasks: [
        { id: 't25', time: '10:00', title: 'Side project architecture sketch', priority: 'Med', done: false },
        { id: 't26', time: '15:00', title: 'Plan next week priorities', priority: 'Low', done: false }
      ]
    },
    {
      note: 'Rest, recharge, and reset workspace.',
      tasks: [
        { id: 't27', time: '11:00', title: 'Weekly review & calendar reset', priority: 'Med', done: false }
      ]
    }
  ],
  habits: [
    { id: 'h1', name: 'Morning Routine', category: 'Routine', checks: [true, true, true, true, true, true, true] },
    { id: 'h2', name: 'Deep Work 2h', category: 'Focus', checks: [true, true, true, true, true, true, false] },
    { id: 'h3', name: 'Read 30 mins', category: 'Learning', checks: [true, true, true, true, true, false, false] },
    { id: 'h4', name: 'Exercise', category: 'Wellness', checks: [true, true, true, true, true, false, false] },
    { id: 'h5', name: 'Review Notes', category: 'Study', checks: [true, false, true, true, false, true, false] },
    { id: 'h6', name: 'Sleep by 11 PM', category: 'Health', checks: [true, true, true, false, true, false, true] }
  ],
  templates: [
    {
      id: 'tpl1',
      name: 'Standard Study Week',
      tags: ['35 hrs', '6 Courses', 'Balanced'],
      description: 'Structured morning lectures, deep study blocks, and scheduled reviews.',
      sampleTasks: [
        { day: 0, time: '08:30', title: 'Morning lecture & core notes', priority: 'High' },
        { day: 0, time: '14:00', title: 'Deep study block (2h)', priority: 'High' },
        { day: 1, time: '09:00', title: 'Problem set practice', priority: 'Med' },
        { day: 2, time: '10:00', title: 'Mid-week concept review', priority: 'Med' },
        { day: 3, time: '15:00', title: 'Mock quiz & error log', priority: 'High' },
        { day: 4, time: '11:00', title: 'Weekly summary synthesis', priority: 'Low' }
      ]
    },
    {
      id: 'tpl2',
      name: 'Intensive Week',
      tags: ['48 hrs', 'Exam Focus', 'High Output'],
      description: 'Extended deep work sessions, strict routine pacing, zero distraction.',
      sampleTasks: [
        { day: 0, time: '07:30', title: 'Timed practice exam #1', priority: 'High' },
        { day: 0, time: '13:30', title: 'Error analysis & targeted drills', priority: 'High' },
        { day: 1, time: '08:00', title: 'Deep work sprint (3h)', priority: 'High' },
        { day: 2, time: '08:00', title: 'Timed practice exam #2', priority: 'High' },
        { day: 3, time: '09:00', title: 'Weak-topic mastery session', priority: 'High' },
        { day: 4, time: '10:00', title: 'Full mock simulation', priority: 'High' }
      ]
    }
  ],
  archive: [
    { id: 'a1', range: 'Dec 7 - Dec 13', rate: 84, completed: 42, total: 50 },
    { id: 'a2', range: 'Nov 30 - Dec 6', rate: 91, completed: 45, total: 50 },
    { id: 'a3', range: 'Nov 23 - Nov 29', rate: 78, completed: 39, total: 50 },
    { id: 'a4', range: 'Nov 16 - Nov 22', rate: 83, completed: 41, total: 50 }
  ]
};

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    return { ...structuredClone(DEFAULT_STATE), ...JSON.parse(raw) };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(message) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.classList.remove('show'), 2400);
}

function getWeekDates(offset = 0) {
  const baseMonday = new Date(2026, 11, 14); // Dec 14, 2026
  baseMonday.setDate(baseMonday.getDate() + offset * 7);
  const dates = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(baseMonday);
    d.setDate(baseMonday.getDate() + i);
    dates.push(d);
  }
  return dates;
}

function formatShortDate(date) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatWeekRange(dates) {
  const start = formatShortDate(dates[0]);
  const end = formatShortDate(dates[6]);
  return `${start} - ${end}, ${dates[6].getFullYear()}`;
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  document.documentElement.setAttribute('data-accent', state.accent);
  document.getElementById('avatarBtn').textContent = state.initials || 'EM';
  document.getElementById('initialsInput').value = state.initials || 'EM';

  const sun = document.getElementById('themeIconSun');
  const moon = document.getElementById('themeIconMoon');
  sun.style.display = state.theme === 'dark' ? 'block' : 'none';
  moon.style.display = state.theme === 'light' ? 'block' : 'none';

  document.querySelectorAll('[data-set-theme]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.setTheme === state.theme);
  });
  document.querySelectorAll('[data-set-accent]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.setAccent === state.accent);
  });
}

function renderSmallRing(percent) {
  const r = 21;
  const c = 2 * Math.PI * r;
  const offset = c - (percent / 100) * c;
  const isComplete = percent === 100;
  return `
    <div class="progress-ring-sm">
      <svg width="52" height="52" viewBox="0 0 52 52">
        <circle cx="26" cy="26" r="${r}" fill="none" stroke="var(--ring-track)" stroke-width="4.5"></circle>
        <circle cx="26" cy="26" r="${r}" fill="none" stroke="var(--accent)" stroke-width="4.5"
          stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
      </svg>
      <div class="ring-text">
        ${isComplete ? '<span style="color:var(--accent);font-size:0.75rem;">✓</span>' : ''}
        <span>${percent}%</span>
      </div>
    </div>
  `;
}

function renderBigRing(percent) {
  const r = 64;
  const c = 2 * Math.PI * r;
  const offset = c - (percent / 100) * c;
  return `
    <div style="position:relative;width:154px;height:154px;display:grid;place-items:center;">
      <svg width="154" height="154" viewBox="0 0 154 154" style="transform:rotate(-90deg);">
        <circle cx="77" cy="77" r="${r}" fill="none" stroke="var(--ring-track)" stroke-width="11"></circle>
        <circle cx="77" cy="77" r="${r}" fill="none" stroke="var(--accent)" stroke-width="11"
          stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
      </svg>
      <div style="position:absolute;text-align:center;">
        <div style="font-size:2rem;font-weight:700;letter-spacing:-0.03em;">${percent}%</div>
        <div class="muted-label">Weekly Completion</div>
      </div>
    </div>
  `;
}

function getWeekStats() {
  let total = 0;
  let done = 0;
  const dayPcts = state.days.map(day => {
    const t = day.tasks.length;
    const d = day.tasks.filter(x => x.done).length;
    total += t;
    done += d;
    return t ? Math.round((d / t) * 100) : 0;
  });
  const pct = total ? Math.round((done / total) * 100) : 0;
  return { total, done, pct, dayPcts };
}

function renderTasksView() {
  const dates = getWeekDates(state.weekOffset);
  const rangeStr = formatWeekRange(dates);
  document.getElementById('weekRangeTitle').textContent = rangeStr;
  document.getElementById('topbarDateChip').textContent = `${rangeStr} • Week ${51 + state.weekOffset}`;

  // Mobile day bar
  const mobileBar = document.getElementById('mobileDayBar');
  mobileBar.innerHTML = DAY_NAMES.map((name, idx) => `
    <button class="mobile-day-pill ${state.selectedMobileDay === idx ? 'active' : ''}" data-mobile-day="${idx}">
      ${SHORT_DAYS[idx]} ${dates[idx].getDate()}
    </button>
  `).join('');

  const grid = document.getElementById('daysGrid');
  grid.classList.toggle('show-weekend', state.showWeekend);
  document.getElementById('weekendRailLabel').textContent = state.showWeekend ? 'Mon – Thu' : 'Fri – Sun';

  const visibleIndices = state.showWeekend ? [4, 5, 6] : [0, 1, 2, 3];
  const isMobile = window.innerWidth <= 768;
  const indicesToRender = isMobile ? [0, 1, 2, 3, 4, 5, 6] : visibleIndices;

  const q = state.searchQuery.trim().toLowerCase();

  grid.innerHTML = indicesToRender.map(idx => {
    const day = state.days[idx];
    const total = day.tasks.length;
    const done = day.tasks.filter(t => t.done).length;
    const pct = total ? Math.round((done / total) * 100) : 0;

    const filtered = day.tasks
      .filter(t => {
        if (state.activeFilter === 'High' && t.priority !== 'High') return false;
        if (state.activeFilter === 'completed' && !t.done) return false;
        if (q && !t.title.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => a.time.localeCompare(b.time));

    const hiddenClass = isMobile && idx !== state.selectedMobileDay ? 'mobile-hidden' : '';

    return `
      <section class="day-column ${hiddenClass}">
        <div class="day-col-header">
          <div>
            <div class="day-name">${DAY_NAMES[idx]}</div>
            <div class="day-date">${formatShortDate(dates[idx])}</div>
          </div>
          ${renderSmallRing(pct)}
        </div>

        <div class="task-list">
          ${filtered.length ? filtered.map(task => `
            <div class="task-card ${task.done ? 'done' : ''}">
              <div class="task-left">
                <button class="task-check ${task.done ? 'checked' : ''}" data-toggle-task="${idx}:${task.id}" aria-label="Toggle task">
                  ${task.done ? '✓' : ''}
                </button>
                <div class="task-meta">
                  <span class="task-time">${escapeHtml(task.time)}</span>
                  <div class="task-title">${escapeHtml(task.title)}</div>
                </div>
              </div>
              <div class="task-right">
                <span class="priority-pill priority-${task.priority}">${task.priority}</span>
                <button class="task-delete" data-delete-task="${idx}:${task.id}" title="Delete task">✕</button>
              </div>
            </div>
          `).join('') : '<div class="empty-day">No matching tasks</div>'}
        </div>

        <div class="daily-note-box">
          <div class="daily-note-head">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
            Daily Note
          </div>
          <textarea class="daily-note-input" data-note-day="${idx}" placeholder="Add a focus note for ${DAY_NAMES[idx]}...">${escapeHtml(day.note)}</textarea>
        </div>
      </section>
    `;
  }).join('');
}

function renderOverviewView() {
  const stats = getWeekStats();
  const dates = getWeekDates(state.weekOffset);
  document.getElementById('overviewWeekLabel').textContent = `${formatShortDate(dates[0])} – ${formatShortDate(dates[6])}`;
  document.getElementById('overviewBigRing').innerHTML = renderBigRing(stats.pct);
  document.getElementById('overviewTasksDoneText').textContent = `${stats.done} / ${stats.total} Tasks Done`;

  const habitStats = getHabitStats();
  document.getElementById('overviewStatPills').innerHTML = `
    <span class="stat-pill">${stats.done}/${stats.total} Tasks</span>
    <span class="stat-pill">${habitStats.pct}% Habits</span>
    <span class="stat-pill">14d Streak</span>
  `;

  document.getElementById('overviewBarChart').innerHTML = stats.dayPcts.map((pct, i) => `
    <div class="bar-col" title="${DAY_NAMES[i]}: ${pct}%">
      <div class="bar-track">
        <div class="bar-fill" style="height:${Math.max(pct, 6)}%"></div>
      </div>
      <span class="bar-label">${SHORT_DAYS[i][0]}</span>
    </div>
  `).join('');

  const objs = state.weeklyFocus.objectives;
  const metCount = objs.filter(o => o.done).length;
  document.getElementById('weeklyFocusTitle').textContent = state.weeklyFocus.title;
  document.getElementById('weeklyFocusBadge').textContent = `${metCount} of ${objs.length} Objectives Met`;
  document.getElementById('weeklyObjectivesList').innerHTML = objs.map(o => `
    <li class="objective-item ${o.done ? 'done' : ''}" data-toggle-obj="${o.id}">
      <span class="task-check ${o.done ? 'checked' : ''}">${o.done ? '✓' : ''}</span>
      <span>${escapeHtml(o.text)}</span>
    </li>
  `).join('');

  const todayTasks = state.days[0].tasks.slice(0, 5);
  document.getElementById('overviewTodayList').innerHTML = todayTasks.map(task => `
    <div class="task-card ${task.done ? 'done' : ''}">
      <div class="task-left">
        <button class="task-check ${task.done ? 'checked' : ''}" data-toggle-task="0:${task.id}">
          ${task.done ? '✓' : ''}
        </button>
        <div class="task-meta">
          <span class="task-time">${escapeHtml(task.time)}</span>
          <div class="task-title">${escapeHtml(task.title)}</div>
        </div>
      </div>
      <span class="priority-pill priority-${task.priority}">${task.priority}</span>
    </div>
  `).join('');
}

function getHabitStats() {
  const totalSlots = state.habits.length * 7;
  const completedSlots = state.habits.reduce((acc, h) => acc + h.checks.filter(Boolean).length, 0);
  const pct = totalSlots ? Math.round((completedSlots / totalSlots) * 100) : 0;
  return { totalSlots, completedSlots, pct };
}

function renderHabitsView() {
  const { totalSlots, completedSlots, pct } = getHabitStats();
  document.getElementById('habitsStatPills').innerHTML = `
    <span class="stat-pill">${state.habits.length} Active Habits</span>
    <span class="stat-pill">${pct}% Weekly Completion</span>
    <span class="stat-pill">14d Streak</span>
  `;
  document.getElementById('habitTotalBadge').textContent = `Total Progress: ${pct}% • ${completedSlots}/${totalSlots} Completed`;

  // Desktop table
  document.getElementById('habitTableBody').innerHTML = state.habits.map(h => {
    const done = h.checks.filter(Boolean).length;
    const hPct = Math.round((done / 7) * 100);
    return `
      <tr>
        <td class="habit-name-cell">${escapeHtml(h.name)}</td>
        <td class="habit-cat-cell">${escapeHtml(h.category)}</td>
        ${h.checks.map((val, dIdx) => `
          <td class="center">
            <button class="habit-check ${val ? 'checked' : ''}" data-toggle-habit="${h.id}:${dIdx}" aria-label="Toggle ${escapeHtml(h.name)} ${SHORT_DAYS[dIdx]}">
              ${val ? '✓' : ''}
            </button>
          </td>
        `).join('')}
        <td>
          <div class="habit-progress-cell">
            <div class="progress-bar-track"><div class="progress-bar-fill" style="width:${hPct}%"></div></div>
            <span class="progress-bar-label">${hPct}% • ${done}/7 days</span>
          </div>
        </td>
        <td class="center">
          <button class="btn-ghost-sm" data-delete-habit="${h.id}" title="Delete habit">✕</button>
        </td>
      </tr>
    `;
  }).join('');

  // Mobile cards
  document.getElementById('mobileHabitsList').innerHTML = state.habits.map(h => {
    const done = h.checks.filter(Boolean).length;
    const hPct = Math.round((done / 7) * 100);
    return `
      <div class="mobile-habit-card">
        <div class="mobile-habit-top">
          <strong>${escapeHtml(h.name)}</strong>
          <span class="muted-label">${done} / 7 days</span>
        </div>
        <div class="mobile-habit-dots">
          ${h.checks.map((val, dIdx) => `
            <div class="mobile-day-dot-wrap">
              <span>${SHORT_DAYS[dIdx][0]}</span>
              <button class="habit-check ${val ? 'checked' : ''}" data-toggle-habit="${h.id}:${dIdx}">${val ? '✓' : ''}</button>
            </div>
          `).join('')}
        </div>
        <div class="progress-bar-track"><div class="progress-bar-fill" style="width:${hPct}%"></div></div>
      </div>
    `;
  }).join('');

  // Templates
  document.getElementById('templatesGrid').innerHTML = state.templates.map(tpl => `
    <div class="template-card">
      <div>
        <div class="template-title">${escapeHtml(tpl.name)}</div>
        <div class="template-tags">
          ${tpl.tags.map(tag => `<span class="template-tag">${escapeHtml(tag)}</span>`).join('')}
        </div>
        <p class="template-desc">${escapeHtml(tpl.description)}</p>
      </div>
      <button class="btn-primary" data-apply-template="${tpl.id}">Apply Template</button>
    </div>
  `).join('');

  // Archive
  document.getElementById('archiveList').innerHTML = state.archive.map(item => `
    <div class="archive-row">
      <div>
        <div class="archive-title">${escapeHtml(item.range)}: ${item.rate}%</div>
        <div class="archive-sub">${item.completed}/${item.total} tasks completed</div>
      </div>
      <button class="btn-outline-sm" data-view-archive="${item.id}">View</button>
    </div>
  `).join('');
}

function renderAnalyticsView() {
  const stats = getWeekStats();
  const habitStats = getHabitStats();
  const consistency = Math.round((stats.pct * 0.6) + (habitStats.pct * 0.4));
  document.getElementById('analyticsConsistencyVal').textContent = `${consistency}%`;

  const points = [64, 72, 68, 81, 79, 88, consistency];
  const svgPoints = points.map((p, i) => `${i * 48 + 10},${90 - p * 0.75}`).join(' ');
  document.getElementById('analyticsSparkline').innerHTML = `
    <svg viewBox="0 0 310 95" width="100%" height="95" preserveAspectRatio="none">
      <defs>
        <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.35" />
          <stop offset="100%" stop-color="var(--accent)" stop-opacity="0" />
        </linearGradient>
      </defs>
      <polygon points="10,92 ${svgPoints} 298,92" fill="url(#sparkGrad)"></polygon>
      <polyline points="${svgPoints}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"></polyline>
    </svg>
  `;

  const priorities = ['High', 'Med', 'Low'];
  const allTasks = state.days.flatMap(d => d.tasks);
  document.getElementById('analyticsPriorityBars').innerHTML = priorities.map(p => {
    const group = allTasks.filter(t => t.priority === p);
    const done = group.filter(t => t.done).length;
    const pct = group.length ? Math.round((done / group.length) * 100) : 0;
    return `
      <div class="prio-stat-row">
        <div class="prio-stat-top">
          <span>${p} Priority</span>
          <span class="muted-label">${done}/${group.length} (${pct}%)</span>
        </div>
        <div class="progress-bar-track">
          <div class="progress-bar-fill" style="width:${pct}%"></div>
        </div>
      </div>
    `;
  }).join('');

  document.getElementById('analyticsDailyGrid').innerHTML = state.days.map((day, i) => {
    const done = day.tasks.filter(t => t.done).length;
    const total = day.tasks.length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    return `
      <div class="daily-perf-tile">
        <div class="muted-label">${SHORT_DAYS[i]}</div>
        <div class="daily-perf-pct">${pct}%</div>
        <div class="muted-label">${done}/${total} done</div>
      </div>
    `;
  }).join('');
}

function renderAll() {
  applyTheme();
  renderTasksView();
  renderOverviewView();
  renderHabitsView();
  renderAnalyticsView();
}

function switchView(viewName) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const target = document.getElementById(`view-${viewName}`);
  if (target) target.classList.add('active');

  document.querySelectorAll('.nav-tab, .mobile-nav-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });
}

function openModal(id) {
  document.getElementById(id).hidden = false;
}

function closeModal(id) {
  document.getElementById(id).hidden = true;
}

// Event Listeners
document.addEventListener('click', (e) => {
  const viewBtn = e.target.closest('[data-view]');
  if (viewBtn) {
    switchView(viewBtn.dataset.view);
    return;
  }

  const jumpBtn = e.target.closest('[data-view-jump]');
  if (jumpBtn) {
    switchView(jumpBtn.dataset.viewJump);
    return;
  }

  const closeBtn = e.target.closest('[data-close-modal]');
  if (closeBtn) {
    closeModal(closeBtn.dataset.closeModal);
    return;
  }

  const filterBtn = e.target.closest('.filter-pill');
  if (filterBtn) {
    state.activeFilter = filterBtn.dataset.filter;
    document.querySelectorAll('.filter-pill').forEach(b => b.classList.toggle('active', b === filterBtn));
    renderTasksView();
    return;
  }

  const mobileDayBtn = e.target.closest('[data-mobile-day]');
  if (mobileDayBtn) {
    state.selectedMobileDay = Number(mobileDayBtn.dataset.mobileDay);
    renderTasksView();
    return;
  }

  const toggleTaskBtn = e.target.closest('[data-toggle-task]');
  if (toggleTaskBtn) {
    const [dayIdx, taskId] = toggleTaskBtn.dataset.toggleTask.split(':');
    const task = state.days[Number(dayIdx)].tasks.find(t => t.id === taskId);
    if (task) {
      task.done = !task.done;
      saveState();
      renderAll();
    }
    return;
  }

  const delTaskBtn = e.target.closest('[data-delete-task]');
  if (delTaskBtn) {
    const [dayIdx, taskId] = delTaskBtn.dataset.deleteTask.split(':');
    state.days[Number(dayIdx)].tasks = state.days[Number(dayIdx)].tasks.filter(t => t.id !== taskId);
    saveState();
    renderAll();
    showToast('Task removed');
    return;
  }

  const toggleHabitBtn = e.target.closest('[data-toggle-habit]');
  if (toggleHabitBtn) {
    const [hId, dIdx] = toggleHabitBtn.dataset.toggleHabit.split(':');
    const habit = state.habits.find(h => h.id === hId);
    if (habit) {
      habit.checks[Number(dIdx)] = !habit.checks[Number(dIdx)];
      saveState();
      renderAll();
    }
    return;
  }

  const delHabitBtn = e.target.closest('[data-delete-habit]');
  if (delHabitBtn) {
    state.habits = state.habits.filter(h => h.id !== delHabitBtn.dataset.deleteHabit);
    saveState();
    renderAll();
    showToast('Habit deleted');
    return;
  }

  const applyTplBtn = e.target.closest('[data-apply-template]');
  if (applyTplBtn) {
    const tpl = state.templates.find(t => t.id === applyTplBtn.dataset.applyTemplate);
    if (tpl) {
      tpl.sampleTasks.forEach((st, i) => {
        state.days[st.day].tasks.push({
          id: `tpl_${Date.now()}_${i}`,
          time: st.time,
          title: st.title,
          priority: st.priority,
          done: false
        });
      });
      saveState();
      renderAll();
      showToast(`Applied "${tpl.name}" to Weekly Planner`);
    }
    return;
  }

  const archiveBtn = e.target.closest('[data-view-archive]');
  if (archiveBtn) {
    const item = state.archive.find(a => a.id === archiveBtn.dataset.viewArchive);
    if (item) {
      showToast(`${item.range}: ${item.completed}/${item.total} tasks (${item.rate}%)`);
    }
    return;
  }

  const objBtn = e.target.closest('[data-toggle-obj]');
  if (objBtn) {
    const obj = state.weeklyFocus.objectives.find(o => o.id === objBtn.dataset.toggleObj);
    if (obj) {
      obj.done = !obj.done;
      saveState();
      renderOverviewView();
    }
    return;
  }

  const themeBtn = e.target.closest('[data-set-theme]');
  if (themeBtn) {
    state.theme = themeBtn.dataset.setTheme;
    saveState();
    applyTheme();
    return;
  }

  const accentBtn = e.target.closest('[data-set-accent]');
  if (accentBtn) {
    state.accent = accentBtn.dataset.setAccent;
    saveState();
    applyTheme();
    return;
  }
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'taskSearchInput') {
    state.searchQuery = e.target.value;
    renderTasksView();
  }
  if (e.target.matches('[data-note-day]')) {
    const idx = Number(e.target.dataset.noteDay);
    state.days[idx].note = e.target.value;
    saveState();
  }
});

document.getElementById('weekendRailBtn').addEventListener('click', () => {
  state.showWeekend = !state.showWeekend;
  renderTasksView();
});

document.getElementById('prevWeekBtn').addEventListener('click', () => {
  state.weekOffset -= 1;
  saveState();
  renderAll();
});

document.getElementById('nextWeekBtn').addEventListener('click', () => {
  state.weekOffset += 1;
  saveState();
  renderAll();
});

document.getElementById('todayBtn').addEventListener('click', () => {
  state.weekOffset = 0;
  state.selectedMobileDay = 0;
  saveState();
  renderAll();
  showToast('Returned to current week');
});

document.getElementById('themeQuickToggle').addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  saveState();
  applyTheme();
});

document.getElementById('notifBtn').addEventListener('click', () => {
  const stats = getWeekStats();
  showToast(`Weekly progress: ${stats.pct}% (${stats.done}/${stats.total} tasks)`);
});

document.getElementById('addTaskBtn').addEventListener('click', () => openModal('taskModal'));
document.getElementById('addHabitBtn').addEventListener('click', () => openModal('habitModal'));

document.getElementById('taskForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const title = document.getElementById('taskTitleInput').value.trim();
  const dayIdx = Number(document.getElementById('taskDayInput').value);
  const time = document.getElementById('taskTimeInput').value;
  const priority = document.getElementById('taskPriorityInput').value;
  if (!title) return;

  state.days[dayIdx].tasks.push({
    id: `task_${Date.now()}`,
    time,
    title,
    priority,
    done: false
  });
  saveState();
  renderAll();
  e.target.reset();
  document.getElementById('taskTimeInput').value = '09:00';
  closeModal('taskModal');
  showToast('Task added');
});

document.getElementById('habitForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('habitNameInput').value.trim();
  const category = document.getElementById('habitCategoryInput').value;
  if (!name) return;

  state.habits.push({
    id: `habit_${Date.now()}`,
    name,
    category,
    checks: [false, false, false, false, false, false, false]
  });
  saveState();
  renderAll();
  e.target.reset();
  closeModal('habitModal');
  showToast('New habit created');
});

document.getElementById('createTemplateBtn').addEventListener('click', () => {
  const name = prompt('Enter new template name:');
  if (!name || !name.trim()) return;
  const currentTasks = state.days.flatMap((d, idx) =>
    d.tasks.slice(0, 2).map(t => ({ day: idx, time: t.time, title: t.title, priority: t.priority }))
  );
  state.templates.push({
    id: `tpl_${Date.now()}`,
    name: name.trim(),
    tags: ['Custom', `${currentTasks.length} Tasks`],
    description: 'Saved from your current weekly schedule.',
    sampleTasks: currentTasks
  });
  saveState();
  renderHabitsView();
  showToast(`Template "${name.trim()}" saved`);
});

document.getElementById('archiveCurrentWeekBtn').addEventListener('click', () => {
  const stats = getWeekStats();
  const dates = getWeekDates(state.weekOffset);
  state.archive.unshift({
    id: `arch_${Date.now()}`,
    range: `${formatShortDate(dates[0])} - ${formatShortDate(dates[6])}`,
    rate: stats.pct,
    completed: stats.done,
    total: stats.total
  });
  saveState();
  renderHabitsView();
  showToast('Current week archived');
});

document.getElementById('editFocusBtn').addEventListener('click', () => {
  const nextTitle = prompt('Weekly focus title:', state.weeklyFocus.title);
  if (nextTitle && nextTitle.trim()) {
    state.weeklyFocus.title = nextTitle.trim();
    saveState();
    renderOverviewView();
  }
});

document.getElementById('saveInitialsBtn').addEventListener('click', () => {
  const val = document.getElementById('initialsInput').value.trim().toUpperCase().slice(0, 2);
  if (val) {
    state.initials = val;
    saveState();
    applyTheme();
    showToast('Profile initials updated');
  }
});

document.getElementById('exportDataBtn').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'focusweek-backup.json';
  a.click();
  URL.revokeObjectURL(url);
  showToast('Backup exported');
});

document.getElementById('resetDataBtn').addEventListener('click', () => {
  if (!confirm('Reset all tasks, habits, and notes to default demo data?')) return;
  state = structuredClone(DEFAULT_STATE);
  saveState();
  renderAll();
  showToast('Demo data restored');
});

window.addEventListener('resize', () => renderTasksView());

renderAll();
