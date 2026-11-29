'use strict';
/* Alike Arts — core: document model, layers, history, compositing, view */
const AA = window.AA = { version: '1.6.0' };
  AA.isMac = /Mac/i.test(navigator.platform || navigator.userAgent);
  /* on a Mac, show ⌘ ⇧ ⌥ in menus instead of Ctrl, Shift and Alt */
  AA.keyLabel = t => !t || !AA.isMac ? t : String(t).replace(/Ctrl\+/g, '⌘').replace(/Shift\+/g, '⇧').replace(/Alt\+/g, '⌥');
/* options: everything a person can change about how the app behaves, kept between sessions */
AA.OPT_DEF = { theme: 'graphite', accent: '#5b8cff', uiScale: 100, canvasBg: '#37373a', lefty: false, hints: true, cursor: 'circle', rightPick: true, wheel: 'zoom', zoomSpeed: 100, fingerDraw: true, extraSmooth: 0, pressGamma: 1, simPressure: true, undoSteps: 0, undoMB: 4000, autosaveMin: 1, onionAlpha: 32, onionCount: 1, paper: '#ffffff', fps: 24, seconds: 2, startHome: true, startTool: 'brush', homeBg: 'pop', homeSpeed: 'normal', uiAnim: true, gallery: true, optV: 2 };
AA.opt = Object.assign({}, AA.OPT_DEF); try { const sv = JSON.parse(localStorage.getItem('aa.opt') || '{}'); Object.assign(AA.opt, sv); if (sv.optV !== 2) { AA.opt.undoSteps = 0; AA.opt.undoMB = 4000; AA.opt.optV = 2; } } catch (e) { }
if (!['pop', 'wall', 'splats', 'still'].includes(AA.opt.homeBg)) AA.opt.homeBg = 'pop';
AA.setOpt = function (k, v) { AA.opt[k] = v; try { localStorage.setItem('aa.opt', JSON.stringify(AA.opt)); } catch (e) { } if (AA.applyOpts) AA.applyOpts(k); };
const TAU = Math.PI * 2, DEG = Math.PI / 180;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
function mk(w, h, rf) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); c._ctx = c.getContext('2d', rf ? { willReadFrequently: true } : undefined); return c; }
const X = c => c._ctx || (c._ctx = c.getContext('2d'));
function rst(c) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; return c; }
function h(tag, a, ...kids) {
  const e = document.createElement(tag);
  if (a) for (const k in a) {
    const v = a[k];
    if (k === 'class') e.className = v; else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'html') e.innerHTML = v;
    else if (k === 'value') e.value = v; else if (k === 'checked') e.checked = !!v;
    else if (v === true) e.setAttribute(k, ''); else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const k of kids.flat(9)) { if (k == null || k === false) continue; e.append(k.nodeType ? k : document.createTextNode(k)); }
  return e;
}
const ap = (m, x, y) => ({ x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f });
function hex2rgb(hx) { hx = hx.replace('#', ''); if (hx.length === 3) hx = hx.replace(/./g, '$&$&'); const n = parseInt(hx, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgb2hex(r, g, b) { return '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join(''); }
function rgb2hsv(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let hh = 0; if (d) { if (mx === r) hh = ((g - b) / d) % 6; else if (mx === g) hh = (b - r) / d + 2; else hh = (r - g) / d + 4; hh *= 60; if (hh < 0) hh += 360; } return [hh, mx ? d / mx : 0, mx]; }
function hsv2rgb(hh, s, v) { const c = v * s, x = c * (1 - Math.abs((hh / 60) % 2 - 1)), m = v - c; let r = 0, g = 0, b = 0; if (hh < 60) { r = c; g = x; } else if (hh < 120) { r = x; g = c; } else if (hh < 180) { g = c; b = x; } else if (hh < 240) { g = x; b = c; } else if (hh < 300) { r = x; b = c; } else { r = c; b = x; } return [(r + m) * 255, (g + m) * 255, (b + m) * 255]; }
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const _ev = {};
AA.on = (n, f) => { (_ev[n] || (_ev[n] = [])).push(f); };
AA.emit = (n, a) => { (_ev[n] || []).forEach(f => { try { f(a); } catch (e) { console.error(e); } }); };

const S = AA.S = {
  frame: 0, layer: null, tool: 'brush', fg: '#1a1a1a', bg: '#ffffff',
  view: { x: 0, y: 0, z: 1, rot: 0, flip: false }, onion: false, camView: false, autoKey: true, playing: false, loop: true,
  grid: false, gridSize: 64, selBone: null, workspace: 'draw', simPressure: true, ik: true,
  sym: { on: false, n: 2, mirror: true, x: 0, y: 0, ang: 90 },
  ruler: { type: 'none', x: 0, y: 0, ang: 0, vps: [] }
};

/* ---------- document ---------- */
AA.BLENDS = [['source-over', 'Normal'], ['multiply', 'Multiply'], ['screen', 'Screen'], ['overlay', 'Overlay'], ['darken', 'Darken'], ['lighten', 'Lighten'], ['color-dodge', 'Color dodge'], ['color-burn', 'Color burn'], ['hard-light', 'Hard light'], ['soft-light', 'Soft light'], ['lighter', 'Add (glow)'], ['difference', 'Difference'], ['exclusion', 'Exclusion'], ['hue', 'Hue'], ['saturation', 'Saturation'], ['color', 'Color'], ['luminosity', 'Luminosity']];

AA.newDoc = function (o) {
  o = Object.assign({ w: 1920, h: 1080, fps: 24, frames: 48, bg: '#ffffff', name: 'Untitled' }, o);
  AA.doc = { w: o.w, h: o.h, fps: o.fps, frames: o.frames, bg: o.bg, name: o.name, nid: 1, layers: [], bones: [], cam: { ch: { x: [], y: [], zoom: [], rot: [] } } };
  AA.hist.st = []; AA.hist.i = 0; AA.sel = null; AA.live = null; S.frame = 0; S.selBone = null; AA.filePath = null; AA.fileFmt = null; AA.fileOpts = null; if (AA.audioStop) AA.audioStop();
  S.sym.x = o.w / 2; S.sym.y = o.h / 2; S.ruler.x = o.w / 2; S.ruler.y = o.h / 2;
  S.ruler.vps = [{ x: o.w * 0.15, y: o.h * 0.45 }, { x: o.w * 0.85, y: o.h * 0.45 }, { x: o.w / 2, y: -o.h * 0.6 }];
  AA.resizeBuffers();
  const l = AA.makeLayer('raster', 'Layer 1'); AA.doc.layers.push(l); S.layer = l.id;
  AA.rigVer++; AA.poseVer++; AA.emit('doc'); AA.fit(); AA.redraw(2);
};
AA.resizeBuffers = function () {
  const { w, h } = AA.doc;
  AA.comp = mk(w, h); AA.buf = mk(w, h); for (const k in _lz) { _lz[k].width = _lz[k].height = 1; delete _lz[k]; }
};
/* working canvases are made only when a tool first needs them, so big drawings use far less memory */
const _lz = {};
const _lzT = {};
for (const k of ['tmpA', 'tmpB', 'tmpC', 'tmpS', 'tmpL', 'rfc']) Object.defineProperty(AA, k, { get() { const d = AA.doc; let c = _lz[k]; if (!c || c.width !== d.w || c.height !== d.h) c = _lz[k] = mk(d.w, d.h, k === 'rfc'); _lzT[k] = performance.now(); return c; } });
/* give working memory back after a quiet spell */
setInterval(() => { if (AA.live || AA._cur || S.playing) return; const now = performance.now(); for (const k in _lz) if (now - _lzT[k] > 40000) { _lz[k].width = _lz[k].height = 1; delete _lz[k]; } }, 20000);
AA.uni = (a, b) => { const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y); return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y }; };
AA.touch = cv => { cv._v = (cv._v | 0) + 1; };
AA.makeLayer = function (type, name) {
  const d = AA.doc, l = {
    id: d.nid++, name: name || (type[0].toUpperCase() + type.slice(1) + ' ' + d.nid), type, visible: true, locked: false, opacity: 1, blend: 'source-over',
    clip: false, alphaLock: false, ref: false, cels: [], ch: { x: [], y: [], rot: [], sx: [], sy: [], op: [] },
    base: { x: 0, y: 0, rot: 0, sx: 1, sy: 1 }, pivot: { x: d.w / 2, y: d.h / 2 }, bone: null, bind: 'rigid', tween: false
  };
  l.cels.push(AA.newCel(l, 0));
  return l;
};
AA.newCel = (l, f) => l.type === 'vector' ? { f, strokes: [] } : { f, cv: mk(AA.doc.w, AA.doc.h) };
AA.layer = id => AA.doc.layers.find(l => l.id === id);
AA.active = () => AA.layer(S.layer);
AA.celAt = function (l, f) { let r = null; for (const c of l.cels) { if (c.f <= f) r = c; else break; } return r; };
AA.ensureCel = function (l, f) { let c = AA.celAt(l, f); if (!c) { c = AA.newCel(l, f); l.cels.push(c); l.cels.sort((a, b) => a.f - b.f); } return c; };
AA.setActive = function (id) { S.layer = id; AA.emit('layer'); AA.redraw(2); };

AA.addLayer = function (type, name, noHist) {
  if (!noHist) AA.pushStruct();
  const d = AA.doc, l = AA.makeLayer(type, name || ({ raster: 'Layer ', vector: 'Vector ', text: 'Text ' }[type] + (d.layers.length + 1)));
  const i = Math.max(0, d.layers.findIndex(q => q.id === S.layer));
  d.layers.splice(i, 0, l); S.layer = l.id; AA.emit('doc'); AA.redraw(2); return l;
};
AA.delLayer = function (id) {
  const d = AA.doc; if (d.layers.length < 2) return AA.toast('A document needs at least one layer');
  AA.pushStruct(); const i = d.layers.findIndex(l => l.id === id); d.layers.splice(i, 1);
  S.layer = d.layers[Math.min(i, d.layers.length - 1)].id; AA.emit('doc'); AA.redraw(2);
};
function copyCel(c) { if (c.strokes) return { f: c.f, strokes: c.strokes.slice() }; const cv = mk(c.cv.width, c.cv.height); X(cv).drawImage(c.cv, 0, 0); return { f: c.f, cv }; }
AA.copyCel = copyCel;
AA.dupLayer = function (id) {
  AA.pushStruct(); const d = AA.doc, i = d.layers.findIndex(l => l.id === id), l = cloneLayer(d.layers[i]);
  l.id = d.nid++; l.name += ' copy'; l.cels = l.cels.map(copyCel); if (l.mask) l.mask = AA.grab(l.mask); d.layers.splice(i, 0, l); S.layer = l.id; AA.emit('doc'); AA.redraw(2); return l;
};
AA.moveLayer = function (id, to) {
  const d = AA.doc, i = d.layers.findIndex(l => l.id === id); to = clamp(to, 0, d.layers.length - 1); if (i === to || i < 0) return;
  AA.pushStruct(); const [l] = d.layers.splice(i, 1); d.layers.splice(to, 0, l); AA.emit('doc'); AA.redraw(2);
};
/* flatten a single layer at the current frame into a fresh doc-space canvas */
AA.layerImage = function (l, f) {
  const cv = mk(AA.doc.w, AA.doc.h), src = AA.layerSrc(l, f, { noLive: true });
  if (src) drawSrc(X(cv), l, src, f, new DOMMatrix()); rst(X(cv)); return cv;
};
AA.rasterize = function (id, noHist) {
  const l = AA.layer(id); if (!l || l.type === 'raster') return;
  if (!noHist) AA.pushStruct();
  l.cels = l.cels.map(c => { const cv = mk(AA.doc.w, AA.doc.h); if (c.strokes) AA.drawStrokes(X(cv), c.strokes); else X(cv).drawImage(c.cv, 0, 0); return { f: c.f, cv }; });
  l.type = 'raster'; delete l.text; l.tween = false; AA.emit('doc'); AA.redraw(2);
};
AA.mergeDown = function (id) {
  const d = AA.doc, i = d.layers.findIndex(l => l.id === id); if (i < 0 || i >= d.layers.length - 1) return AA.toast('There is no layer below to merge into');
  AA.pushStruct(); const up = d.layers[i], lo = d.layers[i + 1], cv = mk(d.w, d.h), c = X(cv), f = S.frame;
  for (const l of [lo, up]) { const s = AA.layerSrc(l, f, { noLive: true }); if (!s) continue; c.globalAlpha = l === lo ? 1 : l.opacity; c.globalCompositeOperation = l === lo ? 'source-over' : l.blend; drawSrc(c, l, s, f, new DOMMatrix()); }
  rst(c); const n = AA.makeLayer('raster', lo.name); n.cels = [{ f: 0, cv }]; n.opacity = lo.opacity; n.blend = lo.blend; n.clip = lo.clip;
  d.layers.splice(i, 2, n); S.layer = n.id; AA.emit('doc'); AA.redraw(2);
};
AA.flatten = function () {
  AA.pushStruct(); const d = AA.doc, cv = mk(d.w, d.h); AA.compose(X(cv), S.frame, { noBg: true, noLive: true }); rst(X(cv));
  const n = AA.makeLayer('raster', 'Flattened'); n.cels = [{ f: 0, cv }]; d.layers = [n]; S.layer = n.id; AA.emit('doc'); AA.redraw(2);
};

/* ---------- keyframes ---------- */
const bounceOut = t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; };
AA.EASE = {
  smooth: t => t * t * (3 - 2 * t), linear: t => t, in: t => t * t * t, out: t => 1 - Math.pow(1 - t, 3), step: () => 0,
  bounce: bounceOut, elastic: t => t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * TAU / 3) + 1,
  overshoot: t => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2), anticipate: t => 2.70158 * t * t * t - 1.70158 * t * t
};
AA.evalCh = function (k, f, d) {
  if (!k || !k.length) return d; if (f <= k[0].f) return k[0].v; const n = k.length; if (f >= k[n - 1].f) return k[n - 1].v;
  let i = 0; while (k[i + 1].f <= f) i++; const a = k[i], b = k[i + 1], t = (f - a.f) / (b.f - a.f);
  return a.v + (b.v - a.v) * (AA.EASE[a.e] || AA.EASE.smooth)(t);
};
AA.setKey = function (k, f, v, e) {
  const i = k.findIndex(q => q.f >= f); AA.poseVer++;
  if (i < 0) k.push({ f, v, e: e || 'smooth' }); else if (k[i].f === f) { k[i].v = v; if (e) k[i].e = e; } else k.splice(i, 0, { f, v, e: e || 'smooth' });
};
AA.delKey = (k, f) => { const i = k.findIndex(q => q.f === f); if (i >= 0) k.splice(i, 1); AA.poseVer++; };
AA.keying = () => S.workspace === 'animate' && S.autoKey;
/* write an animatable value: keys it when animating, otherwise edits the resting value */
AA.setAnim = function (obj, chName, baseObj, baseName, v, force, dflt) {
  const k = obj.ch[chName]; AA.poseVer++;
  if (k.length || ((force || AA.keying()) && S.frame > 0) || !baseObj) { if (!k.length && S.frame > 0) AA.setKey(k, 0, baseObj ? baseObj[baseName] : dflt); AA.setKey(k, S.frame, v); }
  else baseObj[baseName] = v;
};
AA.lp = (l, f) => ({ x: AA.evalCh(l.ch.x, f, l.base.x), y: AA.evalCh(l.ch.y, f, l.base.y), rot: AA.evalCh(l.ch.rot, f, l.base.rot), sx: AA.evalCh(l.ch.sx, f, l.base.sx), sy: AA.evalCh(l.ch.sy, f, l.base.sy) });
AA.setLP = (l, n, v) => AA.setAnim(l, n, l.base, n, v);
AA.layerM0 = function (l, f) { const p = AA.lp(l, f); return new DOMMatrix().translate(p.x + l.pivot.x, p.y + l.pivot.y).rotate(p.rot).scale(p.sx, p.sy).translate(-l.pivot.x, -l.pivot.y); };
AA.layerM = function (l, f) { let m = AA.layerM0(l, f); if (l.bone != null && l.bind === 'rigid') { const d = AA.rigDeltas(f).get(l.bone); if (d) m = d.multiply(m); } return m; };
AA.camM = function (f) {
  const d = AA.doc, c = d.cam.ch; if (!c.x.length && !c.y.length && !c.zoom.length && !c.rot.length) return new DOMMatrix();
  const x = AA.evalCh(c.x, f, d.w / 2), y = AA.evalCh(c.y, f, d.h / 2), z = AA.evalCh(c.zoom, f, 1), r = AA.evalCh(c.rot, f, 0);
  return new DOMMatrix().translate(d.w / 2, d.h / 2).scale(z, z).rotate(-r).translate(-x, -y);
};
AA.fullM = (l, f) => (S.camView ? AA.camM(f) : new DOMMatrix()).multiply(AA.layerM(l, f));

