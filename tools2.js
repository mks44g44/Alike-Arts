'use strict';
/* Alike Arts — transform, vector editing, rulers, bones, camera, overlays */
(function () {
  const T = AA.tools, W = () => AA.doc.w, H = () => AA.doc.h, HI = AA.hist;
  const ACC = '#5b8cff';
  const scr = (x, y) => AA.d2s(x, y);
  const camNow = () => S.camView ? AA.camM(S.frame) : new DOMMatrix();

  /* ---------- transform box ---------- */
  const xfM = p => new DOMMatrix().translate(p.x + p.px, p.y + p.py).rotate(p.rot).scale(p.sx, p.sy).translate(-p.px, -p.py);
  AA.xf = null;
  function xfGeom(xf) {
    const m = xf.space.multiply(xfM(xf.p)), b = xf.box, c = [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]].map(q => { const d = ap(m, q[0], q[1]); return scr(d.x, d.y); });
    const mid = (a, b2) => ({ x: (a.x + b2.x) / 2, y: (a.y + b2.y) / 2 }), n = mid(c[0], c[1]), e = mid(c[1], c[2]), s = mid(c[2], c[3]), w = mid(c[3], c[0]), ctr = mid(c[0], c[2]);
    let ux = n.x - ctr.x, uy = n.y - ctr.y; const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul; const pv = ap(xf.space, xf.p.x + xf.p.px, xf.p.y + xf.p.py), piv = scr(pv.x, pv.y);
    return { c, h: { nw: c[0], ne: c[1], se: c[2], sw: c[3], n, e, s, w, rot: { x: n.x + ux * 28, y: n.y + uy * 28 } }, piv };
  }
  function xfHit(xf, pt) {
    const g = xfGeom(xf), near = (p, r) => Math.hypot(p.x - pt.sx, p.y - pt.sy) < r;
    if (xf.kind === 'layer' && near(g.piv, 9)) return 'pivot';
    for (const k in g.h) if (near(g.h[k], 10)) return k;
    let inside = false; for (let i = 0, j = 3; i < 4; j = i++) { const a = g.c[i], b = g.c[j]; if ((a.y > pt.sy) !== (b.y > pt.sy) && pt.sx < (b.x - a.x) * (pt.sy - a.y) / (b.y - a.y) + a.x) inside = !inside; }
    return inside ? 'move' : 'rot';
  }
  function xfDrag(xf, pt) {
    const d = xf.d, p = xf.p, p0 = d.p0, cur = ap(xf.space.inverse(), pt.x, pt.y), s = d.s, piv = { x: p0.x + p0.px, y: p0.y + p0.py };
    if (d.h === 'move') { p.x = p0.x + cur.x - s.x; p.y = p0.y + cur.y - s.y; if (pt.e.shiftKey) { if (Math.abs(cur.x - s.x) > Math.abs(cur.y - s.y)) p.y = p0.y; else p.x = p0.x; } }
    else if (d.h === 'rot') { p.rot = p0.rot + (Math.atan2(cur.y - piv.y, cur.x - piv.x) - Math.atan2(s.y - piv.y, s.x - piv.x)) / DEG; if (pt.e.shiftKey) p.rot = Math.round(p.rot / 15) * 15; }
    else if (d.h === 'pivot') {
      const l = xf.l; if (l.ch.rot.length || l.ch.sx.length || l.ch.sy.length) { if (!d.warn) AA.toast('The pivot can only move before rotation or scale is animated.'); d.warn = 1; return; }
      const q = ap(xfM(p0).inverse(), cur.x, cur.y), r = p0.rot * DEG, vx = (q.x - p0.px) * p0.sx, vy = (q.y - p0.py) * p0.sy, dx = p0.px - q.x + vx * Math.cos(r) - vy * Math.sin(r), dy = p0.py - q.y + vx * Math.sin(r) + vy * Math.cos(r);
      const ddx = p0.x + dx - p.x, ddy = p0.y + dy - p.y; l.base.x += ddx; l.base.y += ddy; for (const k of l.ch.x) k.v += ddx; for (const k of l.ch.y) k.v += ddy; l.pivot = { x: q.x, y: q.y }; p.x = p0.x + dx; p.y = p0.y + dy; p.px = q.x; p.py = q.y; AA.poseVer++; AA.redraw(2); return;
    } else {
      const r = -p0.rot * DEG, rot = v => ({ x: v.x * Math.cos(r) - v.y * Math.sin(r), y: v.x * Math.sin(r) + v.y * Math.cos(r) }), v = rot({ x: cur.x - piv.x, y: cur.y - piv.y }), v0 = rot({ x: s.x - piv.x, y: s.y - piv.y });
      const kx = Math.abs(v0.x) > 1 ? v.x / v0.x : 1, ky = Math.abs(v0.y) > 1 ? v.y / v0.y : 1;
      if (d.h === 'e' || d.h === 'w') p.sx = p0.sx * kx; else if (d.h === 'n' || d.h === 's') p.sy = p0.sy * ky;
      else if (pt.e.shiftKey) { p.sx = p0.sx * kx; p.sy = p0.sy * ky; } else { const k = Math.hypot(v.x, v.y) / (Math.hypot(v0.x, v0.y) || 1); p.sx = p0.sx * k; p.sy = p0.sy * k; }
    }
    xf.apply();
  }
  function contentBox(l) {
    const cel = AA.celAt(l, S.frame); if (!cel) return { x: 0, y: 0, w: W(), h: H() };
    if (l._bb && l._bb.c === cel && l._bb.h === HI.i && l._bb.n === HI.st.length) return l._bb.b; let b;
    if (cel.strokes) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const s of cel.strokes) for (const p of AA.dense(s)) { x0 = Math.min(x0, p.x - p.w / 2); y0 = Math.min(y0, p.y - p.w / 2); x1 = Math.max(x1, p.x + p.w / 2); y1 = Math.max(y1, p.y + p.w / 2); } b = x1 < x0 ? null : { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; }
    else b = AA.alphaBounds(cel.cv);
    b = b || { x: 0, y: 0, w: W(), h: H() }; l._bb = { c: cel, h: HI.i, n: HI.st.length, b }; return b;
  }
  AA.contentBox = contentBox;
  function layerXf(l) {
    const f = S.frame, p = Object.assign(AA.lp(l, f), { px: l.pivot.x, py: l.pivot.y }), xf = { kind: 'layer', l, p, box: contentBox(l), space: AA.fullM(l, f).multiply(AA.layerM0(l, f).inverse()) };
    xf.apply = () => { const cur = AA.lp(l, S.frame); for (const n of ['x', 'y', 'rot', 'sx', 'sy']) if (Math.abs(cur[n] - p[n]) > 1e-9) AA.setLP(l, n, p[n]); AA.emit('keys'); AA.redraw(2); };
    return xf;
  }
  function startFloat(l) {
    const cel = AA.celAt(l, S.frame); if (!cel) return false; const ls = AA.localSel(l), fl = AA.grab(cel.cv); if (ls) { const c = X(fl); c.globalCompositeOperation = 'destination-in'; c.drawImage(ls, 0, 0); rst(c); }
    const bb = AA.alphaBounds(fl); if (!bb) { AA.toast('There is nothing here to transform.'); return false; }
    const before = AA.grab(cel.cv), cc = rst(X(cel.cv)); if (ls) { cc.globalCompositeOperation = 'destination-out'; cc.drawImage(ls, 0, 0); rst(cc); } else cc.clearRect(0, 0, W(), H());
    const xf = AA.xf = { kind: 'float', l, cel, fl, before, box: bb, p: { x: 0, y: 0, rot: 0, sx: 1, sy: 1, px: bb.x + bb.w / 2, py: bb.y + bb.h / 2 }, space: AA.fullM(l, S.frame) };
    xf.apply = () => { AA.live = { layer: l.id, buf: fl, alpha: 1, gco: 'source-over', m: xfM(xf.p) }; AA.redraw(2); }; xf.apply(); AA.setSel(null); return true;
  }
  function startVecXf(l, strokes) {
    const cel = AA.celAt(l, S.frame); if (!cel || !strokes.length) return false; AA.pushStruct(); const set = new Set(strokes), orig = cel.strokes; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const s of strokes) for (const p of AA.dense(s)) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
    const xf = AA.xf = { kind: 'vec', l, cel, orig, box: { x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) }, p: { x: 0, y: 0, rot: 0, sx: 1, sy: 1, px: (x0 + x1) / 2, py: (y0 + y1) / 2 }, space: AA.fullM(l, S.frame) };
    xf.apply = () => { const m = xfM(xf.p), k = Math.sqrt(Math.abs(xf.p.sx * xf.p.sy)), ns = new Set(); cel.strokes = orig.map(s => { if (!set.has(s)) return s; const n = { ...s, _d: null, pts: s.pts.map(p => { const q = ap(m, p.x, p.y); return { x: q.x, y: q.y, w: p.w * k }; }) }; ns.add(n); return n; }); AA.vsel = ns; AA.dirtyVec(cel); AA.redraw(2); };
    return true;
  }
  /* ---------- Move Selected Object: drag what is selected, with the Select tools ---------- */
  const one = mk(1, 1, true);
  AA.inSel = (x, y) => { if (!AA.sel) return false; const c = X(one); c.clearRect(0, 0, 1, 1); c.drawImage(AA.sel, -Math.floor(x), -Math.floor(y)); return c.getImageData(0, 0, 1, 1).data[3] > 20; };
  const shiftSel = (m, dx, dy) => { const o = mk(W(), H()); X(o).drawImage(m, Math.round(dx), Math.round(dy)); return o; };
  AA.selMove = {
    down(pt) {
      const l = AA.active(); if (!AA.sel) { AA.toast('Select something first, then drag it to move it.'); return false; }
      if (!l || !l.visible) { AA.toast('This layer is hidden. Show it to move what is on it.'); return false; } if (l.locked) { AA.toast('This layer is locked.'); return false; }
      AA.xfCommit(); const M = AA.fullM(l, S.frame), inv = M.inverse(), sel = AA.sel, s0 = ap(inv, pt.x, pt.y);
      this.g = { l, sel, start: { x: pt.x, y: pt.y }, s0, inv, kind: l.type, moved: false };
      if (l.type === 'raster') { if (!startFloat(l)) { AA.setSel(sel); this.g = null; return false; } AA.setSel(null); }
      else if (l.type === 'vector') {
        const cel = AA.celAt(l, S.frame), c = mk(W(), H(), true), cx = X(c); cx.drawImage(sel, 0, 0); const dd = cx.getImageData(0, 0, W(), H()).data, inside = (x, y) => { const p = ap(M, x, y), ix = Math.floor(p.x), iy = Math.floor(p.y); return ix >= 0 && iy >= 0 && ix < W() && iy < H() && dd[(iy * W() + ix) * 4 + 3] > 20; };
        const hit = cel ? cel.strokes.filter(st => AA.dense(st).some(q => inside(q.x, q.y))) : []; if (!hit.length) { AA.toast('No lines are inside the selection.'); this.g = null; return false; }
        startVecXf(l, hit);
      } else { AA.pushStruct(); this.g.lp = AA.lp(l, S.frame); }
    },
    move(pt) {
      const g = this.g; if (!g) return; let dx = pt.x - g.start.x, dy = pt.y - g.start.y; if (pt.e.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; }
      const q = ap(g.inv, g.start.x + dx, g.start.y + dy); g.ldx = q.x - g.s0.x; g.ldy = q.y - g.s0.y; g.dx = dx; g.dy = dy; g.moved = true;
      if (g.kind === 'text') { AA.setLP(g.l, 'x', g.lp.x + dx); AA.setLP(g.l, 'y', g.lp.y + dy); AA.redraw(2); }
      else if (AA.xf) { AA.xf.p.x = g.ldx; AA.xf.p.y = g.ldy; AA.xf.apply(); }
    },
    up() {
      const g = this.g; this.g = null; if (!g) return;
      if (g.kind === 'raster' || g.kind === 'vector') { if (g.moved) AA.xfCommit(); else AA.xfCancel(); }
      AA.setSel(g.moved ? shiftSel(g.sel, g.dx, g.dy) : g.sel); AA.redraw(2);
    },
    cancel() { const g = this.g; this.g = null; if (!g) return; AA.xfCancel(); AA.setSel(g.sel); },
    overlay(c) { const g = this.g; if (!g || !g.moved || !AA.xf) return; const b = AA.xf.box, M = AA.xf.space.multiply(new DOMMatrix().translate(g.ldx, g.ldy)); c.setLineDash([5, 4]); c.lineWidth = 1; c.strokeStyle = '#fff'; c.beginPath(); [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]].forEach((q, i) => { const d = ap(M, q[0], q[1]), z = scr(d.x, d.y); i ? c.lineTo(z.x, z.y) : c.moveTo(z.x, z.y); }); c.closePath(); c.stroke(); c.setLineDash([]); }
  };
  /* arrow keys nudge the selected pixels one pixel at a time (ten with Shift) */
  AA.nudgeSel = function (dx, dy) { if (!AA.sel) return false; const s = AA.d2s(0, 0), t = AA.selMove; const pt = (x, y) => ({ x, y, sx: s.x, sy: s.y, e: { shiftKey: false } }); if (t.down(pt(0, 0)) === false) return true; t.move(pt(dx, dy)); t.up(); return true; };
  AA.startTransform = function () {
    AA.xfCommit(); const l = AA.active(); if (!l || l.locked) return AA.toast('Pick an unlocked layer to transform.');
    if (l.type === 'text') { AA.setTool('move'); return; }
    if (S.tool !== 'move') AA.setTool('move');
    if (l.type === 'vector') { const cel = AA.celAt(l, S.frame); if (cel) startVecXf(l, AA.vsel.size ? [...AA.vsel].filter(s => cel.strokes.includes(s)) : cel.strokes); } else startFloat(l);
    AA.redraw(2);
  };
  AA.xfCommit = function () {
    const xf = AA.xf; if (!xf || xf.kind === 'layer') return; AA.xf = null;
    if (xf.kind === 'float') { AA.live = null; const c = rst(X(xf.cel.cv)); c.setTransform(xfM(xf.p)); c.imageSmoothingQuality = 'high'; c.drawImage(xf.fl, 0, 0); rst(c); AA.pushPx(xf.cel.cv, xf.before, 0, 0); }
    if (S.tool === 'move') T.move.refresh(); AA.redraw(2);
  };
  AA.xfCancel = function () {
    const xf = AA.xf; if (!xf || xf.kind === 'layer') return; AA.xf = null;
    if (xf.kind === 'float') { AA.live = null; const c = rst(X(xf.cel.cv)); c.clearRect(0, 0, W(), H()); c.drawImage(xf.before, 0, 0); } else { xf.cel.strokes = xf.orig; AA.vsel = new Set(); AA.dirtyVec(xf.cel); }
    if (S.tool === 'move') T.move.refresh(); AA.redraw(2);
  };
  T.move = {
    cursor: 'default',
    enter() { this.refresh(); },
    refresh() { if (AA.xf && AA.xf.kind !== 'layer') return; if (AA._cur === this) return; const l = AA.active(); AA.xf = l && l.visible ? layerXf(l) : null; AA.redraw(0); },
    leave() { if (AA.xf && AA.xf.kind === 'layer') AA.xf = null; },
    down(pt) {
      const l = AA.active(); if (!l) return false; if (l.locked) { AA.toast('This layer is locked.'); return false; }
      if ((!AA.xf || AA.xf.kind === 'layer') && AA.sel && l.type === 'raster') { if (!startFloat(l)) return false; }
      if (!AA.xf) this.refresh(); const xf = AA.xf; if (!xf) return false;
      xf.d = { h: xfHit(xf, pt), p0: { ...xf.p }, s: ap(xf.space.inverse(), pt.x, pt.y) };
    },
    move(pt) { const xf = AA.xf; if (!xf || !xf.d) return; if (xf.kind === 'layer' && !xf.d.pushed) { AA.pushStruct(); xf.d.pushed = true; } xfDrag(xf, pt); },
    up() { if (AA.xf) AA.xf.d = null; },
    hover(pt) { if (!AA.xf) return; const k = xfHit(AA.xf, pt); AA.stage.style.cursor = k === 'move' ? 'move' : k === 'rot' ? 'alias' : k === 'pivot' ? 'crosshair' : 'nwse-resize'; },
    dbl() { AA.xfCommit(); }, commit() { AA.xfCommit(); },
    overlay(c) {
      const xf = AA.xf; if (!xf) return; const g = xfGeom(xf); c.lineWidth = 1; c.strokeStyle = ACC; c.beginPath(); g.c.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.stroke();
      c.beginPath(); c.moveTo(g.h.n.x, g.h.n.y); c.lineTo(g.h.rot.x, g.h.rot.y); c.stroke(); c.fillStyle = '#fff';
      for (const k in g.h) { const p = g.h[k]; c.beginPath(); if (k === 'rot') c.arc(p.x, p.y, 5, 0, TAU); else c.rect(p.x - 4, p.y - 4, 8, 8); c.fill(); c.stroke(); }
      if (xf.kind === 'layer') { const p = g.piv; c.strokeStyle = '#ff5d5d'; c.lineWidth = 1.5; c.beginPath(); c.arc(p.x, p.y, 6, 0, TAU); c.moveTo(p.x - 10, p.y); c.lineTo(p.x + 10, p.y); c.moveTo(p.x, p.y - 10); c.lineTo(p.x, p.y + 10); c.stroke(); }
    }
  };
  for (const ev of ['frame', 'layer', 'doc']) AA.on(ev, () => { if (ev === 'doc') AA.vsel = new Set(); if (S.tool === 'move' && !S.playing) T.move.refresh(); });

  /* ---------- vector object + point editing ---------- */
  AA.vsel = new Set();
  function hitStroke(cel, q, tol) {
    let best = null, bd = tol;
    for (const s of cel.strokes) { const d = AA.dense(s); if (d.length === 1 && Math.hypot(d[0].x - q.x, d[0].y - q.y) - d[0].w / 2 < bd) { best = s; continue; } for (let i = 0; i < d.length - 1; i++) { const dist = AA.segDist(q.x, q.y, d[i].x, d[i].y, d[i + 1].x, d[i + 1].y) - d[i].w / 2; if (dist < bd) { bd = dist; best = s; } } }
    return best;
  }
  function cloneSel(cel) { const ns = new Set(); cel.strokes = cel.strokes.map(s => { if (!AA.vsel.has(s)) return s; const n = { ...s, _d: null, pts: s.pts.map(p => ({ ...p })) }; ns.add(n); return n; }); AA.vsel = ns; }
  function strokePath(c, s, M) { const d = AA.dense(s); c.beginPath(); d.forEach((p, i) => { const q = ap(M, p.x, p.y), z = scr(q.x, q.y); i ? c.lineTo(z.x, z.y) : c.moveTo(z.x, z.y); }); }
  T.object = {
    cursor: 'default',
    down(pt) {
      const l = AA.active(); if (!l || l.type !== 'vector') { AA.toast('Object select works on vector layers. Add one from the Layers panel.'); return false; }
      const cel = this.cel = AA.ensureCel(l, S.frame); this.inv = AA.fullM(l, S.frame).inverse(); const q = ap(this.inv, pt.x, pt.y), s = hitStroke(cel, q, 7 / S.view.z); this.drag = this.box = null;
      if (s) { if (pt.e.shiftKey) { AA.vsel.has(s) ? AA.vsel.delete(s) : AA.vsel.add(s); } else if (!AA.vsel.has(s)) AA.vsel = new Set([s]); this.drag = { q, moved: false }; } else { if (!pt.e.shiftKey) AA.vsel = new Set(); this.box = { a: q, b: q }; }
      AA.emit('vsel');
    },
    move(pt) {
      const q = ap(this.inv, pt.x, pt.y);
      if (this.drag) { if (!this.drag.moved) { if (l_locked()) return; AA.pushStruct(); cloneSel(this.cel); this.drag.moved = true; } const dx = q.x - this.drag.q.x, dy = q.y - this.drag.q.y; for (const s of AA.vsel) { for (const p of s.pts) { p.x += dx; p.y += dy; } s._d = null; } this.drag.q = q; AA.dirtyVec(this.cel); AA.redraw(2); }
      else if (this.box) this.box.b = q;
    },
    up() { const b = this.box; if (b && Math.hypot(b.b.x - b.a.x, b.b.y - b.a.y) > 2) { const x0 = Math.min(b.a.x, b.b.x), x1 = Math.max(b.a.x, b.b.x), y0 = Math.min(b.a.y, b.b.y), y1 = Math.max(b.a.y, b.b.y); for (const s of this.cel.strokes) if (AA.dense(s).some(p => p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1)) AA.vsel.add(s); AA.emit('vsel'); } this.drag = this.box = null; },
    overlay(c) {
      const l = AA.active(); if (!l || l.type !== 'vector') return; const M = AA.fullM(l, S.frame); c.strokeStyle = ACC; c.lineWidth = 1.5; for (const s of AA.vsel) { strokePath(c, s, M); c.stroke(); }
      if (this.box) { const m = AA.fullM(l, S.frame), a = this.box.a, b = this.box.b; c.setLineDash([4, 3]); c.strokeStyle = '#fff'; c.beginPath(); [[a.x, a.y], [b.x, a.y], [b.x, b.y], [a.x, b.y]].forEach((p, i) => { const q = ap(m, p[0], p[1]), z = scr(q.x, q.y); i ? c.lineTo(z.x, z.y) : c.moveTo(z.x, z.y); }); c.closePath(); c.stroke(); }
    }
  };
  function l_locked() { const l = AA.active(); if (l && l.locked) { AA.toast('This layer is locked.'); return true; } return false; }
  AA.vecOp = function (op, arg) {
    const l = AA.active(), cel = l && l.type === 'vector' && AA.celAt(l, S.frame); if (!cel) return; if (op === 'all') { AA.vsel = new Set(cel.strokes); AA.emit('vsel'); return AA.redraw(0); }
    if (!AA.vsel.size) return AA.toast('Select one or more lines first.'); AA.pushStruct();
    if (op === 'delete') { cel.strokes = cel.strokes.filter(s => !AA.vsel.has(s)); AA.vsel = new Set(); }
    else if (op === 'dup') { const add = [...AA.vsel].map(s => ({ ...s, _d: null, pts: s.pts.map(p => ({ x: p.x + 20, y: p.y + 20, w: p.w })) })); cel.strokes = cel.strokes.concat(add); AA.vsel = new Set(add); }
    else if (op === 'front' || op === 'back') { const sel = cel.strokes.filter(s => AA.vsel.has(s)), rest = cel.strokes.filter(s => !AA.vsel.has(s)); cel.strokes = op === 'front' ? rest.concat(sel) : sel.concat(rest); }
    else { cloneSel(cel); for (const s of AA.vsel) { if (op === 'color') { if (s.color) s.color = arg; else s.fill = arg; } else if (op === 'fill') { s.fill = arg; s.closed = true; } else if (op === 'nofill') { s.fill = null; if (!s.color) s.color = S.fg; } else if (op === 'width') for (const p of s.pts) p.w = Math.max(.3, p.w * arg); else if (op === 'simplify') { if (!s.poly) s.pts = AA.rdp(s.pts, arg || 2); } else if (op === 'close') s.closed = !s.closed; else if (op === 'opacity') s.op = arg; } }
    AA.dirtyVec(cel); AA.emit('vsel'); AA.redraw(2);
  };
  T.points = {
    cursor: 'default',
    find(pt) { const l = AA.active(), cel = l && l.type === 'vector' && AA.celAt(l, S.frame); if (!cel) return null; const q = ap(AA.fullM(l, S.frame).inverse(), pt.x, pt.y); let best = null, bd = 10 / S.view.z; for (const s of cel.strokes) s.pts.forEach((p, i) => { const d = Math.hypot(p.x - q.x, p.y - q.y); if (d < bd) { bd = d; best = { s, i }; } }); return best && { ...best, cel, q }; },
    down(pt) {
      const l = AA.active(); if (!l || l.type !== 'vector') { AA.toast('Point editing works on vector layers.'); return false; } if (l_locked()) return false;
      const f = this.find(pt); this.g = null; if (!f) return false; AA.pushStruct(); const n = { ...f.s, _d: null, pts: f.s.pts.map(p => ({ ...p })) }, i = f.cel.strokes.indexOf(f.s);
      if (S.ptOpt.mode === 'delete') { n.pts.splice(f.i, 1); if (n.pts.length < 2) f.cel.strokes = f.cel.strokes.filter(s => s !== f.s); else f.cel.strokes = f.cel.strokes.map(s => s === f.s ? n : s); AA.dirtyVec(f.cel); AA.redraw(2); return false; }
      f.cel.strokes = f.cel.strokes.slice(); f.cel.strokes[i] = n; if (AA.vsel.has(f.s)) { AA.vsel.delete(f.s); AA.vsel.add(n); }
      this.g = { s: n, i: f.i, q: f.q, sy: pt.sy, orig: n.pts.map(p => ({ ...p })), cel: f.cel, inv: AA.fullM(l, S.frame).inverse() };
    },
    move(pt) {
      const g = this.g; if (!g) return; const q = ap(g.inv, pt.x, pt.y), R = S.ptOpt.range, dx = q.x - g.q.x, dy = q.y - g.q.y, n = g.s.pts.length;
      for (let j = Math.max(0, g.i - R * 2); j <= Math.min(n - 1, g.i + R * 2); j++) { const k = R ? Math.exp(-((j - g.i) ** 2) / (2 * (R * .6) ** 2)) : (j === g.i ? 1 : 0), o = g.orig[j], p = g.s.pts[j]; if (S.ptOpt.mode === 'width') p.w = Math.max(.3, o.w * (1 + k * (g.sy - pt.sy) / 40)); else { p.x = o.x + dx * k; p.y = o.y + dy * k; } }
      g.s._d = null; AA.dirtyVec(g.cel); AA.redraw(2);
    },
    up() { this.g = null; },
    overlay(c) {
      const l = AA.active(), cel = l && l.type === 'vector' && AA.celAt(l, S.frame); if (!cel) return; const M = AA.fullM(l, S.frame); let n = 0; c.lineWidth = 1;
      for (const s of cel.strokes) { c.strokeStyle = 'rgba(91,140,255,.6)'; strokePath(c, s, M); c.stroke(); c.fillStyle = '#fff'; c.strokeStyle = ACC; for (const p of s.pts) { if (++n > 5000) return; const q = ap(M, p.x, p.y), z = scr(q.x, q.y); c.beginPath(); c.rect(z.x - 2.5, z.y - 2.5, 5, 5); c.fill(); c.stroke(); } }
    }
  };

  /* ---------- rulers + symmetry ---------- */
  function rulerHandles() {
    const hs = [], s = S.sym, r = S.ruler, R = 130 / S.view.z;
    if (s.on) { hs.push({ k: 'symc', x: s.x, y: s.y }); hs.push({ k: 'syma', x: s.x + Math.cos(s.ang * DEG) * R, y: s.y + Math.sin(s.ang * DEG) * R }); }
    if (r.type === 'radial' || r.type === 'concentric' || r.type === 'parallel') hs.push({ k: 'rc', x: r.x, y: r.y });
    if (r.type === 'parallel') hs.push({ k: 'ra', x: r.x + Math.cos(r.ang * DEG) * R, y: r.y + Math.sin(r.ang * DEG) * R });
    if (r.type.startsWith('persp')) for (let i = 0; i < +r.type.slice(-1); i++) hs.push({ k: 'vp' + i, x: r.vps[i].x, y: r.vps[i].y });
    return hs;
  }
  T.ruler = {
    cursor: 'default',
    down(pt) { this.h = null; let bd = 16; for (const q of rulerHandles()) { const z = scr(q.x, q.y), d = Math.hypot(z.x - pt.sx, z.y - pt.sy); if (d < bd) { bd = d; this.h = q.k; } } if (!this.h) { if (!S.sym.on && S.ruler.type === 'none') AA.toast('Turn on symmetry or pick a ruler in the options first.'); return false; } },
    move(pt) {
      const s = S.sym, r = S.ruler, k = this.h; let a;
      if (k === 'symc') { s.x = pt.x; s.y = pt.y; } else if (k === 'syma') { a = Math.atan2(pt.y - s.y, pt.x - s.x) / DEG; s.ang = pt.e.shiftKey ? Math.round(a / 15) * 15 : a; }
      else if (k === 'rc') { r.x = pt.x; r.y = pt.y; } else if (k === 'ra') { a = Math.atan2(pt.y - r.y, pt.x - r.x) / DEG; r.ang = pt.e.shiftKey ? Math.round(a / 15) * 15 : a; } else if (k) { r.vps[+k[2]] = { x: pt.x, y: pt.y }; }
    }
  };
  function drawRulers(c) {
    const s = S.sym, r = S.ruler, big = (W() + H()) * 4, line = (x0, y0, x1, y1) => { const a = scr(x0, y0), b = scr(x1, y1); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); };
    c.lineWidth = 1;
    if (s.on) { c.strokeStyle = 'rgba(255,93,93,.8)'; c.beginPath(); const n = s.mirror ? Math.max(1, Math.round(s.n / 2)) : s.n; for (let k = 0; k < n; k++) { const a = (s.ang + k * (s.mirror ? 180 : 360) / n) * DEG, dx = Math.cos(a) * big, dy = Math.sin(a) * big; line(s.mirror ? s.x - dx : s.x, s.mirror ? s.y - dy : s.y, s.x + dx, s.y + dy); } c.stroke(); }
    if (r.type !== 'none') {
      c.strokeStyle = 'rgba(91,140,255,.55)'; c.beginPath();
      if (r.type === 'parallel') { const dx = Math.cos(r.ang * DEG), dy = Math.sin(r.ang * DEG); for (let i = -6; i <= 6; i++) { const ox = r.x - dy * i * H() / 8, oy = r.y + dx * i * H() / 8; line(ox - dx * big, oy - dy * big, ox + dx * big, oy + dy * big); } }
      else if (r.type === 'radial') for (let i = 0; i < 24; i++) line(r.x, r.y, r.x + Math.cos(i * TAU / 24) * big, r.y + Math.sin(i * TAU / 24) * big);
      else if (r.type === 'concentric') { const z = scr(r.x, r.y); for (let i = 1; i <= 10; i++) { c.moveTo(z.x + i * H() / 10 * S.view.z, z.y); c.arc(z.x, z.y, i * H() / 10 * S.view.z, 0, TAU); } }
      else { const n = +r.type.slice(-1); for (let i = 0; i < n; i++) { const v = r.vps[i]; for (let j = 0; j < 20; j++) line(v.x, v.y, v.x + Math.cos(j * TAU / 20) * big, v.y + Math.sin(j * TAU / 20) * big); } if (n >= 2) { c.stroke(); c.strokeStyle = 'rgba(255,93,93,.7)'; c.beginPath(); const a = r.vps[0], b = r.vps[1], dx = b.x - a.x, dy = b.y - a.y; line(a.x - dx * 9, a.y - dy * 9, b.x + dx * 9, b.y + dy * 9); } }
      c.stroke();
    }
    if (S.tool === 'ruler') for (const q of rulerHandles()) { const z = scr(q.x, q.y); c.beginPath(); c.arc(z.x, z.y, 7, 0, TAU); c.fillStyle = q.k[0] === 's' ? '#ff5d5d' : ACC; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); }
  }

  /* ---------- bones ---------- */
  const restView = () => S.tool === 'bone' && S.boneMode !== 'pose';
  const boneW = b => camNow().multiply(restView() ? AA.boneRest(b) : AA.bonePose(b, S.frame));
  const toWorld = pt => ap(camNow().inverse(), pt.x, pt.y);
  function boneHit(pt) { let best = null, bd = 12 / S.view.z; for (const b of AA.doc.bones) { const m = boneW(b), a = ap(m, 0, 0), t = ap(m, b.len, 0), d = AA.segDist(pt.x, pt.y, a.x, a.y, t.x, t.y); if (d < bd) { bd = d; const L = Math.hypot(t.x - a.x, t.y - a.y) || 1, u = ((pt.x - a.x) * (t.x - a.x) + (pt.y - a.y) * (t.y - a.y)) / (L * L); best = { b, part: u > .55 ? 'tip' : 'base' }; } } return best; }
  const setB = (b, n, v) => AA.setAnim(b, n, b, n, v, true);
  function ccd(b, target) {
    const f = S.frame, chain = [b]; let p = b; while (p.parent != null && chain.length < 3) { p = AA.bone(p.parent); if (!p || AA.doc.bones.filter(q => q.parent === p.id).length > 1) break; chain.push(p); }
    for (let it = 0; it < 12; it++) for (const j of chain) { const E = ap(AA.bonePose(b, f), b.len, 0), J = ap(AA.bonePose(j, f), 0, 0); let d = Math.atan2(target.y - J.y, target.x - J.x) - Math.atan2(E.y - J.y, E.x - J.x); while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; setB(j, 'ang', AA.evalCh(j.ch.ang, f, j.ang) + d); }
  }
  T.bone = {
    cursor: 'crosshair',
    enter() { if (S.boneMode !== 'pose' && S.frame !== 0 && AA.doc.bones.some(b => b.ch.ang.length || b.ch.x.length)) AA.toast('Bones are built on the rest pose. Switch to Pose to animate them.'); },
    down(pt) {
      const hit = boneHit(pt), wp = toWorld(pt), mode = S.boneMode; this.g = null; this.nb = null;
      if (mode === 'add') { this.hit = hit; this.a = wp; this.sa = { x: pt.sx, y: pt.sy }; return; }
      if (!hit) { S.selBone = null; AA.emit('bone'); return false; } const b = hit.b; S.selBone = b.id; AA.emit('bone'); AA.pushStruct(); const bb = AA.bone(b.id);
      if (mode === 'pose' && S.frame === 0 && !bb.ch.ang.length) AA.toast('Frame 0 is the rest pose. Move to a later frame, then pose to animate.');
      this.g = { b: bb, part: hit.part, wp, ang: mode === 'pose' ? AA.evalCh(bb.ch.ang, S.frame, bb.ang) : bb.ang, x: mode === 'pose' ? AA.evalCh(bb.ch.x, S.frame, bb.x) : bb.x, y: mode === 'pose' ? AA.evalCh(bb.ch.y, S.frame, bb.y) : bb.y };
    },
    move(pt) {
      const wp = toWorld(pt), mode = S.boneMode, D = AA.doc;
      if (mode === 'add') {
        if (!this.nb) { if (Math.hypot(pt.sx - this.sa.x, pt.sy - this.sa.y) < 5) return; AA.pushStruct(); const par = AA.bone(S.selBone), pl = ap((par ? AA.boneRest(par) : new DOMMatrix()).inverse(), this.a.x, this.a.y); this.nb = { id: D.nid++, name: 'Bone ' + (D.bones.length + 1), parent: par ? par.id : null, x: pl.x, y: pl.y, ang: 0, len: 1, ch: { ang: [], x: [], y: [], sc: [] } }; D.bones.push(this.nb); }
        const b = this.nb, par = AA.bone(b.parent), cl = ap((par ? AA.boneRest(par) : new DOMMatrix()).inverse(), wp.x, wp.y); b.ang = Math.atan2(cl.y - b.y, cl.x - b.x); b.len = Math.hypot(cl.x - b.x, cl.y - b.y); AA.touchRig(); AA.redraw(2); return;
      }
      const g = this.g; if (!g) return; const b = g.b, par = AA.bone(b.parent);
      if (mode === 'edit') {
        const pm = (par ? AA.boneRest(par) : new DOMMatrix()).inverse(), cl = ap(pm, wp.x, wp.y), sl = ap(pm, g.wp.x, g.wp.y);
        if (g.part === 'tip') { b.ang = Math.atan2(cl.y - b.y, cl.x - b.x); b.len = Math.max(2, Math.hypot(cl.x - b.x, cl.y - b.y)); } else { b.x = g.x + cl.x - sl.x; b.y = g.y + cl.y - sl.y; }
        AA.touchRig(); AA.redraw(2); return;
      }
      if (b.parent == null && g.part === 'base') { setB(b, 'x', g.x + wp.x - g.wp.x); setB(b, 'y', g.y + wp.y - g.wp.y); }
      else if (S.ik && b.parent != null && g.part === 'tip') ccd(b, wp);
      else { const base = ap(AA.bonePose(b, S.frame), 0, 0); let d = Math.atan2(wp.y - base.y, wp.x - base.x) - Math.atan2(g.wp.y - base.y, g.wp.x - base.x); setB(b, 'ang', AA.evalCh(b.ch.ang, S.frame, b.ang) + d); g.wp = wp; }
      if (S.frame === 0) AA.touchRig(); AA.emit('keys'); AA.redraw(2);
    },
    up() { if (S.boneMode === 'add') { if (this.nb) { if (this.nb.len < 3) AA.doc.bones.pop(); else S.selBone = this.nb.id; AA.touchRig(); } else S.selBone = this.hit ? this.hit.b.id : null; AA.emit('bone'); AA.emit('doc'); } this.g = this.nb = null; AA.redraw(2); }
  };
  AA.rig = {
    bind(kind) {
      const l = AA.active(); if (!l) return; if (!AA.doc.bones.length) return AA.toast('Draw a bone first with the Bone tool.');
      if (kind === 'rigid') { if (S.selBone == null) return AA.toast('Select the bone this layer should follow.'); AA.pushStruct(); const q = AA.active(); q.bone = S.selBone; q.bind = 'rigid'; delete q.flex; }
      else { if (l.type === 'text') return AA.toast('Rasterize the text layer to bend it.'); AA.pushStruct(); const q = AA.active(), b = AA.contentBox(q); q.bone = -1; q.bind = 'flex'; q.flex = { bbox: { x: Math.max(0, b.x - 12), y: Math.max(0, b.y - 12), w: Math.min(W(), b.w + 24), h: Math.min(H(), b.h + 24) } }; }
      AA.touchRig(); AA.emit('doc'); AA.redraw(2); AA.toast(kind === 'rigid' ? 'Layer follows the selected bone' : 'Layer bends with all bones');
    },
    unbind() { const l = AA.active(); if (!l || l.bone == null) return; AA.pushStruct(); const q = AA.active(); q.bone = null; delete q.flex; AA.emit('doc'); AA.redraw(2); },
    del() { const D = AA.doc; if (S.selBone == null) return AA.toast('Select a bone to delete.'); AA.pushStruct(); const kill = new Set([S.selBone]); let grew = true; while (grew) { grew = false; for (const b of AA.doc.bones) if (b.parent != null && kill.has(b.parent) && !kill.has(b.id)) { kill.add(b.id); grew = true; } } AA.doc.bones = AA.doc.bones.filter(b => !kill.has(b.id)); for (const l of AA.doc.layers) if (kill.has(l.bone)) l.bone = null; if (!AA.doc.bones.length) for (const l of AA.doc.layers) if (l.bone === -1) { l.bone = null; delete l.flex; } S.selBone = null; AA.touchRig(); AA.emit('doc'); AA.emit('bone'); AA.redraw(2); },
    resetPose() { AA.pushStruct(); for (const b of AA.doc.bones) for (const n of ['ang', 'x', 'y', 'sc']) AA.delKey(b.ch[n], S.frame); AA.touchRig(); AA.emit('keys'); AA.redraw(2); },
    clearAnim() { AA.pushStruct(); for (const b of AA.doc.bones) b.ch = { ang: [], x: [], y: [], sc: [] }; AA.touchRig(); AA.emit('keys'); AA.redraw(2); }
  };
  function drawBones(c) {
    if (!AA.doc.bones.length || !(S.tool === 'bone' || S.workspace === 'animate') || S.playing) return;
    for (const b of AA.doc.bones) {
      const m = boneW(b), a0 = ap(m, 0, 0), t0 = ap(m, b.len, 0), a = scr(a0.x, a0.y), t = scr(t0.x, t0.y), dx = t.x - a.x, dy = t.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, w = clamp(L * .09, 3, 9), sel = b.id === S.selBone;
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(a.x + dx * .14 + nx * w, a.y + dy * .14 + ny * w); c.lineTo(t.x, t.y); c.lineTo(a.x + dx * .14 - nx * w, a.y + dy * .14 - ny * w); c.closePath();
      c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,.55)'; c.stroke(); c.fillStyle = sel ? 'rgba(255,93,93,.7)' : 'rgba(91,140,255,.6)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = sel ? '#ffd0d0' : '#eef3ff'; c.stroke(); c.beginPath(); c.arc(a.x, a.y, 3.5, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.stroke();
    }
  }

  /* ---------- camera ---------- */
  T.camera = {
    cursor: 'move',
    down(pt) { const d = AA.doc, c = d.cam.ch, f = S.frame; AA.pushStruct(); this.s = { sx: pt.sx, sy: pt.sy, x: AA.evalCh(c.x, f, d.w / 2), y: AA.evalCh(c.y, f, d.h / 2), z: AA.evalCh(c.zoom, f, 1), r: AA.evalCh(c.rot, f, 0) }; },
    move(pt) {
      const s = this.s, cam = AA.doc.cam, d = AA.doc, dxs = pt.sx - s.sx, dys = pt.sy - s.sy, set = (n, v, df) => AA.setAnim(cam, n, null, null, v, true, df);
      if (pt.e.shiftKey) set('zoom', clamp(s.z * Math.exp(-dys * .005), .05, 20), 1); else if (pt.e.altKey) set('rot', s.r + dxs * .3, 0);
      else { const k = S.camView ? -1 / (S.view.z * s.z) : 1 / S.view.z, r = (S.camView ? s.r : 0) * DEG, wx = dxs * k, wy = dys * k; set('x', s.x + wx * Math.cos(r) - wy * Math.sin(r), d.w / 2); set('y', s.y + wx * Math.sin(r) + wy * Math.cos(r), d.h / 2); }
      AA.emit('keys'); AA.redraw(2);
    }
  };
  AA.camReset = function () { AA.pushStruct(); AA.doc.cam.ch = { x: [], y: [], zoom: [], rot: [] }; AA.emit('keys'); AA.redraw(2); };
  function drawCamera(c) {
    const ch = AA.doc.cam.ch; if (S.camView || !(S.tool === 'camera' || ch.x.length || ch.zoom.length || ch.rot.length)) return; const inv = AA.camM(S.frame).inverse(), P = [[0, 0], [W(), 0], [W(), H()], [0, H()]].map(q => { const d = ap(inv, q[0], q[1]); return scr(d.x, d.y); });
    c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.lineWidth = 2; c.strokeStyle = '#ffb347'; c.setLineDash([8, 5]); c.stroke(); c.setLineDash([]); c.fillStyle = '#ffb347'; c.font = '12px system-ui'; c.fillText('Camera', P[0].x + 6, P[0].y + 16);
  }

  /* ---------- marching ants + cursor ---------- */
  let aM = null, aE = null, aT = null, phase = 0, stripe = null;
  function drawAnts(c) {
    if (!AA.sel) return; const w = AA.overlay.width, hh = AA.overlay.height, p = AA.dpr;
    if (!aM || aM.width !== w || aM.height !== hh) { aM = mk(w, hh); aE = mk(w, hh); aT = mk(w, hh); AA._antsDirty = true; }
    if (!stripe) { const s = mk(8, 8), x = X(s); x.fillStyle = '#fff'; x.fillRect(0, 0, 8, 8); x.fillStyle = '#000'; x.beginPath(); x.moveTo(0, 0); x.lineTo(4, 0); x.lineTo(0, 4); x.moveTo(8, 0); x.lineTo(8, 4); x.lineTo(4, 8); x.lineTo(0, 8); x.closePath(); x.fill(); stripe = s; }
    if (AA._antsDirty) {
      const m = rst(X(aM)), v = AA._vm; m.clearRect(0, 0, w, hh); m.setTransform(p * v.a, p * v.b, p * v.c, p * v.d, p * v.e, p * v.f); m.drawImage(AA.sel, 0, 0); rst(m);
      const e = rst(X(aE)); e.clearRect(0, 0, w, hh); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) e.drawImage(aM, dx * p, dy * p); e.globalCompositeOperation = 'destination-out'; e.drawImage(aM, 0, 0); rst(e); AA._antsDirty = false;
    }
    const t = rst(X(aT)); t.clearRect(0, 0, w, hh); t.drawImage(aE, 0, 0); t.drawImage(aE, 0, 0); t.globalCompositeOperation = 'source-in'; t.fillStyle = t.createPattern(stripe, 'repeat'); t.translate(phase, 0); t.fillRect(-8, 0, w + 16, hh); rst(t);
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(aT, 0, 0);
  }
  AA.on('sel', () => { AA._antsDirty = true; });
  setInterval(() => { if (AA.sel && AA.doc && !document.hidden && !AA._home) { phase = (phase + 1) % 8; AA.redraw(0); } }, 160);
  function drawCursor(c) {
    const p = AA.cursor; if (!p || !['brush', 'eraser', 'blend'].includes(S.tool) || AA.keys.space) return; const b = AA.curBrush(), sty = AA.opt.cursor; let r = Math.max(1.5, b.size * S.view.z / 2);
    if (sty === 'dot') { c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 1; c.beginPath(); c.arc(p.sx, p.sy, 2.5, 0, TAU); c.fill(); c.stroke(); return; } if (sty === 'cross') r = 0;
    if (b.pixelPerfect || b.perfectDia) { if (pixelCursor(c, p, b)) return; }
    else if (b.square && r) { const ang = b.angle * DEG + S.view.rot * DEG, cs = Math.cos(ang), sn = Math.sin(ang), rr = Math.max(1.5, r * Math.max(.04, b.round)); for (const [col, k] of [['rgba(0,0,0,.75)', .5], ['rgba(255,255,255,.9)', -.5]]) { c.strokeStyle = col; c.beginPath(); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach((q, i) => { const x = q[0] * (r + k), y = q[1] * (rr + k), X2 = p.sx + x * cs - y * sn, Y2 = p.sy + x * sn + y * cs; i ? c.lineTo(X2, Y2) : c.moveTo(X2, Y2); }); c.closePath(); c.stroke(); } r = Math.min(r, 3.9); }
    else { c.lineWidth = 1; if (r) { c.strokeStyle = 'rgba(0,0,0,.75)'; c.beginPath(); c.arc(p.sx, p.sy, r + .5, 0, TAU); c.stroke(); } c.strokeStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(p.sx, p.sy, r - .5 > 0 ? r - .5 : r, 0, TAU); c.stroke(); }
    if (r < 4) { c.beginPath(); c.moveTo(p.sx - 9, p.sy); c.lineTo(p.sx - 5, p.sy); c.moveTo(p.sx + 5, p.sy); c.lineTo(p.sx + 9, p.sy); c.moveTo(p.sx, p.sy - 9); c.lineTo(p.sx, p.sy - 5); c.moveTo(p.sx, p.sy + 5); c.lineTo(p.sx, p.sy + 9); c.stroke(); }
  }
  /* Pixel Perfect and Perfect Diameter: show exactly which pixels the brush will cover, locked to the pixel under the pointer */
  function pixelCursor(c, p, b) {
    const l = AA.active(); if (!l) return false; const M = AA.fullM(l, S.frame), q = ap(M.inverse(), p.x, p.y), d = Math.max(1, Math.round(b.size)), pp = !!b.pixelPerfect, sq = b.square || b.tip === 'pixel' || b.tip === 'square' || (pp && d <= 2);
    let ox, oy; if (pp || d % 2) { ox = Math.floor(q.x) - Math.floor(d / 2); oy = Math.floor(q.y) - Math.floor(d / 2); } else { ox = Math.round(q.x) - d / 2; oy = Math.round(q.y) - d / 2; }
    const v = AA._vm, k = AA.dpr, T2 = new DOMMatrix([k * v.a, k * v.b, k * v.c, k * v.d, k * v.e, k * v.f]).multiply(M), z = S.view.z * Math.sqrt(Math.abs(M.a * M.d - M.b * M.c)) || 1;
    if (d * z < 3 && d > 1) return false;
    const span = j => { if (sq) return [0, d]; const r = d / 2, dy = j + .5 - r, hw = Math.sqrt(Math.max(0, r * r - dy * dy)); return [Math.round(r - hw), Math.round(r + hw)]; };
    c.save(); c.setTransform(T2);
    c.globalAlpha = .38; c.fillStyle = b.mode === 'erase' ? '#ffffff' : (b.fixColor || S.fg); c.beginPath(); for (let j = 0; j < d; j++) { const [a0, b0] = span(j); if (b0 > a0) c.rect(ox + a0, oy + j, b0 - a0, 1); } c.fill(); c.globalAlpha = 1;
    const path = new Path2D();
    if (d <= 160) { let prev = [0, 0]; for (let j = 0; j <= d; j++) { const cur = j < d ? span(j) : [0, 0], y = oy + j; const pe = prev[1] <= prev[0], ce = cur[1] <= cur[0], segs = pe && ce ? [] : pe ? [cur] : ce ? [prev] : [[Math.min(prev[0], cur[0]), Math.max(prev[0], cur[0])], [Math.min(prev[1], cur[1]), Math.max(prev[1], cur[1])]]; for (const [x0, x1] of segs) if (x1 > x0) { path.moveTo(ox + x0, y); path.lineTo(ox + x1, y); } if (j < d && cur[1] > cur[0]) { path.moveTo(ox + cur[0], y); path.lineTo(ox + cur[0], y + 1); path.moveTo(ox + cur[1], y); path.lineTo(ox + cur[1], y + 1); } prev = cur; } }
    else if (sq) path.rect(ox, oy, d, d); else path.ellipse(ox + d / 2, oy + d / 2, d / 2, d / 2, 0, 0, TAU);
    c.lineWidth = 3.4 / (z * k); c.strokeStyle = 'rgba(255,255,255,.95)'; c.stroke(path); c.lineWidth = 1.6 / (z * k); c.strokeStyle = '#111'; c.stroke(path); c.restore();
    return d * z >= 6;
  }
  AA.overlays.push(drawAnts, drawRulers, drawCamera, drawBones, c => { const t = T[S.tool]; if (t && t.overlay) t.overlay(c); }, drawCursor);
})();
