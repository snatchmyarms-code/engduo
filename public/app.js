'use strict';

/* ============================================================
   EngDuo client
   ============================================================ */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ESC_MAP[c]);

const AVATARS = ['🎮', '🎬', '🎵', '🦊', '🐼', '🚀', '👾', '🐸', '🎧', '⚡', '🌟', '🍕'];
const LEVELS = ['A1', 'A2', 'B1', 'B2'];
const LEVEL_LABELS = { A1: 'с нуля', A2: 'начинающий', B1: 'средний', B2: 'уверенный' };
const TOPICS = [
  { id: 'gaming', icon: '🎮', title: 'Игры и гейминг' },
  { id: 'movies', icon: '🎬', title: 'Фильмы и аниме' },
  { id: 'music', icon: '🎵', title: 'Музыка' },
  { id: 'general', icon: '🌍', title: 'Общие темы' }
];
const TOPIC_TITLES = { gaming: 'Игры', movies: 'Фильмы и аниме', music: 'Музыка', general: 'Общие темы' };
const TOPIC_ICONS = { gaming: '🎮', movies: '🎬', music: '🎵', general: '🌍' };
const MODE_ICONS = { quiz: '⚡', word: '🕵️', story: '📖', talk: '💬', learn: '📚' };
const ROUND_DEFAULTS = { quiz: 8, word: 4, story: 6, talk: 8, learn: 8 };
const ROUND_OPTIONS = Array.from({ length: 20 }, (_, i) => i + 1);
const ROUND_MIN_BY_MODE = { talk: 2 };
const ROUND_MAX_BY_MODE = { learn: 12 };
const modeMinRounds = (mode) => ROUND_MIN_BY_MODE[mode] || 1;
const modeMaxRounds = (mode) => ROUND_MAX_BY_MODE[mode] || 20;
const MODE_CARDS = [
  { mode: 'quiz', icon: '⚡', title: 'Викторина', en: 'Quiz Duel', cls: 'violet', desc: 'По очереди отвечаем на вопросы про игры, фильмы и музыку. Вопросы подбираются под уровень каждого.' },
  { mode: 'word', icon: '🕵️', title: 'Объясни и угадай', en: 'Word Duel', cls: 'cyan', desc: 'Один объясняет слово по-английски в чате или голосом, второй угадывает.' },
  { mode: 'story', icon: '📖', title: 'Цепочка историй', en: 'Story Chain', cls: 'amber', desc: 'Придумываем общую историю. A1/A2 пишут простые предложения, B1/B2 — развёрнутые продолжения из двух предложений с обязательным словом.' },
  { mode: 'talk', icon: '💬', title: 'Разговор', en: 'Talk Time', cls: 'sky', desc: 'Живой диалог по общей сцене: отвечай на реплику партнёра и задавай встречный вопрос. Длина, задание и подсказки — под уровень каждого. Без таймера.' },
  { mode: 'learn', icon: '📚', title: 'Учебная часть', en: 'Grammar Lab', cls: 'emerald', desc: 'Все 12 времён под твой уровень: формулы, частые предложения и объяснения «зачем и почему». В конце — небольшой тест. Без таймера.' }
];

const app = {
  code: '',
  pid: '',
  profile: null,
  state: null,
  es: null,
  clockOffset: 0,
  authMode: 'create',
  formState: null,
  stageKey: '',
  chatInit: false,
  chatLastId: null,
  clicked: false,
  recorder: null,
  recStream: null,
  recTimer: null,
  recordingStart: 0,
  toastTimer: null,
  leaving: false
};

/* ---------- tiny helpers ---------- */

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}
function saveJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
}
const identityKey = (code) => 'engduo_id_' + code;
const loadIdentity = (code) => loadJSON(identityKey(code), null);
const saveIdentity = (code, obj) => saveJSON(identityKey(code), obj);
const removeIdentity = (code) => { try { localStorage.removeItem(identityKey(code)); } catch (_) {} };
const loadLastProfile = () => loadJSON('engduo_profile', null);
const saveLastProfile = (profile) => saveJSON('engduo_profile', profile);

async function post(url, body) {
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    return await r.json();
  } catch (_) {
    return { ok: false, error: 'Нет связи с сервером. Проверь интернет и попробуй ещё раз.' };
  }
}

function toast(msg) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(app.toastTimer);
  app.toastTimer = setTimeout(() => t.classList.add('hidden'), 3200);
}

const serverNow = () => Date.now() + app.clockOffset;
const meOf = (s) => s.players.find((p) => p.isMe) || s.players.find((p) => p.id === app.pid) || s.players[0];
function playerColor(s, pid) {
  const idx = s.players.findIndex((p) => p.id === pid);
  return idx === 1 ? 'var(--cyan)' : 'var(--violet2)';
}
function formatTime(ts) {
  try {
    return new Date(ts).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  } catch (_) {
    return '';
  }
}

/* ============================================================
   Landing / auth
   ============================================================ */

function buildLandingPickers() {
  $('#avatar-picker').innerHTML = AVATARS.map(
    (a) => `<button type="button" class="avatar-opt" data-avatar="${a}" aria-label="Аватар ${a}">${a}</button>`
  ).join('');
  $('#level-picker').innerHTML = LEVELS.map(
    (l) => `<button type="button" class="level-opt" data-level="${l}"><b>${l}</b><small>${LEVEL_LABELS[l]}</small></button>`
  ).join('');
  $('#interest-picker').innerHTML = TOPICS.map(
    (t) => `<button type="button" class="chip" data-interest="${t.id}">${t.icon} ${t.title}</button>`
  ).join('');
}

function paintForm() {
  const f = app.formState;
  if (!f) return;
  $$('#avatar-picker [data-avatar]').forEach((b) => b.classList.toggle('active', b.dataset.avatar === f.avatar));
  $$('#level-picker [data-level]').forEach((b) => b.classList.toggle('active', b.dataset.level === f.level));
  $$('#interest-picker [data-interest]').forEach((b) => b.classList.toggle('active', f.interests.includes(b.dataset.interest)));
  const nameInput = $('#name-input');
  if (nameInput && document.activeElement !== nameInput) nameInput.value = f.name || '';
  const codeInput = $('#code-input');
  if (codeInput) codeInput.value = (codeInput.value || '').toUpperCase();
}

function setAuthMode(mode) {
  app.authMode = mode;
  const join = mode === 'join';
  $('#join-code-wrap').classList.toggle('hidden', !join);
  $('#auth-title').textContent = join ? 'Присоединиться к другу' : 'Создать комнату';
  $('#auth-sub').textContent = join ? 'Введи код комнаты или открой ссылку от друга.' : 'Настрой профиль — и зови друга по ссылке.';
  $('#btn-enter').textContent = join ? 'Присоединиться' : 'Создать комнату';
  $('#btn-join-existing').textContent = join ? '← Создать свою комнату' : 'Войти по коду';
  hideAuthError();
}

function showAuthError(msg) {
  const el = $('#auth-error');
  el.textContent = msg;
  el.classList.remove('hidden');
}
function hideAuthError() {
  const el = $('#auth-error');
  el.classList.add('hidden');
  el.textContent = '';
}

async function onAuthSubmit(ev) {
  ev.preventDefault();
  const f = app.formState;
  const name = $('#name-input').value.replace(/\s+/g, ' ').trim();
  if (name.length < 2) return showAuthError('Напиши имя — хотя бы 2 символа.');
  if (!f.interests.length) return showAuthError('Выбери хотя бы одну интересную тему.');
  let code = '';
  if (app.authMode === 'join') {
    code = $('#code-input').value.trim().toUpperCase();
    if (code.length !== 4) return showAuthError('Код комнаты состоит из 4 символов.');
  }
  hideAuthError();
  const profile = { name, level: f.level, interests: f.interests.slice(), avatar: f.avatar };
  const body = { ...profile };
  if (code) {
    body.code = code;
    const ident = loadIdentity(code);
    if (ident && ident.pid) body.pid = ident.pid;
  }
  const btn = $('#btn-enter');
  btn.disabled = true;
  const res = await post('/api/join', body);
  btn.disabled = false;
  if (!res || !res.ok) return showAuthError(res?.error || 'Не получилось войти. Попробуй ещё раз.');
  enterRoom(res.code, res.pid, profile);
}