/* ---------- bones ---------- */
AA.rigVer = 1; AA.poseVer = 1;
AA.bone = id => AA.doc.bones.find(b => b.id === id);
AA.boneRest = function (b) { const m = b.parent != null && AA.bone(b.parent) ? AA.boneRest(AA.bone(b.parent)) : new DOMMatrix(); return m.translate(b.x, b.y).rotate(b.ang / DEG); };
AA.bonePose = function (b, f) {
  const m = b.parent != null && AA.bone(b.parent) ? AA.bonePose(AA.bone(b.parent), f) : new DOMMatrix(), s = AA.evalCh(b.ch.sc, f, 1);
  return m.translate(AA.evalCh(b.ch.x, f, b.x), AA.evalCh(b.ch.y, f, b.y)).rotate(AA.evalCh(b.ch.ang, f, b.ang) / DEG).scale(s, s);
};
let _rd = null;
AA.rigDeltas = function (f) {
  if (_rd && _rd.f === f && _rd.v === AA.poseVer) return _rd.m;
  const m = new Map(); let posed = false;
  for (const b of AA.doc.bones) { const d = AA.bonePose(b, f).multiply(AA.boneRest(b).inverse()); m.set(b.id, d); if (Math.abs(d.a - 1) + Math.abs(d.b) + Math.abs(d.c) + Math.abs(d.d - 1) + Math.abs(d.e) + Math.abs(d.f) > 1e-6) posed = true; }
  m.posed = posed; _rd = { f, v: AA.poseVer, m }; return m;
};
AA.touchRig = () => { AA.rigVer++; AA.poseVer++; };
function segDist(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy; let t = l2 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0; t = clamp(t, 0, 1); return Math.hypot(px - ax - dx * t, py - ay - dy * t); }
AA.segDist = segDist;
/* bone weights for a doc-space point (inverse-distance^4 to each bone segment in rest pose) */
AA.boneSegs = function () {
  if (AA._bs && AA._bs.v === AA.rigVer) return AA._bs.s;
  const s = AA.doc.bones.map(b => { const m = AA.boneRest(b), a = ap(m, 0, 0), t = ap(m, b.len, 0); return { id: b.id, ax: a.x, ay: a.y, bx: t.x, by: t.y }; });
  AA._bs = { v: AA.rigVer, s }; return s;
};
AA.weights = function (x, y) {
  const segs = AA.boneSegs(), w = []; let sum = 0;
  for (const s of segs) { const d = segDist(x, y, s.ax, s.ay, s.bx, s.by) + 2, v = 1 / (d * d * d * d); w.push(v); sum += v; }
  const out = []; for (let i = 0; i < w.length; i++) { const v = w[i] / sum; if (v > 0.01) out.push({ id: segs[i].id, w: v }); }
  let s2 = 0; for (const o of out) s2 += o.w; for (const o of out) o.w /= s2; return out;
};
AA.deformPt = function (x, y, wts, deltas) { let ox = 0, oy = 0; for (const q of wts) { const m = deltas.get(q.id); ox += (m.a * x + m.c * y + m.e) * q.w; oy += (m.b * x + m.d * y + m.f) * q.w; } return { x: ox, y: oy }; };
AA.getMesh = function (l) {
  if (l._mesh && l._mesh.v === AA.rigVer) return l._mesh;
  const b = l.flex && l.flex.bbox || { x: 0, y: 0, w: AA.doc.w, h: AA.doc.h }, nx = clamp(Math.round(b.w / 40), 3, 30), ny = clamp(Math.round(b.h / 40), 3, 30), m0 = AA.layerM0(l, 0), verts = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = b.x + b.w * i / nx, y = b.y + b.h * j / ny, p = ap(m0, x, y); verts.push({ x, y, w: AA.weights(p.x, p.y) }); }
  return l._mesh = { v: AA.rigVer, nx, ny, verts };
};
function triAffine(p0, p1, p2, q0, q1, q2) {
  const x1 = p1.x - p0.x, y1 = p1.y - p0.y, x2 = p2.x - p0.x, y2 = p2.y - p0.y, den = x1 * y2 - x2 * y1; if (Math.abs(den) < 1e-9) return null;
  const a = ((q1.x - q0.x) * y2 - (q2.x - q0.x) * y1) / den, c = ((q2.x - q0.x) * x1 - (q1.x - q0.x) * x2) / den;
  const b = ((q1.y - q0.y) * y2 - (q2.y - q0.y) * y1) / den, d = ((q2.y - q0.y) * x1 - (q1.y - q0.y) * x2) / den;
  return new DOMMatrix([a, b, c, d, q0.x - a * p0.x - c * p0.y, q0.y - b * p0.x - d * p0.y]);
}
function drawMesh(ctx, l, src, f, C) {
  const mesh = AA.getMesh(l), del = AA.rigDeltas(f), m = AA.layerM0(l, f), V = mesh.verts, nx = mesh.nx, Q = V.map(v => { const p = ap(m, v.x, v.y); return AA.deformPt(p.x, p.y, v.w, del); });
  const tri = (i0, i1, i2) => {
    const p0 = V[i0], p1 = V[i1], p2 = V[i2], T = triAffine(p0, p1, p2, Q[i0], Q[i1], Q[i2]); if (!T) return;
    const gx = (p0.x + p1.x + p2.x) / 3, gy = (p0.y + p1.y + p2.y) / 3, e = 1.06;
    ctx.save(); ctx.setTransform(C.multiply(T)); ctx.beginPath();
    ctx.moveTo(gx + (p0.x - gx) * e, gy + (p0.y - gy) * e); ctx.lineTo(gx + (p1.x - gx) * e, gy + (p1.y - gy) * e); ctx.lineTo(gx + (p2.x - gx) * e, gy + (p2.y - gy) * e); ctx.closePath(); ctx.clip();
    const bx = Math.floor(Math.min(p0.x, p1.x, p2.x)) - 2, by = Math.floor(Math.min(p0.y, p1.y, p2.y)) - 2, bw = Math.ceil(Math.max(p0.x, p1.x, p2.x)) + 2 - bx, bh = Math.ceil(Math.max(p0.y, p1.y, p2.y)) + 2 - by;
    ctx.drawImage(src, bx, by, bw, bh, bx, by, bw, bh); ctx.restore();
  };
  for (let j = 0; j < mesh.ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; tri(a, b, c); tri(b, d, c); }
}

