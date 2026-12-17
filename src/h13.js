/* Heavy 13 rules engine: pure state, driven by the host (or locally in demo). */
const H13 = (() => {
  const LIMIT = 13, HAND2 = [1, 1, 1, 1];
  const sum = a => a.reduce((s, x) => s + (x % 10), 0);
  function newGame(roster, rounds, tb, games) {
    const n = roster.length;
    return {hv: 1, g: 1, GN: games || 1, tot: Array(n).fill(0), hist: [], pku: Array(n).fill(0), pe: null, r: 1, R: rounds, n, pl: roster, st: [[], [], []], pen: Array(n).fill(0), pseq: Array(n).fill(0), seq: 0,
      used: Array(n).fill(0), ch: roster.map(() => [2, 2, 2, 1]), tb, ph: 'pick', rd: Array(n).fill(0), pk: null,
      q: [], ps: [], pd: Array(n).fill(0), cur: -1, step: 0, ev: null, lp: -1};
  }
  const hasCard = (S, i, c) => c >= 0 && c <= 6 && !(S.used[i] >> c & 1);
  const validPick = (S, i, p) => Array.isArray(p) && hasCard(S, i, p[0]) && p[1] >= 0 && p[1] <= 3 && S.ch[i][p[1]] > 0;
  function reveal(S, picks) {
    S.pk = picks.map(p => [p[0], p[1]]);
    for (let i = 0; i < S.n; i++) { S.used[i] |= 1 << S.pk[i][0]; S.ch[i][S.pk[i][1]]--; }
    S.ph = 'reveal';
  }
  function order(S) {
    const idx = [...Array(S.n).keys()], cw = i => (i - S.tb + S.n) % S.n;
    return idx.sort((a, b) => ((S.pk[b][1] === 3) - (S.pk[a][1] === 3)) || (S.pk[b][0] - S.pk[a][0]) || (cw(a) - cw(b)));
  }
  function beginPlace(S) { S.q = order(S); S.ps = []; S.pd = Array(S.n).fill(0); S.lp = -1; S.ph = 'place'; S.cur = S.q[0]; S.step++; }
  const canPass = (S, i) => S.ph === 'place' && S.cur === i && !S.pd[i] && S.q[0] === i && S.q.length > 1;
  function doPass(S, i) {
    if (!canPass(S, i)) return false;
    S.pd[i] = 1; S.q.shift(); S.ps.push(i);
    S.ev = {n: (S.ev ? S.ev.n : 0) + 1, t: 'pass', p: i};
    next(S); return true;
  }
  function doPlace(S, i, s) {
    if (S.ph !== 'place' || S.cur !== i) return false;
    const k = S.pk[i][1], w = S.pk[i][0];
    if (k < 3) s = k; else if (!(s >= 0 && s <= 2)) return false;
    const from = sum(S.st[s]), to = from + w;
    let taken = 0;
    if (to >= LIMIT) { taken = S.st[s].length; S.pen[i] += taken; S.pseq[i] = ++S.seq; S.lp = i; S.st[s] = [i * 10 + w]; }
    else S.st[s].push(i * 10 + w);
    if (S.q[0] === i) S.q.shift(); else S.ps.pop();
    S.ev = {n: (S.ev ? S.ev.n : 0) + 1, t: taken || to >= LIMIT ? 'bust' : 'place', p: i, s, w, from, to, k: taken};
    next(S); return true;
  }
  function next(S) {
    S.step++;
    if (S.q.length) S.cur = S.q[0];
    else if (S.ps.length) S.cur = S.ps[S.ps.length - 1];
    else { S.cur = -1; S.ph = 'result'; if (S.lp >= 0) S.tb = S.lp; }
  }
  function nextRound(S) {
    if (S.r >= S.R) {
      for (let i = 0; i < S.n; i++) S.tot[i] += S.pen[i];
      S.hist.push(S.pen.slice());
      S.ph = S.g < S.GN ? 'gameover' : 'end'; return;
    }
    S.r++; S.ph = 'pick'; S.rd = Array(S.n).fill(0); S.pk = null; S.q = []; S.ps = []; S.cur = -1;
    if ((S.r - 1) % 7 === 0) { S.used = Array(S.n).fill(0); S.ch = S.pl.map(() => HAND2.slice()); S.fresh = S.r; }   // second hand: chips 1 of each
  }
  function nextGame(S) {
    S.g++; S.r = 1; S.st = [[], [], []]; S.pen = Array(S.n).fill(0); S.pseq = Array(S.n).fill(0); S.seq = 0;
    S.used = Array(S.n).fill(0); S.ch = S.pl.map(() => [2, 2, 2, 1]); S.ph = 'pick'; S.rd = Array(S.n).fill(0);
    S.pk = null; S.q = []; S.ps = []; S.cur = -1; S.ev = null; S.lp = -1; S.fresh = 0; S.pku = Array(S.n).fill(0); S.pe = null;
  }
  function ranking(S) {
    const done = S.ph === 'end' || S.ph === 'gameover', T = i => S.tot[i] + (done ? 0 : S.pen[i]);
    const idx = [...Array(S.n).keys()].sort((a, b) => T(a) - T(b) || S.pen[a] - S.pen[b] || S.pseq[a] - S.pseq[b]);
    let rank = 0, prev = null;
    return idx.map((i, k) => { const key = T(i) + ':' + S.pen[i] + ':' + S.pseq[i]; if (key !== prev) rank = k + 1; prev = key; return {i, rank, pen: T(i), last: S.pen[i]}; });
  }
  /* --- simple AI --- */
  function aiPick(S, i) {
    let best = null, bs = Infinity;
    for (let c = 0; c <= 6; c++) if (hasCard(S, i, c)) for (let k = 0; k <= 3; k++) if (S.ch[i][k] > 0) {
      let cost;
      const risk = s => { const t = sum(S.st[s]), m = LIMIT - t - c, r = S.st[s].length;
        return m <= 0 ? r : m <= 2 ? r * 0.6 : m <= 4 ? r * 0.3 : m <= 6 ? r * 0.1 : 0; };
      if (k < 3) cost = risk(k); else cost = Math.min(risk(0), risk(1), risk(2)) + 0.8 + (S.R - S.r < 2 ? -0.7 : 0);
      cost += -c * 0.04 + Math.random() * 0.35;
      if (cost < bs) { bs = cost; best = [c, k]; }
    }
    return best;
  }
  function aiPlace(S, i) {
    const [w, k] = S.pk[i];
    const bust = s => sum(S.st[s]) + w >= LIMIT ? S.st[s].length : 0;
    if (k === 3) { let s = 0, b = Infinity; for (let t = 0; t < 3; t++) { const v = bust(t) * 100 + sum(S.st[t]); if (v < b) { b = v; s = t; } } return {t: 'place', s}; }
    if (bust(k) >= 2 && canPass(S, i)) return {t: 'pass'};
    return {t: 'place'};
  }
  /* --- driver: advances S using io for human input; D keeps timers and private picks --- */
  function drive(S, D, io, now) {
    let ch = false;
    if (S.ph === 'pick') {
      for (let i = 0; i < S.n; i++) if (!S.rd[i]) {
        let p = null;
        if (S.pl[i].ai) { if (!D.ai[i]) D.ai[i] = now + 500 + Math.random() * 1500; if (now > D.ai[i]) p = aiPick(S, i); }
        else p = io.pick(i, S.r);
        if (p && validPick(S, i, p)) { D.picks[i] = p; S.rd[i] = 1; ch = true; }
      }
      if (S.rd.every(Boolean)) {
        for (let i = 0; i < S.n; i++) if (!D.picks[i]) { const p = S.pl[i].ai ? aiPick(S, i) : io.pick(i, S.r); if (p && validPick(S, i, p)) D.picks[i] = p; else S.rd[i] = 0; }
        if (S.rd.every(Boolean)) { reveal(S, D.picks); D.t = now; D.ai = {}; D.picks = []; }
        ch = true;
      }
    } else if (S.ph === 'reveal') { if (now - D.t > 2200) { beginPlace(S); D.t = now; ch = true; } }
    else if (S.ph === 'place') {
      const i = S.cur;
      if (now - D.t > 600) {
        let a = null;
        if (S.pl[i].ai) { if (now - D.t > 1100) a = aiPlace(S, i); }
        else { a = io.act(i, S.step); if (!a && !canPass(S, i) && S.pk[i][1] < 3 && now - D.t > 1300) a = {t: 'place'}; }
        if (a && (a.t === 'pass' ? doPass(S, i) : doPlace(S, i, a.s))) { D.t = now; ch = true; }
      }
    } else if (S.ph === 'result') { if (now - D.t > 2600) { nextRound(S); D.t = now; ch = true; } }
    else if (S.ph === 'gameover') { if (now - D.t > 7000) { nextGame(S); D.t = now; D.ai = {}; ch = true; } }
    if (ch) S.hv++;
    return ch;
  }
  const newDriver = () => ({t: 0, ai: {}, picks: []});
  /* mom's peek: once per game, before she plays, see the chip colour of someone who already played this round */
  const PEEKS = 1;
  const canPeek = (S, i, t) => S.ph === 'pick' && S.pl[i] && S.pl[i].mom && !S.rd[i] && t !== i && !!S.rd[t] && (S.pku ? S.pku[i] : 0) < PEEKS;
  function doPeek(S, D, i, t) {
    if (!canPeek(S, i, t) || !D.picks[t]) return false;
    if (!S.pku) S.pku = Array(S.n).fill(0);
    S.pku[i]++; S.pe = {g: S.g, r: S.r, by: i, t, k: D.picks[t][1]}; S.hv++; return true;
  }
  return {PEEKS, canPeek, doPeek, newGame, validPick, canPass, doPass, doPlace, ranking, aiPick, aiPlace, drive, newDriver, sum, LIMIT, hasCard};
})();
module.exports = H13;