async function tryAutoJoin(code, ident) {
  $('#auth-title').textContent = 'Входим в комнату…';
  const res = await post('/api/join', { code, pid: ident.pid, ...ident.profile });
  if (res && res.ok) {
    enterRoom(res.code, res.pid, ident.profile);
    return;
  }
  removeIdentity(code);
  app.formState = { ...ident.profile, name: ident.profile.name || '' };
  paintForm();
  setAuthMode('join');
  $('#code-input').value = code;
  $('#auth-title').textContent = 'Присоединиться к другу';
  $('#auth-sub').textContent = 'Тебя пригласили в комнату. Настрой профиль и присоединяйся.';
  showAuthError(res?.error || 'Не удалось войти в комнату.');
}

function enterRoom(code, pid, profile) {
  app.code = code;
  app.pid = pid;
  app.profile = profile;
  app.state = null;
  app.stageKey = '';
  app.chatInit = false;
  app.chatLastId = null;
  app.clicked = false;
  saveIdentity(code, { pid, profile });
  saveLastProfile(profile);
  history.replaceState(null, '', `/?room=${encodeURIComponent(code)}`);
  $('#screen-landing').classList.add('hidden');
  $('#screen-room').classList.remove('hidden');
  $('#room-code').textContent = code;
  $('#chat-messages').innerHTML = '';
  $('#stage-content').innerHTML = '';
  $('#players-bar').innerHTML = '';
  connect();
  const chatInput = $('#chat-input');
  if (chatInput) chatInput.focus();
}

/* ============================================================
   Back to the task selection (inside the room)
   ============================================================ */

