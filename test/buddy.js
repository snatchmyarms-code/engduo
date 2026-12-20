'use strict';
// Test buddy: joins a room as a second player ("Боря", B2) and plays its turns automatically.
// Usage: node test/buddy.js <ROOM_CODE> [BASE_URL]

const C = require('../content.js');
const code = (process.argv[2] || '').trim().toUpperCase();
const BASE = process.argv[3] || process.env.BASE || 'http://127.0.0.1:3000';

if (!code) {
  console.error('Usage: node test/buddy.js <ROOM_CODE> [BASE_URL]');
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function post(path, body) {
  const r = await fetch(BASE + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  try {
    return await r.json();
  } catch (_) {
    return { ok: false, error: 'bad response ' + r.status };
  }
}

async function main() {
  const j = await post('/api/join', {
    code,
    name: 'Боря',
    level: 'B2',
    interests: ['gaming', 'movies', 'music'],
    avatar: '🎬'
  });
  if (!j.ok) {
    console.error('join failed:', j.error);
    process.exit(1);
  }
  const pid = j.pid;
  console.log('[buddy] joined room', code, 'as', pid);

  const res = await fetch(`${BASE}/api/events?room=${code}&pid=${pid}`);
  if (!res.ok) {
    console.error('SSE failed:', res.status);
    process.exit(1);
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  let state = null;
  let chatSent = false;
  const acted = new Set();

  const act = async (type, extra) => {
    const r = await post('/api/action', { room: code, pid, type, ...extra });
    if (!r.ok) console.error('[buddy] action', type, '->', r.error);
    return r;
  };

  const handleState = async (st) => {
    state = st;
    if (!chatSent) {
      chatSent = true;
      await act('chat', { text: 'Привет! Это Боря, готов играть 😎' });
      return;
    }
    const g = st.game;
    if (!g || g.phase === 'finished') return;
    const key = (k) => `${g.mode}:${g.round}:${k}`;

    if (g.mode === 'quiz' && g.phase === 'question' && g.active === pid && !acted.has(key('answer'))) {
      acted.add(key('answer'));
      const q = g.question;
      const bucket = q.level === 'B1' || q.level === 'B2' ? 'B2' : 'A2';
      const item = C.quizzes[bucket].find((x) => x.text === q.text);
      await sleep(500);
      await act('quizAnswer', { option: item ? item.answer : 0 });
      return;
    }
    if (g.mode === 'word' && g.phase === 'describe' && g.describer === pid && !acted.has(key('skip'))) {
      acted.add(key('skip'));
      await sleep(900);
      await act('skipWord', {});
      return;
    }
    if (g.mode === 'story' && g.phase === 'writing' && g.active === pid && !acted.has(key('story'))) {
      acted.add(key('story'));
      await sleep(900);
      await act('storySubmit', { text: `Meanwhile, we find the ${g.requiredWord} and laugh together.` });
      return;
    }
    if (g.mode === 'talk' && g.phase === 'answering' && g.active === pid && !acted.has(key('talk'))) {
      acted.add(key('talk'));
      await sleep(900);
      await act('talkSubmit', { text: 'I think this topic is really interesting because we can share our ideas together.' });
      return;
    }
    if (g.mode === 'pron' && g.phase === 'speaking' && g.active === pid && !acted.has(key('pron'))) {
      acted.add(key('pron'));
      await sleep(900);
      await act('pronSubmit', { transcript: g.phrase.text });
      return;
    }
    if (g.mode === 'pron' && g.phase === 'result' && g.active === pid && !acted.has(key('next'))) {
      acted.add(key('next'));
      await sleep(800);
      await act('pronNext', {});
    }
  };

  const handle = (chunk) => {
    let event = 'message';
    let data = '';
    for (const line of chunk.split('\n')) {
      if (line.startsWith('event:')) event = line.slice(6).trim();
      else if (line.startsWith('data:')) data += line.slice(5).trim();
    }
    if (event !== 'state' || !data) return;
    try {
      handleState(JSON.parse(data));
    } catch (e) {
      console.error('[buddy] state error', e);
    }
  };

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
  } catch (e) {
    console.error('[buddy] stream ended', e.message);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
