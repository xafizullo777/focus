const STORAGE_KEY = 'focusweek_state_v12';

const I18N = {
  uz: {
    days: ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba', 'Yakshanba'],
    shortDays: ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'],
    nav_overview: 'Umumiy',
    nav_tasks: 'Vazifalar',
    nav_habits: 'Odatlar',
    nav_analytics: 'Statistika',
    nav_settings: 'Sozlamalar',
    overview_title: "Haftalik ko'rinish",
    overview_sub: 'Haftalik bajarilish darajasi, fokus vaqti va asosiy maqsadlar',
    weekly_completion: 'Haftalik natija',
    weekly_activity: 'Haftalik faollik',
    daily_completion_pct: 'Kunlik bajarilish %',
    weekly_focus: 'Haftalik asosiy maqsad',
    edit: 'Tahrirlash',
    todays_tasks: 'Bugungi vazifalar',
    open_board: 'Doskani ochish →',
    today: 'Bugun',
    filter_all: 'Barchasi',
    filter_high: 'Muhim',
    filter_done: 'Bajarilgan',
    add_task: "Vazifa qo'shish",
    search_placeholder: 'Vazifa qidirish...',
    daily_note: 'Kunlik eslatma',
    no_tasks: 'Mos vazifa topilmadi',
    habits_title: 'Odatlar va Shablonlar',
    habits_sub: "Kunlik odatlarni kuzating va tayyor haftalik rejimlarni qo'llang",
    habit_tracker: 'Odatlar jadvali',
    habit_tracker_sub: 'Haftalik bajarilish holati',
    new_habit: '+ Yangi odat',
    weekly_templates: 'Haftalik shablonlar',
    templates_sub: 'Qayta ishlatiladigan tayyor rejalar',
    create_btn: '+ Yaratish',
    apply_template: "Shablonni qo'llash",
    past_archive: "O'tgan haftalar arxivi",
    archive_sub: 'Avvalgi haftalik natijalar',
    save_current: 'Hozirgisini saqlash',
    view: "Ko'rish",
    analytics_title: 'Statistika va Streak',
    analytics_sub: 'Barqarorlik, fokus vaqti va 12 haftalik faollik xaritasi',
    weekly_consistency: 'Haftalik barqarorlik',
    completion_by_priority: "Muhimlik bo'yicha natija",
    this_week: 'Shu hafta',
    heatmap_title: '12 haftalik faollik xaritasi (Streak Heatmap)',
    heatmap_sub: "Har bir katakcha kunlik vazifa va odatlar faolligini ko'rsatadi",
    less: 'Kam',
    more: "Ko'p",
    day_by_day: 'Kunlik samaradorlik',
    completed_vs_planned: 'Bajarilgan / Rejalashtirilgan',
    settings_title: 'Sozlamalar',
    settings_sub: "Dizayn, til, ilovani o'rnatish va ma'lumotlarni zaxiralash",
    appearance: "Ko'rinish va Til",
    language_label: 'Interfeys tili',
    language_sub: "O'zbekcha va Inglizcha o'rtasida almashish",
    color_mode: 'Rang rejimi',
    color_mode_sub: "Tungi (Dark) yoki Kunduzgi (Light) ko'rinish",
    accent_color: 'Asosiy rang',
    accent_color_sub: 'Saytning asosiy aksent rangini tanlang',
    wallpaper_label: 'Orqa fon rasmi',
    wallpaper_sub: "Minimalist ko'k orqa fonlardan birini tanlang",
    wp_none: 'Rasmsiz',
    daily_quests: 'Kunlik topshiriqlar',
    achievements_title: 'Yutuqlar (Badges)',
    continue_btn: 'Davom etish',
    profile_backup: 'Profil, PWA va Zaxira',
    profile_initials: 'Profil harflari',
    profile_initials_sub: "Yuqori o'ng burchakdagi avatar belgisi",
    save: 'Saqlash',
    install_pwa_label: "Ilova sifatida o'rnatish (PWA)",
    install_pwa_sub: "Telefon bosh ekraniga haqiqiy ilovadek qo'shing",
    install_btn: "O'rnatish",
    backup_label: "Ma'lumotlarni eksport / import qilish",
    backup_sub: "Barcha ma'lumotlar brauzerda avtomatik saqlanadi",
    reset_demo: 'Tiklash',
    cloud_sync_title: 'Bulutli sinxronizatsiya (Supabase — Ixtiyoriy)',
    cloud_sync_sub: "Telefon va kompyuterda sinxronlash uchun Supabase URL va Anon Key kiriting",
    save_cloud: 'Sozlamani saqlash',
    cloud_push: 'Bulutga saqlash ↑',
    cloud_pull: 'Bulutdan yuklash ↓',
    task_title_label: 'Vazifa nomi',
    day_label: 'Kun',
    time_label: 'Vaqt',
    priority_label: 'Muhimlik darajasi',
    cancel: 'Bekor qilish',
    new_habit_title: "Yangi odat qo'shish",
    habit_name_label: 'Odat nomi',
    category_label: 'Kategoriya',
    prioLabels: { High: 'Yuqori', Med: "O'rta", Low: 'Past' },
    btnFocus: '▶ Fokus',
    btnEdit: '✎',
    btnCarry: 'Ertaga →',
    pomoStart: 'Boshlash',
    pomoPause: 'Pauza',
    pomoReady: 'Tayyor',
    pomoRunning: 'Fokus jarayonida...',
    pomoDone: 'Sessiya yakunlandi!',
    ai_assistant_title: 'Alya AI Assistant',
    open_chat: 'Suhbat →',
    ai_bento_hint: "Kunlik reja, fokus tahlili yoki vazifa qo'shish uchun so'rang",
    ai_key_label: 'Alya AI (Gemini API Key — Ixtiyoriy)',
    ai_key_sub: 'Kalitsiz ham ishlaydi; Gemini kaliti bilan yanada aqlli javoblar beradi',
    empty_sora_sub: "Bugungi reja bo'sh. Birinchi muhim qadamni qo'shamizmi?" 
  },
  en: {
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    shortDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    nav_overview: 'Overview',
    nav_tasks: 'Tasks',
    nav_habits: 'Habits',
    nav_analytics: 'Analytics',
    nav_settings: 'Settings',
    overview_title: 'Weekly Overview',
    overview_sub: 'Your completion summary, focus time, and core goals for the week',
    weekly_completion: 'Weekly Completion',
    weekly_activity: 'Weekly Activity',
    daily_completion_pct: 'Daily completion %',
    weekly_focus: 'Weekly Focus',
    edit: 'Edit',
    todays_tasks: "Today's Tasks",
    open_board: 'Open Board →',
    today: 'Today',
    filter_all: 'All',
    filter_high: 'High Priority',
    filter_done: 'Completed',
    add_task: 'Add Task',
    search_placeholder: 'Search tasks...',
    daily_note: 'Daily Note',
    no_tasks: 'No matching tasks',
    habits_title: 'Habits & Templates',
    habits_sub: 'Track recurring routines and apply reusable weekly presets',
    habit_tracker: 'Habit Tracker',
    habit_tracker_sub: 'Weekly routine completion',
    new_habit: '+ New Habit',
    weekly_templates: 'Weekly Templates',
    templates_sub: 'Reusable schedule presets',
    create_btn: '+ Create',
    apply_template: 'Apply Template',
    past_archive: 'Past Weeks Archive',
    archive_sub: 'Previous weekly completion rates',
    save_current: 'Save Current',
    view: 'View',
    analytics_title: 'Analytics & Streak',
    analytics_sub: 'Consistency, focus minutes, and 12-week activity heatmap',
    weekly_consistency: 'Weekly Consistency',
    completion_by_priority: 'Completion by Priority',
    this_week: 'This week',
    heatmap_title: '12-Week Activity Heatmap',
    heatmap_sub: 'Each square reflects daily task and habit intensity',
    less: 'Less',
    more: 'More',
    day_by_day: 'Day-by-Day Performance',
    completed_vs_planned: 'Completed / Planned',
    settings_title: 'Settings',
    settings_sub: 'Customize appearance, language, PWA install, and data backup',
    appearance: 'Appearance & Language',
    language_label: 'Interface Language',
    language_sub: 'Switch between Uzbek and English',
    color_mode: 'Color Mode',
    color_mode_sub: 'Switch between Dark Slate and clean Light mode',
    accent_color: 'Accent Color',
    accent_color_sub: 'Choose your primary highlight hue',
    wallpaper_label: 'Background Wallpaper',
    wallpaper_sub: 'Choose a minimalist blue wallpaper behind the UI',
    wp_none: 'None',
    daily_quests: 'Daily Quests',
    achievements_title: 'Achievements (Badges)',
    continue_btn: 'Continue',
    profile_backup: 'Profile, PWA & Backup',
    profile_initials: 'Profile Initials',
    profile_initials_sub: 'Shown in the top-right avatar badge',
    save: 'Save',
    install_pwa_label: 'Install as App (PWA)',
    install_pwa_sub: 'Add to your phone home screen like a native app',
    install_btn: 'Install',
    backup_label: 'Export / Import Local Data',
    backup_sub: 'All changes are automatically saved in your browser',
    reset_demo: 'Reset Demo',
    cloud_sync_title: 'Cloud Sync (Supabase — Optional)',
    cloud_sync_sub: 'Connect a Supabase project to sync tasks and habits across devices',
    save_cloud: 'Save Config',
    cloud_push: 'Push to Cloud ↑',
    cloud_pull: 'Pull from Cloud ↓',
    task_title_label: 'Task Title',
    day_label: 'Day',
    time_label: 'Time',
    priority_label: 'Priority',
    cancel: 'Cancel',
    new_habit_title: 'Add New Habit',
    habit_name_label: 'Habit Name',
    category_label: 'Category',
    prioLabels: { High: 'High', Med: 'Med', Low: 'Low' },
    btnFocus: '▶ Focus',
    btnEdit: '✎',
    btnCarry: 'Tomorrow →',
    pomoStart: 'Start',
    pomoPause: 'Pause',
    pomoReady: 'Ready',
    pomoRunning: 'Deep focus in progress...',
    pomoDone: 'Session complete!',
    ai_assistant_title: 'Alya AI Assistant',
    open_chat: 'Chat →',
    ai_bento_hint: 'Ask for daily planning, focus insights, or quick task creation',
    ai_key_label: 'Alya AI (Gemini API Key — Optional)',
    ai_key_sub: 'Works offline too; add a Gemini key for live AI coaching',
    empty_sora_sub: 'No tasks for this day yet. Ready to set your first focus?' 
  }
};