async function goToTaskSelect() {
  if (!app.code || !app.state) return;
  const g = app.state.game;
  if (!g) {
    // Already in the room lobby — the task selection is already on screen.
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  if (g.phase !== 'finished' && !window.confirm('Прервать игру и вернуться к выбору заданий?')) return;
  const res = await sendAction({ type: 'endGame' });
  if (!res.ok) {
    toast(res.error || 'Не удалось вернуться к выбору заданий.');
    return;
  }
  // Optimistically drop the game from local state so the lobby appears at once
  // (the broadcast with the same state will follow over SSE).
  if (app.state) app.state.game = null;
  app.stageKey = '';
  renderStage();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ============================================================
   Leave the room / back to the landing
   ============================================================ */

async function leaveToHome() {
  if (app.leaving || !app.code) return;
  const g = app.state && app.state.game;
  if (g && g.phase !== 'finished' && !window.confirm('Выйти из комнаты? Текущая игра будет остановлена.')) return;
  app.leaving = true;
  const code = app.code;
  const pid = app.pid;
  if (app.es) {
    const es = app.es;
    app.es = null;
    try { es.close(); } catch (_) {}
  }
  try {
    await post('/api/action', { room: code, pid, type: 'leave' });
  } finally {
    app.leaving = false;
  }
  if (code) removeIdentity(code);
  resetToLanding();
}

function resetToLanding() {
  if (app.es) {
    const es = app.es;
    app.es = null;
    try { es.close(); } catch (_) {}
  }
  if (app.recorder) stopRecording();
  if ('speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch (_) {}
  }
  app.code = '';
  app.pid = '';
  app.state = null;
  app.stageKey = '';
  app.chatInit = false;
  app.chatLastId = null;
  app.clicked = false;
  try { history.replaceState(null, '', '/'); } catch (_) {}
  $('#screen-room').classList.add('hidden');
  $('#screen-landing').classList.remove('hidden');
  $('#chat-messages').innerHTML = '';
  $('#stage-content').innerHTML = '';
  $('#players-bar').innerHTML = '';
  const codeInput = $('#code-input');
  if (codeInput) codeInput.value = '';
  setAuthMode('create');
  paintForm();
  hideAuthError();
  window.scrollTo(0, 0);
  const nameInput = $('#name-input');
  if (nameInput) setTimeout(() => nameInput.focus(), 20);
}

/* ============================================================
   SSE connection
   ============================================================ */

function connect() {
  if (app.es) {
    const old = app.es;
    app.es = null;
    try { old.close(); } catch (_) {}
  }
  const { code, pid } = app;
  const es = new EventSource(`/api/events?room=${encodeURIComponent(code)}&pid=${encodeURIComponent(pid)}`);
  app.es = es;
  es.addEventListener('state', (e) => {
    if (app.es !== es) return;
    try {
      onState(JSON.parse(e.data));
    } catch (err) {
      console.error('state parse error', err);
    }
  });
  es.onopen = () => {
    if (app.es === es) setConn(true);
  };
  es.onerror = () => {
    if (app.es !== es) return;
    setConn(false);
    try { es.close(); } catch (_) {}
    setTimeout(() => {
      if (app.es === es) connect();
    }, 2000);
  };
}

function setConn(online) {
  const el = $('#conn-status');
  if (!el) return;
  el.classList.toggle('offline', !online);
  el.classList.toggle('online', online);
  el.textContent = online ? '● онлайн' : '● переподключение…';
}

function onState(s) {
  if (!s || s.code !== app.code) return;
  app.state = s;
  app.clockOffset = s.serverTime - Date.now();
  renderPlayers();
  renderStage();
  renderChat();
}

/* ============================================================
   Rendering: players bar & chat
   ============================================================ */

function renderPlayers() {
  const s = app.state;
  if (!s) return;
  const bar = $('#players-bar');
  const cards = s.players.map((p, i) => {
    const color = i === 0 ? 'var(--violet2)' : 'var(--cyan)';
    return `<div class="player-card ${p.online ? '' : 'offline'} ${p.isMe ? 'me' : ''}" style="--pcolor:${color}">
      <div class="avatar" style="--pcolor:${color}">${esc(p.avatar)}</div>
      <div class="pinfo">
        <div class="pname">${esc(p.name)}${p.isMe ? ' <span class="you">ты</span>' : ''}</div>
        <div class="pmeta"><span class="level-badge">${esc(p.level)}</span><span class="online-dot ${p.online ? 'on' : ''}"></span>${p.online ? 'в сети' : 'офлайн'}</div>
      </div>
      <div class="pscore" title="Общий счёт за все игры">${p.score}</div>
    </div>`;
  });
  if (s.players.length < 2) {
    cards.push(`<div class="player-card empty">
      <div class="avatar ghost">＋</div>
      <div class="pinfo"><div class="pname">Свободное место</div><div class="pmeta">отправь другу ссылку на комнату</div></div>
    </div>`);
  }
  bar.innerHTML = cards.join('');
}

function msgHtml(m) {
  if (m.kind === 'system') {
    return `<div class="msg system"><span>${esc(m.text)}</span></div>`;
  }
  const mine = m.from === app.pid;
  const time = formatTime(m.ts);
  let body;
  if (m.kind === 'voice') {
    body = `<div class="voice-bubble"><audio controls preload="none" src="/api/voice/${encodeURIComponent(app.code)}/${encodeURIComponent(m.audioId)}"></audio><div class="voice-meta">🎤 ${m.duration ? m.duration + ' сек' : 'голосовое'} · ${time}</div></div>`;
  } else {
    body = `<div class="bubble">${esc(m.text)}</div>`;
  }
  return `<div class="msg ${mine ? 'me' : ''}">
    <div class="avatar xs">${esc(m.avatar || '🙂')}</div>
    <div class="msg-col"><div class="meta">${esc(m.name || '')} · ${time}</div>${body}</div>
  </div>`;
}

function renderChat() {
  const s = app.state;
  const chat = s.chat || [];
  const box = $('#chat-messages');
  if (!app.chatInit) {
    box.innerHTML = chat.map(msgHtml).join('');
    app.chatInit = true;
    app.chatLastId = chat.length ? chat[chat.length - 1].id : null;
    box.scrollTop = box.scrollHeight;
    return;
  }
  const idx = app.chatLastId ? chat.findIndex((m) => m.id === app.chatLastId) : -1;
  if (idx === -1) {
    box.innerHTML = chat.map(msgHtml).join('');
    app.chatLastId = chat.length ? chat[chat.length - 1].id : null;
    box.scrollTop = box.scrollHeight;
    return;
  }
  const fresh = chat.slice(idx + 1);
  if (!fresh.length) return;
  const wasNear = box.scrollHeight - box.scrollTop - box.clientHeight < 140;
  box.insertAdjacentHTML('beforeend', fresh.map(msgHtml).join(''));
  app.chatLastId = fresh[fresh.length - 1].id;
  while (box.children.length > chat.length) box.removeChild(box.firstElementChild);
  if (wasNear) box.scrollTop = box.scrollHeight;
}

/* ============================================================
   Rendering: stage
   ============================================================ */

function stageKeyOf(s) {
  const g = s.game ? { ...s.game, serverTime: undefined } : null;
  const players = s.players.map((p) => [p.id, p.name, p.level, p.interests, p.avatar, p.isMe, p.isHost, g ? 'g' : p.online]);
  return JSON.stringify({ g, players, settings: s.settings || null });
}

function renderStage() {
  const s = app.state;
  if (!s) return;
  const key = stageKeyOf(s);
  if (key === app.stageKey) return;
  app.stageKey = key;
  app.clicked = false;

  const host = $('#stage-content');
  const g = s.game;
  if (!g) {
    host.innerHTML = lobbyHtml(s);
    return;
  }
  if (g.phase === 'finished') {
    host.innerHTML = finishHtml(s);
    return;
  }

  let body = '';
  if (g.mode === 'quiz') body = quizHtml(s, g);
  else if (g.mode === 'word') body = wordHtml(s, g);
  else if (g.mode === 'story') body = storyHtml(s, g);
  else if (g.mode === 'talk') body = talkHtml(s, g);
  else if (g.mode === 'learn') body = learnHtml(s, g);
  host.innerHTML = gameHeadHtml(g) + body;

  if (g.mode === 'story') {
    const lines = host.querySelector('.story-lines');
    if (lines) lines.scrollTop = lines.scrollHeight;
    if (g.active === app.pid) {
      const si = $('#story-input');
      if (si) setTimeout(() => si.focus(), 30);
    }
  }
  if (g.mode === 'talk') {
    const lines = host.querySelector('.talk-history');
    if (lines) lines.scrollTop = lines.scrollHeight;
    if (g.active === app.pid) {
      const ti = $('#talk-input');
      if (ti) setTimeout(() => ti.focus(), 30);
    }
  }
  if (g.mode === 'word' && g.phase === 'describe' && g.guesser === app.pid) {
    const gi = $('#guess-input');
    if (gi) setTimeout(() => gi.focus(), 30);
  }
}

function lobbyHtml(s) {
  const me = meOf(s);
  const other = s.players.find((p) => p.id !== me.id);
  const ready = s.players.length === 2 && s.players.every((p) => p.online);
  const link = `${location.origin}/?room=${s.code}`;
  if (!ready) {
    const waiting = s.players.length === 2;
    return `<div class="card wait-card">
      <div class="big-emoji">${waiting ? '📡' : '🕹️'}</div>
      <h2>${waiting ? `Ждём ${esc(other?.name || 'друга')}…` : 'Комната готова — зови друга!'}</h2>
      <p class="muted">${waiting ? 'Друг сейчас не в сети. Пусть откроет ссылку ещё раз — и режимы станут доступны.' : 'Отправь другу ссылку или код комнаты. Как только он подключится, откроются пять режимов: четыре игры и учебная часть.'}</p>
      <div class="invite-row">
        <code class="invite-link">${esc(link)}</code>
        <button type="button" class="btn btn-primary" data-action="copy-link">📋 Скопировать ссылку</button>
      </div>
      <div class="invite-code">Код комнаты: <b>${esc(s.code)}</b></div>
      ${profileMiniHtml(me)}
    </div>`;
  }
  return `${profileMiniHtml(me)}
    <div class="section-title">Выбери игру или учебную часть <span class="muted-small">вдвоём · задания под уровень каждого · число раундов можно менять</span></div>
    <div class="modes-grid">${MODE_CARDS.map((m) => {
      const current = s.settings && Number.isInteger(s.settings[m.mode]) ? s.settings[m.mode] : ROUND_DEFAULTS[m.mode];
      const min = modeMinRounds(m.mode);
      const max = modeMaxRounds(m.mode);
      const isLearn = m.mode === 'learn';
      const isTalk = m.mode === 'talk';
      const unit = isLearn ? 'Вопросов' : isTalk ? 'Реплик' : 'Раундов';
      const title = isLearn
        ? 'Сколько вопросов будет в тесте — настройку видят оба игрока'
        : isTalk
          ? 'Сколько реплик будет в диалоге (минимум 2) — настройку видят оба игрока'
          : 'Сколько раундов играть — настройку видят оба игрока';
      return `<div class="mode-card ${m.cls}">
        <div class="mode-ico">${m.icon}</div>
        <div class="mode-title">${m.title}</div>
        <div class="mode-en">${m.en}</div>
        <p class="mode-desc">${m.desc}</p>
        <div class="mode-foot">
          <button type="button" class="btn btn-primary mode-btn" data-action="start" data-mode="${m.mode}">${isLearn ? 'Учиться ➤' : 'Играть ➤'}</button>
          <label class="rounds-setup" title="${title}">
            <span>${unit}</span>
            <select class="input select-sm" data-rounds-mode="${m.mode}" aria-label="${isLearn ? 'Количество вопросов теста' : isTalk ? 'Количество реплик в разговоре' : `Количество раундов в игре «${m.title}»`}">
              ${ROUND_OPTIONS.filter((n) => n >= min && n <= max).map((n) => `<option value="${n}" ${n === current ? 'selected' : ''}>${n}</option>`).join('')}
            </select>
          </label>
        </div>
      </div>`;
    }).join('')}</div>`;
}

function profileMiniHtml(me) {
  return `<div class="card profile-mini">
    <div class="profile-mini-head">
      <span class="avatar small">${esc(me.avatar)}</span>
      <b>${esc(me.name)}</b>
      <span class="muted-small">твой профиль — под него подстраиваются задания</span>
    </div>
    <div class="profile-mini-row">
      <label class="muted-small">Уровень
        <select id="profile-level" class="input select-sm">
          ${LEVELS.map((l) => `<option value="${l}" ${l === me.level ? 'selected' : ''}>${l} — ${LEVEL_LABELS[l]}</option>`).join('')}
        </select>
      </label>
      <div class="mini-fields">
        <span class="muted-small">Темы:</span>
        ${TOPICS.map((t) => `<button type="button" class="chip small ${me.interests.includes(t.id) ? 'active' : ''}" data-profile-topic="${t.id}">${t.icon} ${t.title}</button>`).join('')}
      </div>
    </div>
  </div>`;
}

function timerTotal(g) {
  if (g.mode === 'quiz') return g.phase === 'reveal' ? 3500 : 20000;
  if (g.mode === 'word') return g.phase === 'reveal' ? 3000 : 75000;
  if (g.mode === 'story') return 90000;
  return 0;
}

function gameHeadHtml(g) {
  if (g.mode === 'learn') {
    const t = g.learn && g.learn.test ? g.learn.test : { index: 0, total: g.total, finished: false };
    const studying = g.phase === 'study';
    const dots = studying
      ? ''
      : Array.from({ length: g.total }, (_, i) => {
          const cls = i < t.index ? 'done' : i === t.index && !t.finished ? 'now' : '';
          return `<span class="dot ${cls}"></span>`;
        }).join('');
    const label = studying
      ? 'Теория · все 12 времён'
      : t.finished
        ? 'Ты завершил(а) тест — ждём партнёра'
        : `Тест: вопрос ${Math.min(t.index + 1, t.total)} / ${t.total}`;
    return `<div class="game-head">
      <div class="game-head-left">
        <span class="mode-chip learn">📚 ${esc(g.title)}</span>
        <span class="round-label">${label}</span>
        <span class="dots">${dots}</span>
      </div>
      <div class="no-timer">📚 Без таймера — учись и отвечай в своём темпе</div>
    </div>`;
  }

  const dots = Array.from({ length: g.total }, (_, i) => {
    const cls = i < g.round - 1 ? 'done' : i === g.round - 1 ? 'now' : '';
    return `<span class="dot ${cls}"></span>`;
  }).join('');
  const total = timerTotal(g);
  const timer = g.deadline
    ? `<div class="timer" data-deadline="${g.deadline}" data-total="${total}" data-phase="${esc(g.phase)}">
        <div class="timer-bar"><div class="timer-fill"></div></div>
        <span class="timer-text"></span>
      </div>`
    : `<div class="no-timer">${g.mode === 'talk' ? '💬 Без таймера — общайтесь в Discord в удобном темпе' : 'Без таймера'}</div>`;
  const roundLabel = g.mode === 'talk' ? 'Реплика' : 'Раунд';
  return `<div class="game-head">
    <div class="game-head-left">
      <span class="mode-chip ${g.mode}">${MODE_ICONS[g.mode] || ''} ${esc(g.title)}</span>
      <span class="round-label">${roundLabel} ${g.round} / ${g.total}</span>
      <span class="dots">${dots}</span>
    </div>
    ${timer}
  </div>`;
}

/* ---------- quiz ---------- */

function quizHtml(s, g) {
  const me = meOf(s);
  const q = g.question;
  const active = s.players.find((p) => p.id === g.active);
  const isActive = g.active === me.id;
  const reveal = g.phase === 'reveal';
  const answer = g.answer;
  const answered = g.answered || {};
  const answerer = s.players.find((p) => p.id === answered.pid);

  const options = q.options.map((opt, i) => {
    let cls = '';
    if (reveal) {
      if (i === answer) cls = 'correct';
      else if (answered.option === i) cls = 'wrong';
      else cls = 'dim';
    }
    const disabled = !reveal && !isActive;
    return `<button type="button" class="option ${cls}" data-action="quiz" data-option="${i}" ${disabled ? 'disabled' : ''}>
      <span class="opt-letter">${'ABCD'[i]}</span><span>${esc(opt)}</span>
    </button>`;
  }).join('');

  let status = '';
  if (!reveal) {
    status = isActive
      ? `<div class="turn-banner mine">🎯 Твой ход! Выбери правильный ответ.</div>`
      : `<div class="turn-banner">⏳ Сейчас отвечает <b>${esc(active?.name || 'друг')}</b>…</div>`;
  } else if (answered.correct) {
    status = `<div class="turn-banner good">✅ ${esc(answerer?.name || 'Игрок')} ответил(а) верно: +${answered.points} очков</div>`;
  } else if (answered.timedOut) {
    status = `<div class="turn-banner bad">⏰ Время вышло. Правильный ответ: <b>${esc(q.options[answer])}</b></div>`;
  } else {
    status = `<div class="turn-banner bad">❌ ${esc(answerer?.name || 'Игрок')} ошибся(лась). Правильный ответ: <b>${esc(q.options[answer])}</b></div>`;
  }

  return `<div class="game-card card quiz-card">
    <div class="q-meta">
      <span class="topic-chip">${TOPIC_ICONS[q.topic] || '🌍'} ${TOPIC_TITLES[q.topic] || q.topic}</span>
      <span class="level-chip">уровень ${esc(q.level)}</span>
    </div>
    <h2 class="q-text">${esc(q.text)}</h2>
    <div class="options">${options}</div>
    ${reveal ? `<div class="explain">💡 ${esc(g.explain || '')}<div class="next-hint">Следующий вопрос скоро…</div></div>` : ''}
    ${status}
  </div>`;
}

/* ---------- word duel ---------- */

function wordHtml(s, g) {
  const me = meOf(s);
  const describer = s.players.find((p) => p.id === g.describer);
  const guesser = s.players.find((p) => p.id === g.guesser);
  const iAmDescriber = me.id === g.describer;

  if (g.phase === 'reveal') {
    const r = g.result || {};
    let banner;
    if (r.solved) banner = `<div class="turn-banner good">🎉 Угадано! <b>${esc(guesser?.name || 'Друг')}</b> угадал(а) слово — по +10 очков каждому.</div>`;
    else if (r.skipped) banner = `<div class="turn-banner">⏭ Слово пропущено.</div>`;
    else banner = `<div class="turn-banner bad">⏰ Время вышло — слово осталось неразгаданным.</div>`;
    return `<div class="game-card card word-card">
      <div class="word-emoji">🕵️</div>
      ${banner}
      <div class="reveal-word">
        <div class="big-word">${esc(g.word?.word || '')}</div>
        <div class="word-ru">${esc(g.word?.ru || '')}</div>
      </div>
      <div class="next-hint" style="text-align:center">Следующий раунд скоро…</div>
    </div>`;
  }

  if (iAmDescriber) {
    return `<div class="game-card card word-card">
      <div class="turn-banner mine">🗣 Твоё слово — объясни его по-английски!</div>
      <div class="word-display">
        <div class="topic-chip">${TOPIC_ICONS[g.word.topic] || '🌍'} ${TOPIC_TITLES[g.word.topic] || g.word.topic}</div>
        <div class="big-word">${esc(g.word.word)}</div>
        <div class="word-ru">${esc(g.word.ru)}</div>
        <div class="word-hint">Опиши значение, не называя само слово. Пиши в чат справа или запиши голосовое 🎤</div>
      </div>
      <div class="btn-row">
        <button type="button" class="btn btn-ghost" data-action="skipWord">⏭ Пропустить слово</button>
      </div>
      <div class="turn-banner">🎯 <b>${esc(guesser?.name || 'Друг')}</b> сейчас угадывает · раунд ${g.round} / ${g.total}</div>
    </div>`;
  }

  return `<div class="game-card card word-card">
    <div class="turn-banner mine">🎧 <b>${esc(describer?.name || 'Друг')}</b> объясняет слово…</div>
    <div class="word-display guessing">
      <div class="thinking">···</div>
      <div class="word-hint">Подсказки читай в чате. Когда догадаешься — напиши слово сюда (по-английски или по-русски).</div>
    </div>
    <form id="guess-form" class="guess-form" autocomplete="off">
      <input id="guess-input" class="input" maxlength="60" placeholder="Твой ответ…">
      <button type="submit" class="btn btn-primary">Угадать</button>
    </form>
    <div id="guess-error" class="form-error hidden"></div>
    <div class="turn-banner">Объясняет <b>${esc(describer?.name || 'друг')}</b> · раунд ${g.round} / ${g.total}</div>
  </div>`;
}

/* ---------- story ---------- */

function storyLinesHtml(s, lines, numbered) {
  if (!lines || !lines.length) return '';
  return lines.map((l, i) => {
    if (l.skipped) {
      return `<div class="story-line skipped">${numbered ? `<span class="story-num">${i + 1}</span>` : ''}<span>… ход пропущен (${esc(l.name)})</span></div>`;
    }
    return `<div class="story-line">${numbered ? `<span class="story-num">${i + 1}</span>` : ''}<span class="story-author" style="--pcolor:${playerColor(s, l.pid)}">${esc(l.name)}</span><span class="story-text">${esc(l.text)}</span></div>`;
  }).join('');
}

function storyHtml(s, g) {
  const me = meOf(s);
  const active = s.players.find((p) => p.id === g.active);
  const isActive = g.active === me.id;
  const prompt = g.prompt;
  const linesHtml = g.lines.length
    ? storyLinesHtml(s, g.lines, true)
    : `<div class="story-empty muted">История пока пустая — первый игрок начинает первым предложением.</div>`;
  const minWords = g.minWords || 3;
  const minSentences = g.minSentences || 1;
  const bonusWords = g.bonusWords || 0;
  const level = prompt.level || active?.level || '';

  let writerArea;
  if (isActive) {
    const placeholder = minSentences > 1
      ? `Напиши продолжение (минимум ${minSentences} предложения) на английском…`
      : 'Напиши продолжение истории одним предложением на английском…';
    writerArea = `<form id="story-form" class="story-form" autocomplete="off">
      <textarea id="story-input" class="input textarea" rows="2" maxlength="500" placeholder="${placeholder}"></textarea>
      <div class="story-form-row">
        <span class="hint-word">Обязательное слово: <b>${esc(g.requiredWord)}</b></span>
        <span class="muted-small">Минимум ${minWords} ${wordsRu(minWords)}${minSentences > 1 ? ` · ${minSentences} ${sentencesRu(minSentences)}` : ''}${bonusWords ? ` · +2 за ${bonusWords}+ ${wordsRu(bonusWords)}` : ''}</span>
        <button type="submit" class="btn btn-primary">Добавить ➤</button>
      </div>
      <div id="story-error" class="form-error hidden"></div>
    </form>`;
  } else {
    writerArea = `<div class="turn-banner">✍️ Сейчас пишет <b>${esc(active?.name || 'друг')}</b>… Следи за историей!</div>`;
  }

  return `<div class="game-card card story-card">
    <div class="story-prompt">
      <div class="q-meta">
        <span class="topic-chip">${TOPIC_ICONS[prompt.topic] || '🌍'} ${TOPIC_TITLES[prompt.topic] || prompt.topic}</span>
        ${level ? `<span class="level-chip">сюжет уровня ${esc(level)}</span>` : ''}
        ${active ? `<span class="kind-chip">сейчас пишет ${esc(active.name)} · ${esc(active.level)}</span>` : ''}
      </div>
      <p class="prompt-text">${esc(prompt.text)}</p>
      ${prompt.ru ? `<p class="prompt-ru">${esc(prompt.ru)}</p>` : ''}
    </div>
    <div class="story-lines">${linesHtml}</div>
    ${writerArea}
  </div>`;
}

/* ---------- learning section ---------- */

function learnExamplesHtml(examples) {
  return (examples || [])
    .map(
      (ex) => `<div class="tense-example">
        <div class="ex-line">
          <span class="ex-en">${esc(ex.en)}</span>
          <button type="button" class="btn-listen-mini" data-action="listen" data-text="${esc(ex.en)}" title="Послушать пример" aria-label="Послушать пример">🔊</button>
        </div>
        <div class="ex-ru">${esc(ex.ru)}</div>
      </div>`
    )
    .join('');
}

function learnStudyHtml(s, g) {
  const l = g.lesson || {};
  const level = g.lessonLevel || '';
  const learn = g.learn || {};
  const partner = (learn.status || []).find((p) => !p.isMe);
  const ready = !!learn.ready;
  const tenses = (l.tenses || [])
    .map(
      (t, i) => `<article class="tense-card">
        <div class="tense-head">
          <span class="tense-num">${i + 1}</span>
          <div class="tense-title-wrap">
            <div class="tense-name">${esc(t.name)}</div>
            <div class="tense-ru">${esc(t.ru)}</div>
          </div>
        </div>
        <div class="tense-formula">${esc(t.formula)}</div>
        <p class="tense-why"><b>Зачем:</b> ${esc(t.why)}</p>
        <div class="tense-examples">${learnExamplesHtml(t.examples)}</div>
        ${t.tip ? `<div class="tense-tip">💡 ${esc(t.tip)}</div>` : ''}
      </article>`
    )
    .join('');

  let readyArea;
  if (ready) {
    readyArea = `<div class="turn-banner good">✅ Ты отметил(а), что изучил(а) теорию. ${
      partner && partner.ready
        ? 'Партнёр тоже готов — начинаем тест…'
        : `Ждём ${esc(partner?.name || 'партнёра')}: он(а) ещё читает. Ты можешь продолжать повторять.`
    }</div>`;
  } else {
    readyArea = `<div class="turn-banner mine">📖 Прочитай все 12 времён, затем нажми кнопку — откроется небольшой тест из ${g.total} ${wordsRu(g.total)}. Таймера нет.${
      partner && partner.ready ? ` ${esc(partner.name)} уже готов(а) к тесту и ждёт тебя.` : ''
    }</div>
    <button type="button" class="btn btn-primary btn-lg" data-action="learnReady">✅ Я изучил(а) — к тесту</button>`;
  }

  return `<div class="game-card card learn-card">
    <div class="q-meta">
      <span class="topic-chip">📚 Учебная часть</span>
      <span class="level-chip">уровень ${esc(level)}</span>
      <span class="kind-chip">без таймера</span>
    </div>
    <h2 class="learn-title">${esc(l.title || 'Все времена английского')}</h2>
    <p class="learn-intro">${esc(l.intro || '')}</p>
    ${l.legend ? `<div class="learn-legend">${esc(l.legend)}</div>` : ''}
    <div class="tense-grid">${tenses}</div>
    <div class="learn-ready">${readyArea}</div>
  </div>`;
}

function learnTestHtml(s, g) {
  const learn = g.learn || {};
  const t = learn.test || {};
  const partner = (learn.status || []).find((p) => !p.isMe);
  const total = t.total || g.total;
  const level = g.lessonLevel || '';
  const partnerText = partner
    ? `${esc(partner.name)}: ${partner.done ? 'тест завершён' : `вопрос ${Math.min((partner.progress || 0) + 1, total)} из ${total}`} · ${partner.score || 0} очков`
    : '';

  if (t.finished) {
    return `<div class="game-card card learn-card">
      <div class="q-meta">
        <span class="topic-chip">📝 Тест по временам</span>
        <span class="level-chip">уровень ${esc(level)}</span>
        <span class="kind-chip">без таймера</span>
      </div>
      <div class="turn-banner good">✅ Ты ответил(а) на все вопросы. Твой результат: <b>${t.score || 0}</b> из ${total * 10} очков. Разбор ответов появится после финиша.</div>
      <div class="turn-banner">⏳ Ждём ${esc(partner?.name || 'партнёра')}: ${
        partner && partner.done ? 'партнёр тоже закончил…' : 'он(а) ещё отвечает'
      }</div>
      <div class="muted-small">${partnerText}</div>
    </div>`;
  }

  const q = t.current;
  const fb = t.feedback;
  if (!q) {
    return `<div class="game-card card learn-card">
      <div class="turn-banner">Загружаем вопрос…</div>
    </div>`;
  }

  const options = (q.options || [])
    .map((opt, i) => {
      let cls = '';
      if (fb) {
        if (i === fb.answer) cls = 'correct';
        else if (i === fb.chosen) cls = 'wrong';
        else cls = 'dim';
      }
      return `<button type="button" class="option ${cls}" data-action="learnAnswer" data-option="${i}" ${fb ? 'disabled' : ''}>
        <span class="opt-letter">${'ABCD'[i] || i + 1}</span><span>${esc(opt)}</span>
      </button>`;
    })
    .join('');

  const status = fb
    ? fb.correct
      ? `<div class="turn-banner good">✅ Верно! +${fb.points || 0} очков</div>`
      : `<div class="turn-banner bad">❌ Неверно. Правильный ответ: <b>${esc(q.options[fb.answer])}</b></div>`
    : `<div class="turn-banner mine">🎯 Выбери один вариант ответа. Таймера нет — думай спокойно.</div>`;

  const next = fb
    ? `<div class="btn-row">
        <button type="button" class="btn btn-primary" data-action="learnNext">${
          (t.index || 0) + 1 >= total ? 'Завершить тест ➤' : 'Следующий вопрос ➤'
        }</button>
        <span class="muted-small">Твой счёт: ${t.score || 0} из ${total * 10}</span>
      </div>`
    : '';

  return `<div class="game-card card learn-card">
    <div class="q-meta">
      <span class="topic-chip">📝 Тест по временам</span>
      <span class="level-chip">уровень ${esc(level)}</span>
      <span class="kind-chip">без таймера</span>
    </div>
    <div class="learn-test-top">
      <span class="round-label">Вопрос ${Math.min((t.index || 0) + 1, total)} / ${total}</span>
      <span class="muted-small">Твой счёт: ${t.score || 0}</span>
    </div>
    <h2 class="q-text">${esc(q.q)}</h2>
    <div class="options">${options}</div>
    ${fb ? `<div class="explain">💡 ${esc(fb.explain || '')}</div>` : ''}
    ${status}
    ${next}
    ${partnerText ? `<div class="muted-small">${partnerText}</div>` : ''}
  </div>`;
}

function learnHtml(s, g) {
  return g.phase === 'study' ? learnStudyHtml(s, g) : learnTestHtml(s, g);
}

function learnReviewHtml(g) {
  const review = (g.learn && g.learn.review) || [];
  if (!review.length) return '';
  const items = review
    .map((r, i) => {
      const ok = r.chosen === r.correct;
      const chosen = r.chosen == null || !r.options ? '— нет ответа —' : r.options[r.chosen];
      return `<div class="review-item ${ok ? 'ok' : 'bad'}">
        <div class="review-q"><span class="review-mark">${ok ? '✅' : '❌'}</span><b>${i + 1}.</b> ${esc(r.q)}</div>
        <div class="review-answer">${
          ok
            ? `Твой ответ верный: <b>${esc(chosen)}</b>`
            : `Твой ответ: ${esc(chosen)}<br>Правильный ответ: <b>${esc(r.options ? r.options[r.correct] : '')}</b>`
        }</div>
        <div class="review-explain">${esc(r.explain || '')}</div>
      </div>`;
    })
    .join('');
  return `<div class="learn-review">
    <div class="review-title">📋 Разбор теста</div>
    ${items}
  </div>`;
}

/* ---------- talk time ---------- */

function wordsRu(n) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return 'слово';
  if (m10 >= 2 && m10 <= 4 && !(m100 >= 12 && m100 <= 14)) return 'слова';
  return 'слов';
}

function sentencesRu(n) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return 'предложение';
  if (m10 >= 2 && m10 <= 4 && !(m100 >= 12 && m100 <= 14)) return 'предложения';
  return 'предложений';
}

