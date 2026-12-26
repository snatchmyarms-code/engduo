'use strict';
// Smoke test: two simulated players exercise every game mode against a running server.
// Usage: ENGDUO_FAST=1 PORT=3100 node server.js   (in one terminal)
//        node test/smoke.js                        (BASE=http://127.0.0.1:3100 by default)

const C = require('../content.js');

const BASE = process.env.BASE || 'http://127.0.0.1:3100';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failures = 0;

function check(cond, label) {
  if (cond) console.log('  ok  -', label);
  else {
    failures++;
    console.error('  FAIL-', label);
  }
}

async function post(path, body) {
  const r = await fetch(BASE + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  let json = null;
  try {
    json = await r.json();
  } catch (_) {}
  return { status: r.status, json };
}

const act = (code, pid, body) => post('/api/action', { room: code, pid, type: body.type, ...body }).then((r) => r.json);

async function connect(code, pid) {
  const res = await fetch(`${BASE}/api/events?room=${code}&pid=${pid}`);
  if (!res.ok) throw new Error('SSE connect failed: ' + res.status);
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  const client = { state: null, events: [], waiters: [], code, pid };
  const handle = (chunk) => {
    let event = 'message';
    let data = '';
    for (const line of chunk.split('\n')) {
      if (line.startsWith('event:')) event = line.slice(6).trim();
      else if (line.startsWith('data:')) data += line.slice(5).trim();
    }
    if (event !== 'state' || !data) return;
    let st;
    try {
      st = JSON.parse(data);
    } catch (_) {
      return;
    }
    client.state = st;
    client.events.push(st);
    for (const w of client.waiters.slice()) {
      let ok = false;
      try {
        ok = w.pred(st);
      } catch (_) {}
      if (ok) {
        client.waiters.splice(client.waiters.indexOf(w), 1);
        clearTimeout(w.timer);
        w.resolve(st);
      }
    }
  };
  (async () => {
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let idx;
        while ((idx = buf.indexOf('\n\n')) >= 0) {
          const chunk = buf.slice(0, idx);
          buf = buf.slice(idx + 2);
          handle(chunk);
        }
      }
    } catch (_) {}
  })();
  client.wait = (pred, timeout = 10000, label = '') =>
    new Promise((resolve, reject) => {
      if (client.state && pred(client.state)) return resolve(client.state);
      const w = { pred, resolve, timer: null };
      w.timer = setTimeout(() => {
        const i = client.waiters.indexOf(w);
        if (i >= 0) client.waiters.splice(i, 1);
        const g = client.state && client.state.game;
        reject(
          new Error(
            `SSE wait timeout ${label}: game=${g ? `${g.mode}/${g.phase}/r${g.round}` : 'null'} state=${JSON.stringify(client.state && client.state.players.map((p) => [p.name, p.online]))}`
          )
        );
      }, timeout);
      client.waiters.push(w);
    });
  return client;
}

async function autoQuiz(c) {
  const done = new Set();
  const deadline = Date.now() + 40000;
  while (Date.now() < deadline) {
    const st = c.state;
    if (st && st.game && st.game.mode === 'quiz') {
      if (st.game.phase === 'finished') return st;
      if (st.game.phase === 'question' && st.game.active === c.pid && !done.has(st.game.round)) {
        done.add(st.game.round);
        const q = st.game.question;
        const bucket = q.level === 'B1' || q.level === 'B2' ? 'B2' : 'A2';
        const item = C.quizzes[bucket].find((x) => x.text === q.text);
        if (!item) throw new Error('question not found in content: ' + q.text);
        // Options are shuffled per round, so locate the correct option by its text.
        const correctText = item.options[item.answer];
        const option = q.options.indexOf(correctText);
        if (option < 0) throw new Error('correct option missing after shuffle: ' + correctText);
        const r = await act(c.code, c.pid, { type: 'quizAnswer', option });
        if (!r.ok) throw new Error('quizAnswer failed: ' + r.error);
      }
    }
    await sleep(25);
  }
  throw new Error(
    'autoQuiz timeout, last game=' +
      JSON.stringify(c.state && c.state.game && { phase: c.state.game.phase, round: c.state.game.round, active: c.state.game.active })
  );
}

