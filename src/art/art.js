/* Pixel art renderer for the house (3/4 top-down). Draws at native size; lighting is added later at display size. */
const ART = (() => {
  const T = 16;
  const C = {
    ink: '#2b1d1a',
    frame: '#74403a', frameHi: '#94574c', frameLo: '#4f2a25', post: '#5c312b',
    paper: '#f2e2bf', paperDot: '#e3cc9f', paperShade: '#d9c193',
    wain: '#9b5b3c', wainHi: '#b8714c', wainLo: '#74412a', base: '#4a2a20',
    wood: ['#c98a52', '#c4854e', '#cd8f56', '#c2824b'], woodLine: '#9a5f38', woodSeam: '#ad6c3e', woodKnot: '#b07142', woodHi: '#dca068',
    tat: '#c9c07c', tatLo: '#b4ab68', tatLine: '#a39b5c', tatEdge: '#5e6b38', tatEdgeHi: '#7c8a4a',
    stone: ['#aaa59b', '#9f9a90', '#b4afa5'], grout: '#77726a',
    tile: ['#d7dde0', '#cdd4d8'], tileLine: '#a9b3b8',
    yard: ['#e2b76a', '#dbae61', '#e8c075'], yardLine: '#c99a52', grass: ['#5aa646', '#3f8a3a', '#78c457'],
    shoji: '#f6efdc', shojiGlow: '#ffe2a8', shojiFrame: '#8a5a34',
    red: '#d9463b', redLo: '#a92d24', gold: '#f2c94c', goldLo: '#c9973a',
  };
  // deterministic noise
  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >> 13)) * 1274126177 | 0; return ((h ^ (h >> 16)) >>> 0) / 4294967296; };
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

  function floor(g, kind, c, r) {
    const x = c * T, y = r * T;
    if (kind === 'wood') {
      for (let k = 0; k < 4; k++) {
        const row = r * 4 + k, py = y + k * 4;
        // planks are 40px long; each plank row is offset, colour varies per plank
        for (let px = x; px < x + T; px++) {
          const u = px + Math.floor(hash(row, 3) * 40), plank = Math.floor(u / 40), col = C.wood[Math.floor(hash(plank, row) * 4)];
          R(g, px, py, 1, 4, col);
          if (u % 40 === 0) R(g, px, py, 1, 3, C.woodLine);
        }
        R(g, x, py + 3, T, 1, C.woodSeam);
        if (hash(c * 3 + 1, row) > 0.86) R(g, x + Math.floor(hash(c, row) * 10) + 3, py + 1, 3, 1, C.woodKnot);
      }
    } else if (kind === 'tatami') {
      const horiz = ((Math.floor(c / 2) + r) % 2) === 0;
      R(g, x, y, T, T, C.tat);
      for (let i = 0; i < T; i += 2) horiz ? R(g, x, y + i, T, 1, C.tatLo) : R(g, x + i, y, 1, T, C.tatLo);
      if (horiz) { R(g, x, y, T, 1, C.tatEdge); R(g, x, y + 1, T, 1, C.tatEdgeHi); R(g, x, y + T - 1, T, 1, C.tatEdge); if (c % 2 === 0) R(g, x, y, 1, T, C.tatLine); }
      else { R(g, x, y, 1, T, C.tatEdge); R(g, x + 1, y, 1, T, C.tatEdgeHi); R(g, x + T - 1, y, 1, T, C.tatEdge); if (r % 2 === 0) R(g, x, y, T, 1, C.tatLine); }
    } else if (kind === 'stone') {
      R(g, x, y, T, T, C.grout);
      const cells = [[0, 0, 7, 6], [8, 0, 8, 5], [0, 7, 5, 9], [6, 6, 10, 5], [6, 12, 10, 4]];
      cells.forEach(([a, b, w, h], i) => { R(g, x + a, y + b, w - 1, h - 1, C.stone[Math.floor(hash(c * 5 + i, r) * 3)]); R(g, x + a, y + b, w - 1, 1, '#c3beb4'); });
    } else if (kind === 'tile') {
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { R(g, x + i * 8, y + j * 8, 8, 8, C.tile[(i + j) % 2]); R(g, x + i * 8, y + j * 8 + 7, 8, 1, C.tileLine); R(g, x + i * 8 + 7, y + j * 8, 1, 8, C.tileLine); }
    } else if (kind === 'yard') {
      R(g, x, y, T, T, C.yard[Math.floor(hash(c, r) * 3)]);
      R(g, x, y + T - 1, T, 1, C.yardLine); R(g, x + T - 1, y, 1, T, C.yardLine);
      if (hash(c + 2, r + 7) > 0.7) R(g, x + 5, y + 6, 2, 1, C.yardLine);
      if (hash(c + 5, r + 1) > 0.82) { R(g, x + 3, y + 9, 1, 3, C.grass[0]); R(g, x + 4, y + 8, 1, 4, C.grass[2]); R(g, x + 5, y + 10, 1, 2, C.grass[1]); }
    }
  }
  // wall tile; face = true when the floor is below (we see its front)
  function wallTop(g, c, r, isW) {
    const x = c * T, y = r * T;
    R(g, x, y, T, T, C.frame);
    if (!isW(c, r - 1)) R(g, x, y, T, 1, C.frameHi); else R(g, x, y, T, 1, C.frame);
    if (!isW(c - 1, r)) { R(g, x, y, 1, T, C.frameLo); R(g, x + 1, y, 1, T, C.frameHi); }
    if (!isW(c + 1, r)) { R(g, x + T - 1, y, 1, T, C.frameLo); R(g, x + T - 2, y, 1, T, C.frameHi); }
    if (!isW(c, r + 1)) R(g, x, y + T - 1, T, 1, C.frameLo);
    // grain
    for (let k = 0; k < 3; k++) if (hash(c * 7 + k, r) > 0.5) R(g, x + 3 + Math.floor(hash(c, r + k) * 9), y + 4 + k * 4, 3, 1, C.post);
  }
  function wallFaceExt(g, c, r, isW) {
    const x = c * T, y = r * T;
    R(g, x, y, T, 4, C.frame); R(g, x, y, T, 1, C.frameHi); R(g, x, y + 3, T, 1, C.frameLo);
    R(g, x, y + 4, T, 18, '#9a6a42');
    for (let i = 0; i < T; i += 4) { R(g, x + i, y + 4, 1, 18, '#7d5233'); R(g, x + i + 1, y + 4, 1, 18, '#ad7b4f'); }
    R(g, x, y + 12, T, 2, '#6e4428'); R(g, x, y + 22, T, 2, '#4a2e1c');
    if (!isW(c - 1, r)) R(g, x, y, 3, 24, C.post);
    if (!isW(c + 1, r)) R(g, x + T - 3, y, 3, 24, C.post);
  }
  function wallFace(g, c, r, isW, deco) {
    const x = c * T, y = r * T;           // face spans y+3 .. y+24 (8px into the floor tile below)
    R(g, x, y, T, 4, C.frame); R(g, x, y, T, 1, C.frameHi); R(g, x, y + 3, T, 1, C.frameLo);
    R(g, x, y + 4, T, 12, C.paper);
    for (let i = 0; i < T; i += 4) for (let j = 0; j < 12; j += 4) if (((i + j) / 4 + c) % 2 === 0) { R(g, x + i + 1, y + 5 + j, 1, 1, C.paperDot); R(g, x + i, y + 6 + j, 3, 1, C.paperDot); R(g, x + i + 1, y + 7 + j, 1, 1, C.paperDot); }
    R(g, x, y + 4, T, 1, C.paperShade);
    R(g, x, y + 16, T, 1, C.wainHi); R(g, x, y + 17, T, 5, C.wain);
    for (let i = 3; i < T; i += 5) R(g, x + i, y + 18, 1, 4, C.wainLo);
    R(g, x, y + 22, T, 1, C.wainLo); R(g, x, y + 23, T, 1, C.base);
    if (!isW(c - 1, r) || !isW(c - 1, r + 1) === false) {}
    if (!isW(c - 1, r)) { R(g, x, y, 2, 24, C.post); R(g, x, y, 1, 24, C.frameLo); }
    if (!isW(c + 1, r)) { R(g, x + T - 2, y, 2, 24, C.post); R(g, x + T - 1, y, 1, 24, C.frameLo); }
    if (deco) deco(g, x, y);
  }
  /* ---------- props (x, y = bottom-left of the footprint, in native px) ---------- */
  const P = {
    shoji(g, x, y, glow) {      // window on a wall face: x,y = face tile origin
      R(g, x + 2, y + 5, 12, 11, C.shojiFrame); R(g, x + 3, y + 6, 10, 9, glow ? C.shojiGlow : C.shoji);
      for (let i = 1; i < 3; i++) R(g, x + 3 + i * 10 / 3 | 0, y + 6, 1, 9, C.shojiFrame);
      for (let j = 1; j < 3; j++) R(g, x + 3, y + 6 + j * 3, 10, 1, C.shojiFrame);
    },
    picture(g, x, y, k) {
      R(g, x + 3, y + 6, 10, 8, C.ink); R(g, x + 4, y + 7, 8, 6, k === 1 ? '#7fb4d8' : '#e8c56a');
      if (k === 1) { R(g, x + 4, y + 11, 8, 2, '#5aa646'); R(g, x + 8, y + 8, 2, 2, '#fff2b0'); } else { R(g, x + 5, y + 9, 3, 3, '#d9463b'); R(g, x + 9, y + 8, 2, 4, '#46a758'); }
    },
    fuku(g, x, y) {              // upside-down 福 diamond (CNY)
      const cx = x + 8, cy = y + 10;
      for (let i = 0; i < 6; i++) { R(g, cx - i, cy - 5 + i, i * 2 + 1, 1, C.red); R(g, cx - i, cy + 5 - i, i * 2 + 1, 1, C.red); }
      R(g, cx - 1, cy - 2, 3, 1, C.gold); R(g, cx - 2, cy, 5, 1, C.gold); R(g, cx, cy - 3, 1, 6, C.gold); R(g, cx - 1, cy + 2, 3, 1, C.gold);
    },
    packetBoard(g, x, y, w) {    // red packet wall across w tiles of face
      R(g, x + 1, y + 4, w * T - 2, 17, C.ink); R(g, x + 2, y + 5, w * T - 4, 15, C.gold); R(g, x + 3, y + 6, w * T - 6, 13, '#7a1f1a');
      const n = Math.floor((w * T - 8) / 6);
      for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const px = x + 5 + i * 6, py = y + 7 + j * 6; R(g, px, py, 5, 5, C.red); R(g, px, py, 5, 2, C.redLo); R(g, px + 2, py + 2, 1, 1, C.gold); }
    },
    tvCabinet(g, x, y) {         // 2 tiles wide, base y = bottom of footprint
      R(g, x + 1, y - 2, 30, 2, 'rgba(0,0,0,.25)');
      R(g, x + 1, y - 12, 30, 11, C.ink); R(g, x + 2, y - 11, 28, 9, '#8a5233'); R(g, x + 2, y - 11, 28, 1, '#a8693f');
      R(g, x + 4, y - 8, 11, 5, '#6f3f27'); R(g, x + 17, y - 8, 11, 5, '#6f3f27'); R(g, x + 9, y - 6, 1, 1, C.gold); R(g, x + 22, y - 6, 1, 1, C.gold);
      // CRT
      R(g, x + 4, y - 25, 16, 14, C.ink); R(g, x + 5, y - 24, 14, 12, '#9a9690'); R(g, x + 6, y - 23, 10, 9, '#24323e'); R(g, x + 7, y - 22, 3, 1, '#5d7d94'); R(g, x + 17, y - 21, 1, 1, '#d9463b'); R(g, x + 17, y - 19, 1, 1, '#4a4a4a');
      R(g, x + 6, y - 27, 1, 3, C.ink); R(g, x + 15, y - 28, 1, 4, C.ink);
      // bowl of mandarins
      R(g, x + 22, y - 14, 8, 2, '#c9c2b6'); R(g, x + 23, y - 17, 2, 3, '#f08c2e'); R(g, x + 25, y - 18, 2, 4, '#f39a3a'); R(g, x + 27, y - 17, 2, 3, '#f08c2e'); R(g, x + 25, y - 19, 1, 1, '#46a758');
    },
    chabudai(g, x, y) {          // low table, 2 tiles wide
      R(g, x + 2, y - 2, 28, 2, 'rgba(0,0,0,.25)');
      R(g, x + 3, y - 4, 2, 3, C.ink); R(g, x + 27, y - 4, 2, 3, C.ink);
      R(g, x + 1, y - 12, 30, 9, C.ink); R(g, x + 2, y - 11, 28, 6, '#9b5733'); R(g, x + 2, y - 11, 28, 1, '#c07a4a'); R(g, x + 2, y - 5, 28, 1, '#6f3d22');
      R(g, x + 8, y - 13, 4, 3, '#e9e2d0'); R(g, x + 9, y - 14, 2, 1, '#e9e2d0'); R(g, x + 14, y - 12, 3, 2, '#3f7a4a'); R(g, x + 19, y - 12, 3, 2, '#3f7a4a'); // teapot + cups
    },
    zabuton(g, x, y, col) { R(g, x + 2, y - 9, 12, 8, C.ink); R(g, x + 3, y - 8, 10, 6, col); R(g, x + 3, y - 8, 10, 1, '#fff3'); R(g, x + 7, y - 6, 2, 2, C.gold); },
    andon(g, x, y) {             // paper floor lamp (light source)
      R(g, x + 4, y - 2, 8, 2, 'rgba(0,0,0,.25)');
      R(g, x + 3, y - 4, 10, 3, C.ink); R(g, x + 4, y - 3, 8, 1, '#7a4a2a');
      R(g, x + 3, y - 20, 10, 17, C.ink); R(g, x + 4, y - 19, 8, 15, '#ffd98a'); R(g, x + 5, y - 18, 6, 13, '#fff1c4');
      R(g, x + 4, y - 19, 8, 1, '#7a4a2a'); R(g, x + 8, y - 19, 1, 15, '#c9973a'); R(g, x + 4, y - 12, 8, 1, '#c9973a');
      R(g, x + 5, y - 22, 6, 2, C.ink); R(g, x + 6, y - 21, 4, 1, '#7a4a2a');
    },
    plant(g, x, y) {
      R(g, x + 3, y - 2, 10, 2, 'rgba(0,0,0,.25)');
      R(g, x + 4, y - 8, 8, 7, C.ink); R(g, x + 5, y - 7, 6, 5, '#b5643c'); R(g, x + 5, y - 7, 6, 1, '#cf7b4c');
      const L = [[2, -18, 5, 5], [8, -20, 5, 6], [4, -24, 6, 6], [0, -13, 5, 4], [11, -14, 5, 4], [6, -15, 5, 6]];
      L.forEach(([a, b, w, h], i) => { R(g, x + a, y + b, w, h, C.ink); R(g, x + a + 1, y + b + 1, w - 2, h - 2, i % 2 ? C.grass[0] : C.grass[1]); R(g, x + a + 1, y + b + 1, w - 3, 1, C.grass[2]); });
    },
    shoeRack(g, x, y) {
      R(g, x + 1, y - 2, 14, 2, 'rgba(0,0,0,.25)');
      R(g, x + 1, y - 15, 14, 14, C.ink); R(g, x + 2, y - 14, 12, 12, '#8a5233'); R(g, x + 2, y - 14, 12, 1, '#a8693f');
      R(g, x + 3, y - 11, 10, 3, '#6f3f27'); R(g, x + 3, y - 6, 10, 3, '#6f3f27'); R(g, x + 7, y - 10, 2, 1, C.gold); R(g, x + 7, y - 5, 2, 1, C.gold);
    },
    umbrella(g, x, y) { R(g, x + 5, y - 9, 6, 8, C.ink); R(g, x + 6, y - 8, 4, 6, '#6c6d75'); R(g, x + 6, y - 15, 1, 7, '#3e63dd'); R(g, x + 8, y - 16, 1, 8, '#e5484d'); R(g, x + 5, y - 16, 2, 1, '#3e63dd'); R(g, x + 8, y - 17, 2, 1, '#e5484d'); },
    shoes(g, x, y, col) { R(g, x, y, 3, 2, C.ink); R(g, x + 4, y, 3, 2, C.ink); R(g, x, y, 2, 1, col); R(g, x + 4, y, 2, 1, col); },
    lantern(g, x, y) {          // hanging red lantern, x,y = bottom centre
      R(g, x, y - 26, 1, 8, '#3a2a1a');
      R(g, x - 4, y - 18, 9, 2, C.goldLo); R(g, x - 5, y - 16, 11, 9, C.ink); R(g, x - 4, y - 15, 9, 7, C.red); R(g, x - 2, y - 15, 1, 7, C.redLo); R(g, x + 2, y - 15, 1, 7, '#e8665a');
      R(g, x - 4, y - 7, 9, 2, C.goldLo); R(g, x, y - 5, 1, 4, C.gold); R(g, x - 1, y - 2, 3, 1, C.gold);
    },
    rug(g, x, y, w, h) {        // decorative, walkable
      R(g, x, y, w, h, '#a9332c'); R(g, x + 1, y + 1, w - 2, h - 2, '#c43d33'); R(g, x + 3, y + 3, w - 6, h - 6, '#a9332c'); R(g, x + 4, y + 4, w - 8, h - 8, '#c43d33');
      for (let i = x + 6; i < x + w - 6; i += 6) for (let j = y + 6; j < y + h - 6; j += 6) { R(g, i, j, 2, 2, C.gold); }
      R(g, x, y, w, 1, '#e0b25a'); R(g, x, y + h - 1, w, 1, '#7a201b');
    },
    /* --- more rooms --- */
    bookshelf(g, x, y, w) {      // w tiles wide, base y
      const W = w * T; R(g, x + 1, y - 2, W - 2, 2, 'rgba(0,0,0,.25)');
      R(g, x + 1, y - 28, W - 2, 27, C.ink); R(g, x + 2, y - 27, W - 4, 25, '#7d4a2c'); R(g, x + 2, y - 27, W - 4, 1, '#9b6038');
      const cols = ['#d9463b', '#3e63dd', '#46a758', '#f2c94c', '#8e4ec6', '#f08c2e', '#e9e2d0'];
      for (let sh = 0; sh < 3; sh++) { const sy = y - 25 + sh * 8; R(g, x + 3, sy + 6, W - 6, 1, '#5a3420');
        for (let bx = x + 4; bx < x + W - 5; bx += 3) { if (ART.hash(bx, sh) > 0.85) { bx += 2; continue; } const h = 4 + Math.floor(ART.hash(bx, sh + 9) * 3); R(g, bx, sy + 6 - h, 2, h, cols[Math.floor(ART.hash(bx + 3, sh) * 7)]); } }
    },
    counter(g, x, y, w) {        // kitchen counter with sink + stove
      const W = w * T; R(g, x + 1, y - 2, W - 2, 2, 'rgba(0,0,0,.25)');
      R(g, x, y - 16, W, 15, C.ink); R(g, x + 1, y - 15, W - 2, 4, '#d8d4cc'); R(g, x + 1, y - 11, W - 2, 9, '#a8683e'); R(g, x + 1, y - 15, W - 2, 1, '#f0ece4');
      for (let i = 0; i < w; i++) { R(g, x + i * T + 3, y - 9, 10, 6, '#8a5233'); R(g, x + i * T + 7, y - 7, 2, 1, C.gold); }
      R(g, x + 4, y - 15, 10, 3, '#9fb3c2'); R(g, x + 8, y - 19, 2, 4, '#9aa0a6');                 // sink + tap
      R(g, x + W - 26, y - 15, 9, 3, '#3a3a40'); R(g, x + W - 24, y - 14, 5, 1, '#f08c2e');       // stove
      R(g, x + W - 25, y - 21, 7, 6, C.ink); R(g, x + W - 24, y - 20, 5, 4, '#c9c2b6');            // pot
      R(g, x + W - 13, y - 19, 7, 4, C.ink); R(g, x + W - 12, y - 18, 5, 3, '#e9e2d0'); R(g, x + W - 11, y - 20, 3, 1, '#9aa0a6'); // rice cooker
    },
    fridge(g, x, y) {
      R(g, x + 1, y - 2, 14, 2, 'rgba(0,0,0,.25)');
      R(g, x + 1, y - 30, 14, 29, C.ink); R(g, x + 2, y - 29, 12, 27, '#e9eef0'); R(g, x + 2, y - 19, 12, 1, '#a9b3b8'); R(g, x + 12, y - 27, 1, 6, '#a9b3b8'); R(g, x + 12, y - 16, 1, 8, '#a9b3b8');
      R(g, x + 4, y - 26, 3, 3, C.red); R(g, x + 8, y - 24, 2, 2, '#46a758'); R(g, x + 5, y - 14, 4, 4, C.red); R(g, x + 6, y - 13, 2, 2, C.gold);   // magnets + 福
    },
    diningTable(g, x, y) {       // 2x2 tiles, reunion dinner
      R(g, x + 1, y - 2, 30, 2, 'rgba(0,0,0,.25)');
      R(g, x + 2, y - 5, 2, 4, C.ink); R(g, x + 28, y - 5, 2, 4, C.ink);
      R(g, x, y - 30, 32, 26, C.ink); R(g, x + 1, y - 29, 30, 21, '#9b5733'); R(g, x + 1, y - 29, 30, 1, '#c07a4a'); R(g, x + 1, y - 8, 30, 3, '#6f3d22');
      R(g, x + 11, y - 24, 10, 9, C.ink); R(g, x + 12, y - 23, 8, 7, '#c9c2b6'); R(g, x + 13, y - 22, 6, 4, '#c8452e'); R(g, x + 14, y - 22, 1, 1, '#f2c94c'); R(g, x + 17, y - 21, 1, 1, '#46a758'); // hotpot
      R(g, x + 15, y - 27, 1, 3, 'rgba(255,255,255,.5)'); R(g, x + 17, y - 28, 1, 3, 'rgba(255,255,255,.4)');
      R(g, x + 3, y - 26, 7, 4, '#e9e2d0'); R(g, x + 4, y - 25, 5, 2, '#d98a2b');         // fish
      R(g, x + 23, y - 26, 6, 4, '#e9e2d0'); R(g, x + 24, y - 25, 2, 2, '#f08c2e'); R(g, x + 26, y - 25, 2, 2, '#f39a3a'); // oranges
      for (const bx of [4, 25]) { R(g, x + bx, y - 15, 4, 3, '#f4f1ea'); R(g, x + bx + 1, y - 15, 2, 1, '#fff'); }
      R(g, x + 9, y - 13, 3, 2, '#f4f1ea'); R(g, x + 20, y - 13, 3, 2, '#f4f1ea');
    },
    chair(g, x, y, side) {
      R(g, x + 3, y - 2, 10, 2, 'rgba(0,0,0,.25)');
      R(g, x + 3, y - 10, 10, 9, C.ink); R(g, x + 4, y - 9, 8, 4, '#a8683e'); R(g, x + 4, y - 5, 1, 4, '#6f3d22'); R(g, x + 11, y - 5, 1, 4, '#6f3d22');
      const bx = side < 0 ? x + 3 : x + 11; R(g, bx, y - 18, 2, 10, C.ink); R(g, bx, y - 17, 1, 8, '#a8683e');
    },
    lowDesk(g, x, y, w) {
      const W = w * T; R(g, x + 1, y - 2, W - 2, 2, 'rgba(0,0,0,.25)');
      R(g, x + 1, y - 10, W - 2, 9, C.ink); R(g, x + 2, y - 9, W - 4, 5, '#8a5233'); R(g, x + 2, y - 9, W - 4, 1, '#a8693f'); R(g, x + 3, y - 4, 2, 3, C.ink); R(g, x + W - 5, y - 4, 2, 3, C.ink);
      R(g, x + 6, y - 11, 8, 3, '#f4f1ea'); R(g, x + 8, y - 10, 1, 1, '#2b1d1a'); R(g, x + 10, y - 10, 2, 1, '#2b1d1a'); R(g, x + W - 9, y - 13, 2, 4, '#2b1d1a'); // paper + brush
    },
    scroll(g, x, y, ch) {        // wall face hanging scroll
      R(g, x + 4, y + 4, 8, 1, '#5a3420'); R(g, x + 5, y + 5, 6, 13, '#f4ecd8'); R(g, x + 5, y + 5, 6, 1, '#c9a45a'); R(g, x + 4, y + 18, 8, 1, '#5a3420');
      ART.label && 0; g.fillStyle = '#2b1d1a'; g.font = '6px serif'; g.textAlign = 'center'; g.fillText(ch, x + 8, y + 14);
    },
    couplet(g, x, y, left) {     // red vertical couplet on an exterior face
      const cx = left ? x + 9 : x + 2;
      R(g, cx, y + 3, 5, 19, C.ink); R(g, cx + 1, y + 4, 3, 17, C.red);
      for (let k = 0; k < 4; k++) R(g, cx + 2, y + 6 + k * 4, 1, 2, C.gold);
    },
    firecracker(g, x, y) {       // hanging string of firecrackers, x,y top
      R(g, x, y, 1, 4, '#3a2a1a');
      for (let k = 0; k < 6; k++) { const yy = y + 4 + k * 3, side = k % 2 ? 1 : -2; R(g, x + side, yy, 2, 3, C.red); R(g, x + side, yy, 2, 1, C.gold); }
      R(g, x - 1, y + 22, 3, 2, C.gold);
    },
    toilet(g, x, y) { R(g, x + 4, y - 2, 8, 2, 'rgba(0,0,0,.2)'); R(g, x + 4, y - 18, 8, 7, C.ink); R(g, x + 5, y - 17, 6, 5, '#f4f6f7'); R(g, x + 3, y - 12, 10, 11, C.ink); R(g, x + 4, y - 11, 8, 9, '#f4f6f7'); R(g, x + 5, y - 10, 6, 6, '#cfd8dc'); },
    sinkStand(g, x, y) { R(g, x + 3, y - 14, 10, 13, C.ink); R(g, x + 4, y - 13, 8, 4, '#f4f6f7'); R(g, x + 5, y - 12, 6, 2, '#9fb3c2'); R(g, x + 6, y - 9, 4, 8, '#e0e4e6'); R(g, x + 5, y - 24, 6, 8, C.ink); R(g, x + 6, y - 23, 4, 6, '#a9c7d8'); },
    bathtub(g, x, y) {
      R(g, x + 1, y - 2, 30, 2, 'rgba(0,0,0,.2)'); R(g, x + 1, y - 16, 30, 15, C.ink); R(g, x + 2, y - 15, 28, 13, '#8a5a34'); R(g, x + 4, y - 13, 24, 8, '#7fc4d8'); R(g, x + 5, y - 12, 8, 1, '#c8ecf5');
      R(g, x + 20, y - 18, 1, 3, 'rgba(255,255,255,.5)'); R(g, x + 23, y - 19, 1, 3, 'rgba(255,255,255,.4)');
    },
    futon(g, x, y, col) {        // folded futon stack, 2 tiles wide
      R(g, x + 1, y - 2, 30, 2, 'rgba(0,0,0,.2)');
      R(g, x + 1, y - 14, 30, 13, C.ink); R(g, x + 2, y - 13, 28, 5, col); R(g, x + 2, y - 8, 28, 5, '#f4f1ea'); R(g, x + 2, y - 13, 28, 1, '#fff6'); R(g, x + 2, y - 8, 28, 1, '#d9d2c4');
      for (let i = 6; i < 28; i += 6) R(g, x + i, y - 12, 2, 2, '#fff4');
    },
    wardrobe(g, x, y) {          // 1 wide, 2 tall
      R(g, x + 1, y - 2, 14, 2, 'rgba(0,0,0,.25)'); R(g, x + 1, y - 34, 14, 33, C.ink); R(g, x + 2, y - 33, 12, 31, '#8a5233'); R(g, x + 2, y - 33, 12, 1, '#a8693f');
      R(g, x + 7, y - 31, 1, 27, '#5a3420'); R(g, x + 5, y - 20, 1, 3, C.gold); R(g, x + 9, y - 20, 1, 3, C.gold);
    },
    desk(g, x, y) { R(g, x + 1, y - 2, 14, 2, 'rgba(0,0,0,.25)'); R(g, x + 1, y - 14, 14, 13, C.ink); R(g, x + 2, y - 13, 12, 4, '#a8683e'); R(g, x + 2, y - 9, 3, 7, '#8a5233'); R(g, x + 11, y - 9, 3, 7, '#8a5233'); R(g, x + 6, y - 16, 4, 3, '#3e63dd'); R(g, x + 10, y - 15, 2, 2, C.red); },
    plumVase(g, x, y) {          // plum blossom branch (CNY)
      R(g, x + 5, y - 9, 6, 8, C.ink); R(g, x + 6, y - 8, 4, 6, '#2f6b8f'); R(g, x + 6, y - 8, 4, 1, '#5d97b8');
      R(g, x + 7, y - 20, 1, 11, '#5a3420'); R(g, x + 8, y - 17, 3, 1, '#5a3420'); R(g, x + 4, y - 15, 3, 1, '#5a3420'); R(g, x + 10, y - 22, 1, 5, '#5a3420');
      for (const [a, b] of [[6, -21], [9, -18], [4, -16], [11, -23], [8, -14], [3, -13]]) { R(g, x + a, y + b, 2, 2, '#f26b8a'); R(g, x + a, y + b, 1, 1, '#ffd0dc'); }
    },
    orangeTree(g, x, y) {        // potted mandarin tree (CNY)
      R(g, x + 2, y - 2, 12, 2, 'rgba(0,0,0,.25)');
      R(g, x + 3, y - 8, 10, 7, C.ink); R(g, x + 4, y - 7, 8, 5, C.red); R(g, x + 4, y - 7, 8, 1, C.gold); R(g, x + 7, y - 5, 2, 1, C.gold);
      R(g, x + 7, y - 12, 2, 4, '#5a3420');
      R(g, x, y - 26, 16, 15, C.ink); R(g, x + 1, y - 25, 14, 13, '#3f8a3a'); R(g, x + 2, y - 25, 10, 3, '#5aa646');
      for (const [a, b] of [[3, -22], [9, -24], [11, -18], [5, -17], [8, -20], [2, -16]]) { R(g, x + a, y + b, 2, 2, '#f08c2e'); R(g, x + a, y + b, 1, 1, '#ffc27a'); }
      R(g, x + 6, y - 14, 4, 3, C.red); R(g, x + 7, y - 13, 2, 1, C.gold);   // red tag
    },
    tree(g, x, y) {
      R(g, x - 6, y - 3, 28, 4, 'rgba(0,0,0,.22)');
      R(g, x + 6, y - 12, 4, 11, C.ink); R(g, x + 7, y - 12, 2, 11, '#7a4a2a');
      R(g, x - 6, y - 36, 28, 26, C.ink);
      R(g, x - 5, y - 35, 26, 24, '#3f8a3a'); R(g, x - 3, y - 35, 18, 6, '#5aa646'); R(g, x - 5, y - 18, 26, 6, '#2f6b2e'); R(g, x + 12, y - 30, 6, 6, '#5aa646');
      R(g, x, y - 31, 3, 2, '#78c457'); R(g, x + 8, y - 26, 3, 2, '#78c457'); R(g, x + 15, y - 22, 3, 2, '#78c457');
    },
    slide(g, x, y) {             // 2x2 tiles
      R(g, x + 1, y - 2, 30, 3, 'rgba(0,0,0,.22)');
      R(g, x + 2, y - 30, 3, 29, C.ink); R(g, x + 3, y - 29, 1, 28, '#c0473f'); R(g, x + 9, y - 30, 3, 29, C.ink); R(g, x + 10, y - 29, 1, 28, '#c0473f');
      for (let k = 0; k < 5; k++) R(g, x + 3, y - 26 + k * 5, 8, 1, '#c0473f');
      R(g, x + 2, y - 32, 12, 4, C.ink); R(g, x + 3, y - 31, 10, 2, '#f2c94c');
      R(g, x + 12, y - 30, 4, 4, C.ink); for (let k = 0; k < 8; k++) R(g, x + 13 + k * 2, y - 29 + k * 3, 5, 4, k % 2 ? '#3e63dd' : '#4a6fc4');
    },
    sandbox(g, x, y, w, h) { const W = w * T, Hh = h * T; R(g, x, y - Hh, W, Hh, '#7a4a2a'); R(g, x + 2, y - Hh + 2, W - 4, Hh - 4, '#ead18f'); R(g, x + 6, y - Hh + 7, 6, 3, '#d4b26c'); R(g, x + 20, y - 10, 5, 4, C.red); R(g, x + 21, y - 12, 3, 2, '#3e63dd'); R(g, x + 30, y - Hh + 8, 4, 4, '#46a758'); },
    catPedestal(g, x, y, col) {  // scale for a cat, x = centre
      R(g, x - 9, y - 1, 18, 2, 'rgba(0,0,0,.25)');
      R(g, x - 8, y - 8, 16, 8, C.ink); R(g, x - 7, y - 7, 14, 6, '#8a5233'); R(g, x - 7, y - 7, 14, 1, '#a8693f');
      R(g, x - 9, y - 10, 18, 3, C.ink); R(g, x - 8, y - 9, 16, 1, col); R(g, x - 1, y - 6, 2, 3, C.gold);
    },
    lanternString(g, x1, x2, y) { // sagging string with small lanterns
      for (let x = x1; x <= x2; x++) { const t = (x - x1) / (x2 - x1), yy = Math.round(y + Math.sin(t * Math.PI) * 6); R(g, x, yy, 1, 1, '#3a2a1a'); }
      for (let x = x1 + 12; x < x2 - 6; x += 24) { const t = (x - x1) / (x2 - x1), yy = Math.round(y + Math.sin(t * Math.PI) * 6); R(g, x - 3, yy + 1, 7, 7, C.ink); R(g, x - 2, yy + 2, 5, 5, C.red); R(g, x - 2, yy + 2, 5, 1, C.gold); R(g, x, yy + 8, 1, 2, C.gold); }
    },
    plaque(g, x, y, text) {       // small wooden name sign, x = centre
      g.font = '6px system-ui,"PingFang SC",sans-serif'; const w = Math.ceil(g.measureText(text).width) + 8;
      R(g, Math.round(x - w / 2), y, w, 9, C.ink); R(g, Math.round(x - w / 2) + 1, y + 1, w - 2, 7, '#6e3b2a'); g.textAlign = 'center'; g.fillStyle = '#ffe6b0'; g.fillText(text, x, y + 7);
    },
    stepEdge(g, x, y, w) { R(g, x, y - 1, w, 1, C.woodHi); R(g, x, y, w, 2, '#6f4226'); R(g, x, y + 2, w, 1, 'rgba(0,0,0,.3)'); },
  };
  /* ---------- characters ---------- */
  function lighten(hex, a) { const n = parseInt(hex.slice(1), 16), m = v => Math.round(v + (255 - v) * a); return `rgb(${m(n >> 16)},${m(n >> 8 & 255)},${m(n & 255)})`; }
  function darken(hex, a) { const n = parseInt(hex.slice(1), 16), m = v => Math.round(v * (1 - a)); return `rgb(${m(n >> 16)},${m(n >> 8 & 255)},${m(n & 255)})`; }
  function person(g, x, y, p, f, step) {     // x,y = feet centre
    x = Math.round(x); y = Math.round(y); step = step || 0;
    const S = (a, b, w, h, c) => R(g, x + a, y + b, w, h, c), ink = C.ink, skin = '#f6cfa6', skinLo = '#e2ad85', hair = p.hair || '#3b2622';
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x - 5, y - 1, 10, 2); g.fillRect(x - 4, y, 8, 1);
    if (p.deco === 'lion') { S(-9, -24, 18, 14, ink); S(-8, -23, 16, 12, '#d98a2b'); S(-7, -22, 14, 3, '#f0a83c'); }
    // legs
    S(-4, -4, 3, 4, ink); S(1, -4, 3, 4, ink); S(-3, -3 - (step === 1 ? 1 : 0), 1, 2, '#3a3a44'); S(2, -3 - (step === 2 ? 1 : 0), 1, 2, '#3a3a44');
    // body
    S(-5, -11, 10, 8, ink); S(-4, -10, 8, 6, p.col); S(-4, -10, 8, 1, lighten(p.col, .35)); S(-4, -5, 8, 1, darken(p.col, .3));
    if (p.tang) { S(-1, -10, 1, 6, '#f2c94c'); S(1, -9, 1, 1, '#f2c94c'); S(1, -7, 1, 1, '#f2c94c'); }
    S(-6, -10, 2, 5, ink); S(4, -10, 2, 5, ink); S(-5, -9, 1, 3, p.col); S(5, -9, 1, 3, p.col); S(-5, -6, 1, 1, skin); S(5, -6, 1, 1, skin);
    // head
    S(-6, -22, 12, 12, ink); S(-5, -21, 10, 10, skin); S(-5, -12, 10, 1, skinLo);
    if (f !== 'u') {
      S(-5, -21, 10, 3, hair); S(-5, -18, 2, 3, hair); S(3, -18, 2, 3, hair);
      if (p.bald) { S(-5, -21, 10, 3, skin); S(-5, -19, 2, 3, '#e8e4dc'); S(3, -19, 2, 3, '#e8e4dc'); }
      if (f === 'd') { S(-3, -16, 1, 2, ink); S(2, -16, 1, 2, ink); S(-4, -13, 2, 1, '#f3a0a0'); S(2, -13, 2, 1, '#f3a0a0'); }
      if (f === 'l') { S(-4, -16, 1, 2, ink); }
      if (f === 'r') { S(3, -16, 1, 2, ink); }
      if (p.beard) { S(-3, -13, 6, 3, '#f4f1ea'); S(-2, -10, 4, 2, '#f4f1ea'); S(-3, -14, 6, 1, '#e0dcd2'); }
    } else S(-5, -21, 10, 8, hair);
    const hy = -22;
    switch (p.deco) {
      case 'hat': S(-8, hy, 16, 2, ink); S(-7, hy, 14, 1, '#333'); S(-5, hy - 6, 10, 6, ink); S(-4, hy - 5, 8, 5, '#2f2f36'); S(-4, hy - 2, 8, 1, C.red); break;
      case 'cat': S(-6, hy - 3, 4, 4, ink); S(2, hy - 3, 4, 4, ink); S(-5, hy - 2, 2, 2, hair); S(3, hy - 2, 2, 2, hair); S(-4, hy - 1, 1, 1, '#f3a0a0'); S(4, hy - 1, 1, 1, '#f3a0a0'); break;
      case 'bunny': S(-5, hy - 9, 4, 10, ink); S(1, hy - 9, 4, 10, ink); S(-4, hy - 8, 2, 8, '#fafafa'); S(2, hy - 8, 2, 8, '#fafafa'); S(-3, hy - 7, 1, 5, '#f3a0a0'); S(3, hy - 7, 1, 5, '#f3a0a0'); break;
      case 'bow': S(1, hy - 2, 8, 5, ink); S(2, hy - 1, 2, 3, C.red); S(6, hy - 1, 2, 3, C.red); S(4, hy, 2, 1, '#9b1c1c'); break;
      case 'crown': S(-5, hy - 5, 10, 5, ink); S(-4, hy - 3, 8, 3, C.gold); S(-4, hy - 4, 1, 1, C.gold); S(0, hy - 4, 1, 1, C.gold); S(3, hy - 4, 1, 1, C.gold); S(-1, hy - 2, 2, 1, C.red); break;
      case 'orange': S(-5, hy - 6, 10, 7, ink); S(-4, hy - 5, 8, 5, '#f08c2e'); S(-3, hy - 4, 3, 1, '#ffc27a'); S(0, hy - 8, 3, 3, ink); S(1, hy - 7, 1, 1, '#46a758'); break;
    }
  }
  return {T, C, hash, R, floor, wallTop, wallFace, wallFaceExt, P, person, lighten, darken};
})();
if (typeof module !== 'undefined') module.exports = ART;