function talkTranscriptHtml(s, answers) {
  return answers
    .map((a) => {
      const player = s.players.find((p) => p.id === a.pid);
      const avatar = player ? player.avatar : '💬';
      const mine = a.pid === app.pid ? ' mine' : '';
      const move = a.moveTitle
        ? `<span class="talk-move-tag">${a.moveIcon ? esc(a.moveIcon) : '💬'} ${esc(a.moveTitle)}</span>`
        : '';
      return `<div class="talk-bubble${mine}" style="--pcolor:${playerColor(s, a.pid)}">
        <span class="talk-avatar" aria-hidden="true">${esc(avatar)}</span>
        <div class="talk-bubble-main">
          <div class="talk-bubble-head">
            <b class="talk-name">${esc(a.name)}</b>
            ${a.level ? `<span class="talk-level">${esc(a.level)}</span>` : ''}
            ${move}
            ${a.replyTo ? `<span class="talk-reply-tag">↪ ${esc(a.replyTo.name)}</span>` : ''}
            ${a.points ? `<span class="talk-pts">+${a.points}</span>` : ''}
          </div>
          <div class="talk-bubble-text">${esc(a.text)}</div>
        </div>
      </div>`;
    })
    .join('');
}

function talkPhrasesHtml(prompt, isActive, activeName) {
  const hints = prompt.hints || {};
  const answers = hints.answers || [];
  const reactions = hints.reactions || [];
  const questions = hints.questions || [];
  if (!answers.length && !reactions.length && !questions.length) return '';
  const title = isActive ? '💡 Твои полезные фразы для этой реплики' : `💡 Полезные фразы для ${esc(activeName || 'партнёра')}`;
  const row = (label, items) =>
    items.length
      ? `<div class="talk-phrase-row">
          <span class="talk-phrase-label">${label}</span>
          ${items.map((item) => `<span class="talk-phrase-chip">${esc(item)}</span>`).join('')}
        </div>`
      : '';
  return `<div class="talk-phrases">
    <div class="talk-phrases-title">${title}</div>
    ${row('Ответ', answers)}
    ${row('Реакция', reactions)}
    ${row('Вопрос', questions)}
  </div>`;
}