/* ---------- vector strokes ---------- */
AA.dense = function (s) {
  if (s._d) return s._d; const P = s.pts, n = P.length; let d;
  if (s.poly || n < 3) { d = P.slice(); if (s.closed && n > 2) d.push(P[0]); }
  else {
    d = []; const g = i => s.closed ? P[(i + n) % n] : P[clamp(i, 0, n - 1)], segs = s.closed ? n : n - 1;
    for (let i = 0; i < segs; i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2), len = Math.hypot(p2.x - p1.x, p2.y - p1.y), k = clamp(Math.ceil(len / 4), 1, 40);
      for (let j = 0; j < k; j++) {
        const t = j / k, t2 = t * t, t3 = t2 * t;
        d.push({ x: .5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3), y: .5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3), w: lerp(p1.w, p2.w, t) });
      }
    }
    d.push(s.closed ? { ...P[0] } : { ...P[n - 1] });
  }
  return s._d = d;
};
function drawStroke(ctx, s, tf) {
  let d = AA.dense(s); if (!d.length) return; if (tf) d = d.map(p => { const q = tf(p.x, p.y); return { x: q.x, y: q.y, w: p.w }; });
  ctx.globalAlpha = s.op == null ? 1 : s.op;
  if (s.fill) { ctx.beginPath(); ctx.moveTo(d[0].x, d[0].y); for (let i = 1; i < d.length; i++) ctx.lineTo(d[i].x, d[i].y); ctx.closePath(); ctx.fillStyle = s.fill; ctx.fill(); }
  if (!s.color) return; ctx.strokeStyle = ctx.fillStyle = s.color; ctx.lineCap = ctx.lineJoin = 'round';
  if (d.length === 1) { ctx.beginPath(); ctx.arc(d[0].x, d[0].y, d[0].w / 2, 0, TAU); ctx.fill(); return; }
  let uni = true; for (let i = 1; i < d.length; i++) if (Math.abs(d[i].w - d[0].w) > .01) { uni = false; break; }
  if (uni) { ctx.lineWidth = Math.max(.1, d[0].w); ctx.beginPath(); ctx.moveTo(d[0].x, d[0].y); for (let i = 1; i < d.length; i++) ctx.lineTo(d[i].x, d[i].y); if (s.closed) ctx.closePath(); ctx.stroke(); return; }
  for (let i = 1; i < d.length; i++) { ctx.lineWidth = Math.max(.1, (d[i - 1].w + d[i].w) / 2); ctx.beginPath(); ctx.moveTo(d[i - 1].x, d[i - 1].y); ctx.lineTo(d[i].x, d[i].y); ctx.stroke(); }
}
AA.drawStroke = drawStroke;
AA.drawStrokes = function (ctx, strokes, tf) { for (const s of strokes) drawStroke(ctx, s, tf); ctx.globalAlpha = 1; };
function mixHex(a, b, t) { if (!a || !b || a === b) return t < .5 ? a : b; const p = hex2rgb(a), q = hex2rgb(b); return rgb2hex(lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)); }
function vecSrc(l, cel, f) {
  if (!cel) return null; let strokes = cel.strokes, dyn = false;
  if (l.tween) {
    const nx = l.cels[l.cels.indexOf(cel) + 1];
    if (nx && nx.f > f && f > cel.f && nx.strokes.length === strokes.length && strokes.every((s, i) => s.pts.length === nx.strokes[i].pts.length)) {
      const t = AA.EASE[l.tweenEase || 'smooth']((f - cel.f) / (nx.f - cel.f));
      strokes = strokes.map((s, i) => { const o = nx.strokes[i]; return { ...s, _d: null, color: mixHex(s.color, o.color, t), fill: s.fill && o.fill ? mixHex(s.fill, o.fill, t) : s.fill, pts: s.pts.map((p, j) => ({ x: lerp(p.x, o.pts[j].x, t), y: lerp(p.y, o.pts[j].y, t), w: lerp(p.w, o.pts[j].w, t) })) }; }); dyn = true;
    }
  }
  const del = AA.rigDeltas(f), flex = l.bone != null && l.bind === 'flex' && del.posed && !(AA.live && AA.live.layer === l.id);
  if (!dyn && !flex) { if (!cel._cv) { cel._cv = mk(AA.doc.w, AA.doc.h); cel._dirty = true; } if (cel._dirty) { const c = rst(X(cel._cv)); c.clearRect(0, 0, cel._cv.width, cel._cv.height); AA.drawStrokes(c, strokes); cel._dirty = false; } return { cv: cel._cv, pre: false }; }
  const t = l._tw || (l._tw = mk(AA.doc.w, AA.doc.h)), c = rst(X(t)); c.clearRect(0, 0, t.width, t.height);
  let tf = null; if (flex) { const m = AA.layerM0(l, f); tf = (x, y) => { const p = ap(m, x, y); return AA.deformPt(p.x, p.y, AA.weights(p.x, p.y), del); }; }
  AA.drawStrokes(c, strokes, tf); return { cv: t, pre: flex };
}
AA.dirtyVec = c => { if (c) c._dirty = true; };

