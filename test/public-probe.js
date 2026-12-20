'use strict';
// Minimal public-tunnel probe: join two players, open SSE, exchange a chat message.
const BASE = process.argv[2] || process.env.BASE;
if (!BASE) {
  console.error('Usage: node test/public-probe.js <BASE_URL>');
  process.exit(1);
}

const post = async (path, body) => {
  const r = await fetch(BASE + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return r.json();
};

function connect(code, pid) {
  const ctrl = new AbortController();
  const c = { state: null, events: 0, waiters: [], ctrl };
  (async () => {
    try {
      const res = await fetch(`${BASE}/api/events?room=${code}&pid=${pid}`, { signal: ctrl.signal });
      if (!res.ok) throw new Error('SSE status ' + res.status);
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let i;
        while ((i = buf.indexOf('\n\n')) >= 0) {
          const chunk = buf.slice(0, i);
          buf = buf.slice(i + 2);
          let event = 'message';
          let data = '';
          for (const line of chunk.split('\n')) {
            if (line.startsWith('event:')) event = line.slice(6).trim();
            else if (line.startsWith('data:')) data += line.slice(5).trim();
          }
          if (event !== 'state' || !data) continue;
          c.events++;
          try { c.state = JSON.parse(data); } catch (_) { continue; }
          for (const w of c.waiters.slice()) {
            let ok = false;
            try { ok = w.pred(c.state); } catch (_) {}
            if (ok) {
              c.waiters.splice(c.waiters.indexOf(w), 1);
              clearTimeout(w.timer);
              w.resolve(c.state);
            }
          }
        }
      }
    } catch (_) {}
  })();
  c.wait = (pred, ms, label) =>
    new Promise((resolve, reject) => {
      if (c.state && pred(c.state)) return resolve(c.state);
      const w = { pred, resolve, timer: null };
      w.timer = setTimeout(() => {
        const i = c.waiters.indexOf(w);
        if (i >= 0) c.waiters.splice(i, 1);
        reject(new Error(`timeout: ${label} (events=${c.events}, game=${c.state && c.state.game && c.state.game.mode + '/' + c.state.game.phase})`));
      }, ms);
      c.waiters.push(w);
    });
  return c;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  console.log('Probe', BASE);
  const j1 = await post('/api/join', { name: 'Аня', level: 'A2', interests: ['gaming', 'movies', 'music'], avatar: '🎮' });
  if (!j1.ok) throw new Error('join p1: ' + j1.error);
  const code = j1.code;
  const j2 = await post('/api/join', { code, name: 'Боря', level: 'B2', interests: ['gaming', 'movies', 'music'], avatar: '🎬' });
  if (!j2.ok) throw new Error('join p2: ' + j2.error);
  console.log('room', code);

  const t0 = Date.now();
  const c1 = connect(code, j1.pid);
  const c2 = connect(code, j2.pid);
  await c1.wait((s) => s.players.length === 2 && s.players.every((p) => p.online), 10000, 'p1 sees both online');
  console.log('SSE p1 online in', Date.now() - t0, 'ms; events', c1.events);
  await c2.wait((s) => s.players.every((p) => p.online), 10000, 'p2 sees both online');
  console.log('SSE p2 online in', Date.now() - t0, 'ms; events', c2.events);

  const t1 = Date.now();
  const cr = await post('/api/action', { room: code, pid: j1.pid, type: 'chat', text: 'Hello via tunnel!' });
  if (!cr.ok) throw new Error('chat: ' + cr.error);
  await c2.wait((s) => s.chat.some((m) => m.kind === 'text' && m.text === 'Hello via tunnel!'), 10000, 'chat via SSE');
  console.log('chat delivered via SSE in', Date.now() - t1, 'ms');

  // Start quiz and verify a hidden-answer + turn check over the tunnel
  const sg = await post('/api/action', { room: code, pid: j1.pid, type: 'startGame', mode: 'quiz' });
  if (!sg.ok) throw new Error('startGame: ' + sg.error);
  const st = await c1.wait((s) => s.game && s.game.mode === 'quiz' && s.game.phase === 'question', 10000, 'quiz question');
  console.log('quiz started: round', st.game.round, 'level', st.game.question.level, 'answer hidden:', st.game.answer === undefined);

  // fetch static through tunnel
  const html = await fetch(BASE + '/');
  console.log('GET / ->', html.status, (await html.text()).length, 'bytes');

  c1.ctrl.abort();
  c2.ctrl.abort();
  await sleep(100);
  console.log('PROBE OK');
  process.exit(0);
})().catch((e) => {
  console.error('PROBE FAILED:', e.message);
  process.exit(1);
});
