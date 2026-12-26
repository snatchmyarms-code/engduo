'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const zlib = require('node:zlib');
const C = require('./content.js');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const LEVELS = ['A1', 'A2', 'B1', 'B2'];
const TOPICS = ['gaming', 'movies', 'music', 'general'];
const AVATARS = ['🎮', '🎬', '🎵', '🦊', '🐼', '🚀', '👾', '🐸', '🎧', '⚡', '🌟', '🍕'];
const MODE_TITLES = { quiz: 'Викторина', word: 'Объясни и угадай', story: 'Цепочка историй', talk: 'Разговор', learn: 'Учебная часть' };
// Rounds each game plays unless the room changes them in the lobby (1..20).
// Talk counts messages/replicas: a real dialogue needs at least an opening
// message and a reply, so its minimum is 2.
const ROUND_DEFAULTS = { quiz: 8, word: 4, story: 6, talk: 8, learn: 8 };
const ROUND_MIN = 1;
const ROUND_MAX = 20;
const ROUND_MIN_BY_MODE = { talk: 2 };
const ROUND_MAX_BY_MODE = { learn: 12 };
const minRoundsFor = (mode) => ROUND_MIN_BY_MODE[mode] || ROUND_MIN;
const maxRoundsFor = (mode) => ROUND_MAX_BY_MODE[mode] || ROUND_MAX;
// Only timed modes keep a deadline. Talk Time and the learning section are
// deliberately untimed: players often talk in Discord at their own pace.
const T = process.env.ENGDUO_FAST
  ? { quiz: 3000, quizReveal: 1000, word: 4000, wordReveal: 1000, story: 4000 }
  : { quiz: 20000, quizReveal: 3500, word: 75000, wordReveal: 3000, story: 90000 };

// Assign stable ids to content items.
for (const b of ['A2', 'B2']) {
  C.quizzes[b] = C.quizzes[b].map((q, i) => ({ ...q, id: `q-${b}-${i}` }));
  C.words[b] = C.words[b].map((w, i) => ({ ...w, id: `w-${b}-${i}` }));
  C.stories[b] = C.stories[b].map((s, i) => ({ ...s, id: `s-${b}-${i}` }));
}

// ---------------------------------------------------------------------------
// Rooms
// ---------------------------------------------------------------------------

/** @type {Map<string, any>} */
const rooms = new Map();
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const uid = (n = 8) => crypto.randomBytes(n).toString('hex');
const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const now = () => Date.now();
const ok = (data) => ({ ok: true, ...(data || {}) });
const err = (error) => ({ ok: false, error });

function makeCode() {
  for (let attempt = 0; attempt < 50; attempt++) {
    let code = '';
    for (let i = 0; i < 4; i++) code += CODE_ALPHABET[crypto.randomInt(CODE_ALPHABET.length)];
    if (!rooms.has(code)) return code;
  }
  return uid(3).toUpperCase();
}

function createRoom() {
  const room = {
    code: makeCode(),
    createdAt: now(),
    lastActivity: now(),
    hostId: null,
    order: [],
    players: {},
    clients: {}, // pid -> Set<res>
    chat: [],
    voices: new Map(), // msgId -> { mime, data(base64) }
    settings: { ...ROUND_DEFAULTS }, // mode -> number of rounds (shared by both players)
    game: null,
    msgSeq: 0
  };
  rooms.set(room.code, room);
  return room;
}

function currentOrder(room) {
  return room.order.filter((id) => room.players[id]);
}

function roomTopics(room) {
  const set = new Set();
  for (const p of Object.values(room.players)) {
    for (const t of p.interests || []) if (TOPICS.includes(t)) set.add(t);
  }
  if (!set.has('general')) set.add('general'); // always allow general as fallback pool
  return [...set];
}

function sys(room, text) {
  pushChat(room, { id: uid(), from: 'system', kind: 'system', text, ts: now() });
}

function pushChat(room, msg) {
  room.chat.push(msg);
  if (room.chat.length > 160) room.chat.splice(0, room.chat.length - 160);
}

// ---------------------------------------------------------------------------
// State broadcasting (SSE)
// ---------------------------------------------------------------------------

function sseSend(res, event, data) {
  try {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  } catch (_) {
    /* connection closing */
  }
}

function broadcast(room) {
  const pids = Object.keys(room.clients);
  if (!pids.length) return;
  for (const pid of pids) {
    const set = room.clients[pid];
    if (!set || !set.size) continue;
    const state = buildState(room, pid);
    for (const res of set) sseSend(res, 'state', state);
  }
}

function buildState(room, viewerId) {
  return {
    code: room.code,
    serverTime: now(),
    hostId: room.hostId,
    players: room.order
      .map((id) => room.players[id])
      .filter(Boolean)
      .map((p) => ({
        id: p.id,
        name: p.name,
        level: p.level,
        interests: p.interests,
        avatar: p.avatar,
        score: p.score,
        online: p.online,
        isHost: p.id === room.hostId,
        isMe: p.id === viewerId
      })),
    chat: room.chat,
    settings: { ...room.settings },
    game: room.game ? buildGameView(room, viewerId) : null
  };
}

function publicQuestion(q) {
  const { answer, explain, ...rest } = q;
  return rest;
}