/* ---------- compositing ---------- */
AA.localSel = function (l) {
  if (!AA.sel) return null; const m = AA.fullM(l, S.frame); if (m.isIdentity) return AA.sel;
  const c = rst(X(AA.tmpL)); c.clearRect(0, 0, AA.tmpL.width, AA.tmpL.height); c.setTransform(m.inverse()); c.drawImage(AA.sel, 0, 0); rst(c); return AA.tmpL;
};
AA.layerSrc = function (l, f, o) {
  o = o || {}; const cel = AA.celAt(l, f), live = AA.live && AA.live.layer === l.id && !o.noLive ? AA.live : null; let cv = null, pre = false;
  if (live && live.replace) return { cv: live.replace, pre: false };
  if (l.type === 'vector') { const r = vecSrc(l, cel, f); if (r) { cv = r.cv; pre = r.pre; } } else if (cel) cv = cel.cv;
  if (live && live.buf && !live.mask) {
    /* while a stroke is being drawn only the freshly painted box is rebuilt */
    const t = AA.tmpA, c = rst(X(t)), B = o.rect && live.box && live._ok === t && !live.m ? live.box : null, clipTo = x => { x.save(); x.beginPath(); x.rect(B.x, B.y, B.w, B.h); x.clip(); };
    if (B) clipTo(c); c.clearRect(0, 0, t.width, t.height); if (cv) c.drawImage(cv, 0, 0);
    let buf = live.buf; const ls = live.clipSel && AA.localSel(l);
    if (ls) { const s = rst(X(AA.tmpS)); if (B) clipTo(s); s.clearRect(0, 0, t.width, t.height); if (live.m) s.setTransform(live.m); s.drawImage(buf, 0, 0); rst(s); s.globalCompositeOperation = 'destination-in'; s.drawImage(ls, 0, 0); rst(s); if (B) s.restore(); buf = AA.tmpS; }
    else if (live.m) c.setTransform(live.m);
    c.globalAlpha = live.alpha == null ? 1 : live.alpha; c.globalCompositeOperation = live.gco || 'source-over'; c.imageSmoothingQuality = 'high'; c.drawImage(buf, 0, 0); rst(c); if (B) c.restore(); live._ok = t; live.box = null; cv = t; pre = false;
  }
  if (cv && l.mask && l.maskOn !== false && !pre) {
    const W = AA.doc.w, H = AA.doc.h; if (!l._mcv || l._mcv.width !== W || l._mcv.height !== H) l._mcv = mk(W, H); const c = rst(X(l._mcv)); c.clearRect(0, 0, W, H); c.drawImage(cv, 0, 0); c.globalCompositeOperation = 'destination-in';
    if (live && live.mask) { const s = rst(X(AA.tmpS)); s.clearRect(0, 0, W, H); s.drawImage(l.mask, 0, 0); s.globalAlpha = live.alpha == null ? 1 : live.alpha; s.globalCompositeOperation = live.gco; s.drawImage(live.buf, 0, 0); rst(s); c.drawImage(AA.tmpS, 0, 0); } else c.drawImage(l.mask, 0, 0);
    rst(c); cv = l._mcv;
  }
  return cv ? { cv, pre } : null;
};
function drawSrc(ctx, l, src, f, C) {
  if (src.pre) { ctx.setTransform(C); ctx.drawImage(src.cv, 0, 0); return; }
  if (l.bone != null && l.bind === 'flex' && l.type !== 'vector' && AA.rigDeltas(f).posed) { drawMesh(ctx, l, src.cv, f, C); return; }
  ctx.setTransform(C.multiply(AA.layerM(l, f))); ctx.drawImage(src.cv, 0, 0);
}
AA.drawSrc = drawSrc;
function celCanvas(l, c) { if (!c) return null; if (!c.strokes) return c.cv; if (!c._cv || c._dirty) { c._cv = c._cv || mk(AA.doc.w, AA.doc.h); const x = rst(X(c._cv)); x.clearRect(0, 0, c._cv.width, c._cv.height); AA.drawStrokes(x, c.strokes); c._dirty = false; } return c._cv; }
AA.celCanvas = celCanvas;
function drawOnion(ctx, l, f, C) {
  const cur = AA.celAt(l, f), i = cur ? l.cels.indexOf(cur) : -1, T = AA.tmpB, t = X(T);
  const list = []; for (let k = AA.opt.onionCount; k >= 1; k--) list.push([l.cels[i - k], '#ff4d4d', k], [l.cels[i + k], '#3ddc84', k]);
  for (const [c, col, k] of list) {
    const cv = c && c !== cur ? celCanvas(l, c) : null; if (!cv) continue;
    rst(t); t.clearRect(0, 0, T.width, T.height); t.drawImage(cv, 0, 0); t.globalCompositeOperation = 'source-in'; t.fillStyle = col; t.fillRect(0, 0, T.width, T.height); rst(t);
    ctx.globalAlpha = AA.opt.onionAlpha / 100 / k; ctx.globalCompositeOperation = 'source-over'; ctx.setTransform(C.multiply(AA.layerM(l, f))); ctx.drawImage(T, 0, 0);
  }
}
AA.compose = function (ctx, f, o) {
  o = o || {}; const d = AA.doc, W = d.w, H = d.h, L = d.layers, R = o.rect || null; rst(ctx); if (R) { ctx.save(); ctx.beginPath(); ctx.rect(R.x, R.y, R.w, R.h); ctx.clip(); } ctx.clearRect(0, 0, W, H);
  if (d.bg && !o.noBg) { ctx.fillStyle = d.bg; ctx.fillRect(0, 0, W, H); }
  const C = o.cam ? AA.camM(f) : new DOMMatrix(); let base = null, baseSrc = null;
  for (let i = L.length - 1; i >= 0; i--) {
    const l = L[i], isClip = l.clip && i < L.length - 1;
    if (!isClip) { base = l; baseSrc = null; }
    if (!l.visible || (o.only && !o.only(l))) continue; if (isClip && (!base.visible || !baseSrc)) continue;
    const src = AA.layerSrc(l, f, o); if (!isClip) baseSrc = src; if (!src) continue;
    const op = l.opacity * AA.evalCh(l.ch.op, f, 1);
    if (o.onion && l.id === S.layer && l.cels.length > 1) drawOnion(ctx, l, f, C);
    if (!isClip) { ctx.globalAlpha = op; ctx.globalCompositeOperation = l.blend; drawSrc(ctx, l, src, f, C); }
    else {
      const T = AA.tmpC, t = rst(X(T)); if (R) { t.save(); t.beginPath(); t.rect(R.x, R.y, R.w, R.h); t.clip(); } t.clearRect(0, 0, W, H); drawSrc(t, l, src, f, C); t.globalCompositeOperation = 'destination-in'; drawSrc(t, base, baseSrc, f, C); rst(t); if (R) t.restore();
      rst(ctx); ctx.globalAlpha = op; ctx.globalCompositeOperation = l.blend; ctx.drawImage(T, 0, 0);
    }
    rst(ctx);
  }
  if (R) ctx.restore();
};