function generateInitialHeatmap() {
  const arr = [];
  const seed = [1, 2, 3, 2, 4, 3, 1, 2, 4, 3, 2, 3, 4, 2, 1, 3, 4, 4, 2, 3, 1];
  for (let i = 0; i < 84; i++) {
    arr.push(seed[i % seed.length]);
  }
  return arr;
}

const DEFAULT_STATE = {
  lang: 'uz',
  weekOffset: 0,
  theme: 'dark',
  accent: 'purple',
  wallpaper: 'none',
  initials: 'XM',
  showWeekend: false,
  selectedMobileDay: 0,
  activeFilter: 'all',
  searchQuery: '',
  focusMinutes: 145,
  xp: 0,
  pomoCompletedCount: 0,
  heatmap: generateInitialHeatmap(),
  cloud: { url: '', key: '', syncId: 'focusweek-main' },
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
let deferredPwaPrompt = null;

// Pomodoro Timer State
const pomo = {
  totalSeconds: 25 * 60,
  remainingSeconds: 25 * 60,
  running: false,
  intervalId: null,
  taskTitle: ''
};

function t(key) {
  return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      cloud: { ...DEFAULT_STATE.cloud, ...(parsed.cloud || {}) }
    };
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
  showToast._timer = setTimeout(() => el.classList.remove('show'), 2500);
}

function getWeekDates(offset = 0) {
  const baseMonday = new Date(2026, 11, 14);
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
  return date.toLocaleDateString(state.lang === 'uz' ? 'uz-UZ' : 'en-US', { month: 'short', day: 'numeric' });
}

function formatWeekRange(dates) {
  return `${formatShortDate(dates[0])} - ${formatShortDate(dates[6])}, ${dates[6].getFullYear()}`;
}

function applyLanguage() {
  document.documentElement.lang = state.lang;
  document.getElementById('langQuickToggle').textContent = state.lang.toUpperCase();
  document.getElementById('taskSearchInput').placeholder = t('search_placeholder');

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (I18N[state.lang][key]) el.textContent = I18N[state.lang][key];
  });

  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.setLang === state.lang);
  });

  const daySelect = document.getElementById('taskDayInput');
  const prevVal = daySelect.value || '0';
  daySelect.innerHTML = t('days').map((d, i) => `<option value="${i}">${d}</option>`).join('');
  daySelect.value = prevVal;
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  document.documentElement.setAttribute('data-accent', state.accent);
  document.querySelector('meta[name="theme-color"]').setAttribute('content', state.theme === 'dark' ? '#0b101b' : '#f4f7fb');
  document.getElementById('avatarBtn').textContent = state.initials || 'XM';
  document.getElementById('initialsInput').value = state.initials || 'XM';

  document.getElementById('themeIconSun').style.display = state.theme === 'dark' ? 'block' : 'none';
  document.getElementById('themeIconMoon').style.display = state.theme === 'light' ? 'block' : 'none';

  document.querySelectorAll('[data-set-theme]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.setTheme === state.theme);
  });
  document.querySelectorAll('[data-set-accent]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.setAccent === state.accent);
  });
  const wpMap = {
    sapphire: "url('./assets/bg-sapphire.webp')",
    obsidian: "url('./assets/bg-obsidian.webp')",
    aurora: "url('./assets/bg-aurora.webp')"
  };
  const wpEl = document.getElementById('bgWallpaper');
  const wpKey = state.wallpaper || 'sapphire';
  if (wpMap[wpKey]) {
    wpEl.style.backgroundImage = wpMap[wpKey];
    document.body.classList.add('has-wallpaper');
  } else {
    wpEl.style.backgroundImage = 'none';
    document.body.classList.remove('has-wallpaper');
  }
  document.querySelectorAll('[data-set-wallpaper]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.setWallpaper === wpKey);
  });


  document.getElementById('sbUrlInput').value = state.cloud.url || '';
  document.getElementById('sbKeyInput').value = state.cloud.key || '';
  document.getElementById('sbSyncIdInput').value = state.cloud.syncId || 'focusweek-main';
  document.getElementById('syncStatusPill').textContent = state.cloud.url && state.cloud.key ? 'Supabase Ready' : 'Local Only';
}

function renderSmallRing(percent) {
  const r = 21;
  const c = 2 * Math.PI * r;
  const offset = c - (percent / 100) * c;
  return `
    <div class="progress-ring-sm">
      <svg width="52" height="52" viewBox="0 0 52 52">
        <circle cx="26" cy="26" r="${r}" fill="none" stroke="var(--ring-track)" stroke-width="4.5"></circle>
        <circle cx="26" cy="26" r="${r}" fill="none" stroke="var(--accent)" stroke-width="4.5"
          stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
      </svg>
      <div class="ring-text">
        ${percent === 100 ? '<span style="color:var(--accent-light,var(--accent));font-size:0.75rem;">✓</span>' : ''}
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
    <div style="position:relative;width:156px;height:156px;display:grid;place-items:center;">
      <svg width="156" height="156" viewBox="0 0 156 156" style="transform:rotate(-90deg);">
        <circle cx="78" cy="78" r="${r}" fill="none" stroke="var(--ring-track)" stroke-width="11"></circle>
        <circle cx="78" cy="78" r="${r}" fill="none" stroke="var(--accent)" stroke-width="11"
          stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
      </svg>
      <div style="position:absolute;text-align:center;">
        <div style="font-size:2rem;font-weight:700;letter-spacing:-0.03em;">${percent}%</div>
        <div class="muted-label">${t('weekly_completion')}</div>
      </div>
    </div>
  `;
}