function talkVocabHtml(prompt) {
  const vocab = prompt.vocab || [];
  if (!vocab.length) return '';
  return `<div class="hint-words">
    <span class="muted-small">Слова по теме:</span>
    ${vocab
      .map(
        (v) =>
          `<span class="hint-chip">${esc(v.en)}${v.ru ? ` <span class="hint-ru">— ${esc(v.ru)}</span>` : ''}</span>`
      )
      .join('')}
  </div>`;
}

function talkHtml(s, g) {
  const me = meOf(s);
  const active = s.players.find((p) => p.id === g.active);
  const activeName = active ? active.name : 'друг';
  const isActive = g.active === me.id;
  const prompt = g.prompt || {};
  const move = prompt.move || {};
  const history = g.answers && g.answers.length
    ? talkTranscriptHtml(s, g.answers)
    : `<div class="talk-empty muted">Здесь появится ваш диалог. Первая реплика начнёт разговор — партнёр увидит её сразу.</div>`;
  const scenario = prompt.scenarioTitle
    ? `<div class="talk-scenario">
        <div class="talk-scenario-title">${TOPIC_ICONS[prompt.topic] || '🌍'} ${esc(prompt.scenarioTitle)}${
          prompt.scenarioTitleRu ? ` <span class="muted-small">· ${esc(prompt.scenarioTitleRu)}</span>` : ''
        }</div>
        <p class="talk-setup">${esc(prompt.setup || '')}</p>
        ${prompt.setupRu ? `<p class="talk-setup-ru">${esc(prompt.setupRu)}</p>` : ''}
      </div>`
    : '';
  const replyQuote = prompt.replyTo
    ? `<div class="talk-reply-quote">
        <div class="talk-reply-label">↪ Отвечаешь на реплику ${esc(prompt.replyTo.name)}${
          prompt.replyTo.level ? ` · ${esc(prompt.replyTo.level)}` : ''
        }</div>
        <div class="talk-reply-text">${esc(prompt.replyTo.text)}</div>
        <div class="prompt-actions">
          <button type="button" class="btn btn-small btn-secondary" data-action="listen" data-text="${esc(prompt.replyTo.text)}">🔊 Послушать реплику</button>
        </div>
      </div>`
    : '';
  const promptText =
    prompt.kind === 'start' && prompt.ru
      ? `<p class="prompt-text">${esc(prompt.text || '')}</p><p class="prompt-ru">${esc(prompt.ru)}</p>`
      : `<p class="prompt-text talk-instruction">${esc(prompt.text || '')}</p>`;
  const phrases = talkPhrasesHtml(prompt, isActive, activeName);
  const vocab = talkVocabHtml(prompt);
  const minWords = g.minWords || 6;
  const bonusWords = g.bonusWords || 0;
  const minSentences = g.minSentences || 1;
  const rule =
    `Минимум ${minWords} ${wordsRu(minWords)} · ${minSentences} ${sentencesRu(minSentences)}` +
    (g.requiresQuestion ? ' · нужен вопрос со знаком «?»' : ' · финальная реплика') +
    (bonusWords ? ` · ${bonusWords}+ ${wordsRu(bonusWords)} — бонус +2` : '');
  const placeholder = prompt.placeholder || 'Напиши реплику на английском…';

  let writerArea;
  if (isActive) {
    writerArea = `<form id="talk-form" class="story-form" autocomplete="off">
      <textarea id="talk-input" class="input textarea" rows="3" maxlength="800" placeholder="${esc(placeholder)}"></textarea>
      <div class="story-form-row">
        <span class="hint-word">${rule}</span>
        <button type="submit" class="btn btn-primary">Ответить ➤</button>
      </div>
      <div class="muted-small talk-tip">💬 Это диалог: реагируй на слова партнёра и задавай встречные вопросы. Таймера нет — пиши в удобном темпе, а вслух можно проговорить в Discord.</div>
      <div id="talk-error" class="form-error hidden"></div>
    </form>`;
  } else {
    writerArea = `<div class="turn-banner">✍️ Сейчас отвечает <b>${esc(activeName)}</b>… Реплика появится здесь, как только он(а) её отправит.</div>`;
  }

  return `<div class="game-card card talk-card">
    <div class="story-prompt talk-prompt">
      ${scenario}
      <div class="q-meta">
        <span class="topic-chip">${TOPIC_ICONS[prompt.topic] || '🌍'} ${TOPIC_TITLES[prompt.topic] || prompt.topic || ''}</span>
        <span class="level-chip">${isActive ? 'твой ход' : esc(activeName)} · ${esc(prompt.level || '')}</span>
        ${move.title ? `<span class="kind-chip">${esc(move.icon || '💬')} ${esc(move.title)}</span>` : ''}
      </div>
      ${replyQuote}
      ${promptText}
      ${prompt.task ? `<p class="prompt-task">🎯 ${esc(prompt.task)}</p>` : ''}
      <div class="prompt-actions">
        <button type="button" class="btn btn-small btn-secondary" data-action="listen" data-text="${esc(prompt.text || '')}">🔊 ${prompt.kind === 'start' ? 'Послушать вопрос' : 'Послушать задание'}</button>
      </div>
    </div>
    ${phrases}
    ${vocab}
    <div class="talk-history">${history}</div>
    ${writerArea}
  </div>`;
}