/* ---------- history ---------- */
const HI = AA.hist = { st: [], i: 0 };
/* Undo has no step limit. The newest steps stay ready for instant undo; older ones are packed as PNG
   in the background, which takes a small fraction of the memory, and unpacked when you undo that far. */
const KEEP = 12; let packing = false;
function pushH(e) { HI.st.length = HI.i; HI.st.push(e); HI.i++; const lim = AA.opt.undoSteps; if (lim > 0) while (HI.st.length > lim) { HI.st.shift(); HI.i--; } AA.dirty = true; AA.emit('hist'); packSoon(); }
function packSoon() { if (packing) return; packing = true; (window.requestIdleCallback || setTimeout)(pack, { timeout: 1500 }); }
const blobOf = cv => new Promise(res => { try { cv.toBlob(res, 'image/png'); } catch (e) { res(null); } });
/* every canvas a snapshot points at: layer drawings and masks */
const snapCanvases = s => { const o = []; if (s && s.layers) for (const l of s.layers) { for (const c of l.cels) if (c.cv) o.push(c.cv); if (l.mask) o.push(l.mask); } return o; };
const liveSet = () => { const L = new Set(); if (AA.doc) for (const l of AA.doc.layers) { for (const c of l.cels) if (c.cv) L.add(c.cv); if (l.mask) L.add(l.mask); } if (AA.xf && AA.xf.cel && AA.xf.cel.cv) L.add(AA.xf.cel.cv); return L; };
/* a canvas packed "in place" keeps its identity, so every step that points at it still works once it is unpacked */
async function unpackCv(cv) { if (!cv._blob) return; const bm = await createImageBitmap(cv._blob); if (!cv._blob) { bm.close && bm.close(); return; } cv.width = cv._pw; cv.height = cv._ph; const c = rst(X(cv)); c.drawImage(bm, 0, 0); if (bm.close) bm.close(); delete cv._blob; }
async function pack() {
  try {
    const near = (k) => Math.abs(k - HI.i) <= KEEP;
    /* 1. pixel steps: keep before/after pictures as small PNG files */
    let k = HI.st.findIndex((q, i) => q.t === 'px' && q.before && !q.zipping && !near(i)), e = k >= 0 ? HI.st[k] : null;
    if (e) { e.zipping = true; const b = e.before, a = e.after, bz = await blobOf(b), az = await blobOf(a); if (bz && az && e.before === b) { e.bz = bz; e.az = az; e.before = e.after = null; b.width = b.height = a.width = a.height = 1; e.bytes = bz.size + az.size; } e.zipping = false; }
    else {
      /* 2. layers that only the history still remembers (deleted, merged, flattened) */
      const live = liveSet(), keep = new Set(); HI.st.forEach((q, i) => { if (q.t === 'st' && near(i)) for (const c of snapCanvases(q.before).concat(snapCanvases(q.after))) keep.add(c); });
      let cv = null; for (let i = 0; i < HI.st.length && !cv; i++) { const q = HI.st[i]; if (q.t !== 'st' || near(i)) continue; for (const c of snapCanvases(q.before).concat(snapCanvases(q.after))) if (!c._blob && !c._zip && !live.has(c) && !keep.has(c) && c.width * c.height > 4096) { cv = c; break; } }
      if (cv) { cv._zip = true; const v = cv._v | 0, b = await blobOf(cv); cv._zip = false; if (b && !liveSet().has(cv) && (cv._v | 0) === v && cv.width > 1) { cv._blob = b; cv._pw = cv.width; cv._ph = cv.height; cv.width = cv.height = 1; } else cv._noPack = true; }
    }
    /* safety net only: if the packed history ever passes this size, the very oldest steps go */
    let by = 0; for (const q of HI.st) if (q.bz) by += q.bytes; while (by > AA.opt.undoMB * 1e6 && HI.st.length > KEEP * 2 && HI.i > 0) { by -= HI.st[0].bz ? HI.st[0].bytes : 0; HI.st.shift(); HI.i--; }
  } catch (er) { console.error(er); }
  packing = false; if (morePack()) packSoon();
}
function morePack() {
  if (HI.st.some((q, i) => q.t === 'px' && q.before && !q.zipping && Math.abs(i - HI.i) > KEEP)) return true;
  const live = liveSet(); return HI.st.some((q, i) => q.t === 'st' && Math.abs(i - HI.i) > KEEP && snapCanvases(q.before).concat(snapCanvases(q.after)).some(c => !c._blob && !c._noPack && !live.has(c) && c.width * c.height > 4096));
}
AA.histStats = () => { let ram = 0, packed = 0; const seen = new Set(); for (const q of HI.st) { if (q.before && q.t === 'px') ram += q.before.width * q.before.height * 8; if (q.bz) packed += q.bytes; for (const c of snapCanvases(q.before).concat(snapCanvases(q.after))) if (!seen.has(c)) { seen.add(c); if (c._blob) packed += c._blob.size; } } return { steps: HI.st.length, at: HI.i, ramMB: Math.round(ram / 1e6), packedMB: Math.round(packed / 1e5) / 10 }; };
AA.grab = function (cv, x, y, w, hh) { if (x == null) { x = 0; y = 0; w = cv.width; hh = cv.height; } const c = mk(w, hh); X(c).drawImage(cv, x, y, w, hh, 0, 0, w, hh); return c; };
AA.pushPx = function (cv, before, x, y) { x = x || 0; y = y || 0; AA.touch(cv); const w = before.width, hh = before.height; pushH({ t: 'px', cv, x, y, before, after: AA.grab(cv, x, y, w, hh), bytes: w * hh * 8 }); };
function putPx(e, img) { AA.touch(e.cv); const c = rst(X(e.cv)); c.clearRect(e.x, e.y, img.width, img.height); c.drawImage(img, e.x, e.y); }
function cloneLayer(l) {
  const o = {}; for (const k in l) if (k[0] !== '_') o[k] = l[k];
  o.ch = JSON.parse(JSON.stringify(l.ch)); o.base = { ...l.base }; o.pivot = { ...l.pivot }; if (l.text) o.text = { ...l.text }; if (l.flex) o.flex = JSON.parse(JSON.stringify(l.flex));
  o.cels = l.cels.map(c => c.strokes ? { f: c.f, strokes: c.strokes.slice() } : { f: c.f, cv: c.cv }); return o;
}
function snap() { const d = AA.doc; return { w: d.w, h: d.h, fps: d.fps, frames: d.frames, bg: d.bg, name: d.name, nid: d.nid, layers: d.layers.map(cloneLayer), bones: JSON.parse(JSON.stringify(d.bones)), cam: JSON.parse(JSON.stringify(d.cam)), audio: d.audio, active: S.layer, selBone: S.selBone }; }
function restore(s) {
  const rs = s.w !== AA.doc.w || s.h !== AA.doc.h;
  AA.doc = { w: s.w, h: s.h, fps: s.fps, frames: s.frames, bg: s.bg, name: s.name, nid: s.nid, layers: s.layers.map(cloneLayer), bones: JSON.parse(JSON.stringify(s.bones)), cam: JSON.parse(JSON.stringify(s.cam)), audio: s.audio };
  if (rs) { AA.resizeBuffers(); AA.sel = null; }
  S.layer = AA.layer(s.active) ? s.active : AA.doc.layers[0].id; S.selBone = s.selBone; AA.rigVer++; AA.poseVer++; if (AA.renderText) for (const l of AA.doc.layers) if (l.type === 'text' && l.text) AA.renderText(l); AA.emit('doc'); AA.redraw(2);
}
AA.pushStruct = function () { pushH({ t: 'st', before: snap(), after: null, bytes: 20000 }); };
/* get an old step ready: unpack whatever it needs, then the step itself runs instantly */
function needsPrep(e, dir) { if (e.t === 'px') return !!e.cv._blob || !(dir < 0 ? e.before : e.after); return snapCanvases(dir < 0 ? e.before : e.after).some(c => c._blob); }
async function prep(e, dir) {
  if (e.t === 'px') { await unpackCv(e.cv); if (!(dir < 0 ? e.before : e.after)) e._bm = await createImageBitmap(dir < 0 ? e.bz : e.az); }
  else await Promise.all(snapCanvases(dir < 0 ? e.before : e.after).filter(c => c._blob).map(unpackCv));
}
function apply(e, dir) {
  if (e.t === 'px') { const img = (dir < 0 ? e.before : e.after) || e._bm; putPx(e, img); if (e._bm) { if (e._bm.close) e._bm.close(); e._bm = null; } }
  else if (dir < 0) { e.after = snap(); restore(e.before); } else if (e.after) restore(e.after);
  HI.i += dir; AA.emit('hist'); AA.redraw(2); packSoon();
}
function stepH(dir) {
  if (AA.cancelTool) AA.cancelTool(); const at = HI.i, e = dir < 0 ? HI.st[at - 1] : HI.st[at];
  if (!e) { AA.toast(dir < 0 ? 'Nothing to undo' : 'Nothing to redo'); return null; }
  if (!needsPrep(e, dir)) { apply(e, dir); return null; }
  return prep(e, dir).then(() => { if (HI.i === at && (dir < 0 ? HI.st[at - 1] : HI.st[at]) === e) apply(e, dir); }, er => { console.error(er); AA.toast('That step could not be restored.'); });
}
/* steps run strictly in order, even when an old step has to be unpacked first */
let hq = Promise.resolve(), hbusy = 0;
AA.histBusy = () => hbusy > 0;
function runH(dir) { if (hbusy) { hbusy++; hq = hq.then(() => stepH(dir)).then(() => { hbusy--; }, () => { hbusy--; }); return hq; } const p = stepH(dir); if (p) { hbusy = 1; hq = p.then(() => { hbusy--; }, () => { hbusy--; }); return hq; } return null; }
AA.undo = () => runH(-1);
AA.redo = () => runH(1);
/* run a pixel edit on a cel canvas with undo. box = {x,y,w,h} or null for whole canvas */
AA.editPx = function (cv, fn, box) {
  let x = 0, y = 0, w = cv.width, hh = cv.height;
  if (box) { x = clamp(Math.floor(box.x), 0, cv.width); y = clamp(Math.floor(box.y), 0, cv.height); w = clamp(Math.ceil(box.x + box.w), 0, cv.width) - x; hh = clamp(Math.ceil(box.y + box.h), 0, cv.height) - y; if (w <= 0 || hh <= 0) return; }
  const before = AA.grab(cv, x, y, w, hh), c = rst(X(cv)); c.save(); fn(c); c.restore(); rst(c); AA.pushPx(cv, before, x, y); AA.redraw(2);
};