function getWeekStats() {
  let total = 0;
  let done = 0;
  const dayPcts = state.days.map(day => {
    const tCount = day.tasks.length;
    const dCount = day.tasks.filter(x => x.done).length;
    total += tCount;
    done += dCount;
    return tCount ? Math.round((dCount / tCount) * 100) : 0;
  });
  const pct = total ? Math.round((done / total) * 100) : 0;
  return { total, done, pct, dayPcts };
}

function bumpTodayHeatmap() {
  const last = state.heatmap.length - 1;
  state.heatmap[last] = Math.min(4, (state.heatmap[last] || 0) + 1);
}

function renderTasksView() {
  const dates = getWeekDates(state.weekOffset);
  const rangeStr = formatWeekRange(dates);
  const dayNames = t('days');
  const shortDays = t('shortDays');
  const prioLabels = t('prioLabels');

  document.getElementById('weekRangeTitle').textContent = rangeStr;
  document.getElementById('topbarDateChip').textContent = rangeStr;

  document.getElementById('mobileDayBar').innerHTML = dayNames.map((_, idx) => `
    <button class="mobile-day-pill ${state.selectedMobileDay === idx ? 'active' : ''}" data-mobile-day="${idx}">
      ${shortDays[idx]} ${dates[idx].getDate()}
    </button>
  `).join('');

  const grid = document.getElementById('daysGrid');
  grid.classList.toggle('show-weekend', state.showWeekend);
  document.getElementById('weekendRailLabel').textContent = state.showWeekend
    ? `${shortDays[0]} – ${shortDays[3]}`
    : `${shortDays[4]} – ${shortDays[6]}`;

  const visibleIndices = state.showWeekend ? [4, 5, 6] : [0, 1, 2, 3];
  const isMobile = window.innerWidth <= 768;
  const indicesToRender = isMobile ? [0, 1, 2, 3, 4, 5, 6] : visibleIndices;
  const q = state.searchQuery.trim().toLowerCase();

  grid.innerHTML = indicesToRender.map(idx => {
    const day = state.days[idx];
    const total = day.tasks.length;
    const done = day.tasks.filter(x => x.done).length;
    const pct = total ? Math.round((done / total) * 100) : 0;

    const filtered = day.tasks
      .filter(task => {
        if (state.activeFilter === 'High' && task.priority !== 'High') return false;
        if (state.activeFilter === 'completed' && !task.done) return false;
        if (q && !task.title.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => a.time.localeCompare(b.time));

    const hiddenClass = isMobile && idx !== state.selectedMobileDay ? 'mobile-hidden' : '';

    return `
      <section class="day-column ${hiddenClass}">
        <div class="day-col-header">
          <div>
            <div class="day-name">${dayNames[idx]}</div>
            <div class="day-date">${formatShortDate(dates[idx])}</div>
          </div>
          ${renderSmallRing(pct)}
        </div>

        <div class="task-list">
          ${filtered.length ? filtered.map(task => `
            <div class="task-card ${task.done ? 'done' : ''}">
              <div class="task-top-row">
                <div class="task-left">
                  <button class="task-check ${task.done ? 'checked' : ''}" data-toggle-task="${idx}:${task.id}" aria-label="Toggle task">
                    ${task.done ? '✓' : ''}
                  </button>
                  <div class="task-meta">
                    <span class="task-time">${escapeHtml(task.time)}</span>
                    <div class="task-title">${escapeHtml(task.title)}</div>
                  </div>
                </div>
                <span class="priority-pill priority-${task.priority}">${prioLabels[task.priority] || task.priority}</span>
              </div>
              <div class="task-actions-bar">
                <button class="task-mini-btn" data-focus-task="${escapeHtml(task.title)}">${t('btnFocus')}</button>
                ${!task.done ? `<button class="task-mini-btn" data-carry-task="${idx}:${task.id}">${t('btnCarry')}</button>` : ''}
                <button class="task-mini-btn" data-edit-task="${idx}:${task.id}" title="Edit">${t('btnEdit')}</button>
                <button class="task-mini-btn danger" data-delete-task="${idx}:${task.id}" title="Delete">✕</button>
              </div>
            </div>
          `).join('') : `
            <div class="empty-day-card">
              <img src="./assets/mentor-sora.webp?v=2.3" alt="Alya" class="empty-sora-avatar" />
              <div class="empty-day-title">${t('no_tasks')}</div>
              <div class="empty-day-sub">${t('empty_sora_sub')}</div>
              <button class="btn-primary" style="padding:7px 14px;font-size:0.78rem;" data-quick-add-day="${idx}">+ ${t('add_task')}</button>
            </div>
          `}
        </div>

        <div class="daily-note-box">
          <div class="daily-note-head">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
            ${t('daily_note')}
          </div>
          <textarea class="daily-note-input" data-note-day="${idx}" placeholder="${dayNames[idx]}...">${escapeHtml(day.note)}</textarea>
        </div>
      </section>
    `;
  }).join('');
}

function getHabitStats() {
  const totalSlots = state.habits.length * 7;
  const completedSlots = state.habits.reduce((acc, h) => acc + h.checks.filter(Boolean).length, 0);
  const pct = totalSlots ? Math.round((completedSlots / totalSlots) * 100) : 0;
  return { totalSlots, completedSlots, pct };
}

function renderOverviewView() {
  const stats = getWeekStats();
  const habitStats = getHabitStats();
  const dates = getWeekDates(state.weekOffset);
  const shortDays = t('shortDays');
  const prioLabels = t('prioLabels');

  document.getElementById('overviewWeekLabel').textContent = `${formatShortDate(dates[0])} – ${formatShortDate(dates[6])}`;
  document.getElementById('overviewBigRing').innerHTML = renderBigRing(stats.pct);
  document.getElementById('overviewTasksDoneText').textContent = `${stats.done} / ${stats.total} ${t('nav_tasks')}`;

  document.getElementById('overviewStatPills').innerHTML = `
    <span class="stat-pill">${stats.done}/${stats.total} ${t('nav_tasks')}</span>
    <span class="stat-pill">${habitStats.pct}% ${t('nav_habits')}</span>
    <span class="stat-pill">${state.focusMinutes} min Fokus</span>
  `;

  document.getElementById('overviewBarChart').innerHTML = stats.dayPcts.map((pct, i) => `
    <div class="bar-col" title="${t('days')[i]}: ${pct}%">
      <div class="bar-track">
        <div class="bar-fill" style="height:${Math.max(pct, 6)}%"></div>
      </div>
      <span class="bar-label">${shortDays[i]}</span>
    </div>
  `).join('');

  const objs = state.weeklyFocus.objectives;
  const metCount = objs.filter(o => o.done).length;
  document.getElementById('weeklyFocusTitle').textContent = state.weeklyFocus.title;
  document.getElementById('weeklyFocusBadge').textContent = `${metCount} / ${objs.length}`;
  document.getElementById('weeklyObjectivesList').innerHTML = objs.map(o => `
    <li class="objective-item ${o.done ? 'done' : ''}" data-toggle-obj="${o.id}">
      <span class="task-check ${o.done ? 'checked' : ''}">${o.done ? '✓' : ''}</span>
      <span>${escapeHtml(o.text)}</span>
    </li>
  `).join('');

  const dayIdx = state.selectedMobileDay || 0;
  const todayTasks = (state.days[dayIdx] && state.days[dayIdx].tasks) ? state.days[dayIdx].tasks.slice(0, 5) : [];
  document.getElementById('overviewTodayList').innerHTML = todayTasks.map(task => `
    <div class="v22-check-row ${task.done ? 'done' : ''}">
      <div class="v22-check-left">
        <button type="button" class="task-check ${task.done ? 'checked' : ''}" data-toggle-task="${dayIdx}:${task.id}" aria-label="Toggle task">${task.done ? '✓' : ''}</button>
        <span class="v22-check-title">${escapeHtml(task.title)}</span>
      </div>
      <span class="v22-check-time">• ${escapeHtml(task.time)}</span>
    </div>
  `).join('') || `<div class="empty-day">${t('no_tasks')}</div>`;

  // Connected 5-day streak stepper (Du - Se - Ch - Pa - Ju)
  const stepperEl = document.getElementById('overviewStreakStepper');
  if (stepperEl) {
    const labels = shortDays.slice(0, 5);
    const activeDay = Math.min(dayIdx, 4);
    stepperEl.innerHTML = labels.map((lbl, i) => {
      const hasDone = state.days[i] && state.days[i].tasks.some(x => x.done);
      const cls = i === activeDay ? 'today' : (hasDone || i < activeDay ? 'done' : '');
      return `<div class="streak-step ${cls}"><span class="streak-step-label">${lbl}</span><span class="streak-dot"></span></div>`;
    }).join('');
  }
}

function renderHabitsView() {
  const { totalSlots, completedSlots, pct } = getHabitStats();
  const shortDays = t('shortDays');

  document.getElementById('habitsStatPills').innerHTML = `
    <span class="stat-pill">${state.habits.length} ${t('nav_habits')}</span>
    <span class="stat-pill">${pct}%</span>
    <span class="stat-pill">14d Streak</span>
  `;
  document.getElementById('habitTotalBadge').textContent = `${pct}% • ${completedSlots}/${totalSlots}`;

  document.getElementById('habitTableHeader').innerHTML = `
    <th>${t('habit_name_label')}</th>
    <th>${t('category_label')}</th>
    ${shortDays.map(d => `<th class="center">${d}</th>`).join('')}
    <th>Progress</th>
    <th class="center"></th>
  `;

  document.getElementById('habitTableBody').innerHTML = state.habits.map(h => {
    const done = h.checks.filter(Boolean).length;
    const hPct = Math.round((done / 7) * 100);
    return `
      <tr>
        <td class="habit-name-cell">${escapeHtml(h.name)}</td>
        <td class="habit-cat-cell">${escapeHtml(h.category)}</td>
        ${h.checks.map((val, dIdx) => `
          <td class="center">
            <button class="habit-check ${val ? 'checked' : ''}" data-toggle-habit="${h.id}:${dIdx}">${val ? '✓' : ''}</button>
          </td>
        `).join('')}
        <td>
          <div class="habit-progress-cell">
            <div class="progress-bar-track"><div class="progress-bar-fill" style="width:${hPct}%"></div></div>
            <span class="progress-bar-label">${hPct}% • ${done}/7</span>
          </div>
        </td>
        <td class="center">
          <button class="btn-ghost-sm" data-delete-habit="${h.id}">✕</button>
        </td>
      </tr>
    `;
  }).join('');

  document.getElementById('mobileHabitsList').innerHTML = state.habits.map(h => {
    const done = h.checks.filter(Boolean).length;
    const hPct = Math.round((done / 7) * 100);
    return `
      <div class="mobile-habit-card">
        <div class="mobile-habit-top">
          <strong>${escapeHtml(h.name)}</strong>
          <span class="muted-label">${done}/7</span>
        </div>
        <div class="mobile-habit-dots">
          ${h.checks.map((val, dIdx) => `
            <div class="mobile-day-dot-wrap">
              <span>${shortDays[dIdx]}</span>
              <button class="habit-check ${val ? 'checked' : ''}" data-toggle-habit="${h.id}:${dIdx}">${val ? '✓' : ''}</button>
            </div>
          `).join('')}
        </div>
        <div class="progress-bar-track"><div class="progress-bar-fill" style="width:${hPct}%"></div></div>
      </div>
    `;
  }).join('');

  document.getElementById('templatesGrid').innerHTML = state.templates.map(tpl => `
    <div class="template-card">
      <div>
        <div class="template-title">${escapeHtml(tpl.name)}</div>
        <div class="template-tags">
          ${tpl.tags.map(tag => `<span class="template-tag">${escapeHtml(tag)}</span>`).join('')}
        </div>
        <p class="template-desc">${escapeHtml(tpl.description)}</p>
      </div>
      <button class="btn-primary" data-apply-template="${tpl.id}">${t('apply_template')}</button>
    </div>
  `).join('');

  document.getElementById('archiveList').innerHTML = state.archive.map(item => `
    <div class="archive-row">
      <div>
        <div class="archive-title">${escapeHtml(item.range)}: ${item.rate}%</div>
        <div class="archive-sub">${item.completed}/${item.total}</div>
      </div>
      <button class="btn-outline-sm" data-view-archive="${item.id}">${t('view')}</button>
    </div>
  `).join('');
}

function renderAnalyticsView() {
  const stats = getWeekStats();
  const habitStats = getHabitStats();
  const consistency = Math.round((stats.pct * 0.6) + (habitStats.pct * 0.4));
  const shortDays = t('shortDays');
  const prioLabels = t('prioLabels');

  document.getElementById('analyticsConsistencyVal').textContent = `${consistency}%`;
  document.getElementById('analyticsFocusTotal').textContent = `${state.focusMinutes} min Fokus`;

  const points = [64, 72, 68, 81, 79, 88, consistency];
  const svgPoints = points.map((p, i) => `${i * 48 + 10},${90 - p * 0.75}`).join(' ');
  document.getElementById('analyticsSparkline').innerHTML = `
    <svg viewBox="0 0 310 95" width="100%" height="95" preserveAspectRatio="none">
      <defs>
        <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.38" />
          <stop offset="100%" stop-color="var(--accent)" stop-opacity="0" />
        </linearGradient>
      </defs>
      <polygon points="10,92 ${svgPoints} 298,92" fill="url(#sparkGrad)"></polygon>
      <polyline points="${svgPoints}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"></polyline>
    </svg>
  `;

  const allTasks = state.days.flatMap(d => d.tasks);
  document.getElementById('analyticsPriorityBars').innerHTML = ['High', 'Med', 'Low'].map(p => {
    const group = allTasks.filter(x => x.priority === p);
    const done = group.filter(x => x.done).length;
    const pct = group.length ? Math.round((done / group.length) * 100) : 0;
    return `
      <div class="prio-stat-row">
        <div class="prio-stat-top">
          <span>${prioLabels[p]}</span>
          <span class="muted-label">${done}/${group.length} (${pct}%)</span>
        </div>
        <div class="progress-bar-track">
          <div class="progress-bar-fill" style="width:${pct}%"></div>
        </div>
      </div>
    `;
  }).join('');

  // 12-week (84-day) GitHub-style Heatmap
  const hmEl = document.getElementById('analyticsHeatmap');
  hmEl.innerHTML = state.heatmap.map((lvl, idx) => {
    const daysAgo = 83 - idx;
    return `<span class="hm-cell lvl-${lvl}" title="${daysAgo === 0 ? t('today') : daysAgo + 'd ago'} • Level ${lvl}/4"></span>`;
  }).join('');

  document.getElementById('analyticsDailyGrid').innerHTML = state.days.map((day, i) => {
    const done = day.tasks.filter(x => x.done).length;
    const total = day.tasks.length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    return `
      <div class="daily-perf-tile">
        <div class="muted-label">${shortDays[i]}</div>
        <div class="daily-perf-pct">${pct}%</div>
        <div class="muted-label">${done}/${total}</div>
      </div>
    `;
  }).join('');
}

// Pomodoro Functions
function formatPomo(secs) {
  const m = String(Math.floor(secs / 60)).padStart(2, '0');
  const s = String(secs % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function playChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.55);
  } catch {
    // AudioContext blocked or unavailable
  }
}

function updatePomodoroUI() {
  const str = formatPomo(pomo.remainingSeconds);
  document.getElementById('pomoDigits').textContent = str;
  document.getElementById('topbarTimerText').textContent = str;
  document.getElementById('openPomodoroBtn').classList.toggle('running', pomo.running);
  document.getElementById('pomoStartPauseBtn').textContent = pomo.running ? t('pomoPause') : t('pomoStart');
  document.getElementById('pomoStatusText').textContent = pomo.running ? t('pomoRunning') : t('pomoReady');
  document.getElementById('pomoTaskLabel').textContent = pomo.taskTitle || (state.lang === 'uz' ? 'Erkin fokus sessiyasi' : 'Free Focus Session');

  const circumference = 2 * Math.PI * 84;
  const progress = 1 - (pomo.remainingSeconds / pomo.totalSeconds);
  document.getElementById('pomoRingArc').setAttribute('stroke-dashoffset', (circumference * progress).toFixed(1));
}

function stopPomodoro() {
  pomo.running = false;
  clearInterval(pomo.intervalId);
  pomo.intervalId = null;
  updatePomodoroUI();
  renderRpgHeaderAndOverview();
}

function completePomodoroSession() {
  const elapsedMin = Math.max(1, Math.round((pomo.totalSeconds - pomo.remainingSeconds) / 60) || Math.round(pomo.totalSeconds / 60));
  stopPomodoro();
  state.focusMinutes += elapsedMin;
  state.pomoCompletedCount = (state.pomoCompletedCount || 0) + 1;
  bumpTodayHeatmap();
  awardXp(40, 'Deep Focus Pomodoro Complete!');
  saveState();
  playChime();
  pomo.remainingSeconds = pomo.totalSeconds;
  updatePomodoroUI();
  renderOverviewView();
  renderAnalyticsView();
  showToast(`+${elapsedMin} min fokus qo'shildi!`);
}

function togglePomodoro() {
  if (pomo.running) {
    stopPomodoro();
    return;
  }
  pomo.running = true;
  updatePomodoroUI();
  pomo.intervalId = setInterval(() => {
    pomo.remainingSeconds -= 1;
    if (pomo.remainingSeconds <= 0) {
      pomo.remainingSeconds = 0;
      completePomodoroSession();
    } else {
      updatePomodoroUI();
    }
  }, 1000);
}


function getFocusLevel(xp) {
  const levels = [
    { level: 1, title: 'Novice Planner', min: 0, max: 150 },
    { level: 2, title: 'Focus Apprentice', min: 150, max: 350 },
    { level: 3, title: 'Routine Architect', min: 350, max: 700 },
    { level: 4, title: 'Flow Master', min: 700, max: 1200 },
    { level: 5, title: 'Grand Scholar', min: 1200, max: 2000 }
  ];
  let cur = levels[0];
  for (const l of levels) { if (xp >= l.min) cur = l; }
  const pct = Math.min(100, Math.round(((xp - cur.min) / Math.max(1, cur.max - cur.min)) * 100));
  return { ...cur, pct };
}

function awardXp(amount, reasonTitle) {
  const before = getFocusLevel(state.xp || 0).level;
  state.xp = (state.xp || 0) + amount;
  const after = getFocusLevel(state.xp);
  if (after.level > before) {
    document.getElementById('celebXpBadge').textContent = `+${amount} XP`;
    document.getElementById('celebTitle').textContent = `Level ${after.level}: ${after.title}!`;
    document.getElementById('celebSubtitle').textContent = reasonTitle || 'Sora: "Ajoyib intizom! Yangi darajaga ko\'tarildingiz."';
    openModal('celebrationModal');
  }
}

function renderRpgHeaderAndOverview() {
  const xp = state.xp || 0;
  const lvl = getFocusLevel(xp);
  document.getElementById('topbarLevelText').textContent = `Lv.${lvl.level}`;
  document.getElementById('topbarXpText').textContent = `${xp} XP`;

  const rankEl = document.getElementById('overviewRankTag');
  if (rankEl) rankEl.textContent = `Lv.${lvl.level} • ${lvl.title}`;
  document.getElementById('overviewXpLabel').textContent = `${xp} / ${lvl.max} XP`;
  document.getElementById('overviewXpPct').textContent = `${lvl.pct}%`;
  document.getElementById('overviewXpFill').style.width = `${lvl.pct}%`;

  const stats = getWeekStats();
  const msgEl = document.getElementById('mentorGreetingText');
  if (msgEl) {
    msgEl.textContent = state.lang === 'uz'
      ? `Sora: Siz bu hafta ${stats.done} ta vazifani bajardingiz (${stats.pct}%). Har bir bajarilgan vazifa va Pomodoro sessiyasi sizga XP olib keladi!`
      : `Sora: You completed ${stats.done} tasks this week (${stats.pct}%). Every finished task, habit, and Pomodoro earns real XP!`;
  }

  const habitChecks = state.habits.reduce((acc, h) => acc + h.checks.filter(Boolean).length, 0);
  const quests = [
    { label: state.lang === 'uz' ? '3 ta vazifa bajarish' : 'Complete 3 tasks', cur: Math.min(3, stats.done), max: 3, xp: 30 },
    { label: state.lang === 'uz' ? '5 ta odat belgilash' : 'Check 5 habits', cur: Math.min(5, habitChecks), max: 5, xp: 25 },
    { label: state.lang === 'uz' ? '1 ta Pomodoro yakunlash' : 'Finish 1 Pomodoro', cur: Math.min(1, state.pomoCompletedCount || 0), max: 1, xp: 40 }
  ];

  const qList = document.getElementById('overviewQuestsList');
  if (qList) {
    qList.innerHTML = quests.map(q => {
      const done = q.cur >= q.max;
      return `<div class="quest-row ${done ? 'done' : ''}">
        <span>${done ? '✓ ' : ''}${q.label} (${q.cur}/${q.max})</span>
        <span class="quest-xp">+${q.xp} XP</span>
      </div>`;
    }).join('');
  }

  const badges = [
    { title: 'First Step', desc: '1+ task done', ok: stats.done >= 1 },
    { title: 'Habit Builder', desc: '10+ habit checks', ok: habitChecks >= 10 },
    { title: 'Deep Focus', desc: '1+ Pomodoro done', ok: (state.pomoCompletedCount || 0) >= 1 },
    { title: 'Template Pro', desc: '2+ templates ready', ok: state.templates.length >= 2 },
    { title: 'Week Hero', desc: '80%+ weekly rate', ok: stats.pct >= 80 }
  ];
  const unlockedCount = badges.filter(b => b.ok).length;
  const achLabel = document.getElementById('achCountLabel');
  if (achLabel) achLabel.textContent = `${unlockedCount} / ${badges.length}`;
  const achGrid = document.getElementById('overviewAchGrid');
  if (achGrid) {
    achGrid.innerHTML = badges.map(b => `
      <div class="ach-pill ${b.ok ? 'unlocked' : ''}">
        <div class="ach-title">${b.ok ? '🏅 ' : '🔒 '}${b.title}</div>
        <div class="ach-desc">${b.desc}</div>
      </div>
    `).join('');
  }
}

function renderAll() {
  applyLanguage();
  applyTheme();
  renderTasksView();
  renderOverviewView();
  renderHabitsView();
  renderAnalyticsView();
  updatePomodoroUI();
  renderRpgHeaderAndOverview();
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

function openTaskModal(editRef = null) {
  const form = document.getElementById('taskForm');
  form.reset();
  document.getElementById('editingTaskRef').value = editRef || '';
  if (editRef) {
    const [dIdx, tId] = editRef.split(':');
    const task = state.days[Number(dIdx)].tasks.find(x => x.id === tId);
    if (task) {
      document.getElementById('taskModalTitle').textContent = t('edit');
      document.getElementById('taskTitleInput').value = task.title;
      document.getElementById('taskDayInput').value = dIdx;
      document.getElementById('taskTimeInput').value = task.time;
      document.getElementById('taskPriorityInput').value = task.priority;
    }
  } else {
    document.getElementById('taskModalTitle').textContent = t('add_task');
    document.getElementById('taskDayInput').value = String(state.selectedMobileDay || 0);
    document.getElementById('taskTimeInput').value = '09:00';
  }
  openModal('taskModal');
}

// Global Click Delegation
document.addEventListener('click', (e) => {
  const viewBtn = e.target.closest('[data-view]');
  if (viewBtn) {
    e.preventDefault();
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

  const filterBtn = e.target.closest('.filter-pill[data-filter]');
  if (filterBtn) {
    state.activeFilter = filterBtn.dataset.filter;
    document.querySelectorAll('.filter-pill[data-filter]').forEach(b => b.classList.toggle('active', b === filterBtn));
    renderTasksView();
    return;
  }

  const pomoModeBtn = e.target.closest('[data-pomo-min]');
  if (pomoModeBtn) {
    const mins = Number(pomoModeBtn.dataset.pomoMin);
    stopPomodoro();
    pomo.totalSeconds = mins * 60;
    pomo.remainingSeconds = mins * 60;
    document.querySelectorAll('[data-pomo-min]').forEach(b => b.classList.toggle('active', b === pomoModeBtn));
    updatePomodoroUI();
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
    const task = state.days[Number(dayIdx)].tasks.find(x => x.id === taskId);
    if (task) {
      task.done = !task.done;
      if (task.done) { bumpTodayHeatmap(); awardXp(task.priority === 'High' ? 30 : 20, `Completed: ${task.title}`); }
      saveState();
      renderAll();
    }
    return;
  }

  const focusTaskBtn = e.target.closest('[data-focus-task]');
  if (focusTaskBtn) {
    pomo.taskTitle = focusTaskBtn.dataset.focusTask;
    updatePomodoroUI();
    openModal('pomodoroModal');
    return;
  }

  const carryTaskBtn = e.target.closest('[data-carry-task]');
  if (carryTaskBtn) {
    const [dayIdxStr, taskId] = carryTaskBtn.dataset.carryTask.split(':');
    const dayIdx = Number(dayIdxStr);
    const nextIdx = (dayIdx + 1) % 7;
    const idxInArr = state.days[dayIdx].tasks.findIndex(x => x.id === taskId);
    if (idxInArr !== -1) {
      const [moved] = state.days[dayIdx].tasks.splice(idxInArr, 1);
      state.days[nextIdx].tasks.push(moved);
      saveState();
      renderAll();
      showToast(`→ ${t('days')[nextIdx]}`);
    }
    return;
  }

  const editTaskBtn = e.target.closest('[data-edit-task]');
  if (editTaskBtn) {
    openTaskModal(editTaskBtn.dataset.editTask);
    return;
  }

  const delTaskBtn = e.target.closest('[data-delete-task]');
  if (delTaskBtn) {
    const [dayIdx, taskId] = delTaskBtn.dataset.deleteTask.split(':');
    state.days[Number(dayIdx)].tasks = state.days[Number(dayIdx)].tasks.filter(x => x.id !== taskId);
    saveState();
    renderAll();
    showToast(state.lang === 'uz' ? "Vazifa o'chirildi" : 'Task removed');
    return;
  }

  const toggleHabitBtn = e.target.closest('[data-toggle-habit]');
  if (toggleHabitBtn) {
    const [hId, dIdx] = toggleHabitBtn.dataset.toggleHabit.split(':');
    const habit = state.habits.find(h => h.id === hId);
    if (habit) {
      habit.checks[Number(dIdx)] = !habit.checks[Number(dIdx)];
      if (habit.checks[Number(dIdx)]) { bumpTodayHeatmap(); awardXp(15, `Habit: ${habit.name}`); }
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
    return;
  }

  const applyTplBtn = e.target.closest('[data-apply-template]');
  if (applyTplBtn) {
    const tpl = state.templates.find(x => x.id === applyTplBtn.dataset.applyTemplate);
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
      showToast(`"${tpl.name}" qo'llandi`);
    }
    return;
  }

  const archiveBtn = e.target.closest('[data-view-archive]');
  if (archiveBtn) {
    const item = state.archive.find(a => a.id === archiveBtn.dataset.viewArchive);
    if (item) showToast(`${item.range}: ${item.completed}/${item.total} (${item.rate}%)`);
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

  const langBtn = e.target.closest('[data-set-lang]');
  if (langBtn) {
    state.lang = langBtn.dataset.setLang;
    saveState();
    renderAll();
    return;
  }

  const themeBtn = e.target.closest('[data-set-theme]');
  if (themeBtn) {
    state.theme = themeBtn.dataset.setTheme;
    saveState();
    applyTheme();
    return;
  }


  const wpBtn = e.target.closest('[data-set-wallpaper]');
  if (wpBtn) {
    state.wallpaper = wpBtn.dataset.setWallpaper;
    saveState();
    applyTheme();
    showToast(state.lang === 'uz' ? 'Orqa fon yangilandi' : 'Wallpaper updated');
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
    state.days[Number(e.target.dataset.noteDay)].note = e.target.value;
    saveState();
  }
});

document.getElementById('weekendRailBtn').addEventListener('click', () => {
  state.showWeekend = !state.showWeekend;
  renderTasksView();
});

document.getElementById('prevWeekBtn').addEventListener('click', () => { state.weekOffset -= 1; saveState(); renderAll(); });
document.getElementById('nextWeekBtn').addEventListener('click', () => { state.weekOffset += 1; saveState(); renderAll(); });
document.getElementById('todayBtn').addEventListener('click', () => {
  state.weekOffset = 0;
  state.selectedMobileDay = 0;
  saveState();
  renderAll();
});

document.getElementById('langQuickToggle').addEventListener('click', () => {
  state.lang = state.lang === 'uz' ? 'en' : 'uz';
  saveState();
  renderAll();
});

document.getElementById('themeQuickToggle').addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  saveState();
  applyTheme();
});

document.getElementById('openPomodoroBtn').addEventListener('click', () => openModal('pomodoroModal'));
document.getElementById('pomoStartPauseBtn').addEventListener('click', togglePomodoro);
document.getElementById('pomoResetBtn').addEventListener('click', () => {
  stopPomodoro();
  pomo.remainingSeconds = pomo.totalSeconds;
  updatePomodoroUI();
  renderRpgHeaderAndOverview();
});
document.getElementById('pomoFinishBtn').addEventListener('click', completePomodoroSession);

document.getElementById('addTaskBtn').addEventListener('click', () => openTaskModal(null));
document.getElementById('mobileFabBtn').addEventListener('click', () => openTaskModal(null));
document.getElementById('addHabitBtn').addEventListener('click', () => openModal('habitModal'));

document.getElementById('taskForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const title = document.getElementById('taskTitleInput').value.trim();
  const dayIdx = Number(document.getElementById('taskDayInput').value);
  const time = document.getElementById('taskTimeInput').value;
  const priority = document.getElementById('taskPriorityInput').value;
  const editRef = document.getElementById('editingTaskRef').value;
  if (!title) return;

  if (editRef) {
    const [oldDayStr, oldId] = editRef.split(':');
    const oldDay = Number(oldDayStr);
    const oldTask = state.days[oldDay].tasks.find(x => x.id === oldId);
    const wasDone = oldTask ? oldTask.done : false;
    state.days[oldDay].tasks = state.days[oldDay].tasks.filter(x => x.id !== oldId);
    state.days[dayIdx].tasks.push({ id: oldId, time, title, priority, done: wasDone });
    showToast(state.lang === 'uz' ? 'Vazifa yangilandi' : 'Task updated');
  } else {
    state.days[dayIdx].tasks.push({ id: `task_${Date.now()}`, time, title, priority, done: false });
    showToast(state.lang === 'uz' ? "Vazifa qo'shildi" : 'Task added');
  }

  saveState();
  renderAll();
  closeModal('taskModal');
});

document.getElementById('habitForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('habitNameInput').value.trim();
  const category = document.getElementById('habitCategoryInput').value;
  if (!name) return;
  state.habits.push({ id: `habit_${Date.now()}`, name, category, checks: [false, false, false, false, false, false, false] });
  saveState();
  renderAll();
  e.target.reset();
  closeModal('habitModal');
});