function buildGameView(room, viewerId) {
  const g = room.game;
  const base = {
    mode: g.mode,
    title: MODE_TITLES[g.mode],
    phase: g.phase,
    round: g.index + 1,
    total: g.rounds,
    active: g.active,
    scores: { ...g.scores },
    deadline: g.deadline || null,
    serverTime: now(),
    winner: g.winner || null
  };

  if (g.mode === 'quiz') {
    base.question = { topic: g.q.topic, level: g.q.level, text: g.q.text, options: g.q.options };
    base.phase = g.phase;
    if (g.phase === 'reveal' || g.phase === 'finished') {
      base.answer = g.q.answer;
      base.explain = g.q.explain;
      base.answered = g.answered;
    }
  } else if (g.mode === 'word') {
    base.describer = g.describer;
    base.guesser = g.guesser;
    const showWord = g.phase === 'reveal' || g.phase === 'finished' || viewerId === g.describer;
    base.word = showWord ? g.word : null;
    base.result = g.result || null;
  } else if (g.mode === 'story') {
    base.prompt = g.prompt;
    base.lines = g.lines;
    base.requiredWord = g.requiredWord;
    base.minWords = g.minWords;
    base.bonusWords = g.bonusWords;
    base.minSentences = g.minSentences;
  } else if (g.mode === 'talk') {
    base.prompt = g.prompt;
    base.answers = g.answers;
    base.minWords = g.minWords;
    base.bonusWords = g.bonusWords;
    base.minSentences = g.minSentences;
    base.requiresQuestion = g.requiresQuestion;
    base.scenario = g.scenario
      ? {
          id: g.scenario.id,
          topic: g.scenario.topic,
          title: g.scenario.title,
          titleRu: g.scenario.titleRu,
          setup: g.scenario.setup,
          setupRu: g.scenario.setupRu,
          vocab: g.scenario.vocab
        }
      : null;
  } else if (g.mode === 'learn') {
    const order = currentOrder(room);
    const me = room.players[viewerId];
    const level = me && C.lessons[me.level] ? me.level : 'A2';
    const bank = g.tests && g.tests[viewerId] ? g.tests[viewerId] : [];
    const progress = g.progress[viewerId] || 0;
    const done = !!(g.done && g.done[viewerId]);
    const fb = g.feedback && g.feedback[viewerId];
    const current = g.phase === 'test' && !done ? bank[progress] : null;
    base.round = g.phase === 'test' ? Math.min(progress + 1, g.rounds) : 1;
    base.lesson = C.lessons[level];
    base.lessonLevel = level;
    base.learn = {
      ready: !!(g.ready && g.ready[viewerId]),
      status: order.map((id) => ({
        id,
        name: room.players[id].name,
        level: room.players[id].level,
        isMe: id === viewerId,
        ready: !!(g.ready && g.ready[id]),
        done: !!(g.done && g.done[id]),
        progress: g.progress[id] || 0,
        score: g.scores[id] || 0
      })),
      test: {
        total: g.rounds,
        index: progress,
        finished: done,
        current: current ? publicQuestion(current) : null,
        feedback: fb
          ? { chosen: fb.chosen, correct: fb.correct, answer: fb.answer, explain: fb.explain, points: fb.points, q: fb.q }
          : null,
        score: g.scores[viewerId] || 0
      },
      review:
        g.phase === 'finished' && g.tests && g.tests[viewerId]
          ? g.tests[viewerId].map((item, i) => ({
              tense: item.tense,
              q: item.q,
              options: item.options,
              correct: item.answer,
              explain: item.explain,
              chosen: g.review && g.review[viewerId] && g.review[viewerId][i] ? g.review[viewerId][i].chosen : null
            }))
          : []
    };
  }
  return base;
}

// ---------------------------------------------------------------------------
// Content picking
// ---------------------------------------------------------------------------

// Each round, shuffle the answer options and remap the correct index so the
// right answer isn't always in the same place (content stores it first).
function withShuffledOptions(q) {
  const order = q.options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
}

function pickItem(list, topics, used) {
  const fresh = (x) => !used.has(x.id);
  const preferred = list.filter((x) => topics.includes(x.topic) && fresh(x));
  if (preferred.length) return rand(preferred);
  const anyFresh = list.filter(fresh);
  if (anyFresh.length) return rand(anyFresh);
  return rand(list);
}

function pickRequiredWord(room, pid, used) {
  const list = C.requiredWords[C.bucket(room.players[pid].level)];
  const fresh = list.filter((w) => !used.has(w));
  const word = fresh.length ? rand(fresh) : rand(list);
  used.add(word);
  return word;
}

function zero(order) {
  return Object.fromEntries(order.map((id) => [id, 0]));
}

function award(room, pid, pts) {
  if (!pts || !room.players[pid]) return;
  room.players[pid].score += pts;
  room.game.scores[pid] += pts;
}

function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/\u0451/g, 'е')
    .replace(/[^a-zа-я0-9]+/g, ' ')
    .trim();
}