/* ---------- finish ---------- */

function finishHtml(s) {
  const g = s.game;
  const winner = g.winner && g.winner !== 'draw' ? s.players.find((p) => p.id === g.winner) : null;
  const heading = winner ? (winner.id === app.pid ? 'Победа! 🎉' : `Побеждает ${esc(winner.name)}!`) : 'Ничья!';
  const rows = s.players
    .map((p) => `<div class="finish-row ${winner && winner.id === p.id ? 'win' : ''}">
      <span class="avatar small">${esc(p.avatar)}</span>
      <b>${esc(p.name)}</b>
      <span class="finish-score">${g.scores[p.id] ?? 0}</span>
    </div>`)
    .join('');
  let extra = '';
  if (g.mode === 'story' && g.lines && g.lines.length) {
    extra = `<div class="final-story">${storyLinesHtml(s, g.lines, false)}</div>`;
  }
  if (g.mode === 'talk' && g.answers && g.answers.length) {
    extra = `<div class="final-story talk-final">${talkTranscriptHtml(s, g.answers)}</div>`;
  }
  if (g.mode === 'learn') {
    extra = learnReviewHtml(g);
  }
  return `<div class="game-card card finish-card">
    <div class="finish-emoji">${winner ? '🏆' : '🤝'}</div>
    <h2>${heading}</h2>
    <p class="muted">${g.mode === 'learn' ? 'Учебная часть и тест завершены' : `Игра «${esc(g.title)}» завершена`}</p>
    <div class="finish-rows">${rows}</div>
    ${extra}
    <div class="btn-row center">
      <button type="button" class="btn btn-primary" data-action="rematch" data-mode="${g.mode}">${g.mode === 'learn' ? '🔁 Пройти ещё раз' : '🔁 Сыграть ещё'}</button>
      <button type="button" class="btn btn-ghost" data-action="endGame">← В лобби</button>
    </div>
  </div>`;
}

