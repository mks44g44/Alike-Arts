'use strict';
/* Alike Arts — timeline, cels, keyframes, playback */
(function () {
  const CW = 13, RH = 24, HH = 22, LW = 148; let cv, ctx, wrap, scroll = 0, rows = [], drag = null, bar;
  S.tlRow = 'layer';
  AA.setFrame = function (f) { f = clamp(Math.round(f), 0, AA.doc.frames - 1); if (f === S.frame) return; if (AA.xfCommit && !S.playing) AA.xfCommit(); S.frame = f; AA.emit('frame'); AA.redraw(2); };
  let playRaf = 0;
  AA.play = function (on) {
    if (on == null) on = !S.playing; if (on === S.playing) return; if (on) AA.commitTool(); S.playing = on; AA.emit('play'); AA.redraw(2); if (!on) { cancelAnimationFrame(playRaf); if (AA.audioStop) AA.audioStop(); return; } if (AA.audioPlay) AA.audioPlay(S.frame);
    let last = performance.now(), acc = 0;
    const step = now => {
      if (!S.playing) return; acc += now - last; last = now; const dur = 1000 / AA.doc.fps; let adv = false;
      while (acc >= dur) { acc -= dur; adv = true; if (S.frame + 1 >= AA.doc.frames) { if (S.loop) { S.frame = 0; if (AA.audioPlay) AA.audioPlay(0); } else { AA.play(false); break; } } else S.frame++; }
      if (acc > dur * 4) acc = 0; if (adv) { AA.emit('frame'); AA.redraw(2); } playRaf = requestAnimationFrame(step);
    };
    playRaf = requestAnimationFrame(step);
  };
  const chans = row => row.k === 'audio' ? [] : row.k === 'layer' ? Object.values(row.l.ch) : row.k === 'camera' ? Object.values(AA.doc.cam.ch) : AA.doc.bones.flatMap(b => Object.values(b.ch));
  const curRow = () => S.tlRow === 'layer' ? { k: 'layer', l: AA.active() } : { k: S.tlRow };
  const animLayer = () => { const l = AA.active(); if (!l) return null; if (l.type === 'text') { AA.toast('Text layers hold one drawing. Animate them with keyframes instead.'); return null; } if (l.locked) { AA.toast('This layer is locked.'); return null; } return l; };
  AA.anim = {
    newCel() { const l = animLayer(); if (!l) return; if (l.cels.some(c => c.f === S.frame)) return AA.toast('This frame already starts a drawing. Step forward to add another.'); AA.pushStruct(); l.cels.push(AA.newCel(l, S.frame)); l.cels.sort((a, b) => a.f - b.f); AA.emit('doc'); AA.redraw(2); },
    dupCel() { const l = animLayer(); if (!l) return; const c = AA.celAt(l, S.frame); if (!c) return this.newCel(); if (c.f === S.frame) return AA.toast('Step to the frame where the copy should start.'); AA.pushStruct(); const n = AA.copyCel(c); n.f = S.frame; l.cels.push(n); l.cels.sort((a, b) => a.f - b.f); AA.emit('doc'); AA.redraw(2); },
    delCel() { const l = animLayer(); if (!l) return; const c = AA.celAt(l, S.frame); if (!c) return; AA.pushStruct(); l.cels = l.cels.filter(q => q !== c); if (!l.cels.length) l.cels.push(AA.newCel(l, 0)); AA.emit('doc'); AA.redraw(2); },
    addKey() {
      AA.pushStruct(); const f = S.frame, d = AA.doc;
      if (S.tlRow === 'camera') { const c = d.cam.ch; AA.setKey(c.x, f, AA.evalCh(c.x, f, d.w / 2)); AA.setKey(c.y, f, AA.evalCh(c.y, f, d.h / 2)); AA.setKey(c.zoom, f, AA.evalCh(c.zoom, f, 1)); AA.setKey(c.rot, f, AA.evalCh(c.rot, f, 0)); }
      else if (S.tlRow === 'bones') { if (!d.bones.length) return AA.toast('There are no bones yet.'); for (const b of d.bones) { AA.setKey(b.ch.ang, f, AA.evalCh(b.ch.ang, f, b.ang)); AA.setKey(b.ch.x, f, AA.evalCh(b.ch.x, f, b.x)); AA.setKey(b.ch.y, f, AA.evalCh(b.ch.y, f, b.y)); } }
      else { const l = AA.active(), p = AA.lp(l, f); for (const n of ['x', 'y', 'rot', 'sx', 'sy']) AA.setKey(l.ch[n], f, p[n]); AA.setKey(l.ch.op, f, AA.evalCh(l.ch.op, f, 1)); }
      AA.emit('keys'); AA.redraw(2);
    },
    delKey() { const r = curRow(); if (!chans(r).some(k => k.some(q => q.f === S.frame))) return AA.toast('There is no keyframe on this frame.'); AA.pushStruct(); for (const k of chans(curRow())) AA.delKey(k, S.frame); AA.emit('keys'); AA.redraw(2); },
    setEase(e) { let n = 0; for (const k of chans(curRow())) for (const q of k) if (q.f === S.frame) { q.e = e; n++; } if (!n) AA.toast('Stand on a keyframe to change how it moves to the next one.'); AA.poseVer++; AA.redraw(2); },
    easeAt() { for (const k of chans(curRow())) for (const q of k) if (q.f === S.frame) return q.e; return ''; },
    setOpacityKey(v) { const l = AA.active(); AA.pushStruct(); AA.setAnim(l, 'op', null, null, v, true, 1); AA.emit('keys'); AA.redraw(2); },
    prevKey(dir) { const fs = new Set(); for (const k of chans(curRow())) for (const q of k) fs.add(q.f); const r = curRow(); if (r.k === 'layer' && r.l) for (const c of r.l.cels) fs.add(c.f); const a = [...fs].sort((x, y) => x - y), t = dir < 0 ? a.filter(f => f < S.frame).pop() : a.find(f => f > S.frame); if (t != null) AA.setFrame(t); }
  };
  function build() { rows = (AA.doc.audio ? [{ k: 'audio', name: 'Sound: ' + AA.doc.audio.name }] : []).concat([{ k: 'camera', name: 'Camera' }, { k: 'bones', name: 'Bones' }].concat(AA.doc.layers.map(l => ({ k: 'layer', l, name: l.name })))); }
  function size() { if (!cv) return; const r = wrap.getBoundingClientRect(), p = window.devicePixelRatio || 1, hh = Math.max(r.height, HH + rows.length * RH); cv.style.height = hh + 'px'; cv.width = Math.max(1, r.width * p); cv.height = hh * p; draw(); }
  const fx = f => LW + f * CW - scroll;
  function draw() {
    if (!cv || !AA.doc || document.body.classList.contains('no-tl')) return; const p = window.devicePixelRatio || 1, w = cv.width / p, hh = cv.height / p, d = AA.doc; ctx.setTransform(p, 0, 0, p, 0, 0);
    ctx.fillStyle = '#232326'; ctx.fillRect(0, 0, w, hh); ctx.font = '11px system-ui, sans-serif'; ctx.textBaseline = 'middle';
    rows.forEach((r, i) => {
      const y = HH + i * RH, act = (r.k === 'layer' && S.tlRow === 'layer' && r.l.id === S.layer) || (r.k !== 'layer' && r.k === S.tlRow);
      ctx.fillStyle = act ? '#2f3442' : i % 2 ? '#262629' : '#232326'; ctx.fillRect(0, y, w, RH);
      ctx.save(); ctx.beginPath(); ctx.rect(LW, y, w - LW, RH); ctx.clip();
      ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(fx(d.frames), y, w, RH);
      if (r.k === 'audio' && AA._apeaks) { const pk = AA._apeaks, pps = 120 / d.fps / CW; ctx.fillStyle = '#3ddc84'; for (let x = Math.max(LW, fx(0)); x < w; x++) { const i = Math.floor((x - fx(0)) * pps); if (i >= pk.length) break; let m = 0; for (let j = i; j < i + pps && j < pk.length; j++) if (pk[j] > m) m = pk[j]; const hh2 = Math.max(1, m * (RH - 4)); ctx.fillRect(x, y + RH / 2 - hh2 / 2, 1, hh2); } }
      if (r.k === 'layer') { const cs = r.l.cels; cs.forEach((c, j) => { const x0 = fx(c.f), x1 = fx(j + 1 < cs.length ? cs[j + 1].f : d.frames); ctx.fillStyle = act ? '#4468c9' : '#3d4558'; ctx.beginPath(); ctx.roundRect(x0 + 1, y + 4, Math.max(4, x1 - x0 - 2), RH - 12, 3); ctx.fill(); ctx.fillStyle = '#dfe8ff'; ctx.beginPath(); ctx.arc(x0 + CW / 2, y + 10, 2.2, 0, TAU); ctx.fill(); }); }
      const fs = new Set(); for (const k of chans(r)) for (const q of k) fs.add(q.f);
      for (const f of fs) { const x = fx(f) + CW / 2, yy = y + RH - 6; ctx.fillStyle = r.k === 'bones' ? '#ff5d5d' : r.k === 'camera' ? '#ffb347' : '#ffd34d'; ctx.beginPath(); ctx.moveTo(x, yy - 4.5); ctx.lineTo(x + 4.5, yy); ctx.lineTo(x, yy + 4.5); ctx.lineTo(x - 4.5, yy); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      ctx.fillStyle = act ? '#353b4c' : '#2a2a2e'; ctx.fillRect(0, y, LW, RH); ctx.fillStyle = act ? '#fff' : '#b9b9c0'; ctx.fillText(r.name.length > 20 ? r.name.slice(0, 19) + '…' : r.name, 10, y + RH / 2 + .5);
      ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fillRect(0, y + RH - 1, w, 1);
    });
    ctx.fillStyle = '#2a2a2e'; ctx.fillRect(0, 0, w, HH); ctx.save(); ctx.beginPath(); ctx.rect(LW, 0, w - LW, hh); ctx.clip();
    for (let f = Math.max(0, Math.floor(scroll / CW)); fx(f) < w; f++) { const x = fx(f); if (f % 5 === 0) { ctx.fillStyle = f < d.frames ? '#9a9aa3' : '#5a5a60'; ctx.fillText(f, x + 2, HH / 2); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(x, HH, 1, hh); } else { ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(x, HH - 4, 1, 4); } }
    const px = fx(S.frame); ctx.fillStyle = 'rgba(255,93,93,.22)'; ctx.fillRect(px, 0, CW, hh); ctx.fillStyle = '#ff5d5d'; ctx.fillRect(px, 0, CW, 3); ctx.fillRect(px + CW / 2 - .5, 0, 1, hh); ctx.restore();
    ctx.fillStyle = '#2a2a2e'; ctx.fillRect(0, 0, LW, HH); ctx.fillStyle = '#9a9aa3'; ctx.fillText('Frame ' + S.frame + ' of ' + (d.frames - 1), 10, HH / 2); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(LW - 1, 0, 1, hh);
  }
  AA.drawTimeline = draw;
  function follow() { if (!cv) return; const w = cv.width / (window.devicePixelRatio || 1) - LW, x = S.frame * CW; if (x < scroll) scroll = Math.max(0, x - CW * 4); else if (x > scroll + w - CW * 2) scroll = x - w + CW * 8; }
  function moveItems(r, f0, f1) {
    if (r.k === 'layer') { const c = r.l.cels.find(q => q.f === f0); if (c && !r.l.cels.some(q => q.f === f1)) { c.f = f1; r.l.cels.sort((a, b) => a.f - b.f); } }
    for (const k of chans(r)) { const q = k.find(z => z.f === f0); if (!q) continue; const i = k.findIndex(z => z.f === f1); if (i >= 0) k.splice(i, 1); q.f = f1; k.sort((a, b) => a.f - b.f); }
    AA.poseVer++;
  }
  AA.initTimeline = function (root) {
    const B = (ic, tip, fn, id) => h('button', { class: 'ib', title: tip, id, onclick: fn, html: AA.icon(ic) });
    const num = (id, tip, val, min, max, fn) => h('input', { type: 'number', class: 'num', id, title: tip, min, max, value: val, onchange: e => { fn(clamp(+e.target.value || min, min, max)); e.target.blur(); } });
    const ease = h('select', { id: 'tlEase', title: 'How this keyframe moves to the next one', onchange: e => { AA.anim.setEase(e.target.value); } }, h('option', { value: '' }, 'Motion…'), Object.keys(AA.EASE).map(k => h('option', { value: k }, k[0].toUpperCase() + k.slice(1))));
    bar = h('div', { class: 'tlbar' },
      B('first', 'First frame (Home)', () => AA.setFrame(0)), B('prev', 'Previous frame (,)', () => AA.setFrame(S.frame - 1)), B('play', 'Play or pause (Enter)', () => AA.play(), 'tlPlay'), B('next', 'Next frame (.)', () => AA.setFrame(S.frame + 1)), B('last', 'Last frame (End)', () => AA.setFrame(AA.doc.frames - 1)),
      B('loop', 'Loop playback', e => { S.loop = !S.loop; sync(); }, 'tlLoop'), h('span', { class: 'sep' }),
      h('label', { class: 'mini' }, 'Speed', num('tlFps', 'Frames per second', 24, 1, 60, v => { AA.doc.fps = v; })), h('label', { class: 'mini' }, 'Length', num('tlLen', 'Number of frames', 48, 1, 5000, v => { AA.pushStruct(); AA.doc.frames = v; if (S.frame >= v) S.frame = v - 1; AA.emit('frame'); draw(); })), h('span', { class: 'sep' }),
      h('button', { class: 'tb', title: 'Start a new blank drawing on this frame (Alt+N)', onclick: () => AA.anim.newCel() }, 'New drawing'), h('button', { class: 'tb', title: 'Copy the current drawing to this frame so you can change it', onclick: () => AA.anim.dupCel() }, 'Copy drawing'), h('button', { class: 'tb', title: 'Remove the drawing shown on this frame', onclick: () => AA.anim.delCel() }, 'Remove'),
      B('onion', 'Onion skin: show the drawings before (red) and after (green)', () => { S.onion = !S.onion; sync(); AA.redraw(2); }, 'tlOnion'), h('span', { class: 'sep' }),
      h('button', { class: 'tb', title: 'Add a keyframe for the highlighted row (K)', onclick: () => AA.anim.addKey() }, 'Add key'), h('button', { class: 'tb', title: 'Delete the keyframe on this frame', onclick: () => AA.anim.delKey() }, 'Delete key'), ease,
      h('button', { class: 'tb tg', id: 'tlAuto', title: 'Auto key: moving a layer or bone on a later frame records a keyframe', onclick: () => { S.autoKey = !S.autoKey; sync(); } }, 'Auto key'),
      h('button', { class: 'tb tg', id: 'tlTween', title: 'Vector layers: morph smoothly between two drawings that have the same lines', onclick: () => { const l = AA.active(); if (l.type !== 'vector') return AA.toast('Shape tween works on vector layers.'); AA.pushStruct(); AA.active().tween = !l.tween; sync(); AA.redraw(2); } }, 'Shape tween'),
      h('button', { class: 'tb tg', id: 'tlCam', title: 'Look through the camera', onclick: () => { S.camView = !S.camView; sync(); AA.setView(); AA.redraw(2); } }, 'Camera view'));
    cv = h('canvas', { class: 'tlcv' }); ctx = cv.getContext('2d'); wrap = h('div', { class: 'tlwrap' }, cv); root.append(bar, wrap);
    const fAt = e => { const r = cv.getBoundingClientRect(); return clamp(Math.floor((e.clientX - r.left - LW + scroll) / CW), 0, AA.doc.frames - 1); };
    cv.addEventListener('pointerdown', e => {
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, row = y >= HH ? rows[Math.floor((y - HH) / RH)] : null; cv.setPointerCapture(e.pointerId); drag = { scrub: true };
      if (row) { S.tlRow = row.k; if (row.k === 'layer' && row.l.id !== S.layer) AA.setActive(row.l.id); if (x >= LW) { const f = fAt(e), has = (row.k === 'layer' && row.l.cels.some(c => c.f === f && f > 0)) || chans(row).some(k => k.some(q => q.f === f)); if (has) drag = { row, f, moved: false }; } else drag = null; }
      if (x >= LW) AA.setFrame(fAt(e)); sync(); draw();
    });
    cv.addEventListener('pointermove', e => { if (!drag) return; const f = fAt(e); if (drag.scrub) AA.setFrame(f); else if (f !== drag.f) { if (!drag.moved) { AA.pushStruct(); drag.moved = true; } moveItems(drag.row, drag.f, f); drag.f = f; AA.setFrame(f); AA.redraw(2); draw(); } });
    cv.addEventListener('pointerup', () => { drag = null; });
    wrap.addEventListener('wheel', e => { if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || rows.length * RH + HH <= wrap.clientHeight) { e.preventDefault(); scroll = clamp(scroll + (e.deltaX || e.deltaY), 0, Math.max(0, AA.doc.frames * CW - 200)); draw(); } }, { passive: false });
    new ResizeObserver(size).observe(wrap);
    AA.on('doc', () => { build(); size(); sync(); }); AA.on('frame', () => { follow(); draw(); sync(); }); AA.on('layer', () => { draw(); sync(); }); AA.on('keys', draw); AA.on('play', sync); AA.on('hist', draw); AA.on('bone', draw); AA.on('ws', () => setTimeout(size, 30));
  };
  function sync() {
    if (!bar) return; const q = id => document.getElementById(id), l = AA.active(); q('tlPlay').innerHTML = AA.icon(S.playing ? 'pause' : 'play'); q('tlLoop').classList.toggle('on', S.loop); q('tlOnion').classList.toggle('on', S.onion); q('tlAuto').classList.toggle('on', S.autoKey); q('tlCam').classList.toggle('on', S.camView); q('tlTween').classList.toggle('on', !!(l && l.tween));
    if (document.activeElement !== q('tlFps')) q('tlFps').value = AA.doc.fps; if (document.activeElement !== q('tlLen')) q('tlLen').value = AA.doc.frames; q('tlEase').value = AA.anim.easeAt() || '';
  }
})();
