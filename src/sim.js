const H = require('./h13.js');
let games = 0, busts = 0, passes = 0, errs = 0, penTot = 0, rounds = 0, maxRocks = 0, json = 0;
for (let g = 0; g < 3000; g++) {
  const n = 3 + (g % 2);
  const S = H.newGame(Array.from({length: n}, (_, i) => ({id: 'a' + i, name: 'AI' + i, ai: true})), 8, g % n, 3);
  const D = H.newDriver(); let t = 0, guard = 0;
  while (S.ph !== 'end' && guard++ < 40000) {
    t += 100; const before = S.ev ? S.ev.n : 0;
    H.drive(S, D, {pick: () => null, act: () => null}, t);
    if (S.ev && S.ev.n !== before) { if (S.ev.t === 'bust') busts++; if (S.ev.t === 'pass') passes++; }
    for (const st of S.st) maxRocks = Math.max(maxRocks, st.length);
    // invariants
    for (const st of S.st) if (H.sum(st) >= 13) errs++;
  }
  if (S.ph !== 'end') errs++;
  if (S.used.some(u => u.toString(2).split('1').length - 1 !== 1)) errs++;
  if (S.ch.some(c => c.reduce((a,b)=>a+b,0) !== 6)) errs++;
  if (S.g !== 3 || S.hist.length !== 3) errs++;
  if (S.tot.some((t,i) => t !== S.hist.reduce((a,h)=>a+h[i],0))) errs++;
  json = Math.max(json, JSON.stringify(S).length);
  games++; penTot += S.tot.reduce((a, b) => a + b, 0); rounds += S.r;
}
console.log({games, errs, bustsPerGame: (busts / games).toFixed(2), passesPerGame: (passes / games).toFixed(2), avgPenaltyPerGame: (penTot / games).toFixed(2), maxRocks, maxStateBytes: json});
