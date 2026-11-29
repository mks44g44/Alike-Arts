'use strict';
/* Alike Arts — input and drawing tools */
(function () {
  const T = AA.tools = {}; AA.keys = {};
  Object.assign(S, {
    fillOpt: { ref: 'all', tol: 12, contig: true, gap: 0, expand: 1, aa: true, tone: 'none' }, wandOpt: { ref: 'all', tol: 12, contig: true },
    selOpt: { shape: 'rect', feather: 0, moveSel: false }, gradOpt: { type: 'linear', preset: 'fg-bg', opacity: 1, reverse: false },
    shapeOpt: { type: 'rect', fill: 'none', outline: true, sides: 5, smooth: true, taper: false }, vErase: 'touch',
    balloon: { shape: 'oval', tail: 'bl', lw: 4, fill: '#ffffff', line: '#000000' }, panel: { lw: 6, fill: false },
    textOpt: { font: 'Arial', size: 64, bold: false, italic: false, align: 'left', outW: 0, outC: '#ffffff', lh: 1.2, vertical: false },
    ptOpt: { mode: 'move', range: 3 }, boneMode: 'add', pressGamma: 1
  });
  const W = () => AA.doc.w, H = () => AA.doc.h;
  function target(kinds) {
    const l = AA.active(); if (!l) return null;
    if (!l.visible) { AA.toast('This layer is hidden. Show it to draw on it.'); return null; }
    if (l.locked) { AA.toast('This layer is locked.'); return null; }
    if (kinds && !kinds.includes(l.type)) { AA.toast(l.type === 'text' ? 'This is a text layer. Use Layer > Rasterize to paint on it.' : l.type === 'vector' ? 'This tool needs a raster layer. Add one or rasterize this layer.' : 'This tool needs a vector layer. Add one from the Layers panel.'); return null; }
    return l;
  }
  function rdp(pts, eps) {
    if (pts.length < 3) return pts; const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const st = [[0, pts.length - 1]];
    while (st.length) { const [a, b] = st.pop(); let md = 0, mi = -1; for (let i = a + 1; i < b; i++) { const t = (i - a) / (b - a), d = Math.max(AA.segDist(pts[i].x, pts[i].y, pts[a].x, pts[a].y, pts[b].x, pts[b].y), Math.abs((pts[i].w || 0) - lerp(pts[a].w || 0, pts[b].w || 0, t)) * .8); if (d > md) { md = d; mi = i; } } if (md > eps) { keep[mi] = 1; st.push([a, mi], [mi, b]); } }
    return pts.filter((p, i) => keep[i]);
  }
  AA.rdp = rdp;
  function symMats(M, inv) {
    const s = S.sym; if (!s.on) return null; const out = [], n = Math.max(1, s.mirror ? Math.round(s.n / 2) : s.n), c = new DOMMatrix().translate(s.x, s.y), ci = new DOMMatrix().translate(-s.x, -s.y);
    for (let k = 0; k < n; k++) { out.push(inv.multiply(c.rotate(k * 360 / n).multiply(ci)).multiply(M)); if (s.mirror) out.push(inv.multiply(c.rotate(k * 360 / n).rotate(s.ang).scale(1, -1).rotate(-s.ang).multiply(ci)).multiply(M)); }
    return out;
  }
  function snapRuler(t, x, y) {
    const r = S.ruler, s = t.start; if (r.type === 'none') return { x, y };
    const proj = (dx, dy) => { const k = (x - s.x) * dx + (y - s.y) * dy; return { x: s.x + dx * k, y: s.y + dy * k }; };
    if (r.type === 'parallel') return proj(Math.cos(r.ang * DEG), Math.sin(r.ang * DEG));
    if (r.type === 'radial') { const d = Math.hypot(s.x - r.x, s.y - r.y) || 1; return proj((s.x - r.x) / d, (s.y - r.y) / d); }
    if (r.type === 'concentric') { const R = Math.hypot(s.x - r.x, s.y - r.y), a = Math.atan2(y - r.y, x - r.x); return { x: r.x + Math.cos(a) * R, y: r.y + Math.sin(a) * R }; }
    if (!t.snapDir) {
      const dx = x - s.x, dy = y - s.y, d = Math.hypot(dx, dy); if (d * S.view.z < 8) return null;
      const n = +r.type.slice(-1), c = []; for (let i = 0; i < n; i++) { const v = r.vps[i], q = Math.hypot(v.x - s.x, v.y - s.y) || 1; c.push([(v.x - s.x) / q, (v.y - s.y) / q]); }
      if (n < 3) c.push([0, 1]); if (n < 2) c.push([1, 0]);
      let best = 0; for (const q of c) { const k = Math.abs(dx * q[0] + dy * q[1]) / d; if (k > best) { best = k; t.snapDir = q; } }
    }
    return proj(t.snapDir[0], t.snapDir[1]);
  }
  AA.symMats = symMats;

  /* ---------- brush / eraser / blend ---------- */
  const paint = {
    coalesce: true, cursor: 'none',
    brushNow() { return AA.eraseOverride ? AA.brush(S.brushBy.eraser) : AA.curBrush(); },
    down(pt) {
      const l = target(['raster', 'vector']); if (!l) return false; const b = this.b = this.brushNow(); this.l = l; this.M = AA.fullM(l, S.frame); this.inv = this.M.inverse(); this.maskMode = !!(l.mask && l.maskEdit && l.maskOn !== false); this.vec = l.type === 'vector' && !this.maskMode;
      if (this.maskMode && b.mode !== 'paint' && b.mode !== 'erase') { AA.toast('Use a brush to hide and an eraser to show while painting on a mask.'); return false; }
      if (l.bone != null && l.bind === 'flex' && AA.rigDeltas(S.frame).posed) AA.toast('This layer is bent by bones here. Strokes are placed on its rest shape.');
      const cel = this.cel = AA.ensureCel(l, S.frame); this.start = { x: pt.x, y: pt.y }; this.snapDir = null; this.sm = null; this.sp = .3; this.n = 0; this.lt = pt.e.timeStamp; this.lsx = pt.sx; this.lsy = pt.sy; this.verase = false; this.direct = false;
      const buf = AA.buf, bc = rst(X(buf)); bc.clearRect(0, 0, buf.width, buf.height);
      if (this.vec) {
        if (b.mode === 'erase') { AA.pushStruct(); this.verase = true; this.vecErase(pt, true); return; }
        if (b.mode !== 'paint') { AA.toast('Blending works on raster layers.'); return false; }
        this.pts = []; AA.live = { layer: l.id, buf, alpha: b.opacity, gco: 'source-over' };
      } else {
        this.direct = b.mode === 'smudge' || b.mode === 'blur'; if (this.direct) this.backup = AA.grab(cel.cv);
        this.st = AA.beginStroke({ brush: this.maskMode ? Object.assign({}, b, { mix: 0, hueJit: 0, lumJit: 0, fixColor: '#000000' }) : b, ctx: bc, color: S.fg, layerCv: cel.cv, sym: symMats(this.M, this.inv) });
        this.gco = this.maskMode ? (b.mode === 'erase' ? 'source-over' : 'destination-out') : b.mode === 'erase' ? 'destination-out' : l.alphaLock ? 'source-atop' : b.blend;
        if (!this.direct) AA.live = this.maskMode ? { layer: l.id, buf, alpha: b.opacity, gco: this.gco, mask: true } : { layer: l.id, buf, alpha: b.opacity, gco: this.gco, clipSel: true };
      }
      this.noRegion = (l.bone != null && l.bind === 'flex') || S.camView; this.feed(pt); this.flush();
    },
    pressure(pt) {
      const e = pt.e, b = this.b; let p;
      if (e.pointerType === 'pen' || (e.pointerType === 'touch' && e.pressure > 0 && e.pressure !== .5 && e.pressure !== 1)) p = Math.pow(clamp(e.pressure, .01, 1), S.pressGamma);
      else if (S.simPressure && (b.minSize < 1 || b.minFlow < 1)) { const dt = Math.max(1, e.timeStamp - this.lt), v = Math.hypot(pt.sx - this.lsx, pt.sy - this.lsy) / dt; this.lt = e.timeStamp; this.lsx = pt.sx; this.lsy = pt.sy; this.sp += (clamp(1.12 - v * .32, .22, 1) - this.sp) * .18; this.n++; p = this.sp * Math.min(1, .2 + this.n / 10); }
      else p = 1; return p;
    },
    feed(pt) {
      if (this.verase) return this.vecErase(pt); const q = snapRuler(this, pt.x, pt.y); if (!q) return; const p = this.pressure(pt), k = 1 - Math.pow(Math.min(1, this.b.stab + AA.opt.extraSmooth / 100), .6) * .93;
      if (!this.sm) this.sm = { x: q.x, y: q.y, p }; const s = this.sm; s.x += (q.x - s.x) * k; s.y += (q.y - s.y) * k; s.p += (p - s.p) * Math.max(k, .4); this.tx = q.x; this.ty = q.y; this.emit(s.x, s.y, s.p);
    },
    emit(x, y, p) {
      const q = ap(this.inv, x, y), b = this.b;
      if (this.vec) { const w = Math.max(.3, b.size * (b.minSize + (1 - b.minSize) * p)), L = this.pts[this.pts.length - 1]; if (!L || Math.hypot(L.x - q.x, L.y - q.y) > .5) this.pts.push({ x: q.x, y: q.y, w }); const bc = rst(X(AA.buf)); bc.clearRect(0, 0, W(), H()); for (const s of this.vecStrokes(false)) AA.drawStroke(bc, s); rst(bc); }
      else this.st.move(q.x, q.y, p);
    },
    vecStrokes(final) {
      let pts = this.pts; if (final) pts = rdp(pts, .7); const col = this.b.fixColor || S.fg, base = { pts, color: col, poly: !final }, sym = symMats(this.M, this.inv);
      if (!sym) return [base]; return sym.map(m => ({ color: col, poly: !final, pts: pts.map(p => { const q = ap(m, p.x, p.y); return { x: q.x, y: q.y, w: p.w }; }) }));
    },
    move(pt) { this.feed(pt); this.flush(); },
    /* tell the screen which small part changed, so long strokes on big canvases stay quick */
    flush() {
      const st = this.st; if (this.vec || this.verase || !st || this.maskMode || this.noRegion) return AA.redraw(2); const b = st.takeBox(); if (!b) return AA.redraw(0);
      if (AA.live) AA.live.box = AA.live.box ? AA.uni(AA.live.box, b) : b; let d = b;
      if (!this.M.isIdentity) { const q = [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]].map(v => ap(this.M, v[0], v[1])), x0 = Math.min(q[0].x, q[1].x, q[2].x, q[3].x), y0 = Math.min(q[0].y, q[1].y, q[2].y, q[3].y); d = { x: x0, y: y0, w: Math.max(q[0].x, q[1].x, q[2].x, q[3].x) - x0, h: Math.max(q[0].y, q[1].y, q[2].y, q[3].y) - y0 }; }
      AA.redraw(2, d);
    },
    up() {
      if (this.verase) return; const s = this.sm; if (!s) { AA.live = null; return; }
      if (this.b.stab > 0 && this.tx != null) for (let i = 0; i < 12; i++) { s.x += (this.tx - s.x) * .35; s.y += (this.ty - s.y) * .35; if (this.b.minSize < 1 && this.n) s.p *= .86; this.emit(s.x, s.y, s.p); }
      const l = this.l, cel = this.cel, b = this.b; AA.live = null;
      if (this.vec) { if (this.pts.length) { AA.pushStruct(); cel.strokes = cel.strokes.concat(this.vecStrokes(true).map(q => { if (b.opacity < 1) q.op = b.opacity; return q; })); AA.dirtyVec(cel); } AA.redraw(2); return; }
      const box = this.st.box(W(), H());
      if (this.direct) { if (box) AA.pushPx(cel.cv, AA.grab(this.backup, box.x, box.y, box.w, box.h), box.x, box.y); this.backup = null; }
      else if (box) { const buf = AA.buf, bc = rst(X(buf)), ls = AA.localSel(l); if (ls) { bc.globalCompositeOperation = 'destination-in'; bc.drawImage(ls, 0, 0); rst(bc); } AA.editPx(this.maskMode ? l.mask : cel.cv, c => { c.globalAlpha = b.opacity; c.globalCompositeOperation = this.gco; c.drawImage(buf, 0, 0); }, box); }
      AA.redraw(2);
    },
    cancel() { AA.live = null; if (this.direct && this.backup) { const c = rst(X(this.cel.cv)); c.clearRect(0, 0, W(), H()); c.drawImage(this.backup, 0, 0); } AA.redraw(2); },
    vecErase(pt, first) {
      const q = ap(this.inv, pt.x, pt.y), r = Math.max(2, this.b.size / 2), cel = this.cel, mode = S.vErase, out = []; let ch = false;
      const fine = s => { const d = AA.dense(s); if (!s.poly) return d; const o = []; for (let i = 0; i < d.length - 1; i++) { const a = d[i], b = d[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 3)); for (let j = 0; j < n; j++) o.push({ x: lerp(a.x, b.x, j / n), y: lerp(a.y, b.y, j / n), w: lerp(a.w, b.w, j / n) }); } o.push(d[d.length - 1]); return o; };
      const piece = (s, d) => ({ pts: rdp(d.map(p => ({ x: p.x, y: p.y, w: p.w })), .4), color: s.color, op: s.op, poly: s.poly });
      for (const s of cel.strokes) {
        const d = fine(s); let hit = -1; for (let i = 0; i < d.length; i++) if (Math.hypot(d[i].x - q.x, d[i].y - q.y) < r + d[i].w / 2) { hit = i; break; }
        if (hit < 0) { out.push(s); continue; } ch = true; if (mode === 'whole') continue;
        if (mode === 'cross') {
          let a = -1, b = d.length;
          for (const o of cel.strokes) { if (o === s) continue; const e = AA.dense(o); for (let i = 0; i < d.length - 1; i++) for (let j = 0; j < e.length - 1; j++) { const p1 = d[i], p2 = d[i + 1], p3 = e[j], p4 = e[j + 1], den = (p2.x - p1.x) * (p4.y - p3.y) - (p2.y - p1.y) * (p4.x - p3.x); if (!den) continue; const u = ((p3.x - p1.x) * (p4.y - p3.y) - (p3.y - p1.y) * (p4.x - p3.x)) / den, v = ((p3.x - p1.x) * (p2.y - p1.y) - (p3.y - p1.y) * (p2.x - p1.x)) / den; if (u >= 0 && u <= 1 && v >= 0 && v <= 1) { if (i < hit && i > a) a = i; if (i >= hit && i + 1 < b) b = i + 1; } } }
          if (a >= 1) out.push(piece(s, d.slice(0, a + 1))); if (b < d.length - 1) out.push(piece(s, d.slice(b)));
        } else { let run = []; for (let i = 0; i < d.length; i++) { if (Math.hypot(d[i].x - q.x, d[i].y - q.y) < r + d[i].w / 2) { if (run.length > 1) out.push(piece(s, run)); run = []; } else run.push(d[i]); } if (run.length > 1) out.push(piece(s, run)); }
      }
      if (ch) { cel.strokes = out; AA.dirtyVec(cel); AA.redraw(2); }
    }
  };
  T.brush = paint; T.eraser = paint; T.blend = paint;

  /* ---------- fill + gradient ---------- */
  function maskBox(mask, w, hh) { let x0 = w, y0 = hh, x1 = -1, y1 = -1; for (let y = 0; y < hh; y++) { const o = y * w; let any = false; for (let x = 0; x < w; x++) if (mask[o + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; any = true; } if (any) { if (y < y0) y0 = y; y1 = y; } } return x1 < 0 ? null : { x: x0 - 2, y: y0 - 2, w: x1 - x0 + 5, h: y1 - y0 + 5 }; }
  AA.paintMask = function (l, mc, style, alpha, box) {
    const cel = AA.ensureCel(l, S.frame), M = AA.fullM(l, S.frame), Tm = AA.tmpB, t = rst(X(Tm)); t.clearRect(0, 0, W(), H()); if (!M.isIdentity) { t.setTransform(M.inverse()); box = null; } t.drawImage(mc, 0, 0); rst(t);
    t.globalCompositeOperation = 'source-in'; t.fillStyle = style; t.fillRect(0, 0, W(), H()); rst(t);
    AA.editPx(cel.cv, c => { c.globalAlpha = alpha == null ? 1 : alpha; if (l.alphaLock) c.globalCompositeOperation = 'source-atop'; c.drawImage(Tm, 0, 0); }, box);
  };
  AA.fillStyleFor = function (tone, color) { if (!tone || tone === 'none') return color; const g = AA.grain(tone), c = mk(g.width, g.height), x = X(c); x.drawImage(g, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); return x.createPattern(c, 'repeat'); };
  T.fill = {
    cursor: 'crosshair',
    down(pt) {
      const l = target(['raster']); if (!l) return false; const o = S.fillOpt, img = AA.readPixels(o.ref), mask = AA.flood(img, pt.x, pt.y, o.tol, o.contig, o.gap, o.expand); if (!mask) return false;
      const mc = AA.maskCanvas(mask, W(), H(), o.aa); if (AA.sel) { const c = X(mc); c.globalCompositeOperation = 'destination-in'; c.drawImage(AA.sel, 0, 0); rst(c); }
      AA.paintMask(l, mc, AA.fillStyleFor(o.tone, S.fg), 1, maskBox(mask, W(), H())); return false;
    }
  };
  AA.GRADS = { Sunset: ['#2b1055', '#d53369', '#f9a03f', '#ffe29a'], Sky: ['#1e6fd9', '#8fd3ff', '#ffffff'], Night: ['#020111', '#191970', '#4a3f8f'], Dawn: ['#f8b195', '#f67280', '#6c5b7b', '#355c7d'], Fire: ['#200000', '#b31217', '#ff7a00', '#fff200'], Gold: ['#7a5c00', '#ffd700', '#fff6c2', '#b8860b'], Ocean: ['#001f3f', '#0074d9', '#7fdbff'], Forest: ['#0b3d0b', '#3c8d2f', '#c9e265'], Chrome: ['#f5f7fa', '#8e9eab', '#2c3e50', '#bdc3c7', '#ffffff'], Pastel: ['#ffd1dc', '#fff5ba', '#c1f0c1', '#bde0fe', '#e0c3fc'], Rainbow: ['#ff0000', '#ff9900', '#ffee00', '#33cc33', '#0099ff', '#6633cc', '#ff00aa'], Skin: ['#5c3a21', '#c68642', '#f1c27d', '#ffe0bd'] };
  function hexA(hx, a) { const c = hex2rgb(hx); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; }
  T.gradient = {
    cursor: 'crosshair',
    down(pt) { const l = target(['raster']); if (!l) return false; this.l = l; this.inv = AA.fullM(l, S.frame).inverse(); this.a = ap(this.inv, pt.x, pt.y); AA.ensureCel(l, S.frame); AA.live = { layer: l.id, buf: AA.buf, alpha: S.gradOpt.opacity, gco: l.alphaLock ? 'source-atop' : 'source-over', clipSel: true }; this.draw(pt); },
    draw(pt) {
      const o = S.gradOpt, a = this.a, b = ap(this.inv, pt.x, pt.y), c = rst(X(AA.buf)), d = Math.hypot(b.x - a.x, b.y - a.y) || 1; let g;
      if (o.type === 'radial') g = c.createRadialGradient(a.x, a.y, 0, a.x, a.y, d); else if (o.type === 'sweep') g = c.createConicGradient(Math.atan2(b.y - a.y, b.x - a.x), a.x, a.y); else g = c.createLinearGradient(a.x, a.y, b.x, b.y);
      let st = o.preset === 'fg-bg' ? [S.fg, S.bg] : o.preset === 'fg-clear' ? [hexA(S.fg, 1), hexA(S.fg, 0)] : AA.GRADS[o.preset].slice(); if (o.reverse) st.reverse(); if (o.type === 'sweep' && o.preset !== 'fg-clear') st.push(st[0]);
      st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); c.clearRect(0, 0, W(), H()); c.fillStyle = g; c.fillRect(0, 0, W(), H());
    },
    move(pt) { this.draw(pt); AA.redraw(2); },
    up(pt) { this.draw(pt); const l = this.l, live = AA.live, buf = AA.buf, bc = rst(X(buf)), ls = AA.localSel(l); AA.live = null; if (ls) { bc.globalCompositeOperation = 'destination-in'; bc.drawImage(ls, 0, 0); rst(bc); } AA.editPx(AA.ensureCel(l, S.frame).cv, c => { c.globalAlpha = live.alpha; c.globalCompositeOperation = live.gco; c.drawImage(buf, 0, 0); }, AA.selBounds()); },
    cancel() { AA.live = null; AA.redraw(2); }
  };

  /* ---------- shapes ---------- */
  function shapePts(type, a, b, e) {
    let dx = b.x - a.x, dy = b.y - a.y; const o = S.shapeOpt;
    if (type === 'line') { if (e.shiftKey) { const an = Math.round(Math.atan2(dy, dx) / (Math.PI / 12)) * Math.PI / 12, d = Math.hypot(dx, dy); b = { x: a.x + Math.cos(an) * d, y: a.y + Math.sin(an) * d }; } return { pts: [a, b], closed: false }; }
    if (type === 'polygon') { const r = Math.hypot(dx, dy), a0 = Math.atan2(dy, dx), p = []; for (let i = 0; i < o.sides; i++) p.push({ x: a.x + Math.cos(a0 + i * TAU / o.sides) * r, y: a.y + Math.sin(a0 + i * TAU / o.sides) * r }); return { pts: p, closed: true }; }
    if (e.shiftKey) { const m = Math.max(Math.abs(dx), Math.abs(dy)); dx = Math.sign(dx || 1) * m; dy = Math.sign(dy || 1) * m; }
    let x0 = a.x, y0 = a.y, x1 = a.x + dx, y1 = a.y + dy; if (e.ctrlKey) { x0 = a.x - dx; y0 = a.y - dy; }
    if (type === 'ellipse') { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = Math.abs(x1 - x0) / 2, ry = Math.abs(y1 - y0) / 2, p = [], n = clamp(Math.round((rx + ry) / 3), 24, 160); for (let i = 0; i < n; i++) p.push({ x: cx + Math.cos(i * TAU / n) * rx, y: cy + Math.sin(i * TAU / n) * ry }); return { pts: p, closed: true, curve: true }; }
    return { pts: [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }], closed: true };
  }
  /* draw a path (layer-local points) into the stroke buffer with the current brush */
  function renderShape(l, sh, M, inv) {
    const o = S.shapeOpt, b = Object.assign({}, AA.brush(S.brushBy.brush), { mode: 'paint', mix: 0 }), bc = rst(X(AA.buf)), sym = symMats(M, inv), P = sh.pts.map(p => ap(inv, p.x, p.y)); bc.clearRect(0, 0, W(), H());
    if (sh.closed && o.fill !== 'none') { bc.fillStyle = o.fill === 'bg' ? S.bg : S.fg; for (const m of sym || [new DOMMatrix()]) { bc.setTransform(m); bc.beginPath(); P.forEach((p, i) => i ? bc.lineTo(p.x, p.y) : bc.moveTo(p.x, p.y)); bc.closePath(); bc.fill(); } rst(bc); }
    if (o.outline || !sh.closed || o.fill === 'none') {
      const st = AA.beginStroke({ brush: b, ctx: bc, color: S.fg, sym, seed: 11 }), Q = sh.closed ? P.concat([P[0]]) : P;
      if (!sh.closed && o.taper && Q.length === 2) { for (let i = 0; i <= 24; i++) { const t = i / 24; st.move(lerp(Q[0].x, Q[1].x, t), lerp(Q[0].y, Q[1].y, t), Math.pow(Math.sin(t * Math.PI), .6) * .98 + .02); } }
      else for (const p of Q) st.move(p.x, p.y, 1); rst(bc); return b;
    }
    return b;
  }
  function commitShape(l, sh, M, inv) {
    const o = S.shapeOpt, b = AA.brush(S.brushBy.brush), cel = AA.ensureCel(l, S.frame);
    if (l.type === 'vector') {
      AA.pushStruct(); const sym = symMats(M, inv) || [new DOMMatrix()], P = sh.pts.map(p => ap(inv, p.x, p.y)), add = [];
      for (const m of sym) add.push({ pts: P.map((p, i) => { const q = ap(m, p.x, p.y), t = P.length > 1 ? i / (P.length - 1) : 0; return { x: q.x, y: q.y, w: (!sh.closed && o.taper) ? Math.max(.3, b.size * Math.pow(Math.sin(t * Math.PI), .6)) : b.size }; }), color: (o.outline || !sh.closed || o.fill === 'none') ? S.fg : null, fill: sh.closed && o.fill !== 'none' ? (o.fill === 'bg' ? S.bg : S.fg) : null, closed: sh.closed, poly: !sh.curve });
      if (!sh.closed && o.taper && P.length === 2) for (const s of add) { const a = s.pts[0], z = s.pts[1]; s.pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; s.pts.push({ x: lerp(a.x, z.x, t), y: lerp(a.y, z.y, t), w: Math.max(.3, b.size * Math.pow(Math.sin(t * Math.PI), .6)) }); } }
      cel.strokes = cel.strokes.concat(add); AA.dirtyVec(cel); AA.live = null; AA.redraw(2); return;
    }
    renderShape(l, sh, M, inv); const live = AA.live || { alpha: b.opacity, gco: l.alphaLock ? 'source-atop' : b.blend }; AA.live = null; const buf = AA.buf, bc = rst(X(buf)), ls = AA.localSel(l); if (ls) { bc.globalCompositeOperation = 'destination-in'; bc.drawImage(ls, 0, 0); rst(bc); }
    AA.editPx(cel.cv, c => { c.globalAlpha = live.alpha; c.globalCompositeOperation = live.gco; c.drawImage(buf, 0, 0); });
  }
  T.shape = {
    cursor: 'crosshair',
    begin(l) { this.l = l; this.M = AA.fullM(l, S.frame); this.inv = this.M.inverse(); const b = AA.brush(S.brushBy.brush); AA.ensureCel(l, S.frame); AA.live = { layer: l.id, buf: AA.buf, alpha: b.opacity, gco: l.alphaLock ? 'source-atop' : b.blend, clipSel: true }; },
    down(pt) {
      const l = target(['raster', 'vector']); if (!l) return false;
      if (S.shapeOpt.type === 'polyline') { if (!this.poly) { this.begin(l); this.poly = [{ x: pt.x, y: pt.y }]; } else { const L = this.poly[this.poly.length - 1]; if (Math.hypot(L.x - pt.x, L.y - pt.y) * S.view.z < 5) { this.finish(); return false; } this.poly.push({ x: pt.x, y: pt.y }); } this.preview(pt); return false; }
      this.begin(l); this.a = { x: pt.x, y: pt.y }; this.sh = null;
    },
    polyShape(extra) { let pts = this.poly.concat(extra ? [extra] : []); if (S.shapeOpt.smooth && pts.length > 2) pts = AA.dense({ pts: pts.map(p => ({ x: p.x, y: p.y, w: 1 })) }).map(p => ({ x: p.x, y: p.y })); return { pts, closed: false, curve: S.shapeOpt.smooth }; },
    preview(pt) { if (this.poly) { renderShape(this.l, this.polyShape({ x: pt.x, y: pt.y }), this.M, this.inv); AA.redraw(2); } },
    hover(pt) { this.preview(pt); },
    move(pt) { this.sh = shapePts(S.shapeOpt.type, this.a, { x: pt.x, y: pt.y }, pt.e); renderShape(this.l, this.sh, this.M, this.inv); AA.redraw(2); },
    up() { if (this.sh) commitShape(this.l, this.sh, this.M, this.inv); else { AA.live = null; AA.redraw(2); } this.sh = null; },
    finish() { if (!this.poly) return; const sh = this.polyShape(); this.poly = null; if (sh.pts.length > 1) { if (this.l.type === 'vector' && S.shapeOpt.smooth) sh.pts = AA.rdp(sh.pts.map(p => ({ x: p.x, y: p.y, w: 1 })), .5); commitShape(this.l, sh, this.M, this.inv); } else { AA.live = null; AA.redraw(2); } },
    dbl() { this.finish(); }, commit() { this.finish(); }, cancel() { this.poly = null; this.sh = null; AA.live = null; AA.redraw(2); }
  };

  /* ---------- selection ---------- */
  AA.combineSel = function (m, e) {
    if (AA.sel && e && (e.shiftKey || e.altKey)) { const c = AA.grab(AA.sel), x = X(c); x.globalCompositeOperation = e.altKey ? 'destination-out' : 'source-over'; x.drawImage(m, 0, 0); rst(x); m = c; }
    AA.setSel(m);
  };
  T.select = {
    cursor: 'crosshair',
    /* with Move Selected Object on, dragging inside the selection moves it; dragging outside makes a new one */
    down(pt) { this.mv = S.selOpt.moveSel && AA.sel && AA.inSel(pt.x, pt.y); if (this.mv) return AA.selMove.down(pt); this.a = { x: pt.x, y: pt.y }; this.b = null; this.path = [{ x: pt.x, y: pt.y }]; },
    move(pt) { if (this.mv) return AA.selMove.move(pt); this.b = { x: pt.x, y: pt.y, e: pt.e }; this.path.push({ x: pt.x, y: pt.y }); },
    hover(pt) { AA.stage.style.cursor = S.selOpt.moveSel && AA.sel && AA.inSel(pt.x, pt.y) ? 'move' : 'crosshair'; },
    up(pt) {
      if (this.mv) { this.mv = false; return AA.selMove.up(pt); }
      const a = this.a, b = this.b, sh = S.selOpt.shape; this.a = null;
      if (!b || Math.hypot(b.x - a.x, b.y - a.y) * S.view.z < 3) { if (!pt.e.shiftKey && !pt.e.altKey) AA.setSel(null); return; }
      const m = mk(W(), H()), c = X(m); c.fillStyle = '#000'; if (S.selOpt.feather > 0) c.filter = `blur(${S.selOpt.feather}px)`; c.beginPath();
      if (sh === 'lasso') { this.path.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); } else { const s = shapePts(sh === 'ellipse' ? 'ellipse' : 'rect', a, b, { shiftKey: pt.e.ctrlKey, ctrlKey: false }); s.pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); }
      c.fill(); rst(c); AA.combineSel(m, pt.e);
    },
    overlay(c) {
      if (this.mv) return AA.selMove.overlay(c);
      if (!this.a || !this.b) return; const sh = S.selOpt.shape, pts = sh === 'lasso' ? this.path : shapePts(sh === 'ellipse' ? 'ellipse' : 'rect', this.a, this.b, { shiftKey: this.b.e.ctrlKey }).pts;
      c.beginPath(); pts.forEach((p, i) => { const s = AA.d2s(p.x, p.y); i ? c.lineTo(s.x, s.y) : c.moveTo(s.x, s.y); }); c.closePath(); c.lineWidth = 1; c.strokeStyle = '#fff'; c.stroke(); c.setLineDash([4, 4]); c.strokeStyle = '#000'; c.stroke();
    },
    cancel() { this.a = null; if (this.mv) { this.mv = false; AA.selMove.cancel(); } }
  };
  T.wand = { cursor: 'crosshair', hover(pt) { T.select.hover(pt); }, move(pt) { if (this.mv) AA.selMove.move(pt); }, up(pt) { if (this.mv) { this.mv = false; AA.selMove.up(pt); } }, cancel() { if (this.mv) { this.mv = false; AA.selMove.cancel(); } }, down(pt) { this.mv = S.selOpt.moveSel && AA.sel && AA.inSel(pt.x, pt.y); if (this.mv) return AA.selMove.down(pt); const o = S.wandOpt, mask = AA.flood(AA.readPixels(o.ref), pt.x, pt.y, o.tol, o.contig, 0, 0); if (mask) AA.combineSel(AA.maskCanvas(mask, W(), H(), false), pt.e); return false; } };
  AA.selOp = function (op, n) {
    const w = W(), hh = H();
    if (op === 'all') { const m = mk(w, hh); X(m).fillRect(0, 0, w, hh); return AA.setSel(m); }
    if (op === 'none') return AA.setSel(null);
    if (op === 'layer') { const l = AA.active(), m = AA.layerImage(l, S.frame); return AA.setSel(m); }
    if (!AA.sel) return AA.toast('Make a selection first');
    if (op === 'invert') { const m = mk(w, hh), c = X(m); c.fillRect(0, 0, w, hh); c.globalCompositeOperation = 'destination-out'; c.drawImage(AA.sel, 0, 0); rst(c); return AA.setSel(m); }
    if (op === 'feather') { const m = mk(w, hh), c = X(m); c.filter = `blur(${n}px)`; c.drawImage(AA.sel, 0, 0); rst(c); return AA.setSel(m); }
    const r = AA.rfc, c = rst(X(r)); c.clearRect(0, 0, w, hh); c.drawImage(AA.sel, 0, 0); const d = c.getImageData(0, 0, w, hh).data; let m = new Uint8Array(w * hh);
    for (let i = 0; i < m.length; i++) m[i] = (d[i * 4 + 3] > 127) === (op === 'grow') ? 1 : 0; m = AA.dilate(m, w, hh, n); if (op === 'shrink') for (let i = 0; i < m.length; i++) m[i] = m[i] ? 0 : 1;
    AA.setSel(AA.maskCanvas(m, w, hh, false));
  };
  /* fill or clear the selection (or the whole layer) */
  AA.fillSel = function (color, clear) {
    const l = target(['raster']); if (!l) return; const cel = AA.ensureCel(l, S.frame), ls = AA.localSel(l);
    AA.editPx(cel.cv, c => { if (ls) { const t = rst(X(AA.tmpB)); t.clearRect(0, 0, W(), H()); t.drawImage(ls, 0, 0); if (!clear) { t.globalCompositeOperation = 'source-in'; t.fillStyle = color; t.fillRect(0, 0, W(), H()); } rst(t); c.globalCompositeOperation = clear ? 'destination-out' : l.alphaLock ? 'source-atop' : 'source-over'; c.drawImage(AA.tmpB, 0, 0); } else if (clear) c.clearRect(0, 0, W(), H()); else { if (l.alphaLock) c.globalCompositeOperation = 'source-atop'; c.fillStyle = color; c.fillRect(0, 0, W(), H()); } }, ls ? AA.selBounds() : null);
  };
  AA.copySel = function (cut) {
    const l = AA.active(); if (!l) return; const cv = AA.layerImage(l, S.frame); if (AA.sel) { const c = X(cv); c.globalCompositeOperation = 'destination-in'; c.drawImage(AA.sel, 0, 0); rst(c); }
    AA.clip = cv; try { cv.toBlob(b => navigator.clipboard && navigator.clipboard.write && navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]).catch(() => { })); } catch (e) { }
    if (cut && l.type === 'raster') AA.fillSel(null, true); AA.toast(cut ? 'Cut' : 'Copied');
  };
  AA.pasteImage = function (img, name) {
    const l = AA.addLayer('raster', name || 'Pasted'), c = X(l.cels[0].cv); let w = img.width, hh = img.height; const k = Math.min(1, W() / w, H() / hh); if (img !== AA.clip || w !== W()) { w *= k; hh *= k; c.imageSmoothingQuality = 'high'; c.drawImage(img, (W() - w) / 2, (H() - hh) / 2, w, hh); } else c.drawImage(img, 0, 0); AA.redraw(2); return l;
  };

  /* ---------- eyedropper / navigation ---------- */
  const one = mk(1, 1, true);
  AA.pick = function (x, y) { const c = X(one); c.clearRect(0, 0, 1, 1); c.drawImage(AA.comp, -Math.floor(x), -Math.floor(y)); const d = c.getImageData(0, 0, 1, 1).data; return d[3] ? rgb2hex(d[0], d[1], d[2]) : null; };
  T.eyedropper = { cursor: 'crosshair', down(pt) { this.move(pt); }, move(pt) { const c = AA.pick(pt.x, pt.y); if (c) AA.setColor(c); } };
  T.hand = { cursor: 'grab', down(pt) { this.s = { sx: pt.e.clientX, sy: pt.e.clientY, x: S.view.x, y: S.view.y }; }, move(pt) { AA.setView({ x: this.s.x + pt.e.clientX - this.s.sx, y: this.s.y + pt.e.clientY - this.s.sy }); } };
  T.zoom = { cursor: 'zoom-in', down(pt) { this.s = { y: pt.sy, sx: pt.sx, sy: pt.sy, moved: false }; }, move(pt) { const dy = pt.sy - this.s.y; if (Math.abs(dy) > 2) this.s.moved = true; AA.zoomAt(Math.exp(-dy * .01), this.s.sx, this.s.sy); this.s.y = pt.sy; }, up(pt) { if (!this.s.moved) AA.zoomAt(pt.e.altKey ? .6 : 1.6, pt.sx, pt.sy); } };
  T.rotate = { cursor: 'alias', down(pt) { const v = S.view; this.a0 = Math.atan2(pt.sy - v.y, pt.sx - v.x); this.r0 = v.rot; }, move(pt) { const v = S.view; let r = this.r0 + (Math.atan2(pt.sy - v.y, pt.sx - v.x) - this.a0) / DEG * (v.flip ? 1 : 1); if (pt.e.shiftKey) r = Math.round(r / 15) * 15; AA.setView({ rot: r }); } };

  /* ---------- text ---------- */
  AA.FONTS = ['Arial', 'Segoe UI', 'Verdana', 'Tahoma', 'Trebuchet MS', 'Calibri', 'Bahnschrift', 'Helvetica', 'Times New Roman', 'Georgia', 'Cambria', 'Garamond', 'Palatino Linotype', 'Courier New', 'Consolas', 'Impact', 'Arial Black', 'Comic Sans MS', 'Segoe Print', 'Segoe Script', 'Ink Free', 'Brush Script MT', 'Yu Gothic', 'Meiryo', 'MS Gothic', 'Malgun Gothic', 'Microsoft YaHei'];
  AA.renderText = function (l) {
    if (AA.ensureTextFont) AA.ensureTextFont(l); const t = l.text, cel = l.cels[0], c = rst(X(cel.cv)); AA.touch(cel.cv); c.clearRect(0, 0, W(), H()); c.font = `${t.italic ? 'italic ' : ''}${t.bold ? 'bold ' : ''}${t.size}px "${t.font}", sans-serif`; c.textBaseline = 'top'; c.lineJoin = 'round';
    const lines = t.str.split('\n'), lh = t.size * t.lh, put = (s, x, y) => { if (t.outW > 0) { c.strokeStyle = t.outC; c.lineWidth = t.outW * 2; c.strokeText(s, x, y); } c.fillStyle = t.color; c.fillText(s, x, y); };
    if (t.vertical) { c.textAlign = 'center'; lines.forEach((ln, i) => [...ln].forEach((ch, j) => put(ch, t.x - i * lh, t.y + j * t.size * 1.05))); }
    else { c.textAlign = t.align; lines.forEach((ln, i) => put(ln, t.x, t.y + i * lh)); }
    rst(c); AA.redraw(2);
  };
  T.text = {
    cursor: 'text',
    down(pt) {
      let l = AA.active(); if (!(l && l.type === 'text' && !pt.e.shiftKey && hitText(l, pt))) { l = AA.addLayer('text', 'Text'); const q = ap(AA.fullM(l, S.frame).inverse(), pt.x, pt.y); l.text = Object.assign({ str: 'Text', x: q.x, y: q.y, color: S.fg }, S.textOpt); l.name = 'Text'; AA.renderText(l); }
      AA.emit('doc'); AA.emit('textedit', l); return false;
    }
  };
  function hitText(l, pt) { const b = AA.alphaBounds(AA.layerImage(l, S.frame)); return b && pt.x >= b.x - 20 && pt.x <= b.x + b.w + 20 && pt.y >= b.y - 20 && pt.y <= b.y + b.h + 20; }

  /* ---------- comic: balloons and panels ---------- */
  function balloonPath(o, x0, y0, x1, y1) {
    const p = new Path2D(), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = Math.abs(x1 - x0) / 2, ry = Math.abs(y1 - y0) / 2, r = rng(Math.round(rx * 7 + ry * 13) + 3);
    if (o.shape === 'oval') p.ellipse(cx, cy, rx, ry, 0, 0, TAU);
    else if (o.shape === 'round') p.roundRect(cx - rx, cy - ry, rx * 2, ry * 2, Math.min(rx, ry) * .5);
    else if (o.shape === 'rect') p.rect(cx - rx, cy - ry, rx * 2, ry * 2);
    else if (o.shape === 'cloud') { const n = clamp(Math.round((rx + ry) / 28), 8, 22); p.ellipse(cx, cy, rx * .86, ry * .86, 0, 0, TAU); for (let i = 0; i < n; i++) { const a = i * TAU / n, R = Math.min(rx, ry) * (.3 + r() * .08) * 6 / Math.sqrt(n) * .6; p.moveTo(cx + Math.cos(a) * rx * .82 + R, cy + Math.sin(a) * ry * .82); p.arc(cx + Math.cos(a) * rx * .82, cy + Math.sin(a) * ry * .82, R, 0, TAU); } }
    else { const n = clamp(Math.round((rx + ry) / 16), 12, 36); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, k = i % 2 ? .68 + r() * .1 : .94 + r() * .1; i ? p.lineTo(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k) : p.moveTo(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k); } p.closePath(); }
    if (o.tail !== 'none' && o.shape !== 'burst') {
      const dx = o.tail[1] === 'l' ? -1 : 1, dy = o.tail[0] === 't' ? -1 : 1, a = Math.atan2(dy * ry, dx * rx * .7), bx = cx + Math.cos(a) * rx * .8, by = cy + Math.sin(a) * ry * .8, tx = cx + Math.cos(a) * rx * 1.5, ty = cy + Math.sin(a) * ry * 1.6, w = Math.min(rx, ry) * .2;
      if (o.shape === 'cloud') { for (const [k, R] of [[1.18, .09], [1.36, .06], [1.5, .04]]) { const R2 = Math.min(rx, ry) * R * 1.6; p.moveTo(cx + Math.cos(a) * rx * k + R2, cy + Math.sin(a) * ry * k); p.arc(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k, R2, 0, TAU); } }
      else { p.moveTo(bx - Math.sin(a) * w, by + Math.cos(a) * w); p.lineTo(tx, ty); p.lineTo(bx + Math.sin(a) * w, by - Math.cos(a) * w); p.closePath(); }
    }
    return p;
  }
  function boxTool(drawFn) {
    return {
      cursor: 'crosshair',
      down(pt) { const l = target(['raster']); if (!l) return false; this.l = l; this.inv = AA.fullM(l, S.frame).inverse(); this.a = ap(this.inv, pt.x, pt.y); AA.ensureCel(l, S.frame); AA.live = { layer: l.id, buf: AA.buf, alpha: 1, gco: 'source-over' }; this.ok = false; },
      move(pt) { const b = ap(this.inv, pt.x, pt.y), c = rst(X(AA.buf)); c.clearRect(0, 0, W(), H()); drawFn(c, this.a.x, this.a.y, b.x, b.y); rst(c); this.ok = Math.hypot(b.x - this.a.x, b.y - this.a.y) > 4; AA.redraw(2); },
      up() { AA.live = null; if (this.ok) AA.editPx(AA.ensureCel(this.l, S.frame).cv, c => c.drawImage(AA.buf, 0, 0)); else AA.redraw(2); },
      cancel() { AA.live = null; AA.redraw(2); }
    };
  }
  T.balloon = boxTool((c, x0, y0, x1, y1) => { const o = S.balloon, p = balloonPath(o, x0, y0, x1, y1); c.lineJoin = 'round'; c.strokeStyle = o.line; c.lineWidth = o.lw * 2; c.stroke(p); c.fillStyle = o.fill; c.fill(p); });
  T.panel = boxTool((c, x0, y0, x1, y1) => { const o = S.panel; if (o.fill) { c.fillStyle = '#fff'; c.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0)); } c.strokeStyle = S.fg; c.lineWidth = o.lw; c.lineJoin = 'miter'; c.strokeRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0)); });
  /* page of panels: rows = [2,1,3] means 2 panels, then 1, then 3 */
  AA.panelLayout = function (rows, margin, gutter, lw) {
    const l = AA.addLayer('raster', 'Panels'), c = X(l.cels[0].cv), w = W(), hh = H(); AA.moveLayer(l.id, 0); c.fillStyle = '#fff'; c.fillRect(0, 0, w, hh); c.strokeStyle = '#000'; c.lineWidth = lw;
    const rh = (hh - margin * 2 - gutter * (rows.length - 1)) / rows.length; const boxes = [];
    rows.forEach((n, r) => { const pw = (w - margin * 2 - gutter * (n - 1)) / n; for (let i = 0; i < n; i++) boxes.push([margin + i * (pw + gutter), margin + r * (rh + gutter), pw, rh]); });
    for (const b of boxes) c.clearRect(b[0], b[1], b[2], b[3]); for (const b of boxes) c.strokeRect(b[0], b[1], b[2], b[3]); rst(c); AA.redraw(2);
  };

  /* ---------- input ---------- */
  AA.cancelTool = function () { const t = T[S.tool]; if (AA._cur) { const c = AA._cur; AA._cur = null; if (c.cancel) c.cancel(); } else if (t && t.cancel) t.cancel(); if (AA.xfCancel) AA.xfCancel(); };
  AA.commitTool = function () { const t = T[S.tool]; if (t && t.commit) t.commit(); if (AA.xfCommit) AA.xfCommit(); };
  AA.setTool = function (id) { if (!T[id]) return; if (id !== S.tool) AA.commitTool(); const prev = T[S.tool]; S.tool = id; if (prev && prev.leave) prev.leave(); if (T[id].enter) T[id].enter(); AA.stage.style.cursor = T[id].cursor || 'default'; AA.emit('tool'); AA.redraw(0); };
  AA.setColor = function (c, bg) { if (bg) S.bg = c; else S.fg = c; AA.emit('color'); };
  AA.initInput = function () {
    const st = AA.stage, touches = new Map(); let gest = null;
    const P = e => { const r = st.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top, d = AA.s2d(sx, sy); return { sx, sy, x: d.x, y: d.y, e }; };
    const gstate = () => { const [a, b] = [...touches.values()]; return { cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, d: Math.hypot(b.x - a.x, b.y - a.y) || 1, a: Math.atan2(b.y - a.y, b.x - a.x) }; };
    st.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch') { touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (touches.size === 2) { if (AA._cur) { const c = AA._cur; AA._cur = null; if (c.cancel) c.cancel(); } gest = gstate(); return; } if (touches.size > 2) return; }
      AA._lastInput = Date.now(); if (AA._cur || S.playing || (AA.histBusy && AA.histBusy())) return; e.preventDefault(); try { st.setPointerCapture(e.pointerId); } catch (er) { }
      let id = S.tool; AA.eraseOverride = false;
      if (e.button === 1 || AA.keys.space || (e.pointerType === 'touch' && !AA.opt.fingerDraw)) id = 'hand'; else if (e.button === 2) { if (!AA.opt.rightPick) return; id = 'eyedropper'; } else if (e.altKey && ['brush', 'fill', 'shape', 'gradient'].includes(id)) id = 'eyedropper'; else if (e.pointerType === 'pen' && (e.buttons & 32) && id === 'brush') AA.eraseOverride = true;
      const t = T[id], p = P(e); AA.cursor = p; if (t && t.down && t.down(p) !== false) { AA._cur = t; t._pid = e.pointerId; } AA.redraw(0);
    });
    st.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' && touches.has(e.pointerId)) { touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (gest && touches.size === 2) { const g = gstate(), r = st.getBoundingClientRect(), v = S.view; v.x += g.cx - gest.cx; v.y += g.cy - gest.cy; v.rot += (g.a - gest.a) / DEG; AA.zoomAt(g.d / gest.d, g.cx - r.left, g.cy - r.top); gest = g; return; } }
      const p = P(e), c = AA._cur; AA.cursor = p; if (c) AA._lastInput = Date.now();
      if (c && e.pointerId === c._pid) { let evs = c.coalesce && e.getCoalescedEvents ? e.getCoalescedEvents() : null; if (!evs || !evs.length) evs = [e]; for (const ce of evs) { if (AA._cur !== c) break; c.move && c.move(P(ce)); } }
      else if (!c) { const t = T[S.tool]; if (t && t.hover) t.hover(p); }
      AA.redraw(0);
    });
    const end = e => { touches.delete(e.pointerId); if (gest) { if (touches.size < 2) gest = null; return; } const c = AA._cur; if (c && e.pointerId === c._pid) { AA._cur = null; if (c.up) c.up(P(e)); AA.eraseOverride = false; AA.redraw(0); } };
    st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end); st.addEventListener('lostpointercapture', end);
    st.addEventListener('pointerleave', () => { AA.cursor = null; AA.redraw(0); });
    st.addEventListener('wheel', e => { e.preventDefault(); const r = st.getBoundingClientRect(), sp = AA.opt.zoomSpeed / 100; if (AA.opt.wheel === 'pan' && !e.ctrlKey) AA.setView(e.shiftKey ? { x: S.view.x - e.deltaY } : { x: S.view.x - e.deltaX, y: S.view.y - e.deltaY }); else if (e.shiftKey) AA.setView({ x: S.view.x - e.deltaY - e.deltaX }); else AA.zoomAt(Math.exp(-e.deltaY * (e.ctrlKey && AA.opt.wheel !== 'pan' ? .01 : .0016) * sp), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    st.addEventListener('contextmenu', e => e.preventDefault());
    st.addEventListener('dblclick', e => { const t = T[S.tool]; if (t && t.dbl) t.dbl(P(e)); });
  };
})();