function containsPhrase(textNorm, phraseNorm) {
  if (!textNorm || !phraseNorm) return false;
  return ` ${textNorm} `.includes(` ${phraseNorm} `);
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasRequiredWord(text, required) {
  const re = new RegExp(`(^|[^a-z])${escapeRegExp(required.toLowerCase())}([a-z]*)?($|[^a-z])`, 'i');
  return re.test(text);
}

function countSentences(text) {
  return String(text || '')
    .split(/[.!?]+/)
    .map((part) => part.trim())
    .filter(Boolean).length;
}

function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// How much each level must write. These requirements are the main difficulty
// difference between A2/B1 and B2: B2 writers have to produce complex,
// multi-sentence answers and use a wider vocabulary.
function storyRulesFor(level) {
  switch (level) {
    case 'A1':
      return { minWords: 6, bonusWords: 10, minSentences: 1 };
    case 'A2':
      return { minWords: 8, bonusWords: 14, minSentences: 1 };
    case 'B1':
      return { minWords: 14, bonusWords: 24, minSentences: 2 };
    case 'B2':
      return { minWords: 18, bonusWords: 30, minSentences: 2 };
    default:
      return { minWords: 8, bonusWords: 14, minSentences: 1 };
  }
}

// Talk rules live in content.js (talkLevels). Each level has its own minimum
// length, sentence count and task wording, so the pair can mix A1 with B2.
function talkLevelRules(level) {
  return C.talkLevels[level] || C.talkLevels.A2;
}

// ---------------------------------------------------------------------------
// Game start / turns
// ---------------------------------------------------------------------------

function canStart(room) {
  const ids = currentOrder(room);
  if (ids.length < 2) return 'Нужно два игрока. Позови друга по ссылке!';
  if (ids.some((id) => !room.players[id].online)) return 'Второй игрок сейчас не в сети.';
  return null;
}

function startGame(room, pid, mode) {
  if (!MODE_TITLES[mode]) return err('Неизвестная игра.');
  if (room.game && room.game.phase !== 'finished') return err('Игра уже идёт.');
  const problem = canStart(room);
  if (problem) return err(problem);
  for (const p of Object.values(room.players)) p.streak = 0;
  const rounds = room.settings[mode];
  room.game = null;
  const unit = mode === 'talk' ? 'реплик' : mode === 'learn' ? 'вопросов' : 'раундов';
  sys(room, `${room.players[pid].name} запускает игру «${MODE_TITLES[mode]}» (${unit}: ${rounds})`);
  if (mode === 'quiz') startQuiz(room, rounds);
  else if (mode === 'word') startWord(room, rounds);
  else if (mode === 'story') startStory(room, rounds);
  else if (mode === 'talk') startTalk(room, rounds);
  else if (mode === 'learn') startLearn(room, rounds);
  return ok();
}

function finishGame(room) {
  const g = room.game;
  if (!g) return;
  g.phase = 'finished';
  g.active = null;
  g.deadline = null;
  const values = Object.values(g.scores);
  const max = Math.max(...values);
  const winners = currentOrder(room).filter((id) => g.scores[id] === max);
  g.winner = winners.length === 1 ? winners[0] : 'draw';
  const scoreLine = currentOrder(room).map((id) => `${room.players[id].name}: ${g.scores[id]}`).join(' · ');
  sys(
    room,
    g.winner === 'draw'
      ? `Игра «${MODE_TITLES[g.mode]}» завершена — ничья! (${scoreLine})`
      : `Игра «${MODE_TITLES[g.mode]}» завершена — побеждает ${room.players[g.winner].name}! (${scoreLine})`
  );
  broadcast(room);
}

// ----- Quiz -----------------------------------------------------------------

function startQuiz(room, rounds) {
  const order = currentOrder(room);
  room.game = {
    mode: 'quiz',
    rounds,
    index: 0,
    order,
    active: order[0],
    phase: 'question',
    scores: zero(order),
    used: new Set(),
    q: null,
    answered: null,
    deadline: 0,
    revealUntil: 0,
    winner: null
  };
  nextQuizQuestion(room, true);
}

function nextQuizQuestion(room, first) {
  const g = room.game;
  if (!first) g.index++;
  if (g.index >= g.rounds) return finishGame(room);
  g.active = g.order[g.index % g.order.length];
  const p = room.players[g.active];
  const list = C.quizzes[C.bucket(p.level)];
  const q = pickItem(list, roomTopics(room), g.used);
  g.used.add(q.id);
  g.q = { ...withShuffledOptions(q), level: p.level };
  g.answered = null;
  g.phase = 'question';
  g.deadline = now() + T.quiz;
  g.revealUntil = 0;
  broadcast(room);
}

function quizAnswer(room, pid, option) {
  const g = room.game;
  if (!g || g.mode !== 'quiz') return err('Сейчас не идёт викторина.');
  if (g.phase !== 'question') return err('Сейчас нельзя ответить.');
  if (pid !== g.active) return err('Сейчас отвечает другой игрок — подожди своей очереди.');
  if (now() > g.deadline) return err('Время вышло.');
  const idx = Number(option);
  if (!Number.isInteger(idx) || idx < 0 || idx >= g.q.options.length) return err('Некорректный ответ.');
  const correct = idx === g.q.answer;
  const p = room.players[pid];
  let pts = 0;
  if (correct) {
    p.streak = (p.streak || 0) + 1;
    pts = 10 + Math.min((p.streak - 1) * 2, 6);
    award(room, pid, pts);
  } else {
    p.streak = 0;
  }
  g.answered = { pid, option: idx, correct, points: pts };
  g.phase = 'reveal';
  g.revealUntil = now() + T.quizReveal;
  g.deadline = g.revealUntil;
  broadcast(room);
  return ok();
}

function timeoutQuiz(room) {
  const g = room.game;
  const p = room.players[g.active];
  if (p) p.streak = 0;
  g.answered = { pid: g.active, option: null, correct: false, points: 0, timedOut: true };
  g.phase = 'reveal';
  g.revealUntil = now() + T.quizReveal;
  g.deadline = g.revealUntil;
  broadcast(room);
}

// ----- Word duel -------------------------------------------------------------

function startWord(room, rounds) {
  const order = currentOrder(room);
  room.game = {
    mode: 'word',
    rounds,
    index: 0,
    order,
    active: order[0],
    phase: 'describe',
    scores: zero(order),
    used: new Set(),
    describer: order[0],
    guesser: order[1],
    word: null,
    result: null,
    deadline: 0,
    revealUntil: 0,
    winner: null
  };
  nextWordRound(room, true);
}

function nextWordRound(room, first) {
  const g = room.game;
  if (!first) g.index++;
  if (g.index >= g.rounds) return finishGame(room);
  g.describer = g.order[g.index % g.order.length];
  g.guesser = g.order[(g.index + 1) % g.order.length];
  g.active = g.describer;
  const p = room.players[g.describer];
  const list = C.words[C.bucket(p.level)];
  const w = pickItem(list, roomTopics(room), g.used);
  g.used.add(w.id);
  g.word = { ...w, level: p.level };
  g.result = null;
  g.phase = 'describe';
  g.deadline = now() + T.word;
  g.revealUntil = 0;
  broadcast(room);
}

function wordReveal(room, result) {
  const g = room.game;
  g.result = result;
  g.phase = 'reveal';
  g.revealUntil = now() + T.wordReveal;
  g.deadline = g.revealUntil;
  broadcast(room);
}

function wordGuess(room, pid, guess) {
  const g = room.game;
  if (!g || g.mode !== 'word') return err('Сейчас не идёт игра «Объясни и угадай».');
  if (g.phase !== 'describe') return err('Сейчас нельзя угадывать.');
  if (pid !== g.guesser) return err('Угадывает тот, кто не объясняет слово.');
  if (now() > g.deadline) return err('Время вышло.');
  const guessNorm = normalize(guess);
  if (!guessNorm) return err('Напиши вариант ответа.');
  const variants = [g.word.word, ...String(g.word.ru).split(',')].map(normalize).filter(Boolean);
  const hit = variants.some((v) => containsPhrase(guessNorm, v));
  if (!hit) return err('Не угадал — попробуй ещё раз!');
  award(room, g.describer, 10);
  award(room, g.guesser, 10);
  wordReveal(room, { solved: true, word: g.word, points: { describer: 10, guesser: 10 } });
  return ok();
}

function skipWord(room, pid) {
  const g = room.game;
  if (!g || g.mode !== 'word') return err('Сейчас не идёт игра «Объясни и угадай».');
  if (g.phase !== 'describe') return err('Сейчас нельзя пропустить.');
  if (pid !== g.describer) return err('Пропустить слово может только тот, кто объясняет.');
  wordReveal(room, { solved: false, skipped: true, word: g.word, points: { describer: 0, guesser: 0 } });
  return ok();
}

function timeoutWord(room) {
  const g = room.game;
  wordReveal(room, { solved: false, timedOut: true, word: g.word, points: { describer: 0, guesser: 0 } });
}

// ----- Story chain -----------------------------------------------------------

function startStory(room, rounds) {
  const order = currentOrder(room);
  const used = new Set();
  // The shared story uses the bank of the strongest player in the room, so a
  // B2 player never gets the same simple A2 premises. Each player's own turn
  // still has requirements matched to their exact level.
  const strongest = order
    .map((id) => room.players[id].level)
    .sort((a, b) => LEVELS.indexOf(b) - LEVELS.indexOf(a))[0];
  const bank = C.bucket(strongest);
  const chosen = pickItem(C.stories[bank], roomTopics(room), new Set());
  const prompt = { ...chosen, level: strongest };
  const rules = storyRulesFor(room.players[order[0]].level);
  room.game = {
    mode: 'story',
    rounds,
    index: 0,
    order,
    active: order[0],
    phase: 'writing',
    scores: zero(order),
    used,
    lines: [],
    prompt,
    requiredWord: pickRequiredWord(room, order[0], used),
    minWords: rules.minWords,
    bonusWords: rules.bonusWords,
    minSentences: rules.minSentences,
    deadline: now() + T.story,
    winner: null
  };
  broadcast(room);
}

function advanceStory(room, line, pointsForPid) {
  const g = room.game;
  if (line) g.lines.push(line);
  if (pointsForPid) award(room, pointsForPid.pid, pointsForPid.points);
  g.index++;
  if (g.index >= g.rounds) return finishGame(room);
  g.active = g.order[g.index % g.order.length];
  g.requiredWord = pickRequiredWord(room, g.active, g.used);
  const rules = storyRulesFor(room.players[g.active].level);
  g.minWords = rules.minWords;
  g.bonusWords = rules.bonusWords;
  g.minSentences = rules.minSentences;
  g.deadline = now() + T.story;
  broadcast(room);
}

function storySubmit(room, pid, text) {
  const g = room.game;
  if (!g || g.mode !== 'story') return err('Сейчас не идёт «Цепочка историй».');
  if (g.phase !== 'writing') return err('История уже завершена.');
  if (pid !== g.active) return err('Сейчас ход другого игрока.');
  if (now() > g.deadline) return err('Время вышло.');
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return err('Напиши продолжение истории на английском.');
  if (clean.length > 500) return err('Слишком длинный ответ (максимум 500 символов).');
  const wordsArr = clean.split(' ').filter(Boolean);
  if (wordsArr.length < g.minWords) {
    return err(`Слишком коротко — для твоего уровня нужно хотя бы ${g.minWords} ${wordsRu(g.minWords)}.`);
  }
  if (countSentences(clean) < g.minSentences) {
    return err(`Нужно минимум ${g.minSentences} ${sentencesRu(g.minSentences)} — раздели их точками.`);
  }
  if (!hasRequiredWord(clean, g.requiredWord)) return err(`Не забудь вставить слово «${g.requiredWord}».`);
  const points = 10 + (wordsArr.length >= g.bonusWords ? 2 : 0);
  advanceStory(room, { pid, name: room.players[pid].name, text: clean, ts: now() }, { pid, points });
  return ok();
}

function timeoutStory(room) {
  const g = room.game;
  const p = room.players[g.active];
  advanceStory(room, { pid: g.active, name: p.name, text: '', skipped: true, ts: now() }, null);
}

// ----- Learning section ------------------------------------------------------
// Both players study their own level's 12-tense guide without a timer, mark
// themselves ready, and then take an untimed test at their own pace. Test
// questions are private: each viewer only receives their own current question.

function buildLearnTest(level, rounds) {
  const bank = C.lessonTests[level] || C.lessonTests.A2;
  return shuffle(bank)
    .slice(0, Math.min(rounds, bank.length))
    .map((q) => withShuffledOptions(q));
}

function startLearn(room, rounds) {
  const order = currentOrder(room);
  const tests = {};
  const review = {};
  for (const id of order) {
    tests[id] = buildLearnTest(room.players[id].level, rounds);
    review[id] = new Array(rounds).fill(null);
  }
  room.game = {
    mode: 'learn',
    rounds,
    index: 0,
    order,
    active: null,
    phase: 'study',
    scores: zero(order),
    ready: Object.fromEntries(order.map((id) => [id, false])),
    progress: zero(order),
    done: Object.fromEntries(order.map((id) => [id, false])),
    tests,
    feedback: {},
    review,
    deadline: 0,
    winner: null
  };
  broadcast(room);
}

function learnReady(room, pid) {
  const g = room.game;
  if (!g || g.mode !== 'learn') return err('Сейчас не идёт учебная часть.');
  if (g.phase !== 'study') return err('Тест уже начался.');
  if (g.ready[pid]) return ok();
  g.ready[pid] = true;
  if (g.order.every((id) => g.ready[id])) {
    g.phase = 'test';
    g.active = null;
    g.index = 0;
    for (const id of g.order) {
      g.progress[id] = 0;
      g.done[id] = false;
    }
    g.feedback = {};
    sys(room, 'Оба игрока изучили теорию — начинаем небольшой тест!');
  }
  broadcast(room);
  return ok();
}

function learnAnswer(room, pid, option) {
  const g = room.game;
  if (!g || g.mode !== 'learn') return err('Сейчас не идёт учебная часть.');
  if (g.phase !== 'test') return err('Сначала изучи теорию и нажми «Готов к тесту».');
  if (g.done[pid]) return err('Ты уже прошёл тест — ждём партнёра.');
  if (g.feedback[pid]) return err('Сначала нажми «Следующий вопрос».');
  const q = g.tests[pid] && g.tests[pid][g.progress[pid]];
  if (!q) return err('Вопрос не найден — попробуй перезагрузить страницу.');
  const idx = Number(option);
  if (!Number.isInteger(idx) || idx < 0 || idx >= q.options.length) return err('Некорректный ответ.');
  const correct = idx === q.answer;
  const points = correct ? 10 : 0;
  if (points) award(room, pid, points);
  g.feedback[pid] = {
    chosen: idx,
    correct,
    answer: q.answer,
    explain: q.explain,
    points,
    q: q.q
  };
  g.review[pid][g.progress[pid]] = { chosen: idx, correct };
  broadcast(room);
  return ok({ correct, points });
}

function learnNext(room, pid) {
  const g = room.game;
  if (!g || g.mode !== 'learn') return err('Сейчас не идёт учебная часть.');
  if (g.phase !== 'test') return err('Сейчас нельзя перейти дальше.');
  if (!g.feedback[pid]) return err('Сначала ответь на вопрос.');
  delete g.feedback[pid];
  g.progress[pid]++;
  if (g.progress[pid] >= g.rounds) {
    g.progress[pid] = g.rounds;
    g.done[pid] = true;
    sys(room, `${room.players[pid].name} завершил(а) тест.`);
  }
  if (g.order.every((id) => g.done[id])) {
    finishGame(room);
    return ok();
  }
  broadcast(room);
  return ok();
}

// ----- Talk Time -------------------------------------------------------------
// A text-first dialogue: the pair shares one scenario, the opening message
// starts it, every reply reacts to the partner and asks a follow-up question,
// and the last message wraps it up. Level-specific rules and phrase hints keep
// mixed-level pairs fair. No microphone or timer is needed.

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

const TALK_MIDDLE_MOVES = ['respond', 'example', 'opinion', 'challenge', 'connect', 'reflect'];

function pickDialogueScenario(room) {
  // Prefer the topics the players actually picked; "general" is only a
  // fallback here, unlike the other content pools where it is always added.
  const chosen = new Set();
  for (const p of Object.values(room.players)) {
    for (const t of p.interests || []) if (TOPICS.includes(t)) chosen.add(t);
  }
  const preferred = C.dialogueScenarios.filter((s) => chosen.has(s.topic));
  if (preferred.length) return rand(preferred);
  const general = C.dialogueScenarios.filter((s) => s.topic === 'general');
  return rand(general.length ? general : C.dialogueScenarios);
}

function talkMoveId(index, total) {
  if (index === 0) return 'start';
  if (index === total - 1) return 'close';
  return TALK_MIDDLE_MOVES[(index - 1) % TALK_MIDDLE_MOVES.length];
}

function startTalk(room, rounds) {
  const order = currentOrder(room);
  room.game = {
    mode: 'talk',
    rounds,
    index: 0,
    order,
    active: order[0],
    phase: 'answering',
    scores: zero(order),
    scenario: pickDialogueScenario(room),
    answers: [],
    prompt: null,
    minWords: 0,
    bonusWords: 0,
    minSentences: 0,
    requiresQuestion: false,
    deadline: 0,
    winner: null
  };
  nextTalkPrompt(room, true);
}

function nextTalkPrompt(room, first) {
  const g = room.game;
  if (!first) g.index++;
  if (g.index >= g.rounds) return finishGame(room);
  g.active = g.order[g.index % g.order.length];
  const p = room.players[g.active];
  const level = C.talkLevels[p.level] ? p.level : 'A2';
  const rules = talkLevelRules(level);
  const moveId = talkMoveId(g.index, g.rounds);
  const isStart = g.index === 0;
  const isLast = g.index === g.rounds - 1;
  const requiresQuestion = !isLast;
  const move = C.talkMoves[moveId];
  const phrase = C.talkPhrases[level];
  const scenario = g.scenario;
  const last = g.answers.length ? g.answers[g.answers.length - 1] : null;
  const opener = scenario.openers[level] || scenario.openers.A2;

  g.prompt = {
    kind: isStart ? 'start' : isLast ? 'closing' : 'reply',
    scenarioId: scenario.id,
    topic: scenario.topic,
    scenarioTitle: scenario.title,
    scenarioTitleRu: scenario.titleRu,
    setup: scenario.setup,
    setupRu: scenario.setupRu,
    vocab: scenario.vocab,
    level,
    move: { id: moveId, icon: move.icon, title: move.title, en: move.en },
    replyTo: last
      ? {
          pid: last.pid,
          name: last.name,
          level: last.level || null,
          text: last.text
        }
      : null,
    // Starting message shows the scenario opener itself. Every later message
    // shows an English instruction to react to the partner first.
    text: isStart
      ? opener.text
      : `${move.enGoal}${requiresQuestion ? ' Ask a follow-up question.' : ''}`,
    ru: isStart ? opener.ru : '',
    task: `${move.goal} ${isStart ? rules.startTask : isLast ? rules.closeTask : rules.task}`,
    placeholder: isLast ? rules.closePlaceholder : rules.placeholder,
    hints: {
      answers: isStart ? phrase.answers : [],
      reactions: isStart ? [] : phrase.reactions,
      questions: requiresQuestion ? phrase.questions : []
    },
    requiresQuestion
  };
  g.minWords = rules.minWords;
  g.bonusWords = rules.bonusWords;
  g.minSentences = rules.minSentences;
  g.requiresQuestion = requiresQuestion;
  g.phase = 'answering';
  g.deadline = 0; // no timer: the pair talks in Discord at their own pace
  broadcast(room);
}

function advanceTalk(room, entry) {
  const g = room.game;
  if (entry) g.answers.push(entry);
  nextTalkPrompt(room, false);
}

function talkSubmit(room, pid, text) {
  const g = room.game;
  if (!g || g.mode !== 'talk') return err('Сейчас не идёт игра «Разговор».');
  if (g.phase !== 'answering') return err('Сейчас нельзя ответить.');
  if (pid !== g.active) return err('Сейчас отвечает другой игрок — подожди своей очереди.');
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return err('Напиши свою реплику на английском.');
  if (clean.length > 800) return err('Слишком длинная реплика (максимум 800 символов).');
  const words = clean.split(' ').filter(Boolean);
  if (words.length < g.minWords) {
    return err(`Слишком коротко — для твоего уровня нужно хотя бы ${g.minWords} ${wordsRu(g.minWords)}.`);
  }
  if (countSentences(clean) < g.minSentences) {
    return err(`Нужно минимум ${g.minSentences} ${sentencesRu(g.minSentences)} — раздели их точками.`);
  }
  if (g.requiresQuestion && !/\?/.test(clean)) {
    return err('Чтобы диалог продолжался, задай партнёру встречный вопрос — в конце нужно вопросительное предложение со знаком «?».');
  }
  const points = 10 + (words.length >= g.bonusWords ? 2 : 0);
  award(room, pid, points);
  const prompt = g.prompt;
  advanceTalk(room, {
    pid,
    name: room.players[pid].name,
    level: room.players[pid].level,
    prompt: prompt.text,
    promptRu: prompt.ru,
    scenarioId: prompt.scenarioId,
    kind: prompt.kind,
    move: prompt.move.id,
    moveTitle: prompt.move.title,
    moveIcon: prompt.move.icon,
    replyTo: prompt.replyTo
      ? { pid: prompt.replyTo.pid, name: prompt.replyTo.name, text: prompt.replyTo.text }
      : null,
    text: clean,
    words: words.length,
    sentences: countSentences(clean),
    askedQuestion: /\?/.test(clean),
    points,
    ts: now()
  });
  return ok();
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

function leaveRoom(room, pid) {
  const player = room.players[pid];
  if (!player) return;
  const hadGame = !!room.game;
  delete room.players[pid];
  room.order = room.order.filter((id) => id !== pid);
  const set = room.clients[pid];
  if (set) {
    for (const res of set) {
      try { res.end(); } catch (_) {}
    }
    delete room.clients[pid];
  }
  sys(room, hadGame ? `${player.name} покидает комнату — игра остановлена.` : `${player.name} покидает комнату.`);
  if (room.hostId === pid) room.hostId = room.order[0] || null;
  room.game = null;
  if (!room.order.length) {
    rooms.delete(room.code);
    return;
  }
  room.lastActivity = now();
  broadcast(room);
}

function handleAction(room, pid, body) {
  const player = room.players[pid];
  if (!player) return err('Сессия устарела — обнови страницу.');
  room.lastActivity = now();

  switch (body.type) {
    case 'leave':
      leaveRoom(room, pid);
      return ok();
    case 'chat': {
      const text = String(body.text || '').replace(/\s+/g, ' ').trim().slice(0, 600);
      if (!text) return err('Пустое сообщение.');
      pushChat(room, { id: uid(), from: pid, name: player.name, avatar: player.avatar, kind: 'text', text, ts: now() });
      broadcast(room);
      return ok();
    }
    case 'voice': {
      const audio = String(body.audio || '');
      const m = /^data:(audio\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/i.exec(audio);
      if (!m) return err('Некорректная аудиозапись.');
      if (m[2].length > 2_200_000) return err('Слишком длинная запись — до ~15 секунд.');
      const duration = Math.max(0, Math.min(60, Math.round(Number(body.duration) || 0)));
      const id = uid();
      room.voices.set(id, { mime: m[1], data: m[2] });
      while (room.voices.size > 30) {
        const oldest = room.voices.keys().next().value;
        room.voices.delete(oldest);
      }
      pushChat(room, {
        id,
        from: pid,
        name: player.name,
        avatar: player.avatar,
        kind: 'voice',
        audioId: id,
        duration,
        text: '🎤 Голосовое сообщение',
        ts: now()
      });
      broadcast(room);
      return ok();
    }
    case 'startGame':
      return startGame(room, pid, body.mode);
    case 'setRounds': {
      const mode = String(body.mode || '');
      if (!Object.prototype.hasOwnProperty.call(MODE_TITLES, mode)) return err('Неизвестная игра.');
      if (room.game && room.game.phase !== 'finished') {
        return err('Количество раундов можно менять в лобби или после окончания игры.');
      }
      const rounds = Number(body.rounds);
      const min = minRoundsFor(mode);
      const max = maxRoundsFor(mode);
      if (!Number.isInteger(rounds) || rounds < min || rounds > max) {
        const unit = mode === 'talk' ? 'реплик' : mode === 'learn' ? 'вопросов' : 'раундов';
        return err(`Количество ${unit} — целое число от ${min} до ${max}.`);
      }
      room.settings[mode] = rounds;
      broadcast(room);
      return ok({ mode, rounds });
    }
    case 'quizAnswer':
      return quizAnswer(room, pid, body.option);
    case 'wordGuess':
      return wordGuess(room, pid, body.guess);
    case 'skipWord':
      return skipWord(room, pid);
    case 'storySubmit':
      return storySubmit(room, pid, body.text);
    case 'talkSubmit':
      return talkSubmit(room, pid, body.text);
    case 'learnReady':
      return learnReady(room, pid);
    case 'learnAnswer':
      return learnAnswer(room, pid, body.option);
    case 'learnNext':
      return learnNext(room, pid);
    case 'endGame': {
      if (!room.game) return ok();
      const g = room.game;
      const title = MODE_TITLES[g.mode] || 'Игра';
      const wasFinished = g.phase === 'finished';
      room.game = null;
      if (!wasFinished) sys(room, `${player.name} прервал(а) игру «${title}» — возвращаемся к выбору заданий.`);
      broadcast(room);
      return ok();
    }
    default:
      return err('Неизвестное действие.');
  }
}

// ---------------------------------------------------------------------------
// HTTP helpers
// ---------------------------------------------------------------------------

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function readBody(req, limit = 4_000_000) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        reject(new Error('Body too large'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function readJson(req) {
  const raw = await readBody(req);
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch (_) {
    return {};
  }
}

function sanitizeProfile(body) {
  const name = String(body.name || '').replace(/\s+/g, ' ').trim().slice(0, 24);
  if (name.length < 2) return { error: 'Имя должно быть не короче 2 символов.' };
  const level = LEVELS.includes(body.level) ? body.level : 'A2';
  const interests = Array.isArray(body.interests)
    ? [...new Set(body.interests.filter((t) => TOPICS.includes(t)))]
    : [];
  if (!interests.length) return { error: 'Выбери хотя бы одну тему.' };
  let avatar = typeof body.avatar === 'string' ? body.avatar.trim() : '';
  if (!avatar || [...avatar].length > 4) avatar = AVATARS[0];
  return { profile: { name, level, interests, avatar } };
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

const gzipCache = new Map();
const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.json', '.svg']);

function serveStatic(req, res, pathname) {
  let rel = pathname === '/' ? '/index.html' : pathname;
  try {
    rel = decodeURIComponent(rel);
  } catch (_) {
    return sendText(res, 400, 'Bad request');
  }
  const file = path.join(PUBLIC_DIR, rel);
  if (!file.startsWith(PUBLIC_DIR)) return sendText(res, 403, 'Forbidden');
  fs.stat(file, (se, st) => {
    if (se || !st.isFile()) return sendText(res, 404, 'Not found');
    const ext = path.extname(file).toLowerCase();
    const etag = `"${st.size.toString(16)}-${Math.floor(st.mtimeMs).toString(16)}"`;
    const headers = {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'ETag': etag,
      'Vary': 'Accept-Encoding'
    };
    if (req.headers['if-none-match'] === etag) {
      res.writeHead(304, headers);
      return res.end();
    }
    const wantsGzip = COMPRESSIBLE.has(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
    fs.readFile(file, (e, data) => {
      if (e) return sendText(res, 404, 'Not found');
      let body = data;
      if (wantsGzip) {
        const key = `${file}:${st.size}:${Math.floor(st.mtimeMs)}`;
        let gz = gzipCache.get(key);
        if (!gz) {
          gz = zlib.gzipSync(data, { level: 9 });
          if (gzipCache.size > 40) gzipCache.clear();
          gzipCache.set(key, gz);
        }
        if (gz.length < data.length) {
          body = gz;
          headers['Content-Encoding'] = 'gzip';
        }
      }
      headers['Content-Length'] = body.length;
      res.writeHead(200, headers);
      res.end(body);
    });
  });
}

function sendText(res, status, text) {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'Content-Length': Buffer.byteLength(text) });
  res.end(text);
}

// ---------------------------------------------------------------------------
// Request handler
// ---------------------------------------------------------------------------

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const pathname = url.pathname;

    if (req.method === 'POST' && pathname === '/api/join') {
      const body = await readJson(req);
      const check = sanitizeProfile(body);
      if (check.error) return sendJson(res, 400, err(check.error));
      const rawCode = String(body.code || '').trim().toUpperCase();
      const existingPid = String(body.pid || '').trim();

      if (rawCode) {
        const room = rooms.get(rawCode);
        if (!room) return sendJson(res, 404, err('Комната не найдена. Проверь код или создай новую.'));
        if (existingPid && room.players[existingPid]) {
          Object.assign(room.players[existingPid], check.profile);
          room.lastActivity = now();
          broadcast(room);
          return sendJson(res, 200, ok({ code: room.code, pid: existingPid }));
        }
        if (room.order.length >= 2) return sendJson(res, 409, err('В комнате уже два игрока.'));
        const pid = uid(10);
        const p = { id: pid, ...check.profile, score: 0, streak: 0, online: false, joinedAt: now() };
        room.players[pid] = p;
        room.order.push(pid);
        room.lastActivity = now();
        sys(room, `${p.name} присоединяется к комнате`);
        broadcast(room);
        return sendJson(res, 200, ok({ code: room.code, pid }));
      }

      const room = createRoom();
      const pid = uid(10);
      room.hostId = pid;
      const p = { id: pid, ...check.profile, score: 0, streak: 0, online: false, joinedAt: now() };
      room.players[pid] = p;
      room.order.push(pid);
      sys(room, `Комната создана. ${p.name} ждёт друга!`);
      return sendJson(res, 200, ok({ code: room.code, pid }));
    }

    if (req.method === 'POST' && pathname === '/api/action') {
      const body = await readJson(req);
      const room = rooms.get(String(body.room || '').toUpperCase());
      if (!room) return sendJson(res, 404, err('Комната не найдена или сервер перезапускался. Обнови страницу.'));
      const pid = String(body.pid || '');
      if (!room.players[pid]) return sendJson(res, 400, err('Сессия устарела — обнови страницу.'));
      if (body.type === 'updateProfile') {
        const check = sanitizeProfile(body);
        if (check.error) return sendJson(res, 400, err(check.error));
        Object.assign(room.players[pid], check.profile);
        room.lastActivity = now();
        broadcast(room);
        return sendJson(res, 200, ok());
      }
      const result = handleAction(room, pid, body);
      return sendJson(res, result.ok ? 200 : 400, result);
    }

    if (req.method === 'GET' && pathname === '/api/events') {
      const code = String(url.searchParams.get('room') || '').toUpperCase();
      const pid = String(url.searchParams.get('pid') || '');
      const room = rooms.get(code);
      const player = room && room.players[pid];
      if (!room || !player) return sendText(res, 404, 'Room not found');
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no'
      });
      res.write('retry: 2000\n\n');
      if (!room.clients[pid]) room.clients[pid] = new Set();
      room.clients[pid].add(res);
      player.online = true;
      player.lastSeen = now();
      room.lastActivity = now();
      broadcast(room);
      req.on('close', () => {
        const set = room.clients[pid];
        if (set) set.delete(res);
        const remaining = set ? set.size : 0;
        if (!remaining) {
          setTimeout(() => {
            const cur = room.clients[pid];
            if ((!cur || cur.size === 0) && room.players[pid] && room.players[pid].online) {
              room.players[pid].online = false;
              broadcast(room);
            }
          }, 4000);
        }
      });
      return;
    }

    if (req.method === 'GET' && pathname.startsWith('/api/voice/')) {
      const parts = pathname.split('/'); // ['', 'api', 'voice', CODE, ID]
      const room = rooms.get(String(parts[3] || '').toUpperCase());
      const voice = room && room.voices.get(parts[4] || '');
      if (!voice) return sendText(res, 404, 'Not found');
      const buf = Buffer.from(voice.data, 'base64');
      res.writeHead(200, {
        'Content-Type': voice.mime,
        'Content-Length': buf.length,
        'Cache-Control': 'private, max-age=300',
        'Accept-Ranges': 'none'
      });
      res.end(buf);
      return;
    }

    if (req.method === 'GET' && pathname === '/healthz') {
      return sendJson(res, 200, { ok: true, rooms: rooms.size, now: now() });
    }

    if (req.method === 'GET') return serveStatic(req, res, pathname);
    return sendText(res, 405, 'Method not allowed');
  } catch (e) {
    console.error('[engduo] request error:', e);
    if (!res.headersSent) sendJson(res, 500, err('Ошибка сервера. Попробуй ещё раз.'));
    else res.end();
  }
});