async function autoStory(c, turns = 3) {
  const done = new Set();
  const deadline = Date.now() + 40000;
  while (Date.now() < deadline) {
    const st = c.state;
    if (st && st.game && st.game.mode === 'story') {
      if (st.game.phase === 'finished' && done.size >= turns) return st;
      if (st.game.phase === 'writing' && st.game.active === c.pid && !done.has(st.game.round) && done.size < turns) {
        done.add(st.game.round);
        const g = st.game;
        // Satisfy the current player's requirements: B1/B2 need two sentences.
        const text =
          (g.minSentences || 1) >= 2
            ? `We all go to the ${g.requiredWord} and smile together every single night. Then everyone walks home in silence.`
            : `We all go to the ${g.requiredWord} and smile together every single night.`;
        const r = await act(c.code, c.pid, { type: 'storySubmit', text });
        if (!r.ok) throw new Error('storySubmit failed: ' + r.error);
      }
    }
    await sleep(25);
  }
  throw new Error('autoStory timeout, game=' + JSON.stringify(c.state && c.state.game && { phase: c.state.game.phase, round: c.state.game.round }));
}

async function autoLearn(c, { answerCorrectly = true } = {}) {
  const answered = new Set();
  const advanced = new Set();
  const deadline = Date.now() + 40000;
  while (Date.now() < deadline) {
    const st = c.state;
    const g = st && st.game;
    if (g && g.mode === 'learn') {
      if (g.phase === 'finished') return st;
      if (g.phase === 'study') {
        if (!g.learn.ready && !answered.has('ready')) {
          answered.add('ready');
          const r = await act(c.code, c.pid, { type: 'learnReady' });
          if (!r.ok) throw new Error('learnReady failed: ' + r.error);
        }
      } else if (g.phase === 'test') {
        const t = g.learn.test;
        if (!t.finished && t.feedback) {
          const k = 'next:' + t.index;
          if (!advanced.has(k)) {
            advanced.add(k);
            const r = await act(c.code, c.pid, { type: 'learnNext' });
            if (!r.ok) throw new Error('learnNext failed: ' + r.error);
          }
        } else if (!t.finished && t.current) {
          const k = 'answer:' + t.index;
          if (!answered.has(k)) {
            answered.add(k);
            const me = st.players.find((p) => p.isMe);
            const item = (C.lessonTests[me.level] || []).find((x) => x.q === t.current.q);
            if (!item) throw new Error('learn question not found in content: ' + t.current.q);
            const correctText = item.options[item.answer];
            const correctOption = t.current.options.indexOf(correctText);
            if (correctOption < 0) throw new Error('learn correct option missing after shuffle: ' + correctText);
            let option = correctOption;
            if (!answerCorrectly && !answered.has('firstWrong')) {
              answered.add('firstWrong');
              option = (correctOption + 1) % t.current.options.length;
            }
            const r = await act(c.code, c.pid, { type: 'learnAnswer', option });
            if (!r.ok) throw new Error('learnAnswer failed: ' + r.error);
          }
        }
      }
    }
    await sleep(25);
  }
  throw new Error(
    'autoLearn timeout, game=' +
      JSON.stringify(c.state && c.state.game && { phase: c.state.game.phase, learn: c.state.game.learn && c.state.game.learn.test })
  );
}

async function endGame(code, pid) {
  const r = await act(code, pid, { type: 'endGame' });
  if (!r.ok) throw new Error('endGame failed: ' + r.error);
}