document.getElementById('createTemplateBtn').addEventListener('click', () => {
  const name = prompt(state.lang === 'uz' ? 'Yangi shablon nomi:' : 'New template name:');
  if (!name || !name.trim()) return;
  const currentTasks = state.days.flatMap((d, idx) =>
    d.tasks.slice(0, 2).map(x => ({ day: idx, time: x.time, title: x.title, priority: x.priority }))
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
  showToast(state.lang === 'uz' ? 'Hafta arxivga saqlandi' : 'Week archived');
});

document.getElementById('editFocusBtn').addEventListener('click', () => {
  const nextTitle = prompt(t('weekly_focus'), state.weeklyFocus.title);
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
    showToast(state.lang === 'uz' ? 'Saqlandi' : 'Saved');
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
});

document.getElementById('importDataInput').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const imported = JSON.parse(reader.result);
      state = { ...structuredClone(DEFAULT_STATE), ...imported };
      saveState();
      renderAll();
      showToast(state.lang === 'uz' ? "Ma'lumotlar tiklandi" : 'Backup imported');
    } catch {
      showToast('Invalid JSON file');
    }
  };
  reader.readAsText(file);
});

document.getElementById('resetDataBtn').addEventListener('click', () => {
  if (!confirm(state.lang === 'uz' ? "Barcha ma'lumotlarni standart holatga qaytarasizmi?" : 'Reset to demo data?')) return;
  state = structuredClone(DEFAULT_STATE);
  saveState();
  renderAll();
});