// ---------------------------------------------------------------------------
// Ticker, heartbeat, cleanup
// ---------------------------------------------------------------------------

function advanceAfterReveal(room) {
  const g = room.game;
  if (!g) return;
  if (g.mode === 'quiz') nextQuizQuestion(room, false);
  else if (g.mode === 'word') nextWordRound(room, false);
}

setInterval(() => {
  const t = now();
  for (const room of rooms.values()) {
    const g = room.game;
    if (!g || g.phase === 'finished' || !g.deadline) continue;
    room.lastActivity = room.lastActivity || t;
    try {
      if (g.phase === 'reveal') {
        if (g.revealUntil && t >= g.revealUntil) advanceAfterReveal(room);
        continue;
      }
      if (t >= g.deadline) {
        if (g.mode === 'quiz' && g.phase === 'question') timeoutQuiz(room);
        else if (g.mode === 'word' && g.phase === 'describe') timeoutWord(room);
        else if (g.mode === 'story' && g.phase === 'writing') timeoutStory(room);
      }
    } catch (e) {
      console.error('[engduo] ticker error:', e);
    }
  }
}, process.env.ENGDUO_FAST ? 80 : 400);

setInterval(() => {
  for (const room of rooms.values()) {
    for (const set of Object.values(room.clients)) {
      for (const res of set) {
        try {
          res.write(': hb\n\n');
        } catch (_) {
          /* ignore */
        }
      }
    }
  }
}, 20000);

setInterval(() => {
  const t = now();
  for (const [code, room] of rooms.entries()) {
    const connected = Object.values(room.clients).some((s) => s && s.size > 0);
    if (!connected && t - room.lastActivity > 2 * 60 * 60 * 1000) rooms.delete(code);
  }
}, 5 * 60 * 1000);

server.listen(PORT, () => {
  console.log(`[engduo] listening on http://localhost:${PORT} (all interfaces)`);
});
