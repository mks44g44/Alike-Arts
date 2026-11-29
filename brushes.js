'use strict';
/* Alike Arts — brush tips, presets and the stamping engine */
(function () {
  const TIP = 128, tipCache = {}, mipCache = {}; let tintCache = new Map();
  function px(x, fn) { const im = x.getImageData(0, 0, TIP, TIP), d = im.data; for (let i = 0, o = 3; i < TIP * TIP; i++, o += 4) d[o] = clamp(fn(d[o] / 255, i) * 255, 0, 255); x.putImageData(im, 0, 0); }
  function poly(x, pts) { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill(); }
  function starPts(n, r1, r2, rot) { const p = []; for (let i = 0; i < n * 2; i++) { const a = (rot || -Math.PI / 2) + i * Math.PI / n, r = i % 2 ? r2 : r1; p.push([64 + Math.cos(a) * r, 64 + Math.sin(a) * r]); } return p; }
  const TIPS = {
    round(x, hd) { const g = x.createRadialGradient(64, 64, 0, 64, 64, 62); for (let i = 0; i <= 12; i++) { const t = i / 12; let a = t <= hd ? 1 : 1 - (t - hd) / (1 - hd + 1e-6); a = a * a * (3 - 2 * a); g.addColorStop(t, `rgba(255,255,255,${a})`); } x.fillStyle = g; x.fillRect(0, 0, TIP, TIP); },
    square(x, hd) { if (hd >= .97) { x.fillRect(2, 2, 124, 124); return; } px(x, (a, i) => { const t = Math.max(Math.abs(i % TIP + .5 - 64), Math.abs((i / TIP | 0) + .5 - 64)) / 62; let v = t <= hd ? 1 : 1 - (t - hd) / (1 - hd + 1e-6); v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }); },
    pixel(x) { x.fillRect(0, 0, TIP, TIP); },
    chalk(x, hd, r) { TIPS.round(x, .88); px(x, a => a * (r() < .42 ? 0 : .45 + r() * .55)); },
    charcoal(x, hd, r) { TIPS.round(x, .6); px(x, a => a * (r() < .6 ? 0 : r())); },
    pencil(x, hd, r) { TIPS.round(x, .45); px(x, a => a * (r() < .3 ? .15 : .55 + r() * .45)); },
    noise(x, hd, r) { TIPS.round(x, .3); px(x, a => r() < .8 ? 0 : a * (.5 + r() * .5)); },
    bristle(x, hd, r) { for (let i = 0; i < 52; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 52; x.globalAlpha = .45 + r() * .55; x.beginPath(); x.arc(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, 2 + r() * 5, 0, TAU); x.fill(); } },
    dry(x, hd, r) { for (let i = 0; i < 20; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 54; x.globalAlpha = .5 + r() * .5; x.beginPath(); x.arc(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, 1.5 + r() * 3.5, 0, TAU); x.fill(); } },
    flat(x, hd, r) { for (let i = 0; i < 30; i++) { x.globalAlpha = .5 + r() * .5; x.beginPath(); x.arc(64 + (r() - .5) * 24, 6 + i * 4 + r() * 2, 2 + r() * 3, 0, TAU); x.fill(); } },
    sponge(x, hd, r) { for (let i = 0; i < 80; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 48; x.globalAlpha = .15 + r() * .5; x.beginPath(); x.arc(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, 3 + r() * 10, 0, TAU); x.fill(); } x.globalAlpha = 1; px(x, a => a * (r() < .25 ? .3 : 1)); },
    splatter(x, hd, r) { for (let i = 0; i < 28; i++) { const a = r() * TAU, d = Math.pow(r(), .7) * 56; x.beginPath(); x.arc(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, .8 + Math.pow(r(), 3) * 10, 0, TAU); x.fill(); } },
    spray(x, hd, r) { for (let i = 0; i < 260; i++) { const a = r() * TAU, d = (r() + r() + r()) / 3 * 60; x.globalAlpha = .4 + r() * .6; x.beginPath(); x.arc(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, .6 + r() * 1.2, 0, TAU); x.fill(); } },
    star(x) { poly(x, starPts(5, 60, 25)); },
    sparkle(x) { const g = x.createRadialGradient(64, 64, 0, 64, 64, 30); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, TIP, TIP); x.fillStyle = '#fff'; poly(x, starPts(4, 62, 6)); poly(x, starPts(4, 30, 5, -Math.PI / 4)); },
    heart(x) { x.beginPath(); x.moveTo(64, 112); x.bezierCurveTo(-10, 60, 20, 4, 64, 36); x.bezierCurveTo(108, 4, 138, 60, 64, 112); x.fill(); },
    leaf(x) { x.beginPath(); x.moveTo(64, 4); x.quadraticCurveTo(116, 60, 64, 124); x.quadraticCurveTo(12, 60, 64, 4); x.fill(); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 3; x.beginPath(); x.moveTo(64, 20); x.lineTo(64, 124); x.stroke(); },
    petal(x) { x.beginPath(); x.moveTo(64, 120); x.bezierCurveTo(10, 80, 20, 20, 54, 8); x.lineTo(64, 22); x.lineTo(74, 8); x.bezierCurveTo(108, 20, 118, 80, 64, 120); x.fill(); },
    grass(x, hd, r) { for (let i = 0; i < 7; i++) { const bx = 20 + i * 14 + r() * 6, tx = bx + (r() - .5) * 50, ty = 6 + r() * 40; x.beginPath(); x.moveTo(bx - 4, 124); x.quadraticCurveTo(bx + (tx - bx) * .2, 60, tx, ty); x.quadraticCurveTo(bx + (tx - bx) * .4 + 4, 64, bx + 4, 124); x.fill(); } },
    cloud(x, hd, r) { for (let i = 0; i < 9; i++) { const a = r() * TAU, d = r() * 30, R = 18 + r() * 18, cx = 64 + Math.cos(a) * d, cy = 64 + Math.sin(a) * d * .6, g = x.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, TIP, TIP); } },
    snow(x) { x.lineWidth = 7; x.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; x.beginPath(); x.moveTo(64 - Math.cos(a) * 56, 64 - Math.sin(a) * 56); x.lineTo(64 + Math.cos(a) * 56, 64 + Math.sin(a) * 56); x.stroke(); } x.lineWidth = 5; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, cx = 64 + Math.cos(a) * 36, cy = 64 + Math.sin(a) * 36; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a + s * .9) * 16, cy + Math.sin(a + s * .9) * 16); x.stroke(); } } },
    bubble(x) { x.lineWidth = 6; x.beginPath(); x.arc(64, 64, 56, 0, TAU); x.stroke(); x.globalAlpha = .15; x.fill(); x.globalAlpha = .9; x.beginPath(); x.ellipse(42, 40, 12, 7, -.7, 0, TAU); x.fill(); },
    ring(x) { x.lineWidth = 14; x.beginPath(); x.arc(64, 64, 50, 0, TAU); x.stroke(); },
    diamond(x) { poly(x, [[64, 2], [108, 64], [64, 126], [20, 64]]); },
    tri(x) { poly(x, [[64, 6], [122, 114], [6, 114]]); },
    hex(x) { poly(x, starPts(6, 60, 52)); },
    hatch(x) { x.lineWidth = 4; x.lineCap = 'round'; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(10 + i * 18, 8 + (i % 2) * 6); x.lineTo(10 + i * 18, 120 - (i % 3) * 8); x.stroke(); } },
    cross(x) { x.lineWidth = 3; x.lineCap = 'round'; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(14 + i * 20, 8); x.lineTo(14 + i * 20, 120); x.stroke(); x.beginPath(); x.moveTo(8, 14 + i * 20); x.lineTo(120, 14 + i * 20); x.stroke(); } },
    drop(x) { x.beginPath(); x.moveTo(64, 4); x.bezierCurveTo(120, 70, 100, 124, 64, 124); x.bezierCurveTo(28, 124, 8, 70, 64, 4); x.fill(); },
    fur(x, hd, r) { x.lineCap = 'round'; for (let i = 0; i < 26; i++) { const y = 6 + r() * 116, x0 = 8 + r() * 40; x.lineWidth = 1 + r() * 2.5; x.globalAlpha = .5 + r() * .5; x.beginPath(); x.moveTo(x0, y); x.quadraticCurveTo(x0 + 30, y + (r() - .5) * 14, x0 + 50 + r() * 28, y + (r() - .5) * 18); x.stroke(); } },
    stitch(x) { x.beginPath(); x.roundRect(8, 50, 112, 28, 14); x.fill(); },
    rake(x) { for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(64, 12 + i * 26, 7, 0, TAU); x.fill(); } },
    strands(x, hd, r) { for (let i = 0; i < 12; i++) { x.globalAlpha = .5 + r() * .5; x.beginPath(); x.arc(64 + (r() - .5) * 10, 6 + i * 10.5, 1 + r() * 3.2, 0, TAU); x.fill(); } },
    blot(x, hd, r) { x.beginPath(); for (let i = 0; i < 40; i++) { const a = i * TAU / 40, R = 34 + r() * 16 + Math.sin(a * 3) * 6; i ? x.lineTo(64 + Math.cos(a) * R, 64 + Math.sin(a) * R) : x.moveTo(64 + R, 64); } x.closePath(); x.fill(); for (let i = 0; i < 6; i++) { const a = r() * TAU; x.beginPath(); x.arc(64 + Math.cos(a) * 56, 64 + Math.sin(a) * 56, 1 + r() * 4, 0, TAU); x.fill(); } },
    plus(x) { x.fillRect(52, 8, 24, 112); x.fillRect(8, 52, 112, 24); },
    arrow(x) { poly(x, [[8, 50], [70, 50], [70, 22], [122, 64], [70, 106], [70, 78], [8, 78]]); },
    moon(x) { x.beginPath(); x.arc(64, 64, 56, 0, TAU); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(88, 50, 48, 0, TAU); x.fill(); },
    flower(x) { for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2; x.beginPath(); x.ellipse(64 + Math.cos(a) * 32, 64 + Math.sin(a) * 32, 28, 17, a, 0, TAU); x.fill(); } x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(64, 64, 10, 0, TAU); x.fill(); },
    dust(x, hd, r) { for (let i = 0; i < 46; i++) { x.globalAlpha = .4 + r() * .6; x.beginPath(); x.arc(6 + r() * 116, 6 + r() * 116, .8 + r() * r() * 2.6, 0, TAU); x.fill(); } },
    swirl(x) { x.lineWidth = 8; x.lineCap = 'round'; x.beginPath(); for (let i = 0; i < 90; i++) { const a = i * .16, R = 4 + i * .58; i ? x.lineTo(64 + Math.cos(a) * R, 64 + Math.sin(a) * R) : x.moveTo(68, 64); } x.stroke(); },
    wave(x) { x.lineWidth = 10; x.lineCap = 'round'; x.beginPath(); for (let i = 0; i <= 60; i++) { const px_ = 6 + i * 116 / 60, py = 64 + Math.sin(i / 60 * TAU) * 30; i ? x.lineTo(px_, py) : x.moveTo(px_, py); } x.stroke(); },
    bolt(x) { poly(x, [[70, 2], [28, 70], [58, 70], [44, 126], [100, 50], [68, 50], [92, 2]]); },
    scale(x) { x.lineWidth = 12; x.lineCap = 'round'; x.beginPath(); x.arc(64, 30, 54, .12 * Math.PI, .88 * Math.PI); x.stroke(); },
    brick(x) { x.lineWidth = 7; x.strokeRect(6, 10, 116, 50); x.strokeRect(-52, 60, 116, 54); x.strokeRect(64, 60, 116, 54); },
    feather(x) { x.beginPath(); x.moveTo(64, 2); x.bezierCurveTo(110, 30, 100, 90, 64, 118); x.bezierCurveTo(28, 90, 18, 30, 64, 2); x.fill(); x.fillRect(62, 100, 4, 26); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 2.5; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(64, 26 + i * 11); x.lineTo(24, 12 + i * 11); x.moveTo(64, 26 + i * 11); x.lineTo(104, 12 + i * 11); x.stroke(); } },
    paw(x) { x.beginPath(); x.ellipse(64, 84, 30, 24, 0, 0, TAU); x.fill(); for (const [px_, py] of [[26, 52], [50, 30], [78, 30], [102, 52]]) { x.beginPath(); x.ellipse(px_, py, 11, 14, 0, 0, TAU); x.fill(); } },
    note(x) { x.beginPath(); x.ellipse(46, 100, 22, 16, -.4, 0, TAU); x.fill(); x.fillRect(62, 14, 8, 88); x.beginPath(); x.moveTo(66, 12); x.quadraticCurveTo(110, 24, 100, 62); x.quadraticCurveTo(96, 40, 66, 40); x.fill(); },
    fan(x, hd, r) { for (let i = 0; i < 40; i++) { const t = i / 39, a = -1 + t * 2; x.globalAlpha = .5 + r() * .5; x.beginPath(); x.arc(64 + Math.sin(a) * 6, 8 + t * 112, 1.5 + r() * 2.5, 0, TAU); x.fill(); } }
  };
  AA.tipNames = Object.keys(TIPS);
  AA.customTips = {};
  /* register a custom tip: any canvas whose alpha is the brush shape */
  AA.addTip = function (id, cv) { const c = mk(TIP, TIP), x = X(c), k = Math.min(TIP / cv.width, TIP / cv.height); x.imageSmoothingQuality = 'high'; x.drawImage(cv, (TIP - cv.width * k) / 2, (TIP - cv.height * k) / 2, cv.width * k, cv.height * k); AA.customTips[id] = c; delete tipCache[id]; for (const q in mipCache) if (q.startsWith(id + '@')) delete mipCache[q]; tintCache = new Map(); };
  function tipMask(type, hd) {
    const key = type + (type === 'round' || type === 'square' ? Math.round(hd * 20) : ''); if (tipCache[key]) return tipCache[key];
    const c = mk(TIP, TIP, true), x = X(c); x.fillStyle = x.strokeStyle = '#fff'; let hs = 7; for (const ch of key) hs = hs * 31 + ch.charCodeAt(0) | 0;
    if (type.startsWith('c:')) { const t = AA.customTips[type]; if (t) x.drawImage(t, 0, 0, TIP, TIP); else TIPS.round(x, 1); } else (TIPS[type] || TIPS.round)(x, hd, rng(hs));
    rst(x); c._key = key; return tipCache[key] = c;
  }
  function mipMask(type, hd, lv) {
    const base = tipMask(type, hd); if (!lv) return base; const key = base._key + '@' + lv; if (mipCache[key]) return mipCache[key];
    const prev = mipMask(type, hd, lv - 1), s = TIP >> lv, c = mk(s, s), x = X(c); x.imageSmoothingQuality = 'high'; x.drawImage(prev, 0, 0, s, s); return mipCache[key] = c;
  }
  const mipLevel = size => { let lv = 0, s = TIP; while (s / 2 >= size && s > 8) { s /= 2; lv++; } return lv; };
  function tinted(type, hd, color, lv) {
    const m = mipMask(type, hd, lv), key = (m._key || tipMask(type, hd)._key + '@' + lv) + color; let c = tintCache.get(key); if (c) return c;
    if (tintCache.size > 120) tintCache = new Map(); c = mk(m.width, m.height); const x = X(c); x.drawImage(m, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); tintCache.set(key, c); return c;
  }
  /* grain textures (alpha = amount removed), and tone screens (alpha = amount kept) */
  const grains = {};
  function grain(name) {
    if (grains[name]) return grains[name]; let c;
    if (name === 'dots' || name === 'dots-light' || name === 'dots-dark') { c = mk(10, 10); const x = X(c), R = name === 'dots-light' ? 1.7 : name === 'dots-dark' ? 3.3 : 2.5; x.fillStyle = '#000'; for (const [px_, py] of [[0, 0], [10, 0], [0, 10], [10, 10], [5, 5]]) { x.beginPath(); x.arc(px_, py, R, 0, TAU); x.fill(); } }
    else if (name === 'lines') { c = mk(8, 8); const x = X(c); x.strokeStyle = '#000'; x.lineWidth = 2.2; for (const o of [-8, 0, 8]) { x.beginPath(); x.moveTo(o - 2, 10); x.lineTo(o + 10, -2); x.stroke(); } }
    else if (name === 'dither') { c = mk(2, 2); const x = X(c); x.fillStyle = '#000'; x.fillRect(0, 0, 1, 1); x.fillRect(1, 1, 1, 1); }
    else {
      c = mk(256, 256, true); const x = X(c), im = x.createImageData(256, 256), d = im.data, r = rng(name.length * 977 + 5);
      const lo = new Float32Array(33 * 33); for (let i = 0; i < lo.length; i++) lo[i] = r();
      for (let y = 0; y < 256; y++) for (let xx = 0; xx < 256; xx++) {
        let v;
        if (name === 'canvas') v = .5 + .25 * Math.sin(xx * Math.PI / 2) * Math.sin(y * Math.PI / 2) + .25 * (Math.sin(xx * Math.PI / 2 + y * .05) + r() - .5) * .8;
        else { const gx = xx / 8, gy = y / 8, ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy, a = lo[iy % 32 * 33 + ix % 32], b = lo[iy % 32 * 33 + (ix + 1) % 32], cc = lo[(iy + 1) % 32 * 33 + ix % 32], dd = lo[(iy + 1) % 32 * 33 + (ix + 1) % 32], low = lerp(lerp(a, b, fx), lerp(cc, dd, fx), fy); v = name === 'rough' ? low * .65 + r() * .5 : low * .3 + r() * .75; }
        d[(y * 256 + xx) * 4 + 3] = clamp(Math.pow(clamp(v, 0, 1), 1.4) * 255, 0, 255);
      }
      x.putImageData(im, 0, 0);
    }
    return grains[name] = c;
  }
  const pats = {};
  function grainPat(name, ctx, scale) { const k = name + scale; if (!pats[k]) { pats[k] = ctx.createPattern(grain(name), 'repeat'); if (scale !== 1) pats[k].setTransform(new DOMMatrix().scale(scale)); } return pats[k]; }
  AA.grain = grain; AA.tonePattern = (name, ctx) => ctx.createPattern(grain(name), 'repeat');

  /* ---------- presets ---------- */
  const DEF = { tip: 'round', size: 12, minSize: 1, opacity: 1, flow: 1, minFlow: 1, hard: 1, spacing: .08, angle: 0, angleMode: 'fixed', angleJit: 0, round: 1, scatter: 0, sizeJit: 0, opJit: 0, hueJit: 0, lumJit: 0, count: 1, grain: 0, grainTex: 'paper', grainScale: 1, grainIn: false, mix: 0, mode: 'paint', stab: .25, blend: 'source-over', fixColor: null, pixelPerfect: false, square: false, perfectDia: false };
  AA.BRUSH_DEF = DEF; AA.brushes = []; AA.brushCats = [];
  let curCat = '';
  const C = n => { curCat = n; AA.brushCats.push(n); };
  const B = (name, o) => { AA.brushes.push(Object.assign({}, DEF, o, { id: (curCat + '-' + name).toLowerCase().replace(/[^a-z0-9]+/g, '-'), name, cat: curCat })); };
  const D = 'dir', G = 'paper';
  C('Pen');
  B('G-pen', { size: 8, minSize: .08, stab: .3 }); B('Real G-pen', { size: 9, minSize: .05, hard: .9, grain: .18, stab: .3 }); B('Mapping pen', { size: 4, minSize: .05, stab: .3 });
  B('Turnip pen', { size: 6, minSize: .35 }); B('School pen', { size: 5, minSize: .6 }); B('Tapered pen', { size: 10, minSize: 0, stab: .5 }); B('Effect line pen', { size: 14, minSize: 0, stab: .65 });
  B('Smooth liner', { size: 7, minSize: .12, stab: .85 }); B('Monoline', { size: 10, stab: .5 }); B('Technical pen 0.3', { size: 3 }); B('Technical pen 0.8', { size: 7 }); B('Fineliner', { size: 4, minSize: .8 });
  B('Calligraphy pen', { size: 18, round: .22, angle: 40, minSize: .7 }); B('Italic nib', { size: 14, round: .15, angle: -30, minSize: .8 }); B('Fountain pen', { size: 7, minSize: .25, round: .5, angle: 45 });
  B('Brush pen', { size: 24, minSize: .03, stab: .35 }); B('Bold brush pen', { size: 46, minSize: .1 }); B('Dry brush pen', { size: 28, tip: 'dry', minSize: .2, spacing: .05, angleMode: D });
  B('Textured pen', { size: 9, minSize: .1, hard: .8, grain: .4 }); B('Rough pen', { size: 8, minSize: .15, sizeJit: .3, scatter: .06 }); B('Sketch ink', { size: 6, minSize: .2, opJit: .25, flow: .85 });
  B('Ballpoint', { size: 3.5, minSize: .7, flow: .75, minFlow: .3, hard: .85, grain: .22 }); B('Sign pen', { size: 9, minSize: .7 }); B('Marker pen', { size: 13 }); B('Glow pen', { size: 12, hard: .4, flow: .6, blend: 'lighter', minSize: .3 });
  C('Pencil');
  B('Real pencil', { size: 7, tip: 'pencil', minSize: .5, flow: .65, minFlow: .15, grain: .5, spacing: .12, angleJit: 1 }); B('Design pencil', { size: 5, hard: .7, flow: .7, minFlow: .2, grain: .32, minSize: .6 });
  B('Mechanical pencil', { size: 3, hard: .8, flow: .8, minFlow: .3, grain: .25, minSize: .7 }); B('Darker pencil', { size: 8, tip: 'pencil', flow: .92, minFlow: .3, grain: .4, angleJit: 1, minSize: .5 });
  B('Light sketch pencil', { size: 10, tip: 'pencil', flow: .35, minFlow: .1, grain: .55, angleJit: 1 }); B('Hard pencil 2H', { size: 4, hard: .7, flow: .4, minFlow: .2, grain: .5 });
  B('Soft graphite 6B', { size: 22, tip: 'charcoal', flow: .5, minFlow: .1, grain: .5, angleJit: 1, spacing: .1 }); B('Shading pencil', { size: 44, tip: 'charcoal', flow: .25, minFlow: .05, grain: .7, angleJit: 1, spacing: .1 });
  B('Colored pencil', { size: 9, tip: 'pencil', flow: .55, minFlow: .15, grain: .6, angleJit: 1, minSize: .6 }); B('Rough pencil', { size: 12, tip: 'chalk', sizeJit: .2, grain: .55, flow: .7, angleJit: 1 });
  B('Crayon', { size: 18, tip: 'chalk', flow: .85, grain: .65, grainTex: 'rough', angleJit: 1, spacing: .1 }); B('Wax crayon', { size: 26, tip: 'chalk', flow: .7, grain: .5, angleJit: 1, mix: .15 }); B('Conté stick', { size: 16, tip: 'square', flow: .8, grain: .62, grainTex: 'rough', angleMode: D });
  C('Marker');
  B('Round marker', { size: 22, opacity: .75, blend: 'multiply', hard: .9 }); B('Flat marker', { size: 28, round: .35, angle: 45, opacity: .7, blend: 'multiply' }); B('Alcohol marker', { size: 36, opacity: .55, blend: 'multiply', hard: .85 });
  B('Highlighter', { size: 30, round: .4, angle: 90, opacity: .45, blend: 'multiply' }); B('Felt tip', { size: 10, minSize: .6, opacity: .9, hard: .9 }); B('Chisel marker', { size: 26, round: .3, angle: 30, opacity: .85 });
  B('Paint marker', { size: 16 }); B('Dry marker', { size: 26, tip: 'dry', angleMode: D, opacity: .7, grain: .3, spacing: .05 }); B('Dot marker', { size: 40, spacing: 1.25 });
  C('Ink');
  B('Sumi brush', { size: 30, tip: 'bristle', minSize: .1, angleMode: D, spacing: .04, flow: .9 }); B('Wet ink', { size: 26, hard: .7, minSize: .15, flow: .8 }); B('Bleeding ink', { size: 24, hard: .35, minSize: .3, flow: .6, sizeJit: .15 });
  B('Dry sumi', { size: 38, tip: 'dry', grain: .4, angleMode: D, minSize: .2, spacing: .04 }); B('Thick and thin', { size: 20, minSize: .02, stab: .4 }); B('Ink wash', { size: 64, hard: .3, flow: .25, opacity: .6 });
  B('Ink splatter', { size: 54, tip: 'splatter', spacing: .6, angleJit: 1, sizeJit: .6, scatter: .6 }); B('Stipple', { size: 16, tip: 'spray', spacing: .5, scatter: .8, angleJit: 1 });
  C('Airbrush');
  B('Soft airbrush', { size: 120, hard: 0, flow: .12, spacing: .1, minFlow: .2 }); B('Hard airbrush', { size: 80, hard: .6, flow: .25, minFlow: .2 }); B('Highlight glow', { size: 100, hard: 0, flow: .15, blend: 'lighter' });
  B('Shadow', { size: 100, hard: 0, flow: .15, blend: 'multiply' }); B('Spray', { size: 90, tip: 'spray', spacing: .12, angleJit: 1, flow: .5 }); B('Droplet spray', { size: 120, tip: 'splatter', spacing: .3, angleJit: 1, sizeJit: .5, scatter: .5, flow: .7 });
  B('Noise spray', { size: 70, tip: 'noise', angleJit: 1, flow: .5, spacing: .15 }); B('Fine mist', { size: 160, tip: 'spray', flow: .2, scatter: .3, angleJit: 1, spacing: .15 });
  C('Watercolor');
  B('Round watercolor', { size: 40, hard: .55, flow: .35, minFlow: .3, mix: .5, minSize: .4, grain: .2, opacity: .85 }); B('Flat watercolor', { size: 50, round: .35, angleMode: D, hard: .6, flow: .35, mix: .5, grain: .2 });
  B('Wet wash', { size: 110, hard: .2, flow: .12, mix: .7, grain: .15 }); B('Wet bleed', { size: 60, hard: .1, flow: .2, mix: .8, sizeJit: .2 }); B('Dense watercolor', { size: 30, hard: .7, flow: .6, mix: .35, minSize: .3 });
  B('Dry watercolor', { size: 44, tip: 'dry', angleMode: D, flow: .5, grain: .55, mix: .3, spacing: .05 }); B('Textured watercolor', { size: 56, tip: 'sponge', angleJit: 1, flow: .3, grain: .5, mix: .5, spacing: .15 });
  B('Watery blend brush', { size: 50, hard: .3, flow: .15, mix: .95 }); B('Gradation wash', { size: 150, hard: 0, flow: .08, mix: .4 }); B('Splash', { size: 90, tip: 'splatter', spacing: .8, angleJit: 1, sizeJit: .5, flow: .5, hueJit: .03 });
  C('Oil and acrylic');
  B('Oil round', { size: 36, tip: 'bristle', angleMode: D, spacing: .04, flow: .9, mix: .6, minSize: .5 }); B('Oil flat', { size: 48, tip: 'flat', angleMode: D, spacing: .03, mix: .6 }); B('Thick paint', { size: 40, hard: .9, mix: .4, minSize: .6 });
  B('Gouache', { size: 34, hard: .85, flow: .9, mix: .25, grain: .15, minSize: .5 }); B('Dry gouache', { size: 40, tip: 'dry', angleMode: D, grain: .4, mix: .2, spacing: .05 }); B('Acrylic', { size: 30, tip: 'bristle', angleMode: D, mix: .3, flow: .95, spacing: .04 });
  B('Palette knife', { size: 60, round: .15, angleMode: D, angle: 90, mix: .85, flow: .9, spacing: .025 }); B('Fan brush', { size: 70, tip: 'fan', angleMode: D, spacing: .02, mix: .3, flow: .8 }); B('Dry bristle', { size: 46, tip: 'dry', angleMode: D, grain: .3, mix: .4, spacing: .04 });
  B('Pointillism', { size: 18, spacing: 1.1, scatter: .6, hueJit: .06, lumJit: .15, sizeJit: .4 }); B('Impasto dab', { size: 28, tip: 'sponge', angleJit: 1, spacing: .3, mix: .3 }); B('Shifting oil', { size: 30, tip: 'bristle', angleMode: D, hueJit: .04, lumJit: .12, spacing: .05 });
  C('Pastel and chalk');
  B('Soft pastel', { size: 34, tip: 'chalk', angleJit: 1, grain: .5, flow: .7, spacing: .1 }); B('Hard pastel', { size: 18, tip: 'chalk', grain: .6, flow: .9, angleJit: 1 }); B('Oil pastel', { size: 28, tip: 'chalk', grain: .35, mix: .35, flow: .9, angleJit: 1 });
  B('Chalk', { size: 22, tip: 'chalk', grain: .6, grainTex: 'rough', angleJit: 1 }); B('Blackboard chalk', { size: 14, tip: 'chalk', grain: .5, angleJit: 1, minSize: .7 }); B('Charcoal', { size: 26, tip: 'charcoal', grain: .6, flow: .7, minFlow: .2, angleJit: 1 });
  B('Compressed charcoal', { size: 30, tip: 'charcoal', grain: .4, angleJit: 1 }); B('Charcoal side', { size: 80, tip: 'charcoal', round: .3, angleMode: D, angle: 90, grain: .7, flow: .5, grainTex: 'canvas', spacing: .03 });
  C('Effects');
  B('Sparkle', { size: 40, tip: 'sparkle', spacing: 1.4, scatter: 1.2, sizeJit: .7, angleJit: .1, blend: 'lighter' }); B('Stars', { size: 30, tip: 'star', spacing: 1.5, scatter: 1, sizeJit: .6, angleJit: 1 }); B('Hearts', { size: 28, tip: 'heart', spacing: 1.4, scatter: .8, sizeJit: .5, angleJit: .08 });
  B('Bubbles', { size: 44, tip: 'bubble', spacing: 1.3, scatter: 1, sizeJit: .7 }); B('Snowflakes', { size: 30, tip: 'snow', spacing: 1.8, scatter: 1.5, sizeJit: .6, angleJit: 1 }); B('Soft snow', { size: 18, hard: .3, spacing: 2.2, scatter: 2.5, sizeJit: .8 });
  B('Rain', { size: 60, round: .04, angle: 75, spacing: 1.2, scatter: 1.6, sizeJit: .5, flow: .7 }); B('Leaves', { size: 36, tip: 'leaf', spacing: 1.1, scatter: .8, angleJit: 1, sizeJit: .5, hueJit: .04, lumJit: .2 }); B('Foliage', { size: 22, tip: 'leaf', spacing: .3, scatter: 1, angleJit: 1, lumJit: .3, hueJit: .03, count: 2 });
  B('Sakura petals', { size: 26, tip: 'petal', spacing: 1.3, scatter: 1.2, angleJit: 1, sizeJit: .5, hueJit: .015, lumJit: .1 }); B('Grass', { size: 48, tip: 'grass', spacing: .35, angleJit: .05, sizeJit: .4, scatter: .12, lumJit: .25 }); B('Clouds', { size: 110, tip: 'cloud', spacing: .35, angleJit: .2, flow: .5, sizeJit: .3 });
  B('Smoke', { size: 140, tip: 'cloud', flow: .12, angleJit: 1, spacing: .2 }); B('Fire', { size: 70, tip: 'cloud', blend: 'lighter', hueJit: .03, flow: .3, angleJit: 1, spacing: .2 }); B('Fireflies', { size: 30, hard: .2, spacing: 2.5, scatter: 2.5, sizeJit: .7, blend: 'lighter' });
  B('Fur', { size: 40, tip: 'fur', angleMode: D, spacing: .15, sizeJit: .3, lumJit: .15 }); B('Confetti', { size: 12, tip: 'square', spacing: 1.6, scatter: 2.5, angleJit: 1, hueJit: 1, sizeJit: .5 }); B('Glitter', { size: 8, tip: 'diamond', spacing: 1.2, scatter: 2.5, hueJit: .1, lumJit: .3, blend: 'lighter', angleJit: 1 });
  B('Gravel', { size: 60, tip: 'noise', angleJit: 1, spacing: .3, lumJit: .3 }); B('Stitches', { size: 16, tip: 'stitch', angleMode: D, spacing: 1.8 }); B('Chain', { size: 18, tip: 'ring', round: .6, angleMode: D, spacing: .8 });
  B('Dotted line', { size: 8, spacing: 2.2 }); B('Beads', { size: 16, tip: 'bubble', spacing: 1 }); B('Triangles', { size: 22, tip: 'tri', spacing: 1.4, scatter: 1, angleJit: 1, sizeJit: .5 }); B('Honeycomb', { size: 24, tip: 'hex', spacing: 1.05 }); B('Raindrops', { size: 18, tip: 'drop', spacing: 2, scatter: 2, sizeJit: .5 });
  C('Manga');
  B('Beta fill pen', { size: 30 }); B('White correction', { size: 8, fixColor: '#ffffff', minSize: .2 }); B('Speed line pen', { size: 12, minSize: 0, stab: .75 });
  B('Tone dots', { size: 60, grain: 1, grainTex: 'dots', grainIn: true }); B('Tone dots light', { size: 60, grain: 1, grainTex: 'dots-light', grainIn: true }); B('Tone dots dark', { size: 60, grain: 1, grainTex: 'dots-dark', grainIn: true }); B('Tone lines', { size: 60, grain: 1, grainTex: 'lines', grainIn: true });
  B('Hatching', { size: 40, tip: 'hatch', angleMode: D, spacing: .5 }); B('Cross hatching', { size: 40, tip: 'cross', spacing: .6, angleJit: .03 }); B('Kakeami mesh', { size: 34, tip: 'cross', spacing: .7, angleJit: 1 }); B('Sand tone', { size: 60, tip: 'noise', angleJit: 1, spacing: .2 }); B('Rough beta', { size: 40, tip: 'sponge', angleJit: 1, spacing: .12 });
  C('Sketch');
  B('Blue pencil sketch', { size: 8, tip: 'pencil', flow: .6, minFlow: .2, grain: .5, angleJit: 1, fixColor: '#5b8cff', minSize: .6 }); B('Red pencil sketch', { size: 8, tip: 'pencil', flow: .6, minFlow: .2, grain: .5, angleJit: 1, fixColor: '#ff5d5d', minSize: .6 }); B('Gesture pencil', { size: 14, tip: 'charcoal', flow: .5, grain: .45, angleJit: 1, minSize: .3 });
  B('Construction line', { size: 3, flow: .5, hard: .8, stab: .6 }); B('Scribble', { size: 6, minSize: .3, sizeJit: .3, opJit: .3, flow: .8 }); B('Hatching pencil', { size: 22, tip: 'rake', angleMode: D, spacing: .05, flow: .6, grain: .4 }); B('Thumbnail marker', { size: 26, opacity: .5, blend: 'multiply', hard: .7 });
  B('Soft sketch', { size: 12, hard: .2, flow: .4, minFlow: .1 }); B('Ink sketch', { size: 5, minSize: .15, grain: .2, hard: .9 }); B('Storyboard gray', { size: 30, fixColor: '#8a8a8a', opacity: .6, blend: 'multiply', hard: .8 });
  C('Hair and fur');
  B('Hair strands', { size: 30, tip: 'strands', angleMode: D, spacing: .03, minSize: .3, flow: .9 }); B('Fine hair', { size: 16, tip: 'strands', angleMode: D, spacing: .03, minSize: .1, lumJit: .1 }); B('Hair highlight', { size: 20, tip: 'strands', angleMode: D, spacing: .03, blend: 'lighter', flow: .5, minSize: .1 });
  B('Eyelash', { size: 5, minSize: 0, stab: .5 }); B('Whiskers', { size: 3, minSize: 0, stab: .7 }); B('Short fur', { size: 30, tip: 'fur', angleMode: D, spacing: .2, lumJit: .2, sizeJit: .3 }); B('Long fur', { size: 60, tip: 'fur', angleMode: D, spacing: .12, lumJit: .15 });
  B('Fluffy', { size: 50, tip: 'spray', angleJit: 1, spacing: .12, flow: .5, lumJit: .2 }); B('Rake brush', { size: 40, tip: 'rake', angleMode: D, spacing: .03, mix: .4 }); B('Feathers', { size: 44, tip: 'feather', spacing: 1.1, scatter: .5, angleJit: .15, sizeJit: .4, lumJit: .2 });
  C('Nature');
  B('Tree leaves', { size: 16, tip: 'leaf', spacing: .25, scatter: 1.6, angleJit: 1, count: 3, lumJit: .35, hueJit: .04, sizeJit: .5 }); B('Bush', { size: 60, tip: 'sponge', angleJit: 1, spacing: .2, lumJit: .3, hueJit: .03 }); B('Flowers', { size: 30, tip: 'flower', spacing: 1.3, scatter: 1, angleJit: 1, sizeJit: .5, hueJit: .08 });
  B('Meadow', { size: 34, tip: 'grass', spacing: .25, scatter: .4, lumJit: .3, hueJit: .03, sizeJit: .5 }); B('Tall grass', { size: 90, tip: 'grass', spacing: .3, sizeJit: .3, lumJit: .25 }); B('Rocks', { size: 40, tip: 'blot', spacing: 1, scatter: .8, angleJit: 1, sizeJit: .6, lumJit: .3 });
  B('Pebbles', { size: 14, tip: 'blot', spacing: 1.2, scatter: 2, angleJit: 1, sizeJit: .6, lumJit: .35 }); B('Water ripples', { size: 50, tip: 'wave', spacing: .9, scatter: .6, sizeJit: .5, flow: .6 }); B('Night sky stars', { size: 120, tip: 'dust', spacing: .6, angleJit: 1, blend: 'lighter', sizeJit: .3 });
  B('Tree bark', { size: 50, tip: 'hatch', angleMode: D, angle: 90, spacing: .3, lumJit: .3, angleJit: .03 }); B('Mist', { size: 200, tip: 'cloud', flow: .08, angleJit: 1, spacing: .25 }); B('Paw prints', { size: 30, tip: 'paw', angleMode: D, angle: 90, spacing: 1.6 });
  C('Light and magic');
  B('Light beam', { size: 80, hard: 0, flow: .2, blend: 'lighter', round: .2, angleMode: D, angle: 90 }); B('Bokeh', { size: 60, hard: .85, spacing: 1.6, scatter: 2, sizeJit: .7, opJit: .6, flow: .35, blend: 'lighter' }); B('Magic dust', { size: 60, tip: 'dust', spacing: .3, angleJit: 1, blend: 'lighter', hueJit: .15 });
  B('Lightning', { size: 80, tip: 'bolt', spacing: 1.2, angleJit: .2, blend: 'lighter', sizeJit: .4 }); B('Star burst', { size: 90, tip: 'sparkle', spacing: 2.5, blend: 'lighter', sizeJit: .3 }); B('Neon line', { size: 8, hard: .3, blend: 'lighter', stab: .5 });
  B('Lens glow', { size: 200, hard: 0, flow: .1, blend: 'lighter' }); B('Rainbow sparks', { size: 24, tip: 'sparkle', spacing: 1, scatter: 2, hueJit: 1, blend: 'lighter', sizeJit: .6 }); B('Embers', { size: 8, hard: .4, spacing: 2, scatter: 4, sizeJit: .7, blend: 'lighter', hueJit: .04 });
  B('Aurora', { size: 120, tip: 'cloud', flow: .15, hueJit: .2, blend: 'lighter', angleJit: 1, spacing: .2 }); B('Crescent moons', { size: 28, tip: 'moon', spacing: 1.4, scatter: .7, angleJit: 1, sizeJit: .4 });
  C('Pattern');
  B('Plus signs', { size: 20, tip: 'plus', spacing: 1.6, scatter: .5 }); B('Arrows', { size: 30, tip: 'arrow', angleMode: D, spacing: 1.3 }); B('Scales', { size: 30, tip: 'scale', angleMode: D, angle: -90, spacing: .7 }); B('Bricks', { size: 60, tip: 'brick', spacing: 1 });
  B('Swirls', { size: 36, tip: 'swirl', spacing: 1.3, scatter: .6, angleJit: 1, sizeJit: .4 }); B('Waves', { size: 60, tip: 'wave', angleMode: D, spacing: .95 }); B('Music notes', { size: 30, tip: 'note', spacing: 1.5, scatter: .8, angleJit: .1, sizeJit: .3 }); B('Zigzag', { size: 30, tip: 'bolt', angleMode: D, angle: 90, spacing: .7 });
  B('Dust specks', { size: 80, tip: 'dust', spacing: .4, angleJit: 1 }); B('Polka dots', { size: 20, spacing: 2 }); B('Diamond row', { size: 20, tip: 'diamond', angleMode: D, spacing: 1.1 }); B('Ink blots', { size: 50, tip: 'blot', spacing: 1.5, scatter: 1, angleJit: 1, sizeJit: .6 }); B('Flower chain', { size: 26, tip: 'flower', spacing: 1.05, angleJit: 1 });
  C('Calligraphy');
  B('Broad nib 45', { size: 22, round: .18, angle: 45 }); B('Broad nib 30', { size: 22, round: .18, angle: 30 }); B('Copperplate', { size: 10, minSize: .04, stab: .5, round: .6, angle: 55 }); B('Brush lettering', { size: 34, minSize: .08, stab: .45 });
  B('Marker lettering', { size: 20, round: .3, angle: 20, opacity: .95 }); B('Sumi lettering', { size: 40, tip: 'bristle', minSize: .12, angleMode: D, spacing: .03 }); B('Dry lettering', { size: 36, tip: 'dry', angleMode: D, spacing: .03, grain: .35, minSize: .2 });
  B('Ruling pen', { size: 6, minSize: .02, stab: .6 }); B('Graffiti cap', { size: 46, hard: .55, flow: .5 }); B('Chalk lettering', { size: 20, tip: 'chalk', grain: .45, angleJit: 1, minSize: .7 });
  C('Pixel');
  B('Pixel 1px', { size: 1, tip: 'pixel', spacing: 1, stab: 0, pixelPerfect: true, square: true, perfectDia: true }); B('Pixel pen', { size: 4, tip: 'pixel', spacing: .25, stab: 0, pixelPerfect: true, square: true, perfectDia: true }); B('Dither brush', { size: 16, tip: 'pixel', spacing: .2, grain: 1, grainTex: 'dither', grainIn: true, stab: 0 });
  C('Eraser');
  B('Hard eraser', { size: 30, mode: 'erase' }); B('Soft eraser', { size: 60, hard: 0, flow: .5, mode: 'erase' }); B('Kneaded eraser', { size: 50, hard: .2, flow: .15, mode: 'erase' }); B('Pen eraser', { size: 12, minSize: .2, mode: 'erase' });
  B('Block eraser', { size: 40, tip: 'square', mode: 'erase' }); B('Textured eraser', { size: 40, tip: 'chalk', grain: .5, angleJit: 1, mode: 'erase' }); B('Pixel eraser', { size: 8, tip: 'pixel', spacing: .25, mode: 'erase', stab: 0, pixelPerfect: true, square: true, perfectDia: true });
  C('Blend');
  B('Smudge', { size: 40, hard: .3, flow: .6, mode: 'smudge', spacing: .12 }); B('Finger tip', { size: 24, hard: .4, flow: .8, mode: 'smudge', spacing: .1 }); B('Soft blend', { size: 60, hard: 0, flow: .35, mode: 'smudge', spacing: .12 });
  B('Strong smear', { size: 50, hard: .5, flow: .92, mode: 'smudge', spacing: .08 }); B('Blur', { size: 50, hard: 0, flow: .6, mode: 'blur', spacing: .25 });
  AA.brushDefaults = JSON.parse(JSON.stringify(AA.brushes));
  AA.saveCustomBrush = function (b, name, cat) {
    const n = Object.assign({}, b, { id: 'my-' + Date.now() + '-' + (Math.random() * 1e6 | 0), name, cat: cat || 'My brushes', custom: true }); if (!AA.brushCats.includes(n.cat)) AA.brushCats.push(n.cat); AA.brushes.push(n); if (AA.persistBrushes) AA.persistBrushes(); return n;
  };
  AA.deleteCustomBrush = function (id) { AA.brushes = AA.brushes.filter(b => b.id !== id); AA.brushCats = AA.brushCats.filter(c => AA.brushes.some(b => b.cat === c)); if (AA.persistBrushes) AA.persistBrushes(); };
  S.brushBy = { brush: 'pen-g-pen', eraser: 'eraser-hard-eraser', blend: 'blend-smudge' };
  AA.brush = id => AA.brushes.find(b => b.id === id) || AA.brushes[0];
  AA.toolForBrush = b => b.mode === 'erase' ? 'eraser' : (b.mode === 'smudge' || b.mode === 'blur') ? 'blend' : 'brush';
  AA.curBrush = () => AA.brush(S.brushBy[S.tool === 'eraser' || S.tool === 'blend' ? S.tool : 'brush']);

  /* ---------- engine ---------- */
  let dabCv = mk(64, 64), smCv = mk(64, 64);
  const need = (cv, s) => { if (cv.width < s) { cv.width = cv.height = Math.ceil(s * 1.3); } return cv; };
  class Stroke {
    constructor(o) {
      const b = this.b = o.brush; this.ctx = o.ctx; this.color = b.fixColor || o.color || '#000'; this.sym = o.sym && o.sym.length > 1 ? o.sym : null; this.layerCv = o.layerCv || null;
      this.r = rng(o.seed || (Math.random() * 1e9) | 0); this.last = null; this.next = 0; this.dir = 0; this.bb = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }; this.fb = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }; this.first = true;
      /* Square Brush swaps the tip for a square of the same hardness; Pixel Perfect and Perfect Diameter lock dabs to whole pixels */
      this.tip = b.square ? 'square' : b.tip; this.pp = !!b.pixelPerfect && b.mode !== 'smudge' && b.mode !== 'blur'; this.pd = !!b.perfectDia || this.pp; this.ppSeen = new Map(); this.ppLast = [];
      this.fast = (this.tip === 'round' || this.tip === 'square') && b.hard >= .95 && !b.grain; this.temp = !!(b.grain || b.hueJit || b.lumJit || b.mix); this.hsv = rgb2hsv(...hex2rgb(this.color)); this.mixc = null; this.mixd = 0;
      if (b.mix > 0 && this.layerCv && b.mode === 'paint') { const k = 4, p = mk(this.layerCv.width / k, this.layerCv.height / k, true), x = X(p); x.drawImage(this.layerCv, 0, 0, p.width, p.height); this.px = x.getImageData(0, 0, p.width, p.height); this.pk = k; this.mixc = hex2rgb(this.color); }
    }
    sizeAt(p) { const b = this.b, s = Math.max(.3, b.size * (b.minSize + (1 - b.minSize) * p)); return this.pd ? Math.max(1, Math.round(s)) : s; }
    /* ---- Pixel Perfect: whole pixels only, no soft shades, no doubled corners ---- */
    ppStamp(ix, iy, d, on) {
      const ctx = this.ctx, sq = this.tip === 'square' || this.tip === 'pixel' || d <= 2, o = Math.floor(d / 2), key = ix + ',' + iy;
      if (on) { this.ppSeen.set(key, (this.ppSeen.get(key) || 0) + 1); ctx.globalAlpha = 1; ctx.fillStyle = this.color; } else { const n = (this.ppSeen.get(key) || 0) - 1; if (n > 0) { this.ppSeen.set(key, n); return; } this.ppSeen.delete(key); }
      const mats = this.sym || [null];
      for (const m of mats) {
        let cx = ix, cy = iy; if (m) { const q = ap(m, ix + .5, iy + .5); cx = Math.floor(q.x); cy = Math.floor(q.y); }
        const x0 = cx - o, y0 = cy - o, bb = this.bb, fb = this.fb; if (x0 < bb.x0) bb.x0 = x0; if (y0 < bb.y0) bb.y0 = y0; if (x0 + d > bb.x1) bb.x1 = x0 + d; if (y0 + d > bb.y1) bb.y1 = y0 + d; if (x0 < fb.x0) fb.x0 = x0; if (y0 < fb.y0) fb.y0 = y0; if (x0 + d > fb.x1) fb.x1 = x0 + d; if (y0 + d > fb.y1) fb.y1 = y0 + d;
        if (sq) { on ? ctx.fillRect(x0, y0, d, d) : ctx.clearRect(x0, y0, d, d); continue; }
        const r = d / 2; for (let j = 0; j < d; j++) { const dy = j + .5 - r, half = Math.sqrt(Math.max(0, r * r - dy * dy)), a = Math.round(r - half), b2 = Math.round(r + half); if (b2 > a) on ? ctx.fillRect(x0 + a, y0 + j, b2 - a, 1) : ctx.clearRect(x0 + a, y0 + j, b2 - a, 1); }
      }
    }
    ppPixel(ix, iy, d) {
      const L = this.ppLast;
      if (d === 1 && L.length >= 2) { const a = L[L.length - 2], b = L[L.length - 1]; if (Math.abs(a.x - ix) === 1 && Math.abs(a.y - iy) === 1 && (b.x === a.x || b.y === a.y) && (b.x === ix || b.y === iy)) { this.ppStamp(b.x, b.y, 1, false); L.pop(); } }
      this.ppStamp(ix, iy, d, true); L.push({ x: ix, y: iy }); if (L.length > 3) L.shift();
    }
    ppMove(x, y, p) {
      const d = this.sizeAt(p), ix = Math.floor(x), iy = Math.floor(y), L = this.last;
      if (!L) { this.last = { x: ix, y: iy, p }; this.ppPixel(ix, iy, d); return; }
      if (L.x === ix && L.y === iy) return;
      let x0 = L.x, y0 = L.y; const dx = Math.abs(ix - x0), dy = -Math.abs(iy - y0), sx = x0 < ix ? 1 : -1, sy = y0 < iy ? 1 : -1; let err = dx + dy, guard = 0;
      while ((x0 !== ix || y0 !== iy) && guard++ < 100000) { const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } this.ppPixel(x0, y0, d); }
      this.last = { x: ix, y: iy, p };
    }
    move(x, y, p) {
      if (this.pp) return this.ppMove(x, y, p);
      if (!this.last) { this.last = { x, y, p }; if (this.b.angleMode !== 'dir') { this.dab(x, y, p); this.next = Math.max(.4, this.sizeAt(p) * this.b.spacing); } return; }
      const L = this.last, dx = x - L.x, dy = y - L.y, dist = Math.hypot(dx, dy); if (dist < 1e-4) return; this.dir = Math.atan2(dy, dx);
      let pos = this.next, guard = 0;
      while (pos <= dist && guard++ < 20000) { const k = pos / dist, pp = lerp(L.p, p, k); this.dab(L.x + dx * k, L.y + dy * k, pp); pos += Math.max(.4, this.sizeAt(pp) * this.b.spacing); }
      this.next = pos - dist; this.last = { x, y, p };
    }
    dab(x, y, p) {
      const b = this.b, r = this.r; let size = this.sizeAt(p);
      if (this.pd) { const odd = size % 2 === 1; x = odd ? Math.floor(x) + .5 : Math.round(x); y = odd ? Math.floor(y) + .5 : Math.round(y); const k = x + ',' + y + ',' + size; if (k === this.pdLast) return; this.pdLast = k; } let a = b.flow * (b.minFlow + (1 - b.minFlow) * p);
      if (b.mode === 'smudge' || b.mode === 'blur') return this.smudge(x, y, size, a);
      if (this.px) { this.mixd++; if (this.mixd % 3 === 1) { const W = this.px.width, sx = clamp(Math.round(x / this.pk), 0, W - 1), sy = clamp(Math.round(y / this.pk), 0, this.px.height - 1), o = (sy * W + sx) * 4, d = this.px.data, base = hex2rgb(this.color); if (d[o + 3] > 12) { const t = b.mix * (d[o + 3] / 255) * .5; for (let i = 0; i < 3; i++) this.mixc[i] = lerp(this.mixc[i], d[o + i], t); } for (let i = 0; i < 3; i++) this.mixc[i] = lerp(this.mixc[i], base[i], (1 - b.mix) * .25 + .02); } }
      for (let n = 0; n < b.count; n++) {
        let s = size, al = a, dx = 0, dy = 0; if (b.sizeJit) s *= 1 - b.sizeJit * r(); if (b.opJit) al *= 1 - b.opJit * r();
        if (b.scatter) { const d = b.scatter * size * r(), t = r() * TAU; dx = Math.cos(t) * d; dy = Math.sin(t) * d; }
        const ang = b.angle * DEG + (b.angleMode === 'dir' ? this.dir : 0) + (b.angleJit ? (r() - .5) * TAU * b.angleJit : 0);
        let col = this.color;
        if (b.hueJit || b.lumJit || this.px) { let hsv = this.px ? rgb2hsv(this.mixc[0], this.mixc[1], this.mixc[2]) : this.hsv; if (b.hueJit || b.lumJit) hsv = [(hsv[0] + (r() - .5) * 360 * b.hueJit + 360) % 360, hsv[1], clamp(hsv[2] * (1 - b.lumJit * r()) + (hsv[2] < .15 ? b.lumJit * r() * .3 : 0), 0, 1)]; col = rgb2hex(...hsv2rgb(hsv[0], hsv[1], hsv[2])); }
        if (this.sym) for (const m of this.sym) { const q = ap(m, x + dx, y + dy), c = Math.cos(ang), sn = Math.sin(ang); this.one(q.x, q.y, s, Math.atan2(m.b * c + m.d * sn, m.a * c + m.c * sn), al, col); }
        else this.one(x + dx, y + dy, s, ang, al, col);
      }
    }
    one(x, y, size, ang, a, color) {
      const b = this.b, ctx = this.ctx, bb = this.bb, R = size * .75 + 3; if (x - R < bb.x0) bb.x0 = x - R; if (y - R < bb.y0) bb.y0 = y - R; if (x + R > bb.x1) bb.x1 = x + R; if (y + R > bb.y1) bb.y1 = y + R; const fb = this.fb; if (x - R < fb.x0) fb.x0 = x - R; if (y - R < fb.y0) fb.y0 = y - R; if (x + R > fb.x1) fb.x1 = x + R; if (y + R > fb.y1) fb.y1 = y + R;
      if (this.fast && this.tip === 'square') { ctx.globalAlpha = a; ctx.fillStyle = color; if (this.pd && !ang && b.round >= .99) { ctx.fillRect(x - size / 2, y - size / 2, size, size); return; } const c = Math.cos(ang), s2 = Math.sin(ang); ctx.setTransform(c, s2, -s2 * b.round, c * b.round, x, y); ctx.fillRect(-size / 2, -size / 2, size, size); ctx.setTransform(1, 0, 0, 1, 0, 0); return; }
      if (this.fast) { ctx.globalAlpha = a; ctx.fillStyle = color; ctx.beginPath(); if (b.round >= .99) ctx.arc(x, y, size / 2, 0, TAU); else ctx.ellipse(x, y, size / 2, Math.max(.2, size / 2 * b.round), ang, 0, TAU); ctx.fill(); return; }
      if (this.tip === 'pixel' && !b.grain) { const s = Math.max(1, Math.round(size)); ctx.globalAlpha = a; ctx.fillStyle = color; ctx.fillRect(Math.floor(x - s / 2 + .5), Math.floor(y - s / 2 + .5), s, s); return; }
      const lv = mipLevel(size), s = TIP >> lv, k = size / s, cs = Math.cos(ang) * k, sn = Math.sin(ang) * k; let img;
      if (this.temp) {
        if (b.grain > 0) {
          const gs = Math.ceil(size * 1.45) + 4, t = need(dabCv, gs), c = X(t); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, gs, gs);
          if (this.tip === 'pixel') { c.fillStyle = '#fff'; const q = Math.max(1, Math.round(size)); c.fillRect(Math.round(gs / 2 - q / 2), Math.round(gs / 2 - q / 2), q, q); } else { c.setTransform(cs, sn, -sn * b.round, cs * b.round, gs / 2, gs / 2); c.drawImage(mipMask(this.tip, b.hard, lv), -s / 2, -s / 2); c.setTransform(1, 0, 0, 1, 0, 0); }
          c.globalCompositeOperation = 'source-in'; c.fillStyle = color; c.fillRect(0, 0, gs, gs);
          const x0 = Math.round(x - gs / 2), y0 = Math.round(y - gs / 2); c.globalCompositeOperation = b.grainIn ? 'destination-in' : 'destination-out'; c.globalAlpha = b.grainIn ? 1 : b.grain; c.fillStyle = grainPat(b.grainTex, c, b.grainScale); c.translate(-x0, -y0); c.fillRect(x0, y0, gs, gs); c.setTransform(1, 0, 0, 1, 0, 0);
          ctx.globalAlpha = a; ctx.drawImage(t, 0, 0, gs, gs, x0, y0, gs, gs); return;
        }
        const t = need(dabCv, s), c = X(t); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'copy'; c.drawImage(mipMask(this.tip, b.hard, lv), 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = color; c.fillRect(0, 0, s, s); img = t;
      } else img = tinted(this.tip, b.hard, color, lv);
      ctx.globalAlpha = a; ctx.setTransform(cs, sn, -sn * b.round, cs * b.round, x, y); ctx.drawImage(img, 0, 0, s, s, -s / 2, -s / 2, s, s); ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
    smudge(x, y, size, a) {
      const b = this.b, L = this.layerCv; if (!L) return; const s = Math.ceil(size) + 2, t = need(smCv, s), c = X(t), lc = X(L), bb = this.bb, R = s; bb.x0 = Math.min(bb.x0, x - R); bb.y0 = Math.min(bb.y0, y - R); bb.x1 = Math.max(bb.x1, x + R); bb.y1 = Math.max(bb.y1, y + R); const fb = this.fb; fb.x0 = Math.min(fb.x0, x - R * 2); fb.y0 = Math.min(fb.y0, y - R * 2); fb.x1 = Math.max(fb.x1, x + R * 2); fb.y1 = Math.max(fb.y1, y + R * 2);
      const sp = this.sp || { x, y }; this.sp = { x, y }; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, s, s);
      if (b.mode === 'blur') { c.filter = `blur(${(size * .06 + 1).toFixed(1)}px)`; c.drawImage(L, x - s / 2, y - s / 2, s, s, 0, 0, s, s); c.filter = 'none'; }
      else { if (sp.x === x && sp.y === y) return; c.drawImage(L, sp.x - s / 2, sp.y - s / 2, s, s, 0, 0, s, s); }
      c.globalCompositeOperation = 'destination-in'; c.drawImage(tipMask('round', Math.min(b.hard, .7)), 0, 0, s, s); c.globalCompositeOperation = 'source-over';
      lc.globalAlpha = a; lc.drawImage(t, 0, 0, s, s, x - s / 2, y - s / 2, s, s); lc.globalAlpha = 1;
    }
    takeBox() { const f = this.fb; if (f.x1 < f.x0) return null; this.fb = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }; return { x: Math.floor(f.x0) - 2, y: Math.floor(f.y0) - 2, w: Math.ceil(f.x1 - f.x0) + 5, h: Math.ceil(f.y1 - f.y0) + 5 }; }
    box(W, H) { const b = this.bb; if (b.x1 < b.x0) return null; const x = clamp(Math.floor(b.x0), 0, W), y = clamp(Math.floor(b.y0), 0, H), w = clamp(Math.ceil(b.x1), 0, W) - x, hh = clamp(Math.ceil(b.y1), 0, H) - y; return w > 0 && hh > 0 ? { x, y, w, h: hh } : null; }
  }
  AA.beginStroke = o => new Stroke(o);
  AA.brushPreview = function (b, w, hh, color) {
    const p = AA.dpr > 1 ? 2 : 1, cv = mk(w * p, hh * p), c = X(cv), sc = Math.min(1, (hh * .42) / b.size), bb = Object.assign({}, b, { size: Math.max(1, b.size * sc), mode: 'paint', mix: 0, blend: 'source-over', fixColor: null });
    if (b.mode !== 'paint') bb.flow = Math.min(1, b.flow + .2); if (bb.scatter > 1) bb.scatter = 1;
    bb.size *= p; const st = new Stroke({ brush: bb, ctx: c, color: color || '#e9e9ec', seed: 7 });
    for (let i = 0; i <= 40; i++) { const t = i / 40; st.move((10 + t * (w - 20)) * p, (hh / 2 + Math.sin(t * TAU) * hh * .22) * p, Math.pow(Math.sin(t * Math.PI), .7)); }
    rst(c); return cv;
  };
})();
