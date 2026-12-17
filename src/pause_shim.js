// test helper: simulate a locked phone. Timers and frames are held (not dropped) and resume on unlock, like iOS.
(() => {
  const raf = window.requestAnimationFrame.bind(window), st = window.setTimeout.bind(window), si = window.setInterval.bind(window), ci = window.clearInterval.bind(window);
  let paused = false, held = [];
  window.requestAnimationFrame = f => paused ? (held.push(() => raf(f)), 0) : raf(f);
  window.setTimeout = (f, ms, ...a) => st(function run() { if (paused) held.push(() => st(run, 0)); else if (typeof f === 'function') f(...a); }, ms);
  window.setInterval = (f, ms, ...a) => si(() => { if (!paused && typeof f === 'function') f(...a); }, ms);
  window.__lock = v => { paused = v; if (!v) { const h = held; held = []; h.forEach(x => x()); } };
})();