/* ============================================================
   Timers
   ============================================================ */

setInterval(() => {
  const g = app.state && app.state.game;
  if (!g || !g.deadline || g.phase === 'finished') return;
  const el = document.querySelector('[data-deadline]');
  if (!el) return;
  const dl = Number(el.dataset.deadline || 0);
  const total = Number(el.dataset.total || 1);
  const left = Math.max(0, dl - serverNow());
  const pct = Math.max(0, Math.min(100, (left / total) * 100));
  const fill = el.querySelector('.timer-fill');
  if (fill) {
    fill.style.width = pct + '%';
    fill.classList.toggle('low', left < 6000 && g.phase !== 'reveal');
  }
  const txt = el.querySelector('.timer-text');
  if (txt) {
    if (g.phase === 'reveal') txt.textContent = 'далее ' + (left / 1000).toFixed(1) + ' с';
    else txt.textContent = Math.ceil(left / 1000) + ' с';
  }
}, 100);

/* ============================================================
   Actions (stage, chat, profile)
   ============================================================ */

const sendAction = (body) => post('/api/action', { room: app.code, pid: app.pid, ...body });

function showInlineError(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}

async function copyLink() {
  const link = `${location.origin}/?room=${app.code}`;
  try {
    await navigator.clipboard.writeText(link);
    toast('Ссылка скопирована! Отправь её другу.');
  } catch (_) {
    window.prompt('Скопируй ссылку и отправь другу:', link);
  }
}

async function updateProfile(patch) {
  if (!app.state) return;
  const me = meOf(app.state);
  const next = {
    name: me.name,
    level: patch.level ?? me.level,
    interests: patch.interests ?? me.interests,
    avatar: me.avatar
  };
  const res = await post('/api/action', { room: app.code, pid: app.pid, type: 'updateProfile', ...next });
  if (!res.ok) {
    toast(res.error || 'Не удалось обновить профиль.');
    return;
  }
  app.profile = { ...app.profile, ...next };
  saveIdentity(app.code, { pid: app.pid, profile: app.profile });
  saveLastProfile(app.profile);
}

async function onStageClick(e) {
  const topicBtn = e.target.closest('[data-profile-topic]');
  if (topicBtn) {
    const me = app.state ? meOf(app.state) : null;
    if (!me) return;
    const t = topicBtn.dataset.profileTopic;
    let interests = me.interests.slice();
    if (interests.includes(t)) interests = interests.filter((x) => x !== t);
    else interests.push(t);
    if (!interests.length) {
      toast('Нужна хотя бы одна тема.');
      return;
    }
    updateProfile({ interests });
    return;
  }

  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;

  if (action === 'copy-link') return copyLink();

  if (action === 'start' || action === 'rematch') {
    if (btn.disabled) return;
    btn.disabled = true;
    const res = await sendAction({ type: 'startGame', mode: btn.dataset.mode });
    if (!res.ok) {
      btn.disabled = false;
      toast(res.error || 'Не удалось начать игру.');
    }
    return;
  }

  if (action === 'endGame') {
    btn.disabled = true;
    const res = await sendAction({ type: 'endGame' });
    if (!res.ok) {
      btn.disabled = false;
      toast(res.error || 'Не удалось вернуться в лобби.');
    }
    return;
  }

  if (action === 'quiz') {
    if (app.clicked) return;
    app.clicked = true;
    $$('.option', $('#stage-content')).forEach((x) => { x.disabled = true; });
    const res = await sendAction({ type: 'quizAnswer', option: Number(btn.dataset.option) });
    if (!res.ok) {
      app.clicked = false;
      toast(res.error || 'Не удалось ответить.');
      app.stageKey = '';
      renderStage();
    }
    return;
  }

  if (action === 'skipWord') {
    btn.disabled = true;
    const res = await sendAction({ type: 'skipWord' });
    if (!res.ok) {
      btn.disabled = false;
      toast(res.error || 'Не удалось пропустить слово.');
    }
    return;
  }

  if (action === 'listen') {
    speak(btn.dataset.text || '');
    return;
  }

  if (action === 'learnReady') {
    btn.disabled = true;
    const res = await sendAction({ type: 'learnReady' });
    if (!res.ok) {
      btn.disabled = false;
      toast(res.error || 'Не удалось перейти к тесту.');
    }
    return;
  }

  if (action === 'learnAnswer') {
    if (app.clicked) return;
    app.clicked = true;
    $$('.option', $('#stage-content')).forEach((x) => { x.disabled = true; });
    const res = await sendAction({ type: 'learnAnswer', option: Number(btn.dataset.option) });
    if (!res.ok) {
      app.clicked = false;
      toast(res.error || 'Не удалось ответить.');
      app.stageKey = '';
      renderStage();
    }
    return;
  }

  if (action === 'learnNext') {
    btn.disabled = true;
    const res = await sendAction({ type: 'learnNext' });
    if (!res.ok) {
      btn.disabled = false;
      toast(res.error || 'Не удалось перейти к следующему вопросу.');
    }
    return;
  }
}

async function onStageSubmit(e) {
  if (e.target.id === 'guess-form') {
    e.preventDefault();
    const input = $('#guess-input');
    const guess = input.value.trim();
    if (!guess) {
      showInlineError('guess-error', 'Напиши вариант ответа.');
      return;
    }
    const errEl = $('#guess-error');
    errEl.classList.add('hidden');
    const res = await sendAction({ type: 'wordGuess', guess });
    if (!res.ok) {
      showInlineError('guess-error', res.error || 'Не угадал — попробуй ещё раз!');
      input.focus();
      input.select();
    }
    return;
  }

  if (e.target.id === 'story-form') {
    e.preventDefault();
    const input = $('#story-input');
    const text = input.value.trim();
    const errEl = $('#story-error');
    errEl.classList.add('hidden');
    if (!text) {
      showInlineError('story-error', 'Напиши предложение на английском.');
      input.focus();
      return;
    }
    const btn = e.target.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;
    const res = await sendAction({ type: 'storySubmit', text });
    if (!res.ok) {
      if (btn) btn.disabled = false;
      showInlineError('story-error', res.error || 'Не получилось добавить предложение.');
      input.focus();
    }
    return;
  }

  if (e.target.id === 'talk-form') {
    e.preventDefault();
    const input = $('#talk-input');
    const text = input.value.trim();
    const errEl = $('#talk-error');
    errEl.classList.add('hidden');
    if (!text) {
      showInlineError('talk-error', 'Напиши ответ на английском.');
      input.focus();
      return;
    }
    const btn = e.target.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;
    const res = await sendAction({ type: 'talkSubmit', text });
    if (!res.ok) {
      if (btn) btn.disabled = false;
      showInlineError('talk-error', res.error || 'Не получилось отправить ответ.');
      input.focus();
    }
  }
}

