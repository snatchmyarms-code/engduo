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
const MODE_ICONS = { quiz: '⚡', word: '🕵️', story: '📖', pron: '🎤', talk: '💬' };
const ROUND_DEFAULTS = { quiz: 8, word: 4, story: 6, pron: 4, talk: 6 };
const ROUND_OPTIONS = Array.from({ length: 20 }, (_, i) => i + 1);
const MODE_CARDS = [
  { mode: 'quiz', icon: '⚡', title: 'Викторина', en: 'Quiz Duel', cls: 'violet', desc: 'По очереди отвечаем на вопросы про игры, фильмы и музыку. Вопросы подбираются под уровень каждого.' },
  { mode: 'word', icon: '🕵️', title: 'Объясни и угадай', en: 'Word Duel', cls: 'cyan', desc: 'Один объясняет слово по-английски в чате или голосом, второй угадывает.' },
  { mode: 'story', icon: '📖', title: 'Цепочка историй', en: 'Story Chain', cls: 'amber', desc: 'Придумываем общую историю по одному предложению. В каждом ходе — обязательное слово.' },
  { mode: 'talk', icon: '💬', title: 'Разговор', en: 'Talk Time', cls: 'sky', desc: 'Тема и вопрос под твой уровень: ответь текстом или обсуди вслух в Discord. Микрофон не нужен — ответы остаются в диалоге.' },
  { mode: 'pron', icon: '🎤', title: 'Произношение', en: 'Speak It', cls: 'pink', desc: 'Слушай фразу, повторяй в микрофон и получай оценку.' }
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
  pronStatus: '',
  lastPronRound: '',
  pronInterim: '',
  pronFinal: '',
  recognizing: false,
  recognition: null,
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
  app.pronStatus = '';
  app.lastPronRound = '';
  app.pronInterim = '';
  app.pronFinal = '';
  app.recognizing = false;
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
  if (app.recognition) {
    const rec = app.recognition;
    app.recognition = null;
    app.recognizing = false;
    try { rec.abort(); } catch (_) {}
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
  app.pronStatus = '';
  app.lastPronRound = '';
  app.pronInterim = '';
  app.pronFinal = '';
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
  if (app.recognition && !(s.game && s.game.mode === 'pron' && s.game.phase === 'speaking')) {
    const rec = app.recognition;
    app.recognition = null;
    app.recognizing = false;
    try { rec.abort(); } catch (_) {}
  }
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
  if (g.mode === 'pron' && g.phase === 'speaking') {
    const rk = g.round + '|' + (g.phrase?.text || '');
    if (app.lastPronRound !== rk) {
      app.lastPronRound = rk;
      app.pronStatus = '';
      app.pronInterim = '';
      app.pronFinal = '';
      app.recognizing = false;
    }
  }

  let body = '';
  if (g.mode === 'quiz') body = quizHtml(s, g);
  else if (g.mode === 'word') body = wordHtml(s, g);
  else if (g.mode === 'story') body = storyHtml(s, g);
  else if (g.mode === 'pron') body = pronHtml(s, g);
  else if (g.mode === 'talk') body = talkHtml(s, g);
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
      <p class="muted">${waiting ? 'Друг сейчас не в сети. Пусть откроет ссылку ещё раз — и игры станут доступны.' : 'Отправь другу ссылку или код комнаты. Как только он подключится, откроются пять мини-игр.'}</p>
      <div class="invite-row">
        <code class="invite-link">${esc(link)}</code>
        <button type="button" class="btn btn-primary" data-action="copy-link">📋 Скопировать ссылку</button>
      </div>
      <div class="invite-code">Код комнаты: <b>${esc(s.code)}</b></div>
      ${profileMiniHtml(me)}
    </div>`;
  }
  return `${profileMiniHtml(me)}
    <div class="section-title">Выбери игру <span class="muted-small">вдвоём · вопросы под уровень каждого · число раундов можно менять</span></div>
    <div class="modes-grid">${MODE_CARDS.map((m) => {
      const current = s.settings && Number.isInteger(s.settings[m.mode]) ? s.settings[m.mode] : ROUND_DEFAULTS[m.mode];
      return `<div class="mode-card ${m.cls}">
        <div class="mode-ico">${m.icon}</div>
        <div class="mode-title">${m.title}</div>
        <div class="mode-en">${m.en}</div>
        <p class="mode-desc">${m.desc}</p>
        <div class="mode-foot">
          <button type="button" class="btn btn-primary mode-btn" data-action="start" data-mode="${m.mode}">Играть ➤</button>
          <label class="rounds-setup" title="Сколько раундов играть — настройку видят оба игрока">
            <span>Раундов</span>
            <select class="input select-sm" data-rounds-mode="${m.mode}" aria-label="Количество раундов в игре «${m.title}»">
              ${ROUND_OPTIONS.map((n) => `<option value="${n}" ${n === current ? 'selected' : ''}>${n}</option>`).join('')}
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
  if (g.mode === 'talk') return 90000;
  if (g.mode === 'pron') return g.phase === 'result' ? (g.lastResult && g.lastResult.timedOut ? 8000 : 20000) : 60000;
  return 1000;
}

function gameHeadHtml(g) {
  const dots = Array.from({ length: g.total }, (_, i) => {
    const cls = i < g.round - 1 ? 'done' : i === g.round - 1 ? 'now' : '';
    return `<span class="dot ${cls}"></span>`;
  }).join('');
  const total = timerTotal(g);
  return `<div class="game-head">
    <div class="game-head-left">
      <span class="mode-chip ${g.mode}">${MODE_ICONS[g.mode] || ''} ${esc(g.title)}</span>
      <span class="round-label">Раунд ${g.round} / ${g.total}</span>
      <span class="dots">${dots}</span>
    </div>
    <div class="timer" data-deadline="${g.deadline || 0}" data-total="${total}" data-phase="${esc(g.phase)}">
      <div class="timer-bar"><div class="timer-fill"></div></div>
      <span class="timer-text"></span>
    </div>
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
    : `<div class="story-empty muted">История пока пустая — первый игрок начинает с одного предложения.</div>`;

  let writerArea;
  if (isActive) {
    writerArea = `<form id="story-form" class="story-form" autocomplete="off">
      <textarea id="story-input" class="input textarea" rows="2" maxlength="400" placeholder="Напиши продолжение истории одним предложением на английском…"></textarea>
      <div class="story-form-row">
        <span class="hint-word">Обязательное слово: <b>${esc(g.requiredWord)}</b></span>
        <button type="submit" class="btn btn-primary">Добавить предложение ➤</button>
      </div>
      <div id="story-error" class="form-error hidden"></div>
    </form>`;
  } else {
    writerArea = `<div class="turn-banner">✍️ Сейчас пишет <b>${esc(active?.name || 'друг')}</b>… Следи за историей!</div>`;
  }

  return `<div class="game-card card story-card">
    <div class="story-prompt">
      <div class="topic-chip">${TOPIC_ICONS[prompt.topic] || '🌍'} ${TOPIC_TITLES[prompt.topic] || prompt.topic}</div>
      <p class="prompt-text">${esc(prompt.text)}</p>
      ${prompt.ru ? `<p class="prompt-ru">${esc(prompt.ru)}</p>` : ''}
    </div>
    <div class="story-lines">${linesHtml}</div>
    ${writerArea}
  </div>`;
}

/* ---------- pronunciation ---------- */

function tokenizeLocal(t) {
  return String(t || '').toLowerCase().replace(/[^a-z0-9']+/g, ' ').trim().split(/\s+/).filter(Boolean);
}

function wordDiffHtml(target, transcript) {
  const t = tokenizeLocal(target);
  const s = tokenizeLocal(transcript);
  const n = t.length;
  const m = s.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      dp[i][j] = t[i - 1] === s[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  const tMatch = new Array(n).fill(false);
  const sMatch = new Array(m).fill(false);
  let i = n;
  let j = m;
  while (i > 0 && j > 0) {
    if (t[i - 1] === s[j - 1]) {
      tMatch[i - 1] = true;
      sMatch[j - 1] = true;
      i--;
      j--;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }
  const targetRow = `<div class="diff-row"><span class="diff-tag">Нужно:</span>${t.map((w, k) => `<span class="w ${tMatch[k] ? 'ok' : 'miss'}">${esc(w)}</span>`).join('')}</div>`;
  const saidRow = s.length
    ? `<div class="diff-row"><span class="diff-tag">Сказано:</span>${s.map((w, k) => `<span class="w ${sMatch[k] ? 'ok' : 'extra'}">${esc(w)}</span>`).join('')}</div>`
    : '';
  return targetRow + saidRow;
}

function pronHtml(s, g) {
  const me = meOf(s);
  const active = s.players.find((p) => p.id === g.active);
  const isActive = g.active === me.id;

  if (g.phase === 'result') {
    const r = g.lastResult || {};
    const score = r.score ?? 0;
    const ringColor = score >= 80 ? 'var(--green)' : score >= 50 ? 'var(--amber)' : 'var(--red)';
    return `<div class="game-card card pron-card">
      <div class="q-meta">
        <span class="topic-chip">${TOPIC_ICONS[g.phrase.topic] || '🌍'} ${TOPIC_TITLES[g.phrase.topic] || ''}</span>
        <span class="level-chip">уровень ${esc(g.phrase.level || '')}</span>
      </div>
      <div class="pron-result-head">
        <div class="score-ring" style="--score:${score};--ring:${ringColor}"><span>${score}</span><small>/ 100</small></div>
        <div>
          <div class="pron-said-label">${esc(r.name || 'Игрок')} сказал(а):</div>
          <div class="pron-said">${r.transcript ? `“${esc(r.transcript)}”` : r.timedOut ? '— время вышло —' : '—'}</div>
          <div class="points-line">+${r.points || 0} очков</div>
        </div>
      </div>
      <div class="diff-block">
        <div class="diff-label">Сравнение по словам:</div>
        ${wordDiffHtml(r.target || g.phrase.text, r.transcript || '')}
      </div>
      <div class="btn-row center">
        ${isActive
          ? `<button type="button" class="btn btn-primary" data-action="pronNext">Дальше ➤</button>`
          : `<span class="muted-small">Дальше перейдёт ${esc(active?.name || 'друг')} (или раунд сменится автоматически)…</span>`}
      </div>
    </div>`;
  }

  const supported = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  return `<div class="game-card card pron-card">
    <div class="q-meta">
      <span class="topic-chip">${TOPIC_ICONS[g.phrase.topic] || '🌍'} ${TOPIC_TITLES[g.phrase.topic] || ''}</span>
      <span class="level-chip">уровень ${esc(g.phrase.level || '')}</span>
    </div>
    <div class="phrase-box">
      <div class="phrase-en">${esc(g.phrase.text)}</div>
      ${g.phrase.ru ? `<div class="phrase-ru">${esc(g.phrase.ru)}</div>` : ''}
    </div>
    <div class="pron-controls">
      <button type="button" class="btn btn-secondary btn-lg" data-action="listen" data-text="${esc(g.phrase.text)}">🔊 Послушать</button>
      ${isActive
        ? `<button type="button" class="btn btn-primary btn-lg ${app.recognizing ? 'recording' : ''}" data-action="speak" ${app.recognizing ? 'disabled' : ''}>${app.recognizing ? '🎙 Слушаю…' : '🎤 Сказать'}</button>`
        : ''}
    </div>
    ${isActive
      ? (supported
          ? `<div class="recognize-hint">Нажми «Сказать» и повтори фразу вслух. Браузер распознает речь и оценит совпадение слов.</div>`
          : `<div class="recognize-hint warn">В этом браузере нет распознавания речи. Открой сайт в Chrome или Edge, а пока потренируйся: запиши голосовое в чат 🎤.</div>`)
      : `<div class="turn-banner">⏳ Сейчас говорит <b>${esc(active?.name || 'друг')}</b>… Можешь послушать фразу и помочь.</div>`}
    ${isActive ? `<div id="live-transcript" class="live-transcript ${app.recognizing ? '' : 'hidden'}">${esc(app.pronInterim || '…')}</div>` : ''}
    <div id="pron-status" class="form-error ${app.pronStatus ? '' : 'hidden'}">${esc(app.pronStatus || '')}</div>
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

function talkAnswersHtml(s, answers) {
  return answers.map((a, i) => {
    if (a.skipped) {
      return `<div class="talk-answer">
        ${a.prompt ? `<div class="talk-q"><span class="talk-q-num">${i + 1}</span>${esc(a.prompt)}</div>` : ''}
        <div class="story-line skipped"><span>… ход пропущен (${esc(a.name)})</span></div>
      </div>`;
    }
    return `<div class="talk-answer">
      ${a.prompt ? `<div class="talk-q"><span class="talk-q-num">${i + 1}</span>${esc(a.prompt)}</div>` : ''}
      <div class="story-line">
        <span class="story-author" style="--pcolor:${playerColor(s, a.pid)}">${esc(a.name)}</span>
        <span class="story-text">${esc(a.text)}</span>
        ${a.points ? `<span class="talk-pts">+${a.points}</span>` : ''}
      </div>
    </div>`;
  }).join('');
}

function talkHtml(s, g) {
  const me = meOf(s);
  const active = s.players.find((p) => p.id === g.active);
  const isActive = g.active === me.id;
  const prompt = g.prompt || {};
  const kindLabel = prompt.kind === 'sentence' ? '✍️ Составь предложение' : '❓ Ответь на вопрос';
  const history = g.answers && g.answers.length
    ? talkAnswersHtml(s, g.answers)
    : `<div class="story-empty muted">Здесь появится ваш диалог. Начни разговор первым — партнёр увидит твой ответ.</div>`;
  const hints = (prompt.hints || []).length
    ? `<div class="hint-words"><span class="muted-small">Полезные слова:</span>${prompt.hints.map((h) => `<span class="hint-chip">${esc(h)}</span>`).join('')}</div>`
    : '';
  const minWords = g.minWords || 3;
  const bonusWords = g.bonusWords || 0;
  const rule = `Минимум ${minWords} ${wordsRu(minWords)}` + (bonusWords ? ` · ${bonusWords}+ ${wordsRu(bonusWords)} — бонус +2` : '');

  let writerArea;
  if (isActive) {
    writerArea = `<form id="talk-form" class="story-form" autocomplete="off">
      <textarea id="talk-input" class="input textarea" rows="3" maxlength="600" placeholder="Напиши ответ на английском…"></textarea>
      <div class="story-form-row">
        <span class="hint-word">${rule}</span>
        <button type="submit" class="btn btn-primary">Ответить ➤</button>
      </div>
      <div class="muted-small talk-tip">💬 Можно проговорить ответ вслух в Discord, а сюда написать текстом — микрофон не нужен.</div>
      <div id="talk-error" class="form-error hidden"></div>
    </form>`;
  } else {
    writerArea = `<div class="turn-banner">✍️ Сейчас отвечает <b>${esc(active?.name || 'друг')}</b>… Ответ появится в диалоге, как только он(а) его отправит.</div>`;
  }

  return `<div class="game-card card talk-card">
    <div class="story-prompt talk-prompt">
      <div class="q-meta">
        <span class="topic-chip">${TOPIC_ICONS[prompt.topic] || '🌍'} ${TOPIC_TITLES[prompt.topic] || prompt.topic || ''}</span>
        <span class="level-chip">уровень ${esc(prompt.level || '')}</span>
        <span class="kind-chip">${kindLabel}</span>
      </div>
      <p class="prompt-text">${esc(prompt.text || '')}</p>
      ${prompt.ru ? `<p class="prompt-ru">${esc(prompt.ru)}</p>` : ''}
      <div class="prompt-actions">
        <button type="button" class="btn btn-small btn-secondary" data-action="listen" data-text="${esc(prompt.text || '')}">🔊 Послушать</button>
      </div>
    </div>
    ${hints}
    <div class="story-lines talk-history">${history}</div>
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
    extra = `<div class="final-story talk-final">${talkAnswersHtml(s, g.answers)}</div>`;
  }
  return `<div class="game-card card finish-card">
    <div class="finish-emoji">${winner ? '🏆' : '🤝'}</div>
    <h2>${heading}</h2>
    <p class="muted">Игра «${esc(g.title)}» завершена</p>
    <div class="finish-rows">${rows}</div>
    ${extra}
    <div class="btn-row center">
      <button type="button" class="btn btn-primary" data-action="rematch" data-mode="${g.mode}">🔁 Сыграть ещё</button>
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

  if (action === 'speak') {
    startSpeak();
    return;
  }

  if (action === 'pronNext') {
    btn.disabled = true;
    const res = await sendAction({ type: 'pronNext' });
    if (!res.ok) {
      btn.disabled = false;
      toast(res.error || 'Не удалось перейти дальше.');
    }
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
   Text-to-speech & speech recognition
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

function setPronStatus(msg) {
  app.pronStatus = msg || '';
  const el = $('#pron-status');
  if (el) {
    el.textContent = app.pronStatus;
    el.classList.toggle('hidden', !app.pronStatus);
  }
}

function setPronUI(on) {
  const btn = document.querySelector('[data-action="speak"]');
  if (btn) {
    btn.disabled = !!on;
    btn.classList.toggle('recording', !!on);
    btn.textContent = on ? '🎙 Слушаю…' : '🎤 Сказать';
  }
  const live = $('#live-transcript');
  if (live) {
    live.classList.toggle('hidden', !on);
    if (on) live.textContent = app.pronInterim || '…';
  }
}

async function submitPron(text) {
  const res = await sendAction({ type: 'pronSubmit', transcript: text });
  if (!res.ok) setPronStatus(res.error || 'Не удалось отправить результат. Попробуй ещё раз.');
}

function startSpeak() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    setPronStatus('Этот браузер не умеет распознавать речь. Открой сайт в Chrome или Edge.');
    return;
  }
  if (app.recognizing) return;
  let rec;
  try {
    rec = new SR();
  } catch (_) {
    setPronStatus('Не удалось запустить распознавание. Попробуй ещё раз.');
    return;
  }
  rec.lang = 'en-US';
  rec.interimResults = true;
  rec.maxAlternatives = 1;
  rec.continuous = false;
  app.recognition = rec;
  app.recognizing = true;
  app.pronFinal = '';
  app.pronInterim = '';
  setPronStatus('');
  setPronUI(true);

  rec.onresult = (ev) => {
    let interim = '';
    let finalText = '';
    for (let i = ev.resultIndex; i < ev.results.length; i++) {
      const tr = ev.results[i][0].transcript;
      if (ev.results[i].isFinal) finalText += tr;
      else interim += tr;
    }
    if (finalText) app.pronFinal = (app.pronFinal + ' ' + finalText).trim();
    app.pronInterim = (app.pronFinal + ' ' + interim).trim();
    const live = $('#live-transcript');
    if (live) live.textContent = app.pronInterim || '…';
  };

  rec.onerror = (ev) => {
    if (app.recognition !== rec) return;
    app.recognition = null;
    app.recognizing = false;
    setPronUI(false);
    const map = {
      'not-allowed': 'Нет доступа к микрофону. Разреши его в настройках браузера.',
      'service-not-allowed': 'Браузер запретил распознавание речи.',
      'no-speech': 'Ничего не расслышал — попробуй сказать ещё раз.',
      network: 'Распознавание недоступно в этой сети. Попробуй Chrome/Edge или запиши голосовое в чат.',
      'audio-capture': 'Не найден микрофон.',
      aborted: ''
    };
    const msg = map[ev.error] !== undefined ? map[ev.error] : 'Не удалось распознать речь (' + ev.error + '). Попробуй ещё раз.';
    if (msg) setPronStatus(msg);
  };

  rec.onend = () => {
    if (app.recognition !== rec) return;
    app.recognition = null;
    app.recognizing = false;
    setPronUI(false);
    const text = (app.pronFinal || app.pronInterim || '').trim();
    if (text) submitPron(text);
    else setPronStatus('Ничего не расслышал — попробуй сказать ещё раз.');
  };

  try {
    rec.start();
  } catch (_) {
    app.recognition = null;
    app.recognizing = false;
    setPronUI(false);
    setPronStatus('Не удалось запустить распознавание. Попробуй ещё раз.');
  }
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
