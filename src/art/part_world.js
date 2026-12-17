/* ---------- world art: cached background + sorted props + baked lights ---------- */
const WR = (() => {
  const {C, R, floor, wallTop, wallFace, wallFaceExt, P} = ART;
  const isW = (c, r) => r < 0 || r >= ROWS || c < 0 || c >= COLS || '#=RM'.includes(MAP[r][c]);
  const KIND = [
    {x: 1, y: 1, w: 7, h: 5, k: 'tatami'}, {x: 9, y: 1, w: 6, h: 5, k: 'wood'}, {x: 16, y: 1, w: 7, h: 5, k: 'tile'},
    {x: 1, y: 7, w: 5, h: 3, k: 'tile'}, {x: 7, y: 7, w: 10, h: 3, k: 'wood'}, {x: 18, y: 7, w: 5, h: 3, k: 'tile'},
    {x: 1, y: 11, w: 7, h: 7, k: 'tatami'}, {x: 9, y: 11, w: 6, h: 7, k: 'wood'}, {x: 16, y: 11, w: 7, h: 7, k: 'tatami'}];
  const kindAt = (c, r) => {
    if (r >= 19) return 'yard';
    if (r >= 17 && c >= 10 && c <= 13) return 'stone';
    const o = KIND.find(o => c >= o.x && c < o.x + o.w && r >= o.y && r < o.y + o.h); return o ? o.k : 'wood';
  };
  // decorations painted on wall faces (key = "col,row" of the wall tile)
  const FACE = {
    '6,0': (g, x, y) => P.scroll(g, x, y, '春'), '3,0': (g, x, y) => P.shoji(g, x, y, true),
    '9,0': (g, x, y) => P.fuku(g, x, y), '14,0': (g, x, y) => P.picture(g, x, y, 0),
    '19,0': (g, x, y) => P.shoji(g, x, y, true),
    '8,6': (g, x, y) => P.picture(g, x, y, 1), '15,6': (g, x, y) => P.fuku(g, x, y),
    '3,10': (g, x, y) => P.fuku(g, x, y), '5,10': (g, x, y) => P.shoji(g, x, y, true),
    '13,10': (g, x, y) => P.shoji(g, x, y, true), '14,10': (g, x, y) => P.shoji(g, x, y, true),
    '19,10': (g, x, y) => P.shoji(g, x, y, true), '21,10': (g, x, y) => P.scroll(g, x, y, '福'),
  };
  const EXT = {'9,18': (g, x, y) => P.couplet(g, x, y, true), '14,18': (g, x, y) => P.couplet(g, x, y, false)};
  // props: tiles they stand on (for drawing order) + draw function
  const PROPS = [
    {y: 2 * T, f: g => P.bookshelf(g, 2 * T, 2 * T, 3)},
    {y: 4 * T, f: g => P.lowDesk(g, 3 * T, 4 * T, 2)},
    {y: 4 * T, f: g => P.zabuton(g, 3 * T + 8, 5 * T - 2, '#d9463b')},
    {y: 2 * T, f: g => P.counter(g, 17 * T, 2 * T, 4)},
    {y: 2 * T, f: g => P.fridge(g, 21 * T, 2 * T)},
    {y: 4 * T, f: g => P.diningTable(g, 11 * T, 4 * T)},
    {y: 3 * T + 2, f: g => P.chair(g, 10 * T, 3 * T + 2, -1)}, {y: 4 * T + 2, f: g => P.chair(g, 10 * T, 4 * T + 2, -1)},
    {y: 3 * T + 2, f: g => P.chair(g, 13 * T, 3 * T + 2, 1)}, {y: 4 * T + 2, f: g => P.chair(g, 13 * T, 4 * T + 2, 1)},
    {y: 8 * T, f: g => P.toilet(g, 2 * T, 8 * T)}, {y: 8 * T, f: g => P.sinkStand(g, 3 * T, 8 * T)},
    {y: 8 * T, f: g => P.bathtub(g, 20 * T, 8 * T)},
    {y: 8 * T, f: g => P.plumVase(g, 7 * T, 8 * T)}, {y: 10 * T, f: g => P.plant(g, 16 * T, 10 * T)},
    {y: 12 * T, f: g => P.futon(g, 5 * T, 12 * T, '#e5484d')}, {y: 16 * T, f: g => P.desk(g, 2 * T, 16 * T)},
    {y: 12 * T, f: g => P.futon(g, 17 * T, 12 * T, '#3e63dd')}, {y: 13 * T, f: g => P.wardrobe(g, 22 * T, 13 * T)},
    {y: 12 * T, f: g => P.tvCabinet(g, 13 * T, 12 * T)},
    {y: 13 * T - 1, f: g => P.zabuton(g, 10 * T, 13 * T + 1, '#3e63dd')}, {y: 13 * T - 1, f: g => P.zabuton(g, 13 * T, 13 * T + 1, '#46a758')},
    {y: 13 * T, f: g => P.chabudai(g, 11 * T, 13 * T)},
    {y: 16 * T, f: g => P.plant(g, 9 * T, 16 * T)}, {y: 16 * T, f: g => P.andon(g, 14 * T, 16 * T)},
    {y: 18 * T, f: g => P.umbrella(g, 9 * T, 18 * T)}, {y: 18 * T, f: g => P.shoeRack(g, 14 * T, 18 * T)},
    {y: 17 * T + 9, f: g => { P.shoes(g, 10 * T + 4, 17 * T + 8, '#e5484d'); P.shoes(g, 12 * T + 2, 17 * T + 10, '#3e63dd'); P.shoes(g, 11 * T + 6, 18 * T + 3, '#f2c94c'); }},
    {y: 20 * T, f: g => P.orangeTree(g, 9 * T, 20 * T)}, {y: 20 * T, f: g => P.orangeTree(g, 14 * T, 20 * T)},
    {y: 21 * T, f: g => P.tree(g, 2 * T, 21 * T)}, {y: 21 * T, f: g => P.tree(g, 21 * T, 21 * T)},
    {y: 28 * T, f: g => P.tree(g, 2 * T, 28 * T)}, {y: 28 * T, f: g => P.tree(g, 21 * T, 28 * T)},
    {y: 25 * T, f: g => P.slide(g, 4 * T, 25 * T)}, {y: 25 * T, f: g => P.sandbox(g, 16 * T, 25 * T, 3, 2)},
    // hanging things (drawn late so they sit above people below them)
    {y: 9 * T + 14, f: g => { P.lantern(g, 9 * T + 8, 9 * T + 2); P.lantern(g, 15 * T + 8, 9 * T + 2); }},
    {y: 18 * T + 15, f: g => { P.lantern(g, 192, 266); P.firecracker(g, 10 * T + 2, 18 * T - 6); P.firecracker(g, 14 * T - 3, 18 * T - 6); }},
    {y: 20 * T, f: g => P.lanternString(g, 1 * T, 9 * T - 4, 19 * T + 6)}, {y: 20 * T, f: g => P.lanternString(g, 15 * T + 4, 23 * T, 19 * T + 6)},
    {y: 11 * T + 15, f: g => P.lantern(g, 128 - 64, 11 * T + 6)}, {y: 11 * T + 15, f: g => P.lantern(g, 320, 11 * T + 6)},
  ];
  const LIGHTS = [  // x, y, radius, rgb, strength
    [192, 40, 54, '255,190,120', .40], [300, 34, 44, '255,210,150', .30], [56, 40, 40, '255,190,120', .26],
    [152, 140, 40, '255,130,90', .30], [248, 140, 40, '255,130,90', .30],
    [232, 236, 46, '255,190,110', .42], [192, 258, 42, '255,120,80', .32], [160, 172, 30, '255,120,90', .20], [224, 178, 34, '255,200,130', .24],
    [64, 186, 44, '255,140,90', .30], [320, 186, 44, '255,140,90', .30], [64, 230, 50, '255,200,140', .14], [320, 236, 50, '255,220,150', .18],
    [48, 316, 30, '255,110,80', .26], [96, 318, 30, '255,110,80', .26], [288, 318, 30, '255,110,80', .26], [336, 316, 30, '255,110,80', .26],
    [160, 312, 34, '255,140,90', .22], [224, 312, 34, '255,140,90', .22],
  ];
  let bg = null, lm = null, vig = null;
  function build() {
    bg = document.createElement('canvas'); bg.width = WW; bg.height = WH;
    const g = bg.getContext('2d'); g.imageSmoothingEnabled = false;
    g.fillStyle = '#1a1214'; g.fillRect(0, 0, WW, WH);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!isW(c, r)) floor(g, kindAt(c, r), c, r);
    // floor decorations
    P.rug(g, 10 * T + 4, 11 * T + 10, 56, 30);
    for (let c = 7; c <= 16; c++) { R(g, c * T, 8 * T + 3, T, 10, '#8f3a2e'); R(g, c * T, 8 * T + 4, T, 8, '#a8463a'); if (c % 2) R(g, c * T + 7, 8 * T + 7, 2, 2, '#e0b25a'); }   // hall runner
    P.stepEdge(g, 10 * T, 17 * T, 4 * T);
    for (let r = 19; r <= 22; r++) for (let c = 10; c <= 13; c++) if ((c + r) % 2 === 0) { R(g, c * T + 2, r * T + 3, 12, 10, '#9d988e'); R(g, c * T + 3, r * T + 4, 10, 8, '#b4afa5'); R(g, c * T + 3, r * T + 4, 10, 1, '#c8c3b9'); }
    // walls
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (isW(c, r) && !(r + 1 < ROWS && !isW(c, r + 1))) {
      if (MAP[r][c] === '=') { const x = c * T, y = r * T; R(g, x, y, T, T, C.yard[0]); R(g, x, y + 4, T, 2, '#7a5a3a'); R(g, x, y + 10, T, 2, '#7a5a3a'); R(g, x + 3, y, 2, 14, '#6a4a2e'); R(g, x + 11, y, 2, 14, '#6a4a2e'); R(g, x + 3, y, 2, 1, '#8a6a46'); R(g, x + 11, y, 2, 1, '#8a6a46'); }
      else wallTop(g, c, r, isW);
    }
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (isW(c, r) && r + 1 < ROWS && !isW(c, r + 1)) {
      if (MAP[r][c] === '=') continue;
      if (kindAt(c, r + 1) === 'yard') { wallFaceExt(g, c, r, isW); const d = EXT[c + ',' + r]; if (d) d(g, c * T, r * T); }
      else wallFace(g, c, r, isW, FACE[c + ',' + r]);
    }
    R(g, 10 * T, 18 * T + 1, 4 * T, 1, '#5b3a24'); R(g, 10 * T, 18 * T + 14, 4 * T, 1, '#5b3a24');   // sliding door tracks
    // room plaques (game hints)
    P.plaque(g, 12 * T, 1 * T + 10, '饭厅 · 第一关');
    P.plaque(g, 4 * T + 8, 16 * T + 4, '小孩房 · 第二关');
    P.plaque(g, 19 * T + 8, 16 * T + 4, '主卧 · 第三关');
    P.plaque(g, 12 * T, 23 * T, '前院');
    // light map (native size; drawn smoothed, so pools stay soft)
    lm = document.createElement('canvas'); lm.width = WW; lm.height = WH;
    const l = lm.getContext('2d');
    for (const [x, y, r, col, a] of LIGHTS) {
      const gr = l.createRadialGradient(x, y, 0, x, y, r);
      for (let i = 0; i <= 8; i++) { const d = i / 8; gr.addColorStop(d, `rgba(${col},${(Math.pow(1 - d * d, 2) * a).toFixed(3)})`); }
      l.fillStyle = gr; l.globalCompositeOperation = 'lighter'; l.fillRect(x - r, y - r, r * 2, r * 2);
    }
    vig = document.createElement('canvas'); vig.width = W * 2; vig.height = H * 2;
    const v = vig.getContext('2d'), vg = v.createRadialGradient(W, H, H * 0.55, W, H, H * 1.35);
    vg.addColorStop(0, '#fff'); vg.addColorStop(1, '#8c84a0'); v.fillStyle = vg; v.fillRect(0, 0, W * 2, H * 2);
  }
  function background(g, cx, cy) { if (!bg) build(); g.drawImage(bg, cx, cy, W, H, cx, cy, W, H); }
  function props(cy) { return PROPS.filter(p => p.y > cy - 8 && p.y < cy + H + 48); }
  function light(g, cx, cy) {
    g.save(); g.setTransform(K, 0, 0, K, 0, 0);
    g.globalCompositeOperation = 'multiply'; g.fillStyle = '#d6d1ea'; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'screen'; g.imageSmoothingEnabled = true; g.globalAlpha = 0.93 + 0.07 * Math.sin(tNow / 260);
    g.drawImage(lm, cx, cy, W, H, 0, 0, W, H);
    g.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; g.drawImage(vig, 0, 0, W, H);
    g.restore();
  }
  return {build, background, props, light, kindAt};
})();
