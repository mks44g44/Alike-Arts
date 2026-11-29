'use strict';
/* Alike Arts — panels: tools, brushes, options, color, layers */
(function () {
  const I = {
    move: '<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',
    select: '<rect x="4" y="5" width="16" height="14" stroke-dasharray="3 2.6"/>', wand: '<path d="M4 20L14 10M16 3v4M14 5h4M20 10v3M18.5 11.5h3M8 4v2.5M6.8 5.2h2.5"/>',
    brush: '<path d="M9.5 14.5L19 5a1.8 1.8 0 012.5 2.5L12 17M9.5 14.5c-2.5 0-4 1.6-4 3.5 0 1.2-.8 2-2 2.3 1 .7 2.3 1 3.5 1 2.5 0 5-1.6 5-4.3z"/>',
    eraser: '<path d="M9 20l-5-5L14.5 4.5l6 6L11 20H9zM9.5 9.5l6 6M9 20h11"/>', blend: '<path d="M12 3c4 5 6 8 6 11a6 6 0 01-12 0c0-3 2-6 6-11z"/><path d="M9.5 14.5a2.8 2.8 0 002.5 2.5"/>',
    fill: '<path d="M4.5 12.5l7.5-7.5 7 7-7.5 7.5zM12 5V2.5M4.5 12.5h14"/><path d="M20 16c1 1.5 1.5 2.4 1.5 3a1.5 1.5 0 01-3 0c0-.6.5-1.5 1.5-3z"/>',
    gradient: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 12L12 4M4 18L18 4M8 20L20 8M14 20l6-6"/>', shape: '<rect x="3" y="3" width="11" height="11" rx="1"/><circle cx="15.5" cy="15.5" r="5.5"/>',
    object: '<path d="M5 3l14 8-6 2-2 6z"/>', points: '<path d="M4 18C8 5 16 5 20 18"/><rect x="2.5" y="16.5" width="3" height="3"/><rect x="18.5" y="16.5" width="3" height="3"/><rect x="10.5" y="7" width="3" height="3"/>',
    text: '<path d="M5 7V4h14v3M12 4v16M9 20h6"/>', balloon: '<path d="M4 4.5h16v11.5h-9l-5 4v-4H4z"/>', panel: '<rect x="3" y="3" width="18" height="18"/><path d="M3 11h18M12 11v10"/>',
    ruler: '<path d="M12 2v20" stroke-dasharray="2 2.4"/><path d="M9 7L3 17h6zM15 7l6 10h-6z"/>', eyedropper: '<path d="M13.5 7.5L5 16v3h3l8.5-8.5M12 6l6 6M15.5 5.5l1-1a2 2 0 013 3l-1 1"/>',
    hand: '<path d="M8 13V6a1.5 1.5 0 013 0v5V4.5a1.5 1.5 0 013 0V11V6a1.5 1.5 0 013 0v8c0 4-2.5 7-6 7-3 0-4.8-1.8-6.5-5.5L4.2 12.6a1.4 1.4 0 012.4-1.3L8 13"/>',
    zoom: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M8 10.5h5M10.5 8v5"/>', rotate: '<path d="M20 12a8 8 0 11-3-6.2M20 3.5V9h-5.5"/>',
    bone: '<circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="5.5" r="2.5"/><path d="M7.3 16.7l9.4-9.4"/>', camera: '<rect x="3" y="7" width="13" height="10" rx="2"/><path d="M16 11l5-3v8l-5-3z"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', eyeoff: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0112 5c6.4 0 10 7 10 7a17 17 0 01-3.2 4M6.5 6.6C3.6 8.5 2 12 2 12s3.6 7 10 7c1.6 0 3-.4 4.300-1"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>', plus: '<path d="M12 5v14M5 12h14"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    merge: '<path d="M6 4v6a6 6 0 006 6v4M18 4v6a6 6 0 01-6 6M9 17l3 3 3-3"/>', undo: '<path d="M4 9h10a6 6 0 010 12H9M4 9l4-4M4 9l4 4"/>', redo: '<path d="M20 9H10a6 6 0 000 12h5M20 9l-4-4M20 9l-4 4"/>',
    play: '<path d="M7 4l13 8-13 8z" fill="currentColor"/>', pause: '<path d="M7 4v16M17 4v16" stroke-width="3"/>', first: '<path d="M6 5v14M19 5l-9 7 9 7z"/>', last: '<path d="M18 5v14M5 5l9 7-9 7z"/>', prev: '<path d="M15 5l-8 7 8 7z"/>', next: '<path d="M9 5l8 7-8 7z"/>',
    loop: '<path d="M4 12a6 6 0 016-6h8M15 3l3 3-3 3M20 12a6 6 0 01-6 6H6M9 21l-3-3 3-3"/>', onion: '<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6" stroke-dasharray="2.5 2.5"/>', swap: '<path d="M7 4L4 7l3 3M4 7h11a4 4 0 014 4M17 20l3-3-3-3M20 17H9a4 4 0 01-4-4"/>',
    vector: '<path d="M5 19C5 9 9 5 19 5"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="5" r="2"/>', clip: '<path d="M6 4v12a2 2 0 002 2h6M11 15l3 3-3 3"/>', alpha: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 12h16M12 4v16" stroke-dasharray="2 2"/>',
    ref: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><circle cx="12" cy="12" r="5"/>', mask: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="4" fill="currentColor"/>'
  };
  AA.icon = n => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${I[n] || ''}</svg>`;

  /* ---------- small controls ---------- */
  function slider(label, min, max, step, get, set, o) {
    o = o || {}; const pw = o.pow || 1, toT = v => Math.pow((clamp(v, min, max) - min) / (max - min), 1 / pw), toV = t => +(Math.round((min + (max - min) * Math.pow(t, pw)) / step) * step).toFixed(4), show = v => +(+v).toFixed(step < 1 ? 2 : 0);
    const r = h('input', { type: 'range', min: 0, max: 1, step: .001 }), n = h('input', { type: 'number', class: 'num', min, max, step });
    const sync = () => { const v = get(); r.value = toT(v); n.value = show(v); }; r.oninput = () => { const v = toV(+r.value); set(v); n.value = show(v); }; n.onchange = () => { set(clamp(+n.value || 0, min, max)); sync(); n.blur(); }; sync();
    const el = h('label', { class: 'ctl', title: o.tip }, h('span', null, label), r, n); el.sync = sync; return el;
  }
  const check = (label, get, set, tip) => { const i = h('input', { type: 'checkbox', checked: get(), onchange: () => set(i.checked) }); return h('label', { class: 'chk', title: tip }, i, h('span', null, label)); };
  const select = (label, opts, get, set) => { const s = h('select', { onchange: () => set(s.value) }, opts.map(o => h('option', { value: o[0] }, o[1]))); s.value = get(); return h('label', { class: 'ctl sel' }, label ? h('span', null, label) : null, s); };
  const seg = (opts, get, set) => { const el = h('div', { class: 'seg' }); const draw = () => { el.replaceChildren(...opts.map(o => h('button', { class: get() === o[0] ? 'on' : '', title: o[2], onclick: () => { set(o[0]); draw(); } }, o[1]))); }; draw(); return el; };
  const btn = (label, fn, cls, tip) => h('button', { class: 'tb ' + (cls || ''), onclick: fn, title: tip }, label);
  const hint = t => h('p', { class: 'hint' }, t);
  const head = t => h('div', { class: 'ohead' }, t);
  const details = (label, kids, open) => h('details', { open }, h('summary', null, label), kids);
  AA.ctl = { slider, check, select, seg, btn, hint, head, details };

  /* ---------- tool rail ---------- */
  const RAIL = [['move', 'Move and transform (V)'], ['select', 'Select an area (M)'], ['wand', 'Auto select by color (W)'], 0, ['brush', 'Brush (B)'], ['eraser', 'Eraser (E)'], ['blend', 'Blend and smudge (N)'], ['fill', 'Fill (G)'], ['gradient', 'Gradient (D)'], ['shape', 'Shapes and lines (U)'], 0,
  ['object', 'Select lines on a vector layer (O)'], ['points', 'Edit line points on a vector layer (A)'], ['text', 'Text (T)'], ['balloon', 'Speech balloon (comic)', 'comic'], ['panel', 'Comic panel (comic)', 'comic'], ['ruler', 'Symmetry and rulers (Y)'], 0, ['bone', 'Bones (P)', 'animate'], ['camera', 'Camera (C)', 'animate'], 0, ['eyedropper', 'Pick a color (I, or right-click)'], ['hand', 'Pan (H, or hold Space)'], ['zoom', 'Zoom (Z)'], ['rotate', 'Rotate the view (R)']];
  AA.RAIL = RAIL;
  function buildRail(el) {
    el.replaceChildren(...RAIL.map(t => t ? h('button', { class: 'rb', 'data-tool': t[0], 'data-ws': t[2], title: t[1], 'aria-label': t[1], onclick: () => AA.setTool(t[0]), html: AA.icon(t[0]) }) : h('span', { class: 'rsep' })));
    AA.on('tool', () => { for (const b of el.querySelectorAll('.rb')) b.classList.toggle('on', b.dataset.tool === S.tool); });
  }

  /* ---------- brushes ---------- */
  let brushCat = 'Pen', brushEl, optEl, lastBrush = '';
  function brushKind() { return S.tool === 'eraser' ? 'eraser' : S.tool === 'blend' ? 'blend' : 'brush'; }
  function renderBrushes() {
    const kind = brushKind(), cb = AA.curBrush(); if (lastBrush !== cb.id) { lastBrush = cb.id; brushCat = cb.cat; } const cats = AA.brushCats.filter(c => kind === 'eraser' ? c === 'Eraser' : kind === 'blend' ? c === 'Blend' : (c !== 'Eraser' && c !== 'Blend')); if (!cats.includes(brushCat)) brushCat = AA.curBrush().cat; if (!cats.includes(brushCat)) brushCat = cats[0];
    const cur = AA.curBrush(), list = h('div', { class: 'blist' }, AA.brushes.filter(b => b.cat === brushCat).map(b => { const it = h('button', { class: 'bi' + (b.id === cur.id ? ' on' : ''), title: b.name, onclick: () => { S.brushBy[kind] = b.id; AA.emit('brush'); } }, h('span', { class: 'bn' }, b.name)); const pv = AA.brushPreview(b, 120, 26); pv.className = 'bpv'; it.prepend(pv); return it; }));
    const sel = h('select', { class: 'bcat', 'aria-label': 'Brush family', onchange: () => { brushCat = sel.value; renderBrushes(); } }, cats.map(c => h('option', { value: c }, c + ' (' + AA.brushes.filter(b => b.cat === c).length + ')'))); sel.value = brushCat;
    brushEl.replaceChildren(h('div', { class: 'phead' }, h('span', null, kind === 'eraser' ? 'Erasers' : kind === 'blend' ? 'Blenders' : 'Brushes'), sel), list);
    const on = list.querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest' });
  }
  function brushOpts() {
    const b = AA.curBrush(), kind = brushKind(), Sl = (label, k, min, max, mul, o) => slider(label, min, max, (o && o.step) || 1, () => b[k] * (mul || 1), v => { b[k] = v / (mul || 1); AA.redraw(0); }, o);
    const tex = [['paper', 'Paper'], ['canvas', 'Canvas weave'], ['rough', 'Rough stone'], ['dots', 'Tone dots'], ['dots-light', 'Tone dots, light'], ['dots-dark', 'Tone dots, dark'], ['lines', 'Tone lines'], ['dither', 'Pixel dither']];
    const l = AA.active();
    const dflt = AA.brushDefaults.find(q => q.id === b.id), changed = dflt && Object.keys(dflt).some(k => dflt[k] !== b[k]);
    return [h('div', { class: 'bname' }, b.name, changed ? h('button', { class: 'tb mini-r', title: 'Put this brush back to how it was before you changed its settings', onclick: () => { Object.assign(b, JSON.parse(JSON.stringify(dflt))); AA.emit('brush'); } }, 'Undo my changes') : null),
    Sl('Size', 'size', 1, 800, 1, { pow: 2.6 }), Sl('Opacity', 'opacity', 1, 100, 100), Sl(b.mode === 'smudge' || b.mode === 'blur' ? 'Strength' : 'Flow', 'flow', 1, 100, 100), Sl('Hardness', 'hard', 0, 100, 100), Sl('Smoothing', 'stab', 0, 100, 100, { tip: 'Steadies shaky lines. Higher values follow the pen more slowly.' }),
    b.mode === 'smudge' || b.mode === 'blur' ? null : h('div', { class: 'pxbox', role: 'group', 'aria-label': 'Pixel options' },
      check('Pixel Perfect', () => !!b.pixelPerfect, v => { b.pixelPerfect = v; if (v) b.perfectDia = true; AA.emit('brush'); }, 'Paints whole pixels only: no soft or half-colored edges, and the pixel under the pointer is the one that gets colored. At size 1, corners stay one pixel thin.'),
      check('Square Brush', () => !!b.square, v => { b.square = v; AA.emit('brush'); }, 'Gives the brush a square tip instead of a round one.'),
      check('Perfect Diameter', () => !!b.perfectDia || !!b.pixelPerfect, v => { b.perfectDia = v; if (!v) b.pixelPerfect = false; AA.emit('brush'); }, 'Keeps the brush a whole number of pixels wide and locks it to the pixel under the pointer. The pointer shows exactly which pixels will be painted.')),
    kind === 'eraser' && l && l.type === 'vector' ? [head('On vector layers, erase'), seg([['touch', 'Touched part'], ['cross', 'Up to crossing'], ['whole', 'Whole line']], () => S.vErase, v => { S.vErase = v; })] : null,
    details('More settings', [
      Sl('Smallest size (light pressure)', 'minSize', 0, 100, 100), Sl('Lightest flow (light pressure)', 'minFlow', 0, 100, 100), Sl('Spacing', 'spacing', 2, 300, 100, { pow: 2 }), Sl('Roundness', 'round', 4, 100, 100), Sl('Angle', 'angle', -180, 180),
      select('Angle follows', [['fixed', 'Nothing'], ['dir', 'Stroke direction']], () => b.angleMode, v => { b.angleMode = v; }), Sl('Random angle', 'angleJit', 0, 100, 100), Sl('Scatter', 'scatter', 0, 300, 100), Sl('Random size', 'sizeJit', 0, 100, 100), Sl('Random opacity', 'opJit', 0, 100, 100),
      Sl('Random hue', 'hueJit', 0, 100, 100), Sl('Random brightness', 'lumJit', 0, 100, 100), Sl('Dabs per step', 'count', 1, 8), Sl('Texture strength', 'grain', 0, 100, 100), select('Texture', tex, () => b.grainTex, v => { b.grainTex = v; b.grainIn = /dots|lines|dither/.test(v); }),
      Sl('Mix with colors on the layer', 'mix', 0, 100, 100), select('Tip shape', (b.tip.startsWith('c:') ? [[b.tip, 'Custom shape']] : []).concat(AA.tipNames.map(t => [t, t[0].toUpperCase() + t.slice(1)])), () => b.tip, v => { b.tip = v; }), kind === 'brush' ? select('Paint blending', AA.BLENDS.slice(0, 11), () => b.blend, v => { b.blend = v; }) : null,
      h('div', { class: 'brow' }, btn('Reset', () => { const d = AA.brushDefaults.find(q => q.id === b.id); if (d) Object.assign(b, JSON.parse(JSON.stringify(d))); AA.emit('brush'); }), btn('Make a brush from my drawing', () => AA.brushFromArt(), '', 'Turns what is on this layer, or what you selected, into a brush stamp.'), btn('Save as my brush', async () => { const n = await AA.askText('Save as my brush', 'Give your brush a name. It will be listed under My brushes.', b.name + ' custom', 'Save brush'); if (n) { const nb = AA.saveCustomBrush(b, n); S.brushBy[kind] = nb.id; brushCat = 'My brushes'; AA.emit('brush'); } }), b.custom ? btn('Delete', () => { AA.deleteCustomBrush(b.id); S.brushBy[kind] = AA.brushes.find(q => AA.toolForBrush(q) === kind).id; AA.emit('brush'); }) : null)
    ]),
    slider('Pen pressure feel', 30, 250, 5, () => S.pressGamma * 100, v => { S.pressGamma = AA.opt.pressGamma = v / 100; try { localStorage.setItem('aa.opt', JSON.stringify(AA.opt)); } catch (e) { } }, { tip: 'Below 100 the pen feels softer and reaches full width sooner. Above 100 you need to press harder.' }),
    check('Vary line weight with mouse speed', () => S.simPressure, v => { S.simPressure = AA.opt.simPressure = v; try { localStorage.setItem('aa.opt', JSON.stringify(AA.opt)); } catch (e) { } }, 'A pen tablet uses real pressure. With a mouse, slower strokes draw thicker.'),
    kind === 'brush' ? hint('Hold Alt to pick a color. Use [ and ] to change size.') : null];
  }

  /* ---------- tool options ---------- */
  const moveSelBtn = () => h('button', { class: 'tb tg wide2' + (S.selOpt.moveSel ? ' on' : ''), 'aria-pressed': !!S.selOpt.moveSel, title: 'When on, drag inside the selection to move what is selected', onclick: () => { S.selOpt.moveSel = !S.selOpt.moveSel; renderOptions(); if (S.selOpt.moveSel && !AA.sel) AA.toast('Now select something, then drag inside it to move it.'); } }, h('span', { html: AA.icon('move') }), 'Move Selected Object');
  const refs = [['all', 'All layers'], ['layer', 'This layer only'], ['ref', 'Reference layers']];
  const OPT = {
    brush: brushOpts, eraser: brushOpts, blend: brushOpts,
    fill() { const o = S.fillOpt; return [head('Fill'), select('Look at', refs, () => o.ref, v => { o.ref = v; }), slider('Color tolerance', 0, 100, 1, () => o.tol, v => { o.tol = v; }), slider('Close gaps in line art', 0, 20, 1, () => o.gap, v => { o.gap = v; }, { tip: 'Stops the fill leaking through small breaks in lines.' }), slider('Grow under lines', 0, 10, 1, () => o.expand, v => { o.expand = v; }), check('Only the connected area', () => o.contig, v => { o.contig = v; }), check('Smooth edges', () => o.aa, v => { o.aa = v; }), select('Pattern', [['none', 'Solid color'], ['dots-light', 'Screentone, light'], ['dots', 'Screentone, medium'], ['dots-dark', 'Screentone, dark'], ['lines', 'Screentone lines']], () => o.tone, v => { o.tone = v; }), hint('Mark a line art layer as Reference in the Layers panel to fill on a separate layer underneath it.')]; },
    gradient() { const o = S.gradOpt; return [head('Gradient'), seg([['linear', 'Linear'], ['radial', 'Radial'], ['sweep', 'Sweep']], () => o.type, v => { o.type = v; }), select('Colors', [['fg-bg', 'Drawing color to background'], ['fg-clear', 'Drawing color to clear']].concat(Object.keys(AA.GRADS).map(k => [k, k])), () => o.preset, v => { o.preset = v; }), slider('Opacity', 1, 100, 1, () => o.opacity * 100, v => { o.opacity = v / 100; }), check('Reverse', () => o.reverse, v => { o.reverse = v; }), hint('Drag on the canvas. A selection limits where the gradient goes.')]; },
    shape() { const o = S.shapeOpt; return [head('Shapes and lines'), seg([['line', 'Line'], ['rect', 'Box'], ['ellipse', 'Oval'], ['polygon', 'Polygon'], ['polyline', 'Path']], () => o.type, v => { o.type = v; AA.cancelTool(); renderOptions(); }), select('Fill', [['none', 'No fill'], ['fg', 'Drawing color'], ['bg', 'Background color']], () => o.fill, v => { o.fill = v; }), check('Draw the outline with the current brush', () => o.outline, v => { o.outline = v; }), o.type === 'polygon' ? slider('Sides', 3, 16, 1, () => o.sides, v => { o.sides = v; }) : null, o.type === 'line' ? check('Taper both ends', () => o.taper, v => { o.taper = v; }) : null, o.type === 'polyline' ? check('Smooth curve', () => o.smooth, v => { o.smooth = v; }) : null, slider('Line size', 1, 300, 1, () => AA.brush(S.brushBy.brush).size, v => { AA.brush(S.brushBy.brush).size = v; }, { pow: 2 }), hint(o.type === 'polyline' ? 'Click to place points. Double-click or press Enter to finish.' : 'Hold Shift to keep proportions. Hold Ctrl to draw from the center.')]; },
    select() { const o = S.selOpt; return [head('Select an area'), seg([['rect', 'Box'], ['ellipse', 'Oval'], ['lasso', 'Lasso']], () => o.shape, v => { o.shape = v; }), slider('Soft edge', 0, 60, 1, () => o.feather, v => { o.feather = v; }), h('div', { class: 'brow' }, btn('All', () => AA.selOp('all')), btn('None', () => AA.selOp('none')), btn('Invert', () => AA.selOp('invert'))), moveSelBtn(), hint(S.selOpt.moveSel ? 'Drag inside the selection to move it. Drag outside to select something new. Arrow keys nudge it by one pixel.' : 'Hold Shift to add, Alt to remove. Turn on Move Selected Object to drag what you selected.')]; },
    wand() { const o = S.wandOpt; return [head('Auto select'), select('Look at', refs, () => o.ref, v => { o.ref = v; }), slider('Color tolerance', 0, 100, 1, () => o.tol, v => { o.tol = v; }), check('Only the connected area', () => o.contig, v => { o.contig = v; }), moveSelBtn(), hint(S.selOpt.moveSel ? 'Drag inside the selection to move it. Click outside to select something new.' : 'Click a color to select it. Hold Shift to add, Alt to remove.')]; },
    move() {
      const l = AA.active(), fl = AA.xf && AA.xf.kind !== 'layer'; if (!l) return [];
      const P = (label, n, min, max, step, mul) => slider(label, min, max, step, () => AA.lp(l, S.frame)[n] * (mul || 1), v => { if (AA.xf && AA.xf.kind === 'layer') { AA.xf.p[n] = v / (mul || 1); AA.xf.apply(); } }, {});
      return [head(fl ? 'Transforming' : 'Move layer'), fl ? [hint('Drag inside to move, a corner to resize, outside to rotate. Hold Shift for free stretch.'), h('div', { class: 'brow' }, btn('Apply', () => AA.xfCommit(), 'pri'), btn('Cancel', () => AA.xfCancel()))] :
        [P('Across', 'x', -4000, 4000, 1), P('Down', 'y', -4000, 4000, 1), P('Rotation', 'rot', -360, 360, 1), P('Width %', 'sx', -400, 400, 1, 100), P('Height %', 'sy', -400, 400, 1, 100),
        h('div', { class: 'brow' }, btn('Resize or rotate pixels', () => AA.startTransform(), '', 'Ctrl+T'), btn('Reset', () => { AA.pushStruct(); const q = AA.active(); q.base = { x: 0, y: 0, rot: 0, sx: 1, sy: 1 }; for (const n of ['x', 'y', 'rot', 'sx', 'sy']) q.ch[n] = []; AA.emit('doc'); AA.redraw(2); })),
        h('div', { class: 'brow' }, btn('Flip sideways', () => AA.flipLayer(true)), btn('Flip upside down', () => AA.flipLayer(false))),
        hint(S.workspace === 'animate' ? 'On a later frame, moving the layer records a keyframe. The red cross is the pivot it rotates around.' : 'With a selection, dragging moves only the selected pixels.')]];
    },
    object() { return [head('Lines on this vector layer'), h('div', { class: 'brow' }, btn('Select all', () => AA.vecOp('all')), btn('Delete', () => AA.vecOp('delete')), btn('Duplicate', () => AA.vecOp('dup'))), h('div', { class: 'brow' }, btn('Use drawing color', () => AA.vecOp('color', S.fg)), btn('Fill shape', () => AA.vecOp('fill', S.fg)), btn('No fill', () => AA.vecOp('nofill'))), h('div', { class: 'brow' }, btn('Thicker', () => AA.vecOp('width', 1.2)), btn('Thinner', () => AA.vecOp('width', 1 / 1.2)), btn('Simplify', () => AA.vecOp('simplify', 2))), h('div', { class: 'brow' }, btn('Bring to front', () => AA.vecOp('front')), btn('Send to back', () => AA.vecOp('back')), btn('Open or close', () => AA.vecOp('close'))), btn('Resize or rotate selected lines', () => AA.startTransform()), hint('Click a line to select it, or drag a box around several. Drag to move. Lines stay editable for as long as the layer is a vector layer.')]; },
    points() { const o = S.ptOpt; return [head('Edit line points'), seg([['move', 'Move'], ['width', 'Thickness'], ['delete', 'Delete']], () => o.mode, v => { o.mode = v; }), slider('Neighbors that follow', 0, 20, 1, () => o.range, v => { o.range = v; }), hint('Drag a point to reshape the line. In Thickness, drag up or down.')]; },
    text() {
      const l = AA.active(), t = l && l.type === 'text' ? l.text : null, o = t || S.textOpt, up = () => { if (t) AA.renderText(l); }; let armed = false; const arm = () => { if (t && !armed) { AA.pushStruct(); armed = true; } };
      const ta = t ? h('textarea', { id: 'textEd', rows: 4, placeholder: 'Type here', value: t.str, onfocus: arm, oninput: () => { t.str = ta.value; l.name = (ta.value.split('\n')[0] || 'Text').slice(0, 24); up(); } }) : null;
      const W = (fn) => v => { arm(); fn(v); if (!t) Object.assign(S.textOpt, o); up(); };
      return [head(t ? 'Text' : 'New text'), ta || hint('Click on the canvas where the text should start.'), AA.fontButton(() => o.font, W(v => { o.font = v; })), slider('Size', 6, 600, 1, () => o.size, W(v => { o.size = v; }), { pow: 2 }), slider('Line spacing', .6, 3, .05, () => o.lh, W(v => { o.lh = v; })),
      h('div', { class: 'brow' }, check('Bold', () => o.bold, W(v => { o.bold = v; })), check('Italic', () => o.italic, W(v => { o.italic = v; })), check('Vertical', () => o.vertical, W(v => { o.vertical = v; }))),
      seg([['left', 'Left'], ['center', 'Center'], ['right', 'Right']], () => o.align, W(v => { o.align = v; })), slider('Outline', 0, 40, 1, () => o.outW, W(v => { o.outW = v; })),
      t ? h('div', { class: 'brow' }, btn('Use drawing color', W(() => { t.color = S.fg; })), btn('Outline in background color', W(() => { t.outC = S.bg; }))) : null,
      window.queryLocalFonts && !window.alikeNative ? btn('Add the fonts on this computer', () => AA.loadLocalFonts()) : null,
      hint(t ? 'Use the Move tool to place, rotate or resize the text. Shift-click the canvas to add another text.' : '')];
    },
    balloon() { const o = S.balloon; return [head('Speech balloon'), select('Shape', [['oval', 'Oval'], ['round', 'Rounded box'], ['rect', 'Box'], ['cloud', 'Thought cloud'], ['burst', 'Shout burst']], () => o.shape, v => { o.shape = v; }), select('Tail points', [['bl', 'Down left'], ['br', 'Down right'], ['tl', 'Up left'], ['tr', 'Up right'], ['none', 'No tail']], () => o.tail, v => { o.tail = v; }), slider('Line weight', 1, 30, 1, () => o.lw, v => { o.lw = v; }), h('div', { class: 'brow' }, btn('Fill: drawing color', () => { o.fill = S.fg; }), btn('Line: drawing color', () => { o.line = S.fg; }), btn('Black on white', () => { o.fill = '#ffffff'; o.line = '#000000'; })), hint('Drag on the canvas to place a balloon, then add words with the Text tool.')]; },
    panel() { const o = S.panel; return [head('Comic panel'), slider('Border weight', 1, 40, 1, () => o.lw, v => { o.lw = v; }), check('White inside', () => o.fill, v => { o.fill = v; }), btn('Lay out a whole page…', () => AA.dlgPanels()), hint('Drag to draw one panel border in the drawing color.')]; },
    ruler() {
      const s = S.sym, r = S.ruler, re = () => { AA.redraw(0); };
      return [head('Symmetry'), check('Mirror my strokes', () => s.on, v => { s.on = v; re(); renderOptions(); }), slider('Sections', 2, 32, 1, () => s.n, v => { s.n = v; re(); }), check('Mirrored (off = pinwheel)', () => s.mirror, v => { s.mirror = v; re(); }),
      head('Ruler'), select('Strokes snap to', [['none', 'Nothing (free drawing)'], ['parallel', 'Parallel lines'], ['radial', 'Lines from a point'], ['concentric', 'Circles around a point'], ['persp1', '1-point perspective'], ['persp2', '2-point perspective'], ['persp3', '3-point perspective']], () => r.type, v => { r.type = v; re(); }),
      check('Show a grid', () => S.grid, v => { S.grid = v; AA.redraw(1); }), slider('Grid spacing', 8, 400, 1, () => S.gridSize, v => { S.gridSize = v; AA.redraw(1); }),
      btn('Center the guides', () => { s.x = r.x = AA.doc.w / 2; s.y = r.y = AA.doc.h / 2; s.ang = 90; re(); }), hint('With this tool, drag the round handles to move the center, the angle or the vanishing points. Symmetry and rulers keep working while you draw with any brush.')];
    },
    bone() {
      const l = AA.active(), b = AA.bone(S.selBone), bound = l && l.bone != null ? (l.bind === 'flex' ? 'bends with all bones' : 'follows ' + ((AA.bone(l.bone) || {}).name || 'a bone')) : 'not attached';
      return [head('Bones'), seg([['add', 'Add', 'Drag to draw a bone. It joins the selected bone.'], ['edit', 'Adjust', 'Move or resize bones in the rest pose'], ['pose', 'Pose', 'Rotate bones to animate']], () => S.boneMode, v => { S.boneMode = v; AA.redraw(2); renderOptions(); }),
      S.boneMode === 'pose' ? check('Pull chains by the tip (IK)', () => S.ik, v => { S.ik = v; }, 'Drag the end of an arm or leg and the joints follow.') : null,
      h('p', { class: 'kv' }, 'Selected bone: ', h('b', null, b ? b.name : 'none')), h('p', { class: 'kv' }, 'This layer ', h('b', null, bound)),
      h('div', { class: 'brow' }, btn('Layer follows selected bone', () => { AA.rig.bind('rigid'); renderOptions(); }, '', 'The whole layer moves with one bone, like a paper cut-out.'), btn('Layer bends with bones', () => { AA.rig.bind('flex'); renderOptions(); }, '', 'The artwork stretches smoothly along every bone.')),
      h('div', { class: 'brow' }, btn('Detach layer', () => { AA.rig.unbind(); renderOptions(); }), btn('Delete bone', () => AA.rig.del()), btn('Clear pose here', () => AA.rig.resetPose())),
      hint(S.boneMode === 'add' ? 'Drag from joint to joint to draw bones. Each new bone joins the selected one, so draw an arm from shoulder to hand. Click empty space first to start a separate chain.' : S.boneMode === 'pose' ? 'Go to a later frame, then drag bones. Every pose is recorded as a keyframe and the frames in between are filled in for you.' : 'Drag a bone tip to aim or resize it, or its base to move it.')];
    },
    camera() { return [head('Camera'), check('Look through the camera', () => S.camView, v => { S.camView = v; AA.setView(); AA.redraw(2); AA.emit('frame'); }), btn('Reset camera', () => AA.camReset()), hint('Drag to move the camera, Shift-drag to zoom, Alt-drag to tilt. Each change records a camera keyframe on this frame. Exports always use the camera.')]; },
    eyedropper() { return [head('Pick a color'), hint('Click or drag on the canvas. You can also right-click with any tool, or hold Alt while painting.')]; },
    hand() { return [head('View'), h('div', { class: 'brow' }, btn('Fit to window', () => AA.fit()), btn('Actual size', () => AA.setView({ z: 1 })), btn('Flip view', () => AA.setView({ flip: !S.view.flip })), btn('Straighten', () => AA.setView({ rot: 0 }))), hint('Hold Space with any tool to pan. Scroll to zoom. Flipping the view does not change your drawing.')]; }
  };
  OPT.zoom = OPT.rotate = OPT.hand;
  function renderOptions() { if (!optEl) return; const f = OPT[S.tool]; optEl.replaceChildren(...(f ? f() : []).flat(9).filter(Boolean)); }
  AA.renderOptions = renderOptions;

  /* ---------- color ---------- */
  let palName = 'Basic', hsv = [0, 0, .1], recent = [], mine = [], pop = null;
  try { palName = localStorage.getItem('aa.pal') || 'Basic'; mine = JSON.parse(localStorage.getItem('aa.mycolors') || '[]'); } catch (e) { }
  const palColors = n => n === 'Recent' ? recent : n === 'My colors' ? mine : (AA.PALETTES.find(p => p.name === n) || AA.PALETTES[0]).colors;
  const strip = cols => { if (!cols.length) return 'var(--b2)'; const n = Math.min(cols.length, 18), pick = Array.from({ length: n }, (_, i) => cols[Math.floor(i * cols.length / n)]); return 'linear-gradient(90deg,' + pick.map((c, i) => `${c} ${(i * 100 / n).toFixed(2)}% ${((i + 1) * 100 / n).toFixed(2)}%`).join(',') + ')'; };
  function buildColor(el) {
    const sv = h('canvas', { class: 'svc', width: 236, height: 140 }), hue = h('canvas', { class: 'huec', width: 236, height: 14 }), sc = sv.getContext('2d'), hc = hue.getContext('2d');
    const fg = h('button', { class: 'chip fg', title: 'Drawing color' }), bg = h('button', { class: 'chip bg', title: 'Background color. Click to edit it.', onclick: () => { [S.fg, S.bg] = [S.bg, S.fg]; AA.emit('color'); } }), hex = h('input', { class: 'hex', 'aria-label': 'Color code', maxlength: 7, onchange: () => { if (/^#?[0-9a-f]{6}$/i.test(hex.value)) AA.setColor('#' + hex.value.replace('#', '').toLowerCase()); else hex.value = S.fg; hex.blur(); } });
    const sw = h('div', { class: 'swatches' }), ps = h('button', { class: 'palbtn', title: 'Choose a color set', 'aria-haspopup': 'listbox', onclick: e => { e.stopPropagation(); pop ? closePop() : openPop(); } });
    const saveMine = () => { try { localStorage.setItem('aa.mycolors', JSON.stringify(mine)); } catch (e) { } };
    const setPal = n => { palName = n; try { localStorage.setItem('aa.pal', n); } catch (e) { } drawPal(); };
    function closePop() { if (pop) { pop.remove(); pop = null; } }
    function openPop() {
      const q = h('input', { class: 'palq', placeholder: 'Search ' + (AA.PALETTES.length + 2) + ' color sets', 'aria-label': 'Search color sets' }), list = h('div', { class: 'pallist', role: 'listbox' }), r = el.getBoundingClientRect(), b = ps.getBoundingClientRect();
      pop = h('div', { class: 'palpop', style: `left:${r.left + 6}px;top:${b.bottom + 4}px;width:${r.width - 12}px;max-height:${Math.max(200, window.innerHeight - b.bottom - 40)}px`, onpointerdown: e => e.stopPropagation() }, q, list);
      const fill = () => { const t = q.value.trim().toLowerCase(), out = []; let last = ''; for (const p of [{ group: 'Yours', name: 'My colors', colors: mine }, { group: 'Yours', name: 'Recent', colors: recent }].concat(AA.PALETTES)) { if (t && !p.name.toLowerCase().includes(t) && !p.group.toLowerCase().includes(t)) continue; if (p.group !== last) { out.push(h('div', { class: 'palg' }, p.group)); last = p.group; } out.push(h('button', { class: 'palrow' + (p.name === palName ? ' on' : ''), role: 'option', onclick: () => { setPal(p.name); closePop(); } }, h('span', null, p.name), h('i', { style: 'background:' + strip(p.colors) }))); } list.replaceChildren(...(out.length ? out : [hint('No color set has that name.')])); };
      q.oninput = fill; q.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') closePop(); if (e.key === 'Enter') { const f = list.querySelector('.palrow'); if (f) f.click(); } }; fill(); document.body.append(pop); q.focus(); const on = list.querySelector('.on'); if (on) on.scrollIntoView({ block: 'center' });
    }
    window.addEventListener('pointerdown', () => closePop());
    function drawPal() {
      const cols = palColors(palName), my = palName === 'My colors'; ps.replaceChildren(h('span', null, palName), h('i', { 'aria-hidden': 'true' }, '▾'));
      sw.replaceChildren(...cols.map(c => h('button', { class: 'sw', style: { background: c }, title: c + (my ? ' (Alt-click removes it)' : ''), onclick: e => { if (my && e.altKey) { mine = mine.filter(q => q !== c); saveMine(); drawPal(); } else AA.setColor(c); }, oncontextmenu: e => { e.preventDefault(); AA.setColor(c, true); } })));
      if (my) sw.append(h('button', { class: 'sw add', title: 'Add the drawing color to My colors', onclick: () => { if (!mine.includes(S.fg)) { mine.push(S.fg); saveMine(); drawPal(); } } }, '+'));
      if (!cols.length && !my) sw.append(hint('Colors you paint with show up here.'));
    }
    function draw() {
      const g = hc.createLinearGradient(0, 0, 236, 0); for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, `hsl(${i * 60},100%,50%)`); hc.fillStyle = g; hc.fillRect(0, 0, 236, 14); hc.strokeStyle = '#fff'; hc.lineWidth = 2; hc.strokeRect(hsv[0] / 360 * 236 - 3, 1, 6, 12); hc.strokeStyle = '#000'; hc.lineWidth = 1; hc.strokeRect(hsv[0] / 360 * 236 - 4, .5, 8, 13);
      sc.fillStyle = `hsl(${hsv[0]},100%,50%)`; sc.fillRect(0, 0, 236, 140); let q = sc.createLinearGradient(0, 0, 236, 0); q.addColorStop(0, '#fff'); q.addColorStop(1, 'rgba(255,255,255,0)'); sc.fillStyle = q; sc.fillRect(0, 0, 236, 140); q = sc.createLinearGradient(0, 0, 0, 140); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, '#000'); sc.fillStyle = q; sc.fillRect(0, 0, 236, 140);
      const x = hsv[1] * 236, y = (1 - hsv[2]) * 140; sc.strokeStyle = '#000'; sc.lineWidth = 3; sc.beginPath(); sc.arc(x, y, 6, 0, TAU); sc.stroke(); sc.strokeStyle = '#fff'; sc.lineWidth = 1.5; sc.stroke();
      fg.style.background = S.fg; bg.style.background = S.bg; if (document.activeElement !== hex) hex.value = S.fg;
    }
    const dragOn = (cv, fn) => { cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); const mv = ev => { const r = cv.getBoundingClientRect(); fn(clamp((ev.clientX - r.left) / r.width, 0, 1), clamp((ev.clientY - r.top) / r.height, 0, 1)); S.fg = rgb2hex(...hsv2rgb(hsv[0], hsv[1], hsv[2])); AA._own = true; AA.emit('color'); AA._own = false; }; mv(e); cv.onpointermove = mv; cv.onpointerup = () => { cv.onpointermove = null; }; }); };
    dragOn(sv, (x, y) => { hsv[1] = x; hsv[2] = 1 - y; }); dragOn(hue, x => { hsv[0] = Math.min(359.9, x * 360); });
    AA.on('color', () => { if (!AA._own) { const n = rgb2hsv(...hex2rgb(S.fg)); if (n[1] > 0 && n[2] > 0) hsv[0] = n[0]; hsv[1] = n[1]; hsv[2] = n[2]; } draw(); });
    AA.on('hist', () => { if (recent[0] !== S.fg && ['brush', 'fill', 'shape', 'gradient'].includes(S.tool)) { recent = [S.fg].concat(recent.filter(c => c !== S.fg)).slice(0, 30); if (palName === 'Recent') drawPal(); } });
    el.append(h('div', { class: 'phead' }, h('span', null, 'Color'), ps), sv, hue, h('div', { class: 'crow' }, h('div', { class: 'chips' }, bg, fg), h('button', { class: 'ib', title: 'Swap drawing and background colors (X)', html: AA.icon('swap'), onclick: () => { [S.fg, S.bg] = [S.bg, S.fg]; AA.emit('color'); } }), hex), sw);
    drawPal(); AA.emit('color');
  }

  /* ---------- layers ---------- */
  let layEl, layList, thumbT = 0;
  function layerRow(l) {
    const th = h('canvas', { class: 'lth', width: 44, height: 32 }); th._l = l;
    const name = h('span', { class: 'ln', title: 'Double-click to rename', ondblclick: e => { e.stopPropagation(); const i = h('input', { class: 'lnin', value: l.name }); const done = () => { if (i.value.trim() && i.value !== l.name) { AA.pushStruct(); AA.layer(l.id).name = i.value.trim(); } AA.emit('doc'); }; i.onblur = done; i.onkeydown = ev => { if (ev.key === 'Enter') i.blur(); if (ev.key === 'Escape') { i.value = l.name; i.blur(); } ev.stopPropagation(); }; name.replaceWith(i); i.focus(); i.select(); } }, l.name);
    const tags = [l.type === 'vector' ? 'Vector' : l.type === 'text' ? 'Text' : null, l.clip ? 'Clipped' : null, l.mask ? (l.maskOn === false ? 'Mask off' : l.maskEdit ? 'Painting mask' : 'Mask') : null, l.alphaLock ? 'Alpha lock' : null, l.ref ? 'Reference' : null, l.bone != null ? 'Rigged' : null, l.cels.length > 1 ? l.cels.length + ' drawings' : null, l.blend !== 'source-over' ? (AA.BLENDS.find(b => b[0] === l.blend) || [])[1] : null].filter(Boolean).join(', ');
    const row = h('div', { class: 'lrow' + (l.id === S.layer ? ' on' : '') + (l.clip ? ' clip' : ''), draggable: true, onclick: () => AA.setActive(l.id), ondragstart: e => { e.dataTransfer.setData('text/plain', l.id); e.dataTransfer.effectAllowed = 'move'; }, ondragover: e => { e.preventDefault(); row.classList.add('drop'); }, ondragleave: () => row.classList.remove('drop'), ondrop: e => { e.preventDefault(); row.classList.remove('drop'); const id = +e.dataTransfer.getData('text/plain'); if (id && id !== l.id) AA.moveLayer(id, AA.doc.layers.findIndex(q => q.id === l.id)); } },
      h('button', { class: 'ib eye' + (l.visible ? '' : ' off'), title: l.visible ? 'Hide layer' : 'Show layer', html: AA.icon(l.visible ? 'eye' : 'eyeoff'), onclick: e => { e.stopPropagation(); l.visible = !l.visible; AA.emit('doc'); AA.redraw(2); } }), th,
      h('div', { class: 'lmeta' }, name, h('span', { class: 'lt' }, Math.round(l.opacity * 100) + '%' + (tags ? ', ' + tags : ''))), l.locked ? h('span', { class: 'lk', html: AA.icon('lock'), title: 'Locked' }) : null);
    return row;
  }
  function thumbs() { clearTimeout(thumbT); thumbT = setTimeout(() => { for (const c of layList.querySelectorAll('.lth')) { const l = c._l, cel = AA.celAt(l, S.frame), x = c.getContext('2d'); x.clearRect(0, 0, 44, 32); x.fillStyle = '#fff'; x.fillRect(0, 0, 44, 32); const cv = cel && AA.celCanvas(l, cel); if (cv) { const k = Math.min(44 / cv.width, 32 / cv.height); x.drawImage(cv, (44 - cv.width * k) / 2, (32 - cv.height * k) / 2, cv.width * k, cv.height * k); } } }, 120); }
  function renderLayers() {
    const l = AA.active(); if (!l) return; const tg = (ic, tip, key) => h('button', { class: 'ib tgl' + (l[key] ? ' on' : ''), title: tip, 'aria-pressed': !!l[key], html: AA.icon(ic), onclick: () => { AA.pushStruct(); const q = AA.active(); q[key] = !q[key]; AA.emit('doc'); AA.redraw(2); } });
    layList = h('div', { class: 'llist' }, AA.doc.layers.map(layerRow));
    const B = (ic, tip, fn) => h('button', { class: 'ib', title: tip, html: AA.icon(ic), onclick: fn }), idx = () => AA.doc.layers.findIndex(q => q.id === S.layer);
    let armed = false;
    layEl.replaceChildren(h('div', { class: 'phead' }, h('span', null, 'Layers'), select('', AA.BLENDS, () => l.blend, v => { AA.pushStruct(); AA.active().blend = v; AA.emit('doc'); AA.redraw(2); })),
      slider('Opacity', 0, 100, 1, () => l.opacity * 100, v => { if (!armed) { AA.pushStruct(); armed = true; } AA.active().opacity = v / 100; AA.redraw(2); }),
      h('div', { class: 'ltog' }, tg('clip', 'Clip to the layer below: paint only where the layer underneath has paint', 'clip'), tg('alpha', 'Lock transparent pixels: paint only on what is already drawn', 'alphaLock'), tg('lock', 'Lock layer', 'locked'), tg('ref', 'Reference layer: Fill and Auto select can look at only these layers', 'ref'),
        h('button', { class: 'ib tgl' + (l.mask && l.maskEdit ? ' on' : ''), title: l.mask ? 'Paint on the mask: brush hides, eraser shows. Click again to paint on the layer.' : 'Add a mask to hide parts of this layer without erasing them. With a selection, only the selected area stays visible.', html: AA.icon('mask'), onclick: () => AA.maskOp(l.mask ? 'edit' : 'add') }),
        h('button', { class: 'tb', title: 'Paper color behind all layers', onclick: () => AA.dlgPaper() }, 'Paper')),
      layList,
      h('div', { class: 'lfoot' }, B('plus', 'New layer for painting (Ctrl+Shift+N)', () => AA.addLayer('raster')), B('vector', 'New vector layer: lines stay editable', () => AA.addLayer('vector')), B('copy', 'Duplicate layer (Ctrl+J)', () => AA.dupLayer(S.layer)), B('merge', 'Merge into the layer below (Ctrl+E)', () => AA.mergeDown(S.layer)), B('up', 'Move up', () => AA.moveLayer(S.layer, idx() - 1)), B('down', 'Move down', () => AA.moveLayer(S.layer, idx() + 1)), B('trash', 'Delete layer', () => AA.delLayer(S.layer))));
    thumbs();
  }

  AA.buildPanels = function () {
    buildRail(document.getElementById('rail')); brushEl = document.getElementById('brushes'); optEl = document.getElementById('options'); layEl = document.getElementById('layers'); buildColor(document.getElementById('color'));
    const showBrushes = () => { const on = ['brush', 'eraser', 'blend'].includes(S.tool); brushEl.style.display = on ? '' : 'none'; if (on) renderBrushes(); };
    AA.on('tool', () => { showBrushes(); renderOptions(); }); AA.on('brush', () => { renderBrushes(); renderOptions(); AA.redraw(0); });
    AA.on('doc', () => { renderLayers(); if (['move', 'text', 'bone', 'brush', 'eraser'].includes(S.tool)) renderOptions(); }); AA.on('layer', () => { renderLayers(); if (['move', 'text', 'bone', 'eraser', 'object'].includes(S.tool)) renderOptions(); });
    const idle = () => !optEl.contains(document.activeElement); AA.on('hist', thumbs); AA.on('frame', () => { thumbs(); if (S.tool === 'move' && idle()) renderOptions(); }); AA.on('bone', () => { if (S.tool === 'bone') renderOptions(); }); AA.on('keys', () => { if (S.tool === 'move' && !AA._cur && idle()) renderOptions(); });
    AA.on('textedit', () => { if (S.tool !== 'text') AA.setTool('text'); renderOptions(); const t = document.getElementById('textEd'); if (t) { t.focus(); t.select(); } });
  };
})();