async function main() {
  console.log('EngDuo smoke test against', BASE);

  // --- talk content ---
  console.log('\n[talk content]');
  const TALK_LEVELS = ['A1', 'A2', 'B1', 'B2'];
  check(C.dialogueScenarios.length >= 12, '12 shared dialogue scenarios are available');
  check(
    C.dialogueScenarios.every((s) => TALK_LEVELS.every((l) => s.openers[l] && s.openers[l].text && s.openers[l].ru)),
    'every scenario has an opener and translation for A1/A2/B1/B2'
  );
  check(
    TALK_LEVELS.every((l) => C.talkLevels[l] && C.talkLevels[l].startTask && C.talkLevels[l].task && C.talkLevels[l].closeTask),
    'every level has start/reply/closing wording'
  );
  check(
    TALK_LEVELS.every((l) => C.talkPhrases[l].answers.length && C.talkPhrases[l].reactions.length && C.talkPhrases[l].questions.length),
    'every level has answer, reaction and question phrases'
  );

  // --- join ---
  console.log('\n[join]');
  const j1 = await post('/api/join', { name: 'Аня', level: 'A2', interests: ['gaming', 'movies', 'music'], avatar: '🎮' });
  check(j1.json.ok && j1.json.code && j1.json.pid, 'player 1 created a room -> ' + (j1.json.code || j1.json.error));
  const code = j1.json.code;
  const p1 = j1.json.pid;
  const j2 = await post('/api/join', { code, name: 'Боря', level: 'B2', interests: ['gaming', 'movies', 'music'], avatar: '🎬' });
  check(j2.json.ok, 'player 2 joined the room -> ' + (j2.json.error || 'ok'));
  const p2 = j2.json.pid;
  const j3 = await post('/api/join', { code, name: 'Третий', level: 'A2', interests: ['gaming'], avatar: '🦊' });
  check(!j3.json.ok && j3.status === 409, 'third player is rejected (room is full)');

  const c1 = await connect(code, p1);
  const c2 = await connect(code, p2);
  await c1.wait((s) => s.players.length === 2 && s.players.every((p) => p.online), 5000, 'both online');
  await c2.wait((s) => s.players.length === 2 && s.players.every((p) => p.online), 5000, 'both online');
  check(true, 'both players online via SSE');

  // --- chat ---
  console.log('\n[chat]');
  const cr = await act(code, p1, { type: 'chat', text: 'Hello from Anya!' });
  check(cr.ok, 'p1 sent a chat message');
  await c2.wait((s) => s.chat.some((m) => m.kind === 'text' && m.text === 'Hello from Anya!'), 4000, 'chat delivered');
  check(true, 'chat message delivered to p2');

  // --- voice ---
  console.log('\n[voice]');
  const fakeAudio = 'data:audio/webm;base64,' + Buffer.from([26, 69, 223, 163, 1, 2, 3, 4, 5]).toString('base64');
  const vr = await act(code, p1, { type: 'voice', audio: fakeAudio, duration: 2 });
  check(vr.ok, 'p1 sent a voice note');
  const vState = await c2.wait((s) => s.chat.some((m) => m.kind === 'voice'), 4000, 'voice delivered');
  const vMsg = vState.chat.filter((m) => m.kind === 'voice').pop();
  const vres = await fetch(`${BASE}/api/voice/${code}/${vMsg.audioId}`);
  const vbytes = new Uint8Array(await vres.arrayBuffer());
  check(vres.status === 200 && vbytes.length === 9, 'voice note audio served (' + vbytes.length + ' bytes)');

  // --- flexible rounds setting ---
  console.log('\n[rounds setting]');
  let sr = await act(code, p1, { type: 'setRounds', mode: 'talk', rounds: 3 });
  check(sr.ok, 'talk rounds can be set to 3');
  const settingsState = await c2.wait((s) => s.settings && s.settings.talk === 3, 4000, 'settings broadcast');
  check(
    settingsState.settings.quiz === 8 && settingsState.settings.word === 4 && settingsState.settings.story === 6 && settingsState.settings.learn === 8,
    'other modes keep their defaults: ' + JSON.stringify(settingsState.settings)
  );
  sr = await act(code, p1, { type: 'setRounds', mode: 'learn', rounds: 13 });
  check(!sr.ok, 'learning test longer than 12 questions rejected');
  sr = await act(code, p1, { type: 'setRounds', mode: 'learn', rounds: 12 });
  check(sr.ok, 'learning test accepts 12 questions');
  sr = await act(code, p1, { type: 'setRounds', mode: 'learn', rounds: 8 });
  check(sr.ok, 'learning test returns to default 8 questions');
  sr = await act(code, p1, { type: 'setRounds', mode: 'talk', rounds: 0 });
  check(!sr.ok, '0 rounds rejected');
  sr = await act(code, p1, { type: 'setRounds', mode: 'talk', rounds: 1 });
  check(!sr.ok, 'talk needs at least 2 messages to be a dialogue');
  sr = await act(code, p1, { type: 'setRounds', mode: 'talk', rounds: 21 });
  check(!sr.ok, '21 rounds rejected');
  sr = await act(code, p1, { type: 'setRounds', mode: 'talk', rounds: 2.5 });
  check(!sr.ok, 'fractional rounds rejected');
  sr = await act(code, p1, { type: 'setRounds', mode: 'unknown', rounds: 2 });
  check(!sr.ok, 'unknown game rejected');
  sr = await act(code, p2, { type: 'setRounds', mode: 'talk', rounds: 3 });
  check(sr.ok, 'either player can change rounds');
  sr = await act(code, p1, { type: 'startGame', mode: 'quiz' });
  check(sr.ok, 'game starts for the rounds-lock test');
  sr = await act(code, p2, { type: 'setRounds', mode: 'quiz', rounds: 5 });
  check(!sr.ok, 'rounds cannot be changed while a game is running');
  await endGame(code, p1);
  await c1.wait((s) => s.game === null, 3000, 'rounds-lock lobby');

  // --- quiz ---
  console.log('\n[quiz]');
  let r = await act(code, p1, { type: 'startGame', mode: 'quiz' });
  check(r.ok, 'quiz started');
  const q1 = await c1.wait((s) => s.game && s.game.mode === 'quiz' && s.game.phase === 'question', 4000, 'quiz q1');
  check(q1.game.active === p1, 'first turn belongs to host (p1)');
  check(q1.game.question.level === 'A2', 'p1 (A2) gets an A2 question');
  check(q1.game.answer === undefined && q1.game.explain === undefined, 'answer/explain hidden during question');
  r = await act(code, p2, { type: 'quizAnswer', option: 0 });
  check(!r.ok, 'p2 cannot answer on p1 turn');
  const [finQ1, finQ2] = await Promise.all([autoQuiz(c1), autoQuiz(c2)]);
  check(finQ1.game.phase === 'finished' && finQ2.game.phase === 'finished', 'quiz finished after 8 rounds');
  check(finQ1.game.winner === 'draw', 'quiz ended in a draw (equal skill simulation): ' + finQ1.game.winner);
  check(finQ1.game.scores[p1] === 52 && finQ1.game.scores[p2] === 52, `quiz scores 52/52 (streak bonus included): ${JSON.stringify(finQ1.game.scores)}`);
  const p1Reveal = c1.events.find((e) => e.game && e.game.mode === 'quiz' && e.game.phase === 'reveal' && e.game.answered && e.game.answered.correct);
  check(!!p1Reveal && typeof p1Reveal.game.explain === 'string' && typeof p1Reveal.game.answer === 'number', 'reveal shows answer + explanation');
  check(c1.events.some((e) => e.game && e.game.mode === 'quiz' && e.game.question && e.game.question.level === 'B2'), 'p2 (B2) got B2-level questions');
  const answerByRound = new Map();
  for (const e of c1.events) {
    if (e.game && e.game.mode === 'quiz' && typeof e.game.answer === 'number' && e.game.round) answerByRound.set(e.game.round, e.game.answer);
  }
  const answerPositions = [...answerByRound.entries()].filter(([round]) => round <= 8).map(([, a]) => a);
  check(answerPositions.length === 8 && new Set(answerPositions).size > 1, 'quiz answer positions are shuffled: ' + answerPositions.join(','));
  await endGame(code, p1);
  await c1.wait((s) => s.game === null, 3000, 'quiz lobby');

  // --- early end: "back to task selection" from a running game ---
  console.log('\n[early endGame]');
  r = await act(code, p1, { type: 'startGame', mode: 'story' });
  check(r.ok, 'story started for the early-end test');
  await c1.wait((s) => s.game && s.game.mode === 'story' && s.game.phase === 'writing', 4000, 'story writing');
  r = await act(code, p2, { type: 'endGame' });
  check(r.ok, 'game can be stopped mid-round (endGame)');
  const earlyEnd = await c2.wait((s) => s.game === null, 4000, 'back to task selection');
  check(earlyEnd.players.length === 2 && earlyEnd.players.every((p) => p.online), 'both players stay in the room after endGame');
  check(earlyEnd.chat.some((m) => m.kind === 'system' && m.text.includes('прервал')), 'partner sees a "game interrupted" notice');

  // --- word duel ---
  console.log('\n[word]');
  r = await act(code, p1, { type: 'startGame', mode: 'word' });
  check(r.ok, 'word duel started');
  const w1a = await c1.wait((s) => s.game && s.game.mode === 'word' && s.game.phase === 'describe', 4000, 'word round 1');
  const w1b = await c2.wait((s) => s.game && s.game.mode === 'word' && s.game.phase === 'describe', 4000, 'word round 1');
  check(w1a.game.describer === p1 && w1a.game.guesser === p2, 'round 1: p1 describes, p2 guesses');
  check(w1a.game.word && w1a.game.word.word, 'describer sees the secret word');
  check(w1b.game.word === null, 'guesser does NOT see the secret word');
  const secret = w1a.game.word.word;
  r = await act(code, p2, { type: 'wordGuess', guess: 'definitely-not-it' });
  check(!r.ok, 'wrong guess rejected');
  r = await act(code, p1, { type: 'wordGuess', guess: secret });
  check(!r.ok, 'describer cannot submit the guess');
  r = await act(code, p2, { type: 'wordGuess', guess: secret });
  check(r.ok, 'guesser guessed the word: ' + secret);
  const w1r = await c2.wait((s) => s.game && s.game.mode === 'word' && s.game.phase === 'reveal', 3000, 'word reveal');
  check(w1r.game.result && w1r.game.result.solved === true && w1r.game.result.points.guesser === 10, 'reveal shows solved + 10 points each');
  check(w1r.game.word && w1r.game.word.word === secret, 'word revealed to both after solving');

  const w2 = await c2.wait((s) => s.game && s.game.mode === 'word' && s.game.phase === 'describe' && s.game.round === 2, 6000, 'word round 2');
  check(w2.game.describer === p2 && w2.game.guesser === p1, 'round 2: p2 describes, p1 guesses');
  r = await act(code, p2, { type: 'skipWord' });
  check(r.ok, 'describer can skip a word');
  await c1.wait((s) => s.game && s.game.mode === 'word' && s.game.phase === 'describe' && s.game.round === 3, 6000, 'word round 3');
  r = await act(code, p1, { type: 'skipWord' });
  check(r.ok, 'round 3 skipped');
  await c1.wait((s) => s.game && s.game.mode === 'word' && s.game.phase === 'describe' && s.game.round === 4, 6000, 'word round 4');
  r = await act(code, p2, { type: 'skipWord' });
  check(r.ok, 'round 4 skipped');
  const finW = await c1.wait((s) => s.game && s.game.mode === 'word' && s.game.phase === 'finished', 6000, 'word finished');
  check(finW.game.scores[p1] === 10 && finW.game.scores[p2] === 10, 'word duel scores 10/10 -> draw: ' + JSON.stringify(finW.game.scores));
  await endGame(code, p1);
  await c1.wait((s) => s.game === null, 3000, 'word lobby');

  // --- story ---
  console.log('\n[story]');
  r = await act(code, p2, { type: 'startGame', mode: 'story' });
  check(r.ok, 'story chain started');
  const st1 = await c1.wait((s) => s.game && s.game.mode === 'story' && s.game.phase === 'writing', 4000, 'story start');
  check(st1.game.active === p1, 'first turn belongs to p1');
  check(st1.game.prompt.level === 'B2', 'shared story uses the B2 premise (the room has a B2 player)');
  check(st1.game.minWords === 8 && st1.game.minSentences === 1, 'A2 turn needs 8+ words and one sentence');
  const req = st1.game.requiredWord;
  r = await act(code, p1, { type: 'storySubmit', text: 'This sentence is too short' });
  check(!r.ok, 'sentence without the required word is rejected');
  r = await act(code, p2, { type: 'storySubmit', text: `I use the word ${req} here.` });
  check(!r.ok, 'player cannot write on the partner turn');
  r = await act(code, p1, { type: 'storySubmit', text: `We all go to the ${req} tonight with our friends.` });
  check(r.ok, 'valid A2 sentence accepted');
  const st2 = await c2.wait((s) => s.game && s.game.mode === 'story' && s.game.round === 2 && s.game.active === p2, 4000, 'story turn 2');
  check(st2.game.minWords === 18 && st2.game.minSentences === 2, 'B2 turn needs 18+ words and two sentences');
  r = await act(code, p2, { type: 'storySubmit', text: `We find the ${req} and smile.` });
  check(!r.ok, 'B2 short one-sentence continuation rejected');
  const [finS1, finS2] = await Promise.all([autoStory(c1, 2), autoStory(c2, 3)]);
  check(finS1.game.phase === 'finished' && finS2.game.phase === 'finished', 'story finished after 6 turns');
  check(finS1.game.lines.length === 6, 'story has 6 turns');
  check(finS1.game.scores[p1] === 30 && finS1.game.scores[p2] === 30, 'story scores 30/30: ' + JSON.stringify(finS1.game.scores));
  await endGame(code, p1);
  await c1.wait((s) => s.game === null, 3000, 'story lobby');

  // --- learning section ---
  console.log('\n[learn]');
  const setLearn = await act(code, p1, { type: 'setRounds', mode: 'learn', rounds: 2 });
  check(setLearn.ok, 'learning test rounds set to 2');
  r = await act(code, p1, { type: 'startGame', mode: 'learn' });
  check(r.ok, 'learning section started');
  const l1 = await c1.wait((s) => s.game && s.game.mode === 'learn' && s.game.phase === 'study', 4000, 'learn study p1');
  const l2 = await c2.wait((s) => s.game && s.game.mode === 'learn' && s.game.phase === 'study', 4000, 'learn study p2');
  check(l1.game.lessonLevel === 'A2' && l2.game.lessonLevel === 'B2', 'each player gets the lesson for their exact level');
  check(
    l1.game.lesson.tenses.length === 12 && l1.game.lesson.tenses.every((t) => t.name && t.why && t.examples.length >= 2),
    'A2 lesson has all 12 tenses with explanations and examples'
  );
  check(l2.game.lesson.tenses.length === 12, 'B2 lesson has all 12 tenses');
  check(
    l1.game.lesson.title !== l2.game.lesson.title &&
      l1.game.lesson.tenses[0].examples[0].en !== l2.game.lesson.tenses[0].examples[0].en,
    'A2 and B2 get different learning material'
  );
  check(l1.game.deadline === null, 'learning section is untimed');
  r = await act(code, p1, { type: 'learnAnswer', option: 0 });
  check(!r.ok, 'test cannot be answered during theory');
  r = await act(code, p1, { type: 'learnNext' });
  check(!r.ok, 'cannot advance before the test starts');
  r = await act(code, p2, { type: 'learnReady' });
  check(r.ok, 'p2 marks theory as studied');
  await c1.wait(
    (s) => s.game && s.game.mode === 'learn' && s.game.phase === 'study' && s.game.learn.status.some((p) => !p.isMe && p.ready),
    4000,
    'p2 ready visible to p1'
  );
  r = await act(code, p1, { type: 'learnReady' });
  check(r.ok, 'p1 marks theory as studied');
  const lt = await c1.wait((s) => s.game && s.game.mode === 'learn' && s.game.phase === 'test', 4000, 'learn test p1');
  await c2.wait((s) => s.game && s.game.mode === 'learn' && s.game.phase === 'test', 4000, 'learn test p2');
  check(lt.game.learn.test.total === 2, 'test uses the configured 2 questions');
  check(
    lt.game.learn.test.current && lt.game.learn.test.current.q && lt.game.learn.test.current.options.length >= 3,
    'test question is shown'
  );
  check(
    lt.game.learn.test.current.answer === undefined && lt.game.learn.test.current.explain === undefined,
    'answer and explanation hidden before answering'
  );
  const firstQ = lt.game.learn.test.current;
  const firstItem = C.lessonTests.A2.find((x) => x.q === firstQ.q);
  const correctText = firstItem.options[firstItem.answer];
  const correctOption = firstQ.options.indexOf(correctText);
  r = await act(code, p1, { type: 'learnAnswer', option: (correctOption + 1) % firstQ.options.length });
  check(r.ok, 'p1 answers the first test question incorrectly');
  const fb1 = await c1.wait(
    (s) => s.game && s.game.mode === 'learn' && s.game.learn.test.feedback,
    4000,
    'learn feedback'
  );
  check(
    fb1.game.learn.test.feedback.correct === false &&
      typeof fb1.game.learn.test.feedback.explain === 'string' &&
      fb1.game.learn.test.feedback.points === 0,
    'wrong answer gives an explanation and 0 points'
  );
  r = await act(code, p1, { type: 'learnAnswer', option: 0 });
  check(!r.ok, 'cannot answer again before pressing next');
  const [finL1, finL2] = await Promise.all([autoLearn(c1), autoLearn(c2)]);
  check(finL1.game.phase === 'finished' && finL2.game.phase === 'finished', 'learning test finished after both players answer 2 questions');
  check(
    finL1.game.scores[p1] === 10 && finL1.game.scores[p2] === 20,
    'test scores 10/20 (p1 had one wrong answer): ' + JSON.stringify(finL1.game.scores)
  );
  check(
    finL1.game.learn.review.length === 2 &&
      finL1.game.learn.review.some((x) => x.chosen !== x.correct) &&
      finL1.game.learn.review.every((x) => typeof x.explain === 'string' && x.explain.length > 0),
    'p1 gets a test review with explanations'
  );
  check(
    finL2.game.learn.review.length === 2 && finL2.game.learn.review.every((x) => x.chosen === x.correct),
    'p2 answered all questions correctly'
  );
  await endGame(code, p2);
  await c1.wait((s) => s.game === null, 3000, 'learn lobby');

  // --- talk time ---
  console.log('\n[talk]');
  r = await act(code, p1, { type: 'startGame', mode: 'talk' });
  check(r.ok, 'talk game started');
  const tk1 = await c1.wait((s) => s.game && s.game.mode === 'talk' && s.game.phase === 'answering', 4000, 'talk message 1');
  await c2.wait((s) => s.game && s.game.mode === 'talk' && s.game.phase === 'answering', 4000, 'talk message 1 for p2');
  check(tk1.game.total === 3, 'talk uses the configured 3 messages');
  check(tk1.game.active === p1, 'talk message 1 belongs to p1');
  check(
    tk1.game.prompt && tk1.game.prompt.text && tk1.game.prompt.kind && tk1.game.prompt.task,
    'talk prompt and task are shown'
  );
  check(
    tk1.game.prompt.kind === 'start' && tk1.game.prompt.move.id === 'start',
    'first message opens the dialogue'
  );
  check(
    tk1.game.prompt.scenarioTitle && tk1.game.prompt.scenarioId && tk1.game.prompt.setup && tk1.game.scenario,
    'one shared scenario is shown to both players'
  );
  check(
    tk1.game.prompt.replyTo === null && tk1.game.requiresQuestion === true,
    'opening message has no previous reply and must ask a question'
  );
  check(
    tk1.game.prompt.level === 'A2' && tk1.game.minWords === 10 && tk1.game.minSentences === 2,
    'p1 gets A2 dialogue rules: 10+ words, 2 sentences'
  );
  check(
    tk1.game.prompt.hints.answers.length > 0 && tk1.game.prompt.hints.questions.length > 0,
    'opening message shows answer starters and question phrases for the level'
  );
  check(tk1.game.prompt.task.includes('ответ'), 'opening task asks for an answer, not a reaction to a partner');
  check(tk1.game.prompt.vocab.length > 0, 'scenario vocabulary is shown');
  check(tk1.game.deadline === null, 'talk has no deadline');
  await sleep(4300);
  check(
    c1.state && c1.state.game && c1.state.game.phase === 'answering' && c1.state.game.answers.length === 0,
    'talk stays open after the old 4-second fast timer would have expired'
  );
  check(tk1.game.answers.length === 0, 'talk starts with an empty dialog');
  r = await act(code, p2, {
    type: 'talkSubmit',
    text: 'I think this topic is really interesting because we can share our ideas together. What do you think?'
  });
  check(!r.ok, 'p2 cannot answer on p1 turn');
  r = await act(code, p1, { type: 'talkSubmit', text: 'I like' });
  check(!r.ok, 'too short reply rejected (A2 needs 10 words)');
  r = await act(code, p1, { type: 'talkSubmit', text: 'I love playing Minecraft with my friend every evening. It is fun and relaxing.' });
  check(!r.ok, 'opening reply without a follow-up question rejected');
  r = await act(code, p1, { type: 'talkSubmit', text: 'I love playing Minecraft with my friend every evening. What games do you like?' });
  check(r.ok, 'p1 opening reply accepted (A2: answer + question)');
  const tk2 = await c2.wait((s) => s.game && s.game.mode === 'talk' && s.game.round === 2 && s.game.phase === 'answering', 4000, 'talk message 2');
  check(tk2.game.active === p2, 'talk message 2 belongs to p2');
  check(
    tk2.game.prompt.kind === 'reply' && tk2.game.prompt.move.id === 'respond',
    'middle message is a reply move, not a new unrelated question'
  );
  check(
    tk2.game.prompt.replyTo && tk2.game.prompt.replyTo.name === 'Аня' && tk2.game.prompt.replyTo.text.includes('Minecraft'),
    'p2 sees the previous reply to react to'
  );
  check(
    tk2.game.prompt.level === 'B2' && tk2.game.minWords === 28 && tk2.game.minSentences === 3,
    'p2 gets B2 dialogue rules: 28+ words, 3 sentences'
  );
  check(tk2.game.prompt.task.includes('3 предложения'), 'B2 task asks for a detailed three-sentence reply');
  check(tk2.game.requiresQuestion === true, 'middle reply must end with a question');
  check(
    tk2.game.prompt.hints.reactions.length > 0 && tk2.game.prompt.hints.answers.length === 0,
    'middle reply shows reaction phrases instead of opening answer starters'
  );
  check(
    tk2.game.answers.length === 1 && tk2.game.answers[0].pid === p1 && tk2.game.answers[0].text.includes('Minecraft'),
    'p1 reply is kept in the dialogue'
  );
  check(tk2.game.answers[0].points === 10, 'p1 got 10 points for the opening reply: ' + tk2.game.answers[0].points);
  check(
    tk2.game.answers[0].move === 'start' && tk2.game.answers[0].replyTo === null,
    'the first transcript entry is marked as the start'
  );
  r = await act(code, p2, {
    type: 'talkSubmit',
    text: 'I agree that games are fun, and I also enjoy playing with friends after school. However, I think a good game needs a clear goal and interesting choices to keep me engaged. In my experience, a difficult challenge makes the whole experience more rewarding.'
  });
  check(!r.ok, 'B2 three-sentence reply without a question rejected');
  r = await act(code, p2, {
    type: 'talkSubmit',
    text: 'I agree that games are fun, and I also enjoy playing with friends after school. However, I think a good game needs a clear goal and interesting choices to keep me engaged. What do you usually do when a game becomes too difficult?'
  });
  check(r.ok, 'B2 reply with reaction, argument and follow-up question accepted');
  const tk3 = await c1.wait((s) => s.game && s.game.mode === 'talk' && s.game.round === 3 && s.game.phase === 'answering', 4000, 'talk message 3');
  check(tk3.game.active === p1, 'talk message 3 returns to p1');
  check(
    tk3.game.prompt.kind === 'closing' && tk3.game.prompt.move.id === 'close' && tk3.game.requiresQuestion === false,
    'the final message closes the dialogue and needs no question'
  );
  check(tk3.game.prompt.replyTo && tk3.game.prompt.replyTo.name === 'Боря', 'closing player sees the last reply');
  check(tk3.game.prompt.hints.questions.length === 0, 'question hints are hidden on the closing message');
  check(tk3.game.answers.length === 2 && tk3.game.answers[1].kind === 'reply', 'second transcript entry is marked as a reply');
  r = await act(code, p1, {
    type: 'talkSubmit',
    text: 'I usually try a different game or ask my friend for help. Thanks, that was interesting.'
  });
  check(r.ok, 'A2 closing reply without a question accepted');
  const finT = await c1.wait((s) => s.game && s.game.mode === 'talk' && s.game.phase === 'finished', 4000, 'talk finished');
  check(finT.game.answers.length === 3, 'talk finished after 3 messages with 3 replies');
  check(finT.game.scores[p1] === 20 && finT.game.scores[p2] === 10, 'talk scores 20/10: ' + JSON.stringify(finT.game.scores));
  check(
    finT.game.answers.every((a) => a.prompt && a.prompt.length > 0 && a.scenarioId && a.level && a.moveTitle),
    'every reply remembers its prompt, scenario, level and move'
  );
  check(
    finT.game.answers.map((a) => a.kind).join(',') === 'start,reply,closing',
    'dialogue moves go start -> reply -> closing'
  );
  check(
    finT.game.answers.map((a) => a.move).join(',') === 'start,respond,close',
    'conversation moves are start -> respond -> close'
  );
  check(
    finT.game.answers[1].replyTo && finT.game.answers[1].replyTo.name === 'Аня' &&
      finT.game.answers[2].replyTo && finT.game.answers[2].replyTo.name === 'Боря',
    'replies are linked to the previous speaker'
  );
  await endGame(code, p1);
  await c1.wait((s) => s.game === null, 3000, 'talk lobby');

  // --- custom rounds wired into every mode ---
  console.log('\n[custom rounds]');
  for (const mode of ['quiz', 'word', 'story', 'talk', 'learn']) {
    const set = await act(code, p1, { type: 'setRounds', mode, rounds: 2 });
    check(set.ok, `${mode}: rounds set to 2`);
    const start = await act(code, p2, { type: 'startGame', mode });
    check(start.ok, `${mode}: started with 2 rounds`);
    const st = await c1.wait((s) => s.game && s.game.mode === mode && s.game.total === 2, 4000, `${mode} total=2`);
    check(st.game.round === 1 && st.game.total === 2, `${mode}: game head shows round 1 / 2`);
    await endGame(code, p1);
    await c1.wait((s) => s.game === null, 3000, `${mode}: back to lobby`);
  }

  // --- profile update ---
  console.log('\n[profile]');
  r = await act(code, p1, { type: 'updateProfile', name: 'Аня', level: 'B1', interests: ['music', 'general'], avatar: '🎮' });
  check(r.ok, 'profile update accepted');
  await c2.wait((s) => s.players.some((p) => p.id === p1 && p.level === 'B1' && p.interests.includes('general')), 4000, 'profile broadcast');
  check(true, 'profile update broadcast to partner');

  // --- reconnect / offline ---
  console.log('\n[reconnect]');
  const re = await post('/api/join', { code, pid: p2, name: 'Боря', level: 'B2', interests: ['gaming', 'movies', 'music'], avatar: '🎬' });
  check(re.json.ok && re.json.pid === p2, 'existing player rejoins with same pid');

  // --- leave / back to home ---
  console.log('\n[leave]');
  const lv = await act(code, p1, { type: 'leave' });
  check(lv.ok, 'host left the room');
  const afterLeave = await c2.wait((s) => s.players.length === 1 && s.players[0].id === p2, 4000, 'p1 left');
  check(afterLeave.players[0].isHost === true, 'host role moves to the remaining player');
  check(afterLeave.chat.some((m) => m.kind === 'system' && m.text.includes('покидает')), 'partner sees a leave notice');
  const rejoin = await post('/api/join', { code, name: 'Аня', level: 'A2', interests: ['gaming', 'movies', 'music'], avatar: '🎮' });
  check(rejoin.json.ok && rejoin.json.pid !== p1, 'a new player can take the freed slot');

  console.log('\n' + (failures ? `FAILED: ${failures} check(s)` : 'ALL CHECKS PASSED'));
  process.exit(failures ? 1 : 0);
}

main().catch((e) => {
  console.error('\nSMOKE TEST CRASHED:', e);
  process.exit(1);
});