/* ---------- selection + pixels ---------- */
AA.sel = null;
AA.setSel = function (cv) { AA.sel = cv; AA._selB = null; AA.emit('sel'); AA.redraw(0); };
AA.alphaBounds = function (cv) {
  const r = AA.rfc, c = rst(X(r)); c.clearRect(0, 0, r.width, r.height); c.drawImage(cv, 0, 0); const W = r.width, H = r.height, d = c.getImageData(0, 0, W, H).data;
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) { const o = y * W * 4 + 3; for (let x = 0; x < W; x++) if (d[o + x * 4] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
};
AA.selBounds = () => AA.sel ? (AA._selB || (AA._selB = AA.alphaBounds(AA.sel))) : null;
/* doc-space pixels to sample from: 'layer' | 'all' | 'ref' */
AA.readPixels = function (mode) {
  const r = AA.rfc, c = rst(X(r)), f = S.frame, C = new DOMMatrix();
  if (mode === 'all') AA.compose(c, f, { noLive: true });
  else if (mode === 'ref') AA.compose(c, f, { noLive: true, noBg: true, only: l => l.ref });
  else { c.clearRect(0, 0, r.width, r.height); const l = AA.active(), s = AA.layerSrc(l, f, { noLive: true }); if (s) drawSrc(c, l, s, f, C); }
  rst(c); return c.getImageData(0, 0, r.width, r.height);
};
function dilate(m, W, H, r) {
  for (let pass = 0; pass < 2; pass++) {
    const o = new Uint8Array(m.length), horiz = pass === 0, n = horiz ? W : H, lines = horiz ? H : W, st = horiz ? 1 : W;
    for (let j = 0; j < lines; j++) { const b = horiz ? j * W : j; let last = -1e9; for (let i = 0; i < n; i++) { if (m[b + i * st]) last = i; if (i - last <= r) o[b + i * st] = 1; } last = 1e9; for (let i = n - 1; i >= 0; i--) { if (m[b + i * st]) last = i; if (last - i <= r) o[b + i * st] = 1; } }
    m = o;
  }
  return m;
}
AA.dilate = dilate;
AA.flood = function (img, sx, sy, tol, contiguous, gap, expand) {
  const W = img.width, H = img.height, d = img.data; sx = Math.floor(sx); sy = Math.floor(sy); if (sx < 0 || sy < 0 || sx >= W || sy >= H) return null;
  const o0 = (sy * W + sx) * 4, r0 = d[o0], g0 = d[o0 + 1], b0 = d[o0 + 2], a0 = d[o0 + 3], t = tol * 2.55, N = W * H;
  let ok = new Uint8Array(N);
  for (let i = 0, o = 0; i < N; i++, o += 4) { const a = d[o + 3]; if (a0 === 0 && a === 0) { ok[i] = 1; continue; } if (Math.abs(a - a0) <= t && (Math.abs(d[o] - r0) <= t && Math.abs(d[o + 1] - g0) <= t && Math.abs(d[o + 2] - b0) <= t)) ok[i] = 1; }
  let mask;
  if (!contiguous) mask = ok;
  else {
    let walk = ok;
    if (gap > 0) { const wall = new Uint8Array(N); for (let i = 0; i < N; i++) wall[i] = ok[i] ? 0 : 1; const dw = dilate(wall, W, H, gap); walk = new Uint8Array(N); for (let i = 0; i < N; i++) walk[i] = ok[i] && !dw[i] ? 1 : 0; if (!walk[sy * W + sx]) walk = ok; }
    mask = new Uint8Array(N); const st = [sx, sy];
    while (st.length) {
      const y = st.pop(); let x = st.pop(), o = y * W + x; while (x >= 0 && walk[o] && !mask[o]) { x--; o--; } x++; o++; let up = false, dn = false;
      while (x < W && walk[o] && !mask[o]) { mask[o] = 1; if (y > 0) { const q = walk[o - W] && !mask[o - W]; if (q && !up) st.push(x, y - 1); up = q; } if (y < H - 1) { const q = walk[o + W] && !mask[o + W]; if (q && !dn) st.push(x, y + 1); dn = q; } x++; o++; }
    }
    if (walk !== ok) { const g = dilate(mask, W, H, gap + 1); mask = new Uint8Array(N); const st2 = []; for (let i = 0; i < N; i++) if (g[i] && ok[i]) mask[i] = 1; }
  }
  if (expand > 0) mask = dilate(mask, W, H, expand);
  return mask;
};
AA.maskCanvas = function (mask, W, H, soft) {
  const cv = mk(W, H), c = X(cv), im = c.createImageData(W, H), d = im.data;
  for (let i = 0, o = 3; i < mask.length; i++, o += 4) if (mask[i]) d[o] = 255;
  c.putImageData(im, 0, 0); if (!soft) return cv;
  const o2 = mk(W, H), c2 = X(o2); c2.filter = 'blur(0.6px)'; c2.drawImage(cv, 0, 0); c2.filter = 'none'; c2.drawImage(o2, 0, 0); c2.drawImage(cv, 0, 0); return o2;
};

/* ---------- view ---------- */
AA.dpr = 1; AA.overlays = [];
AA.setView = function (p) {
  if (p) Object.assign(S.view, p); const v = S.view; v.z = clamp(v.z, 0.02, 64);
  AA._vm = new DOMMatrix().translate(v.x, v.y).rotate(v.rot).scale(v.flip ? -v.z : v.z, v.z).translate(-AA.doc.w / 2, -AA.doc.h / 2); AA._vi = AA._vm.inverse();
  AA._antsDirty = true; AA.emit('view'); AA.redraw(1);
};
AA.s2d = (x, y) => ap(AA._vi, x, y);
AA.d2s = (x, y) => ap(AA._vm, x, y);
AA.fit = function () { if (!AA.stage) return; const r = AA.stage.getBoundingClientRect(), d = AA.doc; AA.setView({ x: r.width / 2, y: r.height / 2, z: Math.min((r.width - 60) / d.w, (r.height - 60) / d.h), rot: 0 }); };
AA.zoomAt = function (f, sx, sy) { const v = S.view, r = AA.stage.getBoundingClientRect(); if (sx == null) { sx = r.width / 2; sy = r.height / 2; } const nz = clamp(v.z * f, 0.02, 64), k = nz / v.z; AA.setView({ z: nz, x: sx + (v.x - sx) * k, y: sy + (v.y - sy) * k }); };
let need = 0, raf = 0, dbox = null, vfull = false, hiddenPending = false;
/* redraw(2) recomposes the drawing; pass a box (drawing pixels) to recompose only that part */
AA.redraw = function (lvl, box) {
  lvl = lvl == null ? 2 : lvl; if (lvl >= 2) { if (box && dbox !== 'full') dbox = dbox ? AA.uni(dbox, box) : box; else dbox = 'full'; } else if (lvl === 1) vfull = true;
  need = Math.max(need, lvl); if (!raf) raf = requestAnimationFrame(paint);
};
function paint() {
  raf = 0; if (!AA.doc || !AA.view) return; if (document.hidden && !AA._force) { hiddenPending = true; need = 0; dbox = null; vfull = false; return; }
  const lvl = need, box = dbox && dbox !== 'full' ? { x: Math.floor(dbox.x) - 2, y: Math.floor(dbox.y) - 2, w: Math.ceil(dbox.w) + 5, h: Math.ceil(dbox.h) + 5 } : null, vf = vfull || !box; need = 0; dbox = null; vfull = false;
  if (lvl >= 2) AA.compose(X(AA.comp), S.frame, { cam: S.camView, onion: S.onion && !S.playing, rect: box });
  if (lvl >= 1) paintView(vf ? null : box); paintOverlay();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && hiddenPending) { hiddenPending = false; AA.redraw(2); } });