async function onStageChange(e) {
  const target = e.target;
  if (!target) return;
  if (target.id === 'profile-level') {
    updateProfile({ level: target.value });
    return;
  }
  if (target.matches && target.matches('select[data-rounds-mode]')) {
    const mode = target.dataset.roundsMode;
    const rounds = Number(target.value);
    const res = await sendAction({ type: 'setRounds', mode, rounds });
    if (!res.ok) {
      toast(res.error || 'Не удалось изменить количество раундов.');
      app.stageKey = '';
      renderStage();
    }
  }
}

/* ---------- chat ---------- */

async function onChatSubmit(e) {
  e.preventDefault();
  const input = $('#chat-input');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  const res = await sendAction({ type: 'chat', text });
  if (!res.ok) {
    input.value = text;
    toast(res.error || 'Не удалось отправить сообщение.');
  }
  input.focus();
}

/* ============================================================
   Voice notes (chat)
   ============================================================ */

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}

async function toggleMic() {
  if (app.recorder) {
    stopRecording();
    return;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
    toast('Этот браузер не умеет записывать голос. Попробуй Chrome или Edge.');
    return;
  }
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (_) {
    toast('Нет доступа к микрофону. Разреши его в настройках браузера.');
    return;
  }
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
  let mime = '';
  for (const c of candidates) {
    try {
      if (window.MediaRecorder.isTypeSupported && window.MediaRecorder.isTypeSupported(c)) { mime = c; break; }
    } catch (_) {}
  }
  let rec;
  try {
    rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
  } catch (_) {
    try { rec = new MediaRecorder(stream); } catch (e2) {
      stream.getTracks().forEach((t) => t.stop());
      toast('Не удалось запустить запись.');
      return;
    }
  }
  const chunks = [];
  rec.ondataavailable = (ev) => { if (ev.data && ev.data.size) chunks.push(ev.data); };
  rec.onstop = async () => {
    stream.getTracks().forEach((t) => t.stop());
    clearInterval(app.recTimer);
    app.recTimer = null;
    app.recorder = null;
    app.recStream = null;
    const micBtn = $('#btn-mic');
    if (micBtn) { micBtn.classList.remove('recording'); micBtn.textContent = '🎤'; }
    const micState = $('#mic-state');
    if (micState) { micState.classList.add('hidden'); micState.textContent = ''; }
    if (!app.code) return; // left the room while recording
    const type = (rec.mimeType || mime || 'audio/webm').split(';')[0];
    const blob = new Blob(chunks, { type });
    if (blob.size < 200) {
      toast('Запись слишком короткая.');
      return;
    }
    if (blob.size > 1_600_000) {
      toast('Слишком длинная запись — постарайся уложиться в 15 секунд.');
      return;
    }
    const dur = Math.max(0, Math.round((Date.now() - app.recordingStart) / 1000));
    let dataUrl;
    try {
      dataUrl = await blobToDataUrl(blob);
    } catch (_) {
      toast('Не удалось обработать запись.');
      return;
    }
    const res = await sendAction({ type: 'voice', audio: dataUrl, duration: dur });
    if (!res.ok) toast(res.error || 'Не удалось отправить голосовое.');
  };
  app.recorder = rec;
  app.recStream = stream;
  app.recordingStart = Date.now();
  rec.start();
  const micBtn = $('#btn-mic');
  if (micBtn) { micBtn.classList.add('recording'); micBtn.textContent = '⏹'; }
  const micState = $('#mic-state');
  if (micState) micState.classList.remove('hidden');
  const update = () => {
    const sec = Math.floor((Date.now() - app.recordingStart) / 1000);
    if (micState) micState.textContent = `● Запись… 0:${String(sec).padStart(2, '0')} — нажми ⏹, чтобы отправить`;
  };
  update();
  app.recTimer = setInterval(() => {
    if (Date.now() - app.recordingStart > 20000) stopRecording();
    else update();
  }, 250);
}

function stopRecording() {
  if (app.recorder) {
    try { app.recorder.stop(); } catch (_) {}
  }
}

/* ============================================================
   Text-to-speech (examples, talk prompts)
   ============================================================ */

function speak(text) {
  if (!text) return;
  if (!('speechSynthesis' in window)) {
    toast('Синтез речи не поддерживается этим браузером.');
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.9;
    u.pitch = 1;
    const voices = window.speechSynthesis.getVoices();
    const v =
      voices.find((x) => /^en-US/i.test(x.lang) && /female|samantha|zira|aria|jenny/i.test(x.name)) ||
      voices.find((x) => /^en/i.test(x.lang));
    if (v) u.voice = v;
    window.speechSynthesis.speak(u);
  } catch (_) {
    toast('Не удалось озвучить фразу.');
  }
}
if ('speechSynthesis' in window && typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
  window.speechSynthesis.onvoiceschanged = () => { /* warm up voices */ };
}

/* ============================================================
   Boot & global bindings
   ============================================================ */

function bindEvents() {
  $('#avatar-picker').addEventListener('click', (e) => {
    const b = e.target.closest('[data-avatar]');
    if (!b) return;
    app.formState.avatar = b.dataset.avatar;
    paintForm();
  });
  $('#level-picker').addEventListener('click', (e) => {
    const b = e.target.closest('[data-level]');
    if (!b) return;
    app.formState.level = b.dataset.level;
    paintForm();
  });
  $('#interest-picker').addEventListener('click', (e) => {
    const b = e.target.closest('[data-interest]');
    if (!b) return;
    const t = b.dataset.interest;
    const list = app.formState.interests;
    if (list.includes(t)) app.formState.interests = list.filter((x) => x !== t);
    else app.formState.interests = [...list, t];
    paintForm();
  });
  $('#name-input').addEventListener('input', (e) => {
    app.formState.name = e.target.value;
  });
  $('#profile-form').addEventListener('submit', onAuthSubmit);
  $('#btn-join-existing').addEventListener('click', () => {
    setAuthMode(app.authMode === 'join' ? 'create' : 'join');
    if (app.authMode === 'join') {
      const ci = $('#code-input');
      if (ci) setTimeout(() => ci.focus(), 20);
    }
  });
  $('#code-input').addEventListener('input', (e) => {
    e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  });
  $('#btn-copy-link').addEventListener('click', copyLink);
  $('#btn-home').addEventListener('click', goToTaskSelect);
  $('#btn-leave').addEventListener('click', leaveToHome);
  $('#chat-form').addEventListener('submit', onChatSubmit);
  $('#btn-mic').addEventListener('click', toggleMic);
  $('#stage-content').addEventListener('click', onStageClick);
  $('#stage-content').addEventListener('submit', onStageSubmit);
  $('#stage-content').addEventListener('change', onStageChange);
}

function boot() {
  buildLandingPickers();
  setAuthMode('create');
  const saved = loadLastProfile();
  app.formState = saved && typeof saved === 'object'
    ? {
        name: saved.name || '',
        level: LEVELS.includes(saved.level) ? saved.level : 'A2',
        interests: Array.isArray(saved.interests) && saved.interests.length ? saved.interests.filter((t) => TOPICS.some((x) => x.id === t)) : ['gaming', 'movies', 'music'],
        avatar: AVATARS.includes(saved.avatar) ? saved.avatar : '🎮'
      }
    : { name: '', level: 'A2', interests: ['gaming', 'movies', 'music'], avatar: '🎮' };
  if (!app.formState.interests.length) app.formState.interests = ['gaming', 'movies', 'music'];
  paintForm();
  bindEvents();

  const params = new URLSearchParams(location.search);
  const code = (params.get('room') || '').trim().toUpperCase();
  if (code) {
    $('#code-input').value = code;
    const ident = loadIdentity(code);
    if (ident && ident.pid && ident.profile) {
      tryAutoJoin(code, ident);
    } else {
      setAuthMode('join');
      $('#auth-title').textContent = 'Присоединиться к другу';
      $('#auth-sub').textContent = 'Тебя пригласили в комнату. Настрой профиль и присоединяйся.';
    }
  }
}

boot();