// Optional Supabase REST Cloud Sync (table: focusweek_sync(id text primary key, data jsonb))
document.getElementById('saveCloudConfigBtn').addEventListener('click', () => {
  state.cloud.url = document.getElementById('sbUrlInput').value.trim().replace(/\/+$/, '');
  state.cloud.key = document.getElementById('sbKeyInput').value.trim();
  state.cloud.syncId = document.getElementById('sbSyncIdInput').value.trim() || 'focusweek-main';
  saveState();
  applyTheme();
  showToast(state.lang === 'uz' ? 'Bulut sozlamasi saqlandi' : 'Cloud config saved');
});

document.getElementById('cloudPushBtn').addEventListener('click', async () => {
  if (!state.cloud.url || !state.cloud.key) {
    showToast(state.lang === 'uz' ? 'Avval Supabase URL va Key kiriting' : 'Enter Supabase URL and Key first');
    return;
  }
  try {
    const res = await fetch(`${state.cloud.url}/rest/v1/focusweek_sync`, {
      method: 'POST',
      headers: {
        apikey: state.cloud.key,
        Authorization: `Bearer ${state.cloud.key}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates'
      },
      body: JSON.stringify({ id: state.cloud.syncId, data: state })
    });
    if (!res.ok) throw new Error(res.statusText);
    showToast(state.lang === 'uz' ? 'Bulutga saqlandi ✓' : 'Synced to cloud ✓');
  } catch {
    showToast(state.lang === 'uz' ? "Bulutga ulanishda xato (focusweek_sync jadvalini tekshiring)" : 'Cloud sync error');
  }
});

document.getElementById('cloudPullBtn').addEventListener('click', async () => {
  if (!state.cloud.url || !state.cloud.key) {
    showToast(state.lang === 'uz' ? 'Avval Supabase URL va Key kiriting' : 'Enter Supabase URL and Key first');
    return;
  }
  try {
    const res = await fetch(`${state.cloud.url}/rest/v1/focusweek_sync?id=eq.${encodeURIComponent(state.cloud.syncId)}&select=data`, {
      headers: { apikey: state.cloud.key, Authorization: `Bearer ${state.cloud.key}` }
    });
    const rows = await res.json();
    if (rows && rows[0] && rows[0].data) {
      state = { ...structuredClone(DEFAULT_STATE), ...rows[0].data };
      saveState();
      renderAll();
      showToast(state.lang === 'uz' ? 'Bulutdan yuklandi ✓' : 'Loaded from cloud ✓');
    } else {
      showToast(state.lang === 'uz' ? "Bulutda ma'lumot topilmadi" : 'No cloud record found');
    }
  } catch {
    showToast(state.lang === 'uz' ? 'Bulutdan yuklashda xato' : 'Cloud pull error');
  }
});

// PWA Registration & Install Prompt
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPwaPrompt = e;
});

document.getElementById('installPwaBtn').addEventListener('click', async () => {
  if (deferredPwaPrompt) {
    deferredPwaPrompt.prompt();
    await deferredPwaPrompt.userChoice;
    deferredPwaPrompt = null;
  } else {
    showToast(state.lang === 'uz'
      ? 'Brauzer menyusidan "Add to Home screen" ni bosing'
      : 'Use browser menu → "Add to Home screen"');
  }
});

window.addEventListener('resize', () => renderTasksView());

renderAll();


// === FOCUSWEEK v2.2 — VERIFIED SORA AI ASSISTANT & QUICK ACTIONS ===
document.addEventListener('click', (e) => {
  const quickBtn = e.target.closest('[data-quick-add-day]');
  if (quickBtn) {
    const dayIdx = Number(quickBtn.dataset.quickAddDay);
    state.selectedMobileDay = dayIdx;
    openTaskModal(null);
    return;
  }

  if (e.target.closest('#overviewAddTaskBtn')) {
    openTaskModal(null);
    return;
  }

  if (e.target.closest('#openAiBtn') || e.target.closest('#openAiFromCardBtn') || e.target.closest('#overviewAiOrbBtn') || e.target.closest('#mentorBubbleBtn')) {
    openAiModal();
    return;
  }

  const cardPromptBtn = e.target.closest('[data-ai-prompt]');
  if (cardPromptBtn) {
    openAiModal(cardPromptBtn.dataset.aiPrompt);
    return;
  }

  const modalPromptBtn = e.target.closest('[data-ai-modal-prompt]');
  if (modalPromptBtn) {
    handleAiPrompt(modalPromptBtn.dataset.aiModalPrompt);
    return;
  }
});

function getAiContextSummary() {
  const dayIdx = Number(state.selectedMobileDay || 0);
  const todayObj = state.days[dayIdx] || { tasks: [] };
  const todayTasks = todayObj.tasks || [];
  const pendingToday = todayTasks.filter(x => !x.done);
  const doneToday = todayTasks.filter(x => x.done);
  const stats = getWeekStats();
  const xp = state.xp || 0;
  const lvlInfo = typeof getFocusLevel === 'function' ? getFocusLevel(xp) : { level: 1 };
  const streak = Math.max(1, Object.values(state.heatmap || {}).filter(v => v > 0).length);
  return { dayIdx, todayTasks, pendingToday, doneToday, stats, xp, lvl: lvlInfo.level, streak };
}

function appendAiMessage(role, text) {
  const box = document.getElementById('aiChatMessages');
  if (!box) return;
  const div = document.createElement('div');
  div.className = `ai-msg ${role}`;
  div.textContent = text;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

function updateAiBadge() {
  const badge = document.getElementById('aiModeBadge');
  if (!badge) return;
  badge.textContent = state.aiKey
    ? (state.lang === 'uz' ? 'Gemini Live • Ulangan' : 'Gemini Live • Connected')
    : (state.lang === 'uz' ? 'Smart Coach • Tayyor' : 'Smart Coach • Ready');
}

function initAiGreetingIfEmpty() {
  const box = document.getElementById('aiChatMessages');
  if (!box || box.children.length > 0) return;
  updateAiBadge();
  const ctx = getAiContextSummary();
  const msg = state.lang === 'uz'
    ? `Salom! Men Alya AI. Hozir Lv.${ctx.lvl} (${ctx.xp} XP), bugun ${ctx.pendingToday.length} ta bajarilmagan vazifa bor. "Bugungi rejamni tahlil qil" yoki "Vazifa qo'sh: ..." deb yozing.`
    : `Hi! I'm Alya AI. You're Lv.${ctx.lvl} (${ctx.xp} XP) with ${ctx.pendingToday.length} pending tasks today. Ask me to plan your day or type "Add task: ...".`;
  appendAiMessage('assistant', msg);
}

function openAiModal(initialPrompt) {
  initAiGreetingIfEmpty();
  openModal('aiModal');
  if (initialPrompt) {
    handleAiPrompt(initialPrompt);
  } else {
    setTimeout(() => document.getElementById('aiChatInput')?.focus(), 80);
  }
}

function tryAddTaskFromAi(prompt) {
  const m = prompt.match(/^(?:vazifa qo['’`]?sh|qo['’`]?sh|add task|add)\s*[:\-]?\s*(.+)$/i);
  if (!m) return null;
  const title = m[1].trim();
  if (!title) return null;
  const dayIdx = Number(state.selectedMobileDay || 0);
  if (!state.days[dayIdx]) return null;
  state.days[dayIdx].tasks.push({
    id: 't_' + Date.now(),
    title,
    time: '19:00',
    priority: 'High',
    done: false
  });
  saveState();
  renderAll();
  const dayName = (t('days') && t('days')[dayIdx]) || '';
  return state.lang === 'uz'
    ? `✓ "${title}" (${dayName}, 19:00, Yuqori) jadvalga qo'shildi!`
    : `✓ Added "${title}" to ${dayName} at 19:00 (High)!`;
}

function buildLocalAiReply(prompt) {
  const added = tryAddTaskFromAi(prompt);
  if (added) return added;

  const ctx = getAiContextSummary();
  const q = prompt.toLowerCase();

  if (q.includes('tahlil') || q.includes('reja') || q.includes('plan') || q.includes('today') || q.includes('bugun')) {
    if (!ctx.pendingToday.length) {
      return state.lang === 'uz'
        ? `Bugungi barcha vazifalar bajarilgan (${ctx.doneToday.length}/${ctx.todayTasks.length})! Ertagangi muhim ishdan 1 ta qo'shib, 25 daqiqa chuqur fokus qilishingiz mumkin.`
        : `All tasks for today are done (${ctx.doneToday.length}/${ctx.todayTasks.length})! Queue 1 high-priority task for tomorrow.`;
    }
    const top = ctx.pendingToday.slice(0, 3).map((x, i) => `${i + 1}. ${x.title} (${x.time})`).join('\n');
    return state.lang === 'uz'
      ? `Bugungi eng muhim fokus tartibi:\n${top}\n\nTavsiya: 1-vazifa uchun 25:00 Pomodoro taymerini yoqing — tugatsangiz +40 XP olasiz.`
      : `Top focus order for today:\n${top}\n\nTip: Start a 25:00 Pomodoro for #1 to earn +40 XP.`;
  }

  if (q.includes('motiv') || q.includes('fokus') || q.includes('focus') || q.includes('charch') || q.includes('yordam')) {
    return state.lang === 'uz'
      ? `Sizda hozir ${ctx.streak} kunlik seriya va ${ctx.xp} XP bor. Kichik qadam eng kuchli qurol: atigi 15 daqiqa Sprint taymerini qo'ying va bitta vazifani yakunlang.`
      : `You're on a ${ctx.streak}-day streak with ${ctx.xp} XP. Start a quick 15m Sprint timer and finish just one task.`;
  }

  if (q.includes('ielts') || q.includes('oqish') || q.includes("o'qish") || q.includes('study') || q.includes('dars')) {
    return state.lang === 'uz'
      ? `Samarali o'qish bloki:\n• 25 daqiqa faol mashq (telefon ovozsiz)\n• 5 daqiqa tanaffus\n• 10 daqiqa xatolarni tahlil qilish.\n"Vazifa qo'sh: IELTS mashqi" deb yozsangiz, darhol qo'shib beraman.`
      : `High-retention study block:\n• 25m active practice (no phone)\n• 5m break\n• 10m error review.\nType "Add task: Study session" to schedule it.`;
  }

  return state.lang === 'uz'
    ? `Haftalik natijangiz: ${ctx.stats.pct}% (${ctx.stats.done}/${ctx.stats.total}). Menga "Bugungi rejamni tahlil qil", "Motivatsiya ber" yoki "Vazifa qo'sh: ..." deb yozishingiz mumkin.`
    : `Weekly progress: ${ctx.stats.pct}% (${ctx.stats.done}/${ctx.stats.total}). Try "Plan today", "Motivate me", or "Add task: ...".`;
}

async function handleAiPrompt(prompt) {
  const clean = (prompt || '').trim();
  if (!clean) return;
  appendAiMessage('user', clean);

  const localAdded = tryAddTaskFromAi(clean);
  if (localAdded) {
    appendAiMessage('assistant', localAdded);
    return;
  }

  if (state.aiKey) {
    const ctx = getAiContextSummary();
    const sys = `You are Alya, a calm, intelligent productivity mentor inside FocusWeek. Reply concisely in ${state.lang === 'uz' ? 'Uzbek' : 'English'} (max 4 sentences). User stats: Lv.${ctx.lvl}, ${ctx.xp} XP, ${ctx.streak}d streak, weekly ${ctx.stats.pct}%, pending today: ${ctx.pendingToday.map(x => x.title).join(', ') || 'none'}.`;
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(state.aiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: sys + '\n\nUser: ' + clean }] }]
        })
      });
      const data = await res.json();
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (reply) {
        appendAiMessage('assistant', reply.trim());
        return;
      }
    } catch {
      // Seamless fallback to Smart Coach
    }
  }

  appendAiMessage('assistant', buildLocalAiReply(clean));
}

document.getElementById('overviewAiForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const inp = document.getElementById('overviewAiInput');
  const val = (inp?.value || '').trim();
  if (!val) return;
  inp.value = '';
  openAiModal(val);
});

document.getElementById('aiChatForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const inp = document.getElementById('aiChatInput');
  const val = (inp?.value || '').trim();
  if (!val) return;
  inp.value = '';
  handleAiPrompt(val);
});

const geminiKeyInput = document.getElementById('geminiKeyInput');
if (geminiKeyInput && state.aiKey) geminiKeyInput.value = state.aiKey;

document.getElementById('saveAiKeyBtn')?.addEventListener('click', () => {
  state.aiKey = (document.getElementById('geminiKeyInput')?.value || '').trim();
  saveState();
  updateAiBadge();
  showToast(state.lang === 'uz' ? 'Alya AI sozlamasi saqlandi ✓' : 'Alya AI key saved ✓');
});
