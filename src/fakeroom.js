(() => {
  const ch = new BroadcastChannel('fakeroom'), me = Math.random().toString(36).slice(2, 8);
  let mine = {}, others = new Map(), cbs = [], ccbs = [], up = true;
  const snap = () => [{peer: me, sameTab: true, isMe: true, kind: 'viewer', presence: mine, updatedAt: Date.now()}, ...[...others].map(([peer, o]) => ({peer, sameTab: false, isMe: false, kind: 'viewer', presence: o.p, updatedAt: o.at}))];
  const fire = () => cbs.forEach(f => f({peers: snap(), joined: [], left: [], updated: []}));
  ch.onmessage = e => { if (!up || window.__zz) return; const d = e.data;
    if (d.t === 'p') { const o = others.get(d.peer); if (!o || JSON.stringify(o.p) !== JSON.stringify(d.presence)) others.set(d.peer, {p: d.presence, at: Date.now()}); fire(); }
    if (d.t === 'bye') { others.delete(d.peer); fire(); }
    if (d.t === 'hello') ch.postMessage({t: 'p', peer: me, presence: mine}); };
  ch.postMessage({t: 'hello'});
  addEventListener('pagehide', () => ch.postMessage({t: 'bye', peer: me}));
  window.__net = v => { up = v; if (!v) { ch.postMessage({t: 'bye', peer: me}); others.clear(); } else ch.postMessage({t: 'hello'}); ccbs.forEach(f => f(v)); fire(); if (v) ch.postMessage({t: 'p', peer: me, presence: mine}); };
  // simulate a locked phone: no frames, no network in or out; on wake the platform re-asserts presence
  const raf = window.requestAnimationFrame.bind(window); let held = [];
  window.requestAnimationFrame = f => window.__zz ? (held.push(f), 0) : raf(f);
  window.__sleep = v => { window.__zz = v; if (!v) { const fs = held; held = []; fs.forEach(f => raf(f)); ch.postMessage({t: 'hello'}); ch.postMessage({t: 'p', peer: me, presence: JSON.parse(JSON.stringify(mine))}); } };
  const room = {presence: async patch => { mine = Object.assign({}, mine, patch); if (up && !window.__zz) ch.postMessage({t: 'p', peer: me, presence: JSON.parse(JSON.stringify(mine))}); },
    peers: snap, onPeers: (f) => { cbs.push(f); setTimeout(fire, 0); return () => {}; }, onConnection: f => { ccbs.push(f); setTimeout(() => f(up), 0); return () => {}; }, connected: () => up};
  window.claude = {use: async n => n === 'room' ? room : null};
})();