AA.paintNow = paint;
function paintView(box) {
  const c = AA.vctx, d = AA.doc, p = AA.dpr, m = AA._vm; c.setTransform(1, 0, 0, 1, 0, 0);
  if (box) { const k = 2 + 2 / S.view.z, q = [[box.x - k, box.y - k], [box.x + box.w + k, box.y - k], [box.x + box.w + k, box.y + box.h + k], [box.x - k, box.y + box.h + k]].map(v => ap(m, v[0], v[1])), x0 = Math.min(q[0].x, q[1].x, q[2].x, q[3].x), y0 = Math.min(q[0].y, q[1].y, q[2].y, q[3].y), x1 = Math.max(q[0].x, q[1].x, q[2].x, q[3].x), y1 = Math.max(q[0].y, q[1].y, q[2].y, q[3].y); c.save(); c.beginPath(); c.rect(Math.floor(x0 * p) - 1, Math.floor(y0 * p) - 1, Math.ceil((x1 - x0) * p) + 3, Math.ceil((y1 - y0) * p) + 3); c.clip(); }
  c.fillStyle = AA.opt.canvasBg; c.fillRect(0, 0, AA.view.width, AA.view.height);
  c.setTransform(p * m.a, p * m.b, p * m.c, p * m.d, p * m.e, p * m.f);
  c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 24 * p; c.shadowOffsetY = 4 * p; c.fillStyle = d.bg || '#fff'; c.fillRect(0, 0, d.w, d.h); c.shadowColor = 'transparent';
  if (!d.bg) { c.fillStyle = AA.checker; c.fillRect(0, 0, d.w, d.h); }
  c.imageSmoothingEnabled = S.view.z < 3; c.imageSmoothingQuality = S.view.z < .6 ? 'high' : 'low'; c.drawImage(AA.comp, 0, 0);
  if (S.grid) { c.lineWidth = 1 / S.view.z; c.strokeStyle = 'rgba(80,130,255,.35)'; c.beginPath(); for (let x = S.gridSize; x < d.w; x += S.gridSize) { c.moveTo(x, 0); c.lineTo(x, d.h); } for (let y = S.gridSize; y < d.h; y += S.gridSize) { c.moveTo(0, y); c.lineTo(d.w, y); } c.stroke(); }
  if (box) c.restore();
}
function paintOverlay() {
  const c = AA.octx, p = AA.dpr; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, AA.overlay.width, AA.overlay.height); c.setTransform(p, 0, 0, p, 0, 0);
  for (const f of AA.overlays) { c.save(); try { f(c); } catch (e) { console.error(e); } c.restore(); }
}
AA.initStage = function (stage, view, overlay) {
  AA.stage = stage; AA.view = view; AA.overlay = overlay; AA.vctx = view.getContext('2d', { alpha: false }); AA.octx = overlay.getContext('2d');
  const ck = mk(16, 16), k = X(ck); k.fillStyle = '#fff'; k.fillRect(0, 0, 16, 16); k.fillStyle = '#d9d9d9'; k.fillRect(0, 0, 8, 8); k.fillRect(8, 8, 8, 8); AA.checker = AA.vctx.createPattern(ck, 'repeat');
  const fitSize = () => { const r = stage.getBoundingClientRect(); AA.dpr = window.devicePixelRatio || 1; for (const cv of [view, overlay]) { cv.width = Math.max(1, Math.round(r.width * AA.dpr)); cv.height = Math.max(1, Math.round(r.height * AA.dpr)); } AA._antsDirty = true; AA.redraw(1); };
  new ResizeObserver(fitSize).observe(stage); fitSize();
};
AA.toast = function (msg) { const t = document.getElementById('toast'); if (!t) return; t.textContent = msg; t.classList.add('on'); clearTimeout(AA._tt); AA._tt = setTimeout(() => t.classList.remove('on'), 2600); };
