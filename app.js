'use strict';
/* Alike Arts — menus, dialogs, shortcuts, start-up */
(function () {
  const { slider, check, select, seg, btn, hint } = AA.ctl, $ = s => document.querySelector(s);
  /* ---------- dialogs ---------- */
  function dialog(title, body, buttons, o) {
    o = o || {}; if (AA._dlg) AA._dlg.close();
    const close = () => { back.remove(); AA._dlg = null; if (o.onclose) o.onclose(); };
    const box = h('div', { class: 'dlg', role: 'dialog', 'aria-label': title }, h('h2', null, title), h('div', { class: 'dbody' }, body), h('div', { class: 'dbtn' }, buttons.map(([label, fn, pri]) => h('button', { class: 'tb ' + (pri ? 'pri' : ''), onclick: async () => { if (fn && (await fn()) === false) return; if (AA._dlg && AA._dlg.box === box) close(); } }, label))));
    const back = h('div', { class: 'dback ' + (o.cls || ''), onpointerdown: e => { if (e.target === back && !o.sticky) close(); } }, box); document.body.append(back); AA._dlg = { close, box }; const f = box.querySelector('input,select,textarea,button'); if (f && !o.nofocus) f.focus(); return AA._dlg;
  }
  AA.dialog = dialog;
  /* ---------- questions in the app's own style (Windows' plain pop-ups look out of place) ---------- */
  const LOGO = '<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><path d="M3 27L12.5 5 22 27z" fill="#5b8cff"/><path d="M10 27L19.5 5 29 27z" fill="#ff5d5d" fill-opacity=".86"/></svg>';
  AA.ask = function (o) {
    return new Promise(res => {
      if (AA._dlg) AA._dlg.close(); let done = false; const fin = v => { if (done) return; done = true; back.remove(); AA._dlg = null; document.removeEventListener('keydown', key, true); res(v); };
      const input = o.input != null ? h('input', { class: 'askin', value: o.input, 'aria-label': o.title }) : null;
      const btns = o.buttons.map(([label, val, kind]) => h('button', { class: 'abtn ' + (kind || ''), onclick: () => fin(input && val === true ? (input.value.trim() || null) : val) }, label));
      const box = h('div', { class: 'askdlg' + (o.preview ? ' withpv' : ''), role: 'alertdialog', 'aria-label': o.title },
        o.preview ? h('div', { class: 'askpv' }, o.preview) : null,
        h('div', { class: 'askmain' }, h('div', { class: 'asktop' }, h('span', { class: 'asklogo', html: LOGO }), h('h2', null, o.title)), o.text ? h('p', null, o.text) : null, input, h('div', { class: 'askbtns' }, btns)));
      const back = h('div', { class: 'dback askback', onpointerdown: e => { if (e.target === back && o.cancel !== undefined) fin(o.cancel); } }, box);
      const key = e => { if (e.key === 'Escape' && o.cancel !== undefined) { e.preventDefault(); e.stopPropagation(); fin(o.cancel); } else if (e.key === 'Enter' && o.enter !== undefined) { e.preventDefault(); e.stopPropagation(); fin(input && o.enter === true ? (input.value.trim() || null) : o.enter); } };
      document.addEventListener('keydown', key, true); document.body.append(back); AA._dlg = { close: () => fin(o.cancel), box };
      setTimeout(() => { if (input) { input.focus(); input.select(); } else { const p = box.querySelector('.abtn.pri'); if (p) p.focus(); } }, 30);
    });
  };
  AA.askText = (title, text, value, ok) => AA.ask({ title, text, input: value || '', buttons: [['Cancel', null], [ok || 'OK', true, 'pri']], cancel: null, enter: true });
  AA.confirmBox = (title, text, ok, danger) => AA.ask({ title, text, buttons: [['Cancel', false], [ok, true, danger ? 'danger' : 'pri']], cancel: false, enter: true });
  /* save changes? — shown when closing, or before opening another drawing */
  AA.askSave = function (why) {
    const d = AA.doc, name = AA.doc.name || 'Untitled', k = Math.min(1, 220 / d.w, 160 / d.h), pv = mk(Math.max(1, Math.round(d.w * k)), Math.max(1, Math.round(d.h * k))), c = X(pv);
    try { AA.compose(X(AA.comp), S.frame, { noLive: true }); c.imageSmoothingQuality = 'high'; c.drawImage(AA.comp, 0, 0, pv.width, pv.height); AA.redraw(2); } catch (e) { }
    pv.className = 'askthumb';
    return AA.ask({ title: why === 'close' ? 'Save your changes before closing?' : 'Save your changes first?', text: '“' + name + '” has changes that are not saved yet. If you don’t save, they will be lost.', preview: [pv, h('span', null, name)],
      buttons: [['Cancel', 'cancel', 'ghost'], ['Don’t save', 'discard'], ['Save', 'save', 'pri']], cancel: 'cancel', enter: 'save' });
  };
  const field = (label, el) => h('label', { class: 'fld' }, h('span', null, label), el);
  const PRESETS = [['HD screen', 1920, 1080], ['Square post', 2048, 2048], ['Poster A4', 2480, 3508], ['Comic page B5', 2150, 3035], ['Webtoon strip', 1200, 3600], ['Phone wallpaper', 1080, 2400], ['4K screen', 3840, 2160], ['Animation HD', 1280, 720], ['Pixel art', 128, 128]];
  AA.dlgNew = () => AA.showHome('kind');
  AA.dlgPaper = function () { const d = AA.doc, col = h('input', { type: 'color', value: d.bg || '#ffffff' }), tr = h('input', { type: 'checkbox', checked: !d.bg }); dialog('Paper', [field('Paper color', col), h('label', { class: 'chk' }, tr, h('span', null, 'Transparent (no paper)')), hint('Paper sits behind every layer. Transparent paper exports as a see-through PNG.')], [['Cancel'], ['Apply', () => { AA.pushStruct(); AA.doc.bg = tr.checked ? null : col.value; AA.redraw(2); }, 1]]); };
  AA.dlgCanvas = function () { const d = AA.doc, w = h('input', { type: 'number', min: 1, max: 16384, value: d.w }), hh = h('input', { type: 'number', min: 1, max: 16384, value: d.h }); dialog('Canvas size', [h('div', { class: 'two' }, field('Width (pixels)', w), field('Height (pixels)', hh)), hint('The drawing stays centered. Making the canvas smaller crops the edges.')], [['Cancel'], ['Resize', () => AA.resizeCanvas(clamp(+w.value || d.w, 1, 16384), clamp(+hh.value || d.h, 1, 16384)), 1]]); };
  AA.resizeCanvas = function (w, hh) {
    AA.commitTool(); const d = AA.doc; if (w === d.w && hh === d.h) return; AA.pushStruct(); const dx = Math.round((w - d.w) / 2), dy = Math.round((hh - d.h) / 2), sh = k => k.map(q => ({ ...q })), add = (k, v) => { for (const q of k) q.v += v; };
    for (const l of d.layers) { if (l.mask) { const m = mk(w, hh); X(m).drawImage(l.mask, dx, dy); l.mask = m; } l.cels = l.cels.map(c => { if (c.strokes) return { f: c.f, strokes: c.strokes.map(s => ({ ...s, _d: null, pts: s.pts.map(p => ({ x: p.x + dx, y: p.y + dy, w: p.w })) })) }; const cv = mk(w, hh); X(cv).drawImage(c.cv, dx, dy); return { f: c.f, cv }; }); l.pivot = { x: l.pivot.x + dx, y: l.pivot.y + dy }; if (l.text) { l.text.x += dx; l.text.y += dy; } if (l.flex) { l.flex.bbox.x += dx; l.flex.bbox.y += dy; } delete l._tw; delete l._bb; }
    for (const b of d.bones) if (b.parent == null) { b.x += dx; b.y += dy; add(b.ch.x, dx); add(b.ch.y, dy); } add(d.cam.ch.x, dx); add(d.cam.ch.y, dy); S.sym.x += dx; S.sym.y += dy; S.ruler.x += dx; S.ruler.y += dy;
    d.w = w; d.h = hh; AA.resizeBuffers(); AA.sel = null; AA.touchRig(); AA.emit('doc'); AA.emit('sel'); AA.fit(); AA.redraw(2);
  };
  AA.flipLayer = function (horiz) {
    AA.commitTool(); const l = AA.active(), cel = l && AA.celAt(l, S.frame), w = AA.doc.w, hh = AA.doc.h; if (!cel) return; if (l.locked) return AA.toast('This layer is locked.'); if (l.type === 'text') return AA.toast('Rasterize the text layer to flip it.');
    if (cel.strokes) { AA.pushStruct(); cel.strokes = cel.strokes.map(s => ({ ...s, _d: null, pts: s.pts.map(p => ({ x: horiz ? w - p.x : p.x, y: horiz ? p.y : hh - p.y, w: p.w })) })); AA.dirtyVec(cel); AA.redraw(2); return; }
    const src = AA.grab(cel.cv); AA.editPx(cel.cv, c => { c.clearRect(0, 0, w, hh); c.setTransform(horiz ? -1 : 1, 0, 0, horiz ? 1 : -1, horiz ? w : 0, horiz ? 0 : hh); c.drawImage(src, 0, 0); });
  };
  AA.dlgPanels = function () {
    const rows = h('input', { value: '2,1,3' }), m = h('input', { type: 'number', value: Math.round(AA.doc.w * .04) }), g = h('input', { type: 'number', value: Math.round(AA.doc.w * .015) }), lw = h('input', { type: 'number', value: Math.max(2, Math.round(AA.doc.w * .003)) });
    const ps = h('select', { onchange: () => { if (ps.value) rows.value = ps.value; } }, [['', 'Pick a ready-made layout'], ['1,1,1,1', '4-panel strip (yonkoma)'], ['2,2,2', 'Six panel grid'], ['1,2,2', 'Wide opener, then four'], ['2,1,3', 'Classic mixed page'], ['3,3,3', 'Nine panel grid'], ['1', 'Splash page'], ['1,3,1', 'Wide, three, wide']].map(o => h('option', { value: o[0] }, o[1])));
    dialog('Comic page layout', [field('Layout', ps), field('Panels in each row, top to bottom', rows), h('div', { class: 'two' }, field('Page margin', m), field('Gap between panels', g)), field('Border weight', lw), hint('This adds a Panels layer on top. Draw on the layers below and the artwork stays inside the frames.')], [['Cancel'], ['Add panels', () => { const r = rows.value.split(/[,\s]+/).map(n => clamp(parseInt(n) || 0, 0, 8)).filter(Boolean); if (!r.length) { AA.toast('Type the number of panels for each row, like 2,1,3'); return false; } AA.panelLayout(r, +m.value || 0, +g.value || 0, +lw.value || 4); }, 1]]);
  };
  AA.dlgExportImage = fmt => AA.exportAs(fmt);
  AA.dlgExportAnim = function () {
    let kind = 'gif', scale = 100, bg = 'paper', custom = '#ffd34d'; const d = AA.doc, f0 = h('input', { type: 'number', min: 0, max: d.frames - 1, value: 0 }), f1 = h('input', { type: 'number', min: 0, max: d.frames - 1, value: d.frames - 1 }), bar = h('progress', { max: 1, value: 0, style: 'width:100%;display:none' });
    const kinds = [['gif', 'Animated GIF'], ['apng', 'Animated PNG (full color)'], ['webm', 'WebM video'], ['zip', 'PNG sequence (zip)'], ['sheet', 'Sprite sheet (PNG)']]; if (window.MediaRecorder && MediaRecorder.isTypeSupported('video/mp4;codecs=avc1.42E01E')) kinds.splice(2, 0, ['mp4', 'MP4 video']);
    const bgBox = h('div'), video = () => kind === 'mp4' || kind === 'webm';
    const drawBg = () => { const opts = [['paper', d.bg ? 'Paper' : 'Paper (see-through)', d.bg || 'transparent'], ['transparent', 'See-through', 'transparent'], ['#ffffff', 'White', '#ffffff'], ['#000000', 'Black', '#000000'], ['custom', 'Color', custom]];
      bgBox.replaceChildren(...[h('div', { class: 'fld' }, h('span', null, 'Background'), h('div', { class: 'bgpick' }, opts.map(([v, label, sw]) => { const off = video() && (v === 'transparent' || (v === 'paper' && !d.bg)); return h('button', { class: 'bgopt' + (bg === v ? ' on' : '') + (off ? ' off' : ''), disabled: off, title: off ? 'Videos cannot be see-through' : label, onclick: () => { bg = v; drawBg(); } }, h('i', { class: sw === 'transparent' ? 'see' : '', style: sw === 'transparent' ? null : { background: sw } }), h('span', null, label)); })), bg === 'custom' ? h('input', { type: 'color', value: custom, oninput: e => { custom = e.target.value; const i = bgBox.querySelector('.bgopt.on i'); if (i) i.style.background = custom; } }) : null),
        video() && (bg === 'transparent' || (bg === 'paper' && !d.bg)) ? hint('Videos cannot be see-through, so white is used behind the animation.') : null, kind === 'gif' && (bg === 'transparent' || (bg === 'paper' && !d.bg)) ? hint('GIF see-through edges are hard. For soft edges use Animated PNG.') : null].filter(Boolean)); };
    drawBg();
    dialog('Export animation', [select('Format', kinds, () => kind, v => { kind = v; drawBg(); }), bgBox, slider('Size %', 10, 200, 5, () => scale, v => { scale = v; }), h('div', { class: 'two' }, field('From frame', f0), field('To frame', f1)), bar, hint('The export follows the camera and plays at ' + d.fps + ' frames per second. Videos record in real time, so they take as long as the animation lasts.')],
      [['Close'], ['Export', async () => { bar.style.display = ''; try { await AA.exportAnim(kind, scale / 100, +f0.value, +f1.value, p => { bar.value = p; }, bg === 'custom' ? custom : bg); } catch (e) { console.error(e); AA.toast(e.message); return false; } }, 1]], { sticky: true, cls: 'imgw' });
  };
  AA.dlgFilter = function (id) {
    const f = AA.FILTERS.find(q => q.id === id), l = AA.active(); AA.commitTool(); if (!l || l.type !== 'raster') return AA.toast('Filters work on raster layers. Rasterize this layer first.'); if (l.locked) return AA.toast('This layer is locked.'); const cel = AA.ensureCel(l, S.frame);
    const p = {}; for (const q of f.params) p[q.k] = q.def; let t = 0; const prev = () => { clearTimeout(t); t = setTimeout(() => { if (AA._dlg) { AA.live = { layer: l.id, replace: AA.filterRun(f, p, l, cel) }; AA.redraw(2); } }, 25); };
    if (!f.params.length) { AA.filterApply(f, p); return; }
    dialog(f.name, [f.params.map(q => slider(q.name, q.min, q.max, q.step, () => p[q.k], v => { p[q.k] = v; prev(); })), hint(AA.sel ? 'Only the selected area changes.' : 'The whole layer changes. Select an area first to limit it.')], [['Cancel'], ['Apply', () => { AA.filterApply(f, p); }, 1]], { cls: 'side', onclose: () => { clearTimeout(t); if (AA.live && AA.live.replace) { AA.live = null; AA.redraw(2); } }, sticky: true }); prev();
  };
  const KEYS = [['B', 'Brush'], ['E', 'Eraser'], ['N', 'Blend'], ['G', 'Fill'], ['D', 'Gradient'], ['U', 'Shapes'], ['V', 'Move and transform'], ['M / L', 'Select box / lasso'], ['W', 'Auto select'], ['O / A', 'Select lines / edit points'], ['T', 'Text'], ['Y', 'Symmetry and rulers'], ['P / C', 'Bones / camera'], ['I or right-click', 'Pick a color'], ['Space + drag', 'Pan'], ['Scroll', 'Zoom'], ['R, then drag', 'Rotate the view'], ['F', 'Flip the view'], ['[ and ]', 'Brush size'], ['X', 'Swap colors'], ['Ctrl+Z / Ctrl+Y', 'Undo / redo'], ['Ctrl+T', 'Resize or rotate'], ['Ctrl+A / Ctrl+D', 'Select all / none'], ['Delete', 'Clear selection'], ['Alt+Backspace', 'Fill with drawing color'], ['Ctrl+S', 'Save'], ['Ctrl+Shift+S', 'Save as any format'], ['Ctrl+Shift+E', 'Export image'], [', and .', 'Previous / next frame'], ['Enter', 'Play or pause'], ['K', 'Add keyframe'], ['Alt+N', 'New drawing on this frame'], ['Tab', 'Hide or show panels']];
  AA.dlgKeys = () => dialog('Keyboard shortcuts', h('div', { class: 'keys' }, KEYS.map(k => [h('kbd', null, AA.keyLabel(k[0])), h('span', null, k[1])])), [['Close', null, 1]]);
  AA.maskOp = function (op) {
    const l = AA.active(), W = AA.doc.w, H = AA.doc.h; if (!l) return; if (op !== 'add' && !l.mask) return AA.toast('This layer has no mask. Add one from the Layer menu.'); AA.commitTool(); AA.pushStruct(); const q = AA.active();
    if (op === 'add') { if (q.mask) { AA.hist.st.pop(); AA.hist.i--; return AA.toast('This layer already has a mask.'); } const m = mk(W, H), c = X(m), ls = AA.localSel(q); if (ls) c.drawImage(ls, 0, 0); else c.fillRect(0, 0, W, H); q.mask = m; q.maskOn = true; q.maskEdit = true; AA.toast(ls ? 'Mask made from your selection. Brush hides, eraser shows.' : 'Mask added. Paint with a brush to hide, erase to show again.'); if (ls) AA.setSel(null); }
    else if (op === 'del') { delete q.mask; delete q.maskEdit; delete q._mcv; }
    else if (op === 'toggle') q.maskOn = q.maskOn === false;
    else if (op === 'edit') { q.maskEdit = !q.maskEdit; AA.toast(q.maskEdit ? 'Painting on the mask: brush hides, eraser shows.' : 'Painting on the layer again.'); }
    else if (op === 'invert') { const m = mk(W, H), c = X(m); c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'destination-out'; c.drawImage(q.mask, 0, 0); q.mask = m; }
    else if (op === 'apply') { if (q.type !== 'raster') { AA.hist.st.pop(); AA.hist.i--; return AA.toast('Rasterize this layer first to apply its mask.'); } q.cels = q.cels.map(c => { const cv = AA.grab(c.cv), x = X(cv); x.globalCompositeOperation = 'destination-in'; x.drawImage(q.mask, 0, 0); return { f: c.f, cv }; }); delete q.mask; delete q.maskEdit; delete q._mcv; }
    AA.emit('doc'); AA.redraw(2);
  };
  AA.dlgAbout = () => dialog('Alike Arts', [h('p', null, 'Alike Arts ' + AA.version + ', a drawing, comic and animation studio by Alike.'), h('p', { class: 'hint' }, `${AA.brushes.length} brushes, vector and raster layers, masks, comic tools, frame-by-frame and bone animation with sound. Opens and exports Photoshop files and loads Photoshop brush packs. Your work stays on this computer: projects save as .alike files, and a recovery copy is kept every minute.`)], [['Close', null, 1]]);
  AA.setWorkspace = function (w) {
    S.workspace = w; document.body.dataset.ws = w; document.body.classList.toggle('no-tl', w !== 'animate'); try { localStorage.setItem('aa.ws', w); } catch (e) { }
    const t = AA.RAIL.find(r => r && r[0] === S.tool); if (t && t[2] && t[2] !== w) AA.setTool('brush'); AA.emit('ws'); AA.emit('tool'); setTimeout(() => AA.redraw(1), 60);
  };
  AA.dlgWelcome = async function () {
    const saved = await AA.autosaveGet(), card = (ws, title, text, pre) => h('button', { class: 'wcard', onclick: () => { AA.setWorkspace(ws); AA._dlg.close(); if (pre) { AA.newDoc({ w: pre[0], h: pre[1], name: 'Untitled' }); AA.dirty = false; } } }, h('b', null, title), h('span', null, text));
    dialog('What would you like to make?', [h('div', { class: 'wcards' }, card('draw', 'Illustration', 'Sketch, ink and paint with ' + AA.brushes.length + ' brushes, layers, masks and blend modes.', null), card('comic', 'Comic or manga', 'Panels, speech balloons, screentones, perspective rulers and vector line art.', [2150, 3035]), card('animate', 'Animation', 'Frame-by-frame drawing with onion skin, plus bones, keyframes, sound and a camera.', [1280, 720])),
    saved ? h('button', { class: 'tb wide', onclick: async () => { AA._dlg.close(); try { await AA.deserialize(saved.json); AA.toast('Restored your last session'); } catch (e) { AA.toast('The recovery copy could not be opened.'); } } }, 'Continue where you left off: ' + (saved.name || 'Untitled') + ', ' + new Date(saved.time).toLocaleString()) : null,
    hint('You can switch between these at any time with the buttons at the top right. Every tool has a short tip in the panel on the left.')], [['Start drawing', null, 1]]);
  };

  /* ---------- menus ---------- */
  const filt = g => AA.FILTERS.filter(f => f.group === g).map(f => [f.name + (f.params.length ? '…' : ''), '', () => AA.dlgFilter(f.id)]);
  const MENUS = () => ({
    File: [['Start screen', '', () => AA.showHome()], ['New…', 'Ctrl+N', () => AA.dlgNew()], ['Open…', 'Ctrl+O', () => AA.pickFiles('.alike,image/*', true)]].concat((AA.recent || []).length ? [0, ['Recent files', null]].concat(AA.recent.slice(0, 8).map(r => [r.name, '', () => AA.openRecent(r.path)])) : [], [0, ['Save', 'Ctrl+S', () => AA.save()], ['Save as…', 'Ctrl+Shift+S', () => AA.saveAs()], ['Save as Alike Arts project…', '', () => AA.saveProject(true)], 0, ['Add image as a layer…', '', () => AA.pickFiles('image/*', false)], ['Add sound…', '', () => AA.pickFiles('audio/*', false)], ['Add Photoshop brushes (.abr)…', '', () => AA.pickFiles('.abr', false)], 0, ['Export image (any format)…', 'Ctrl+Shift+E', () => AA.dlgExportImage()], ['Export animation…', '', () => AA.dlgExportAnim()], ['Export Photoshop file (.psd)…', '', () => AA.dlgExportImage('psd')]], window.alikeNative ? [0, ['Exit', 'Alt+F4', () => window.close()]] : []),
    Edit: [['Undo', 'Ctrl+Z', () => AA.undo()], ['Redo', 'Ctrl+Y', () => AA.redo()], 0, ['Cut', 'Ctrl+X', () => AA.copySel(true)], ['Copy', 'Ctrl+C', () => AA.copySel(false)], ['Paste as new layer', 'Ctrl+V', () => AA.clip ? AA.pasteImage(AA.clip) : AA.toast('Nothing copied yet')], 0, ['Clear', 'Delete', () => AA.fillSel(null, true)], ['Fill with drawing color', 'Alt+Backspace', () => AA.fillSel(S.fg)], 0, ['Resize or rotate…', 'Ctrl+T', () => AA.startTransform()], ['Flip layer sideways', '', () => AA.flipLayer(true)], ['Flip layer upside down', '', () => AA.flipLayer(false)], 0, ['Canvas size…', '', () => AA.dlgCanvas()], ['Paper color…', '', () => AA.dlgPaper()], 0, ['Options…', '', () => AA.dlgOptions()]],
    Layer: [['New layer', 'Ctrl+Shift+N', () => AA.addLayer('raster')], ['New vector layer', '', () => AA.addLayer('vector')], ['Duplicate', 'Ctrl+J', () => AA.dupLayer(S.layer)], ['Delete', '', () => AA.delLayer(S.layer)], 0, ['Merge into layer below', 'Ctrl+E', () => AA.mergeDown(S.layer)], ['Flatten everything', '', () => AA.flatten()], ['Rasterize (turn into pixels)', '', () => AA.rasterize(S.layer)], 0, ['Masks', null], ['Add mask (keeps the selection visible)', '', () => AA.maskOp('add')], ['Paint on mask or on layer', '', () => AA.maskOp('edit')], ['Turn mask on or off', '', () => AA.maskOp('toggle')], ['Invert mask', '', () => AA.maskOp('invert')], ['Apply mask', '', () => AA.maskOp('apply')], ['Delete mask', '', () => AA.maskOp('del')], 0, ['Comic page layout…', '', () => AA.dlgPanels()]],
    Select: [['All', 'Ctrl+A', () => AA.selOp('all')], ['None', 'Ctrl+D', () => AA.selOp('none')], ['Invert', 'Ctrl+Shift+I', () => AA.selOp('invert')], ['Everything drawn on this layer', '', () => AA.selOp('layer')], 0, ['Grow by 4 pixels', '', () => AA.selOp('grow', 4)], ['Shrink by 4 pixels', '', () => AA.selOp('shrink', 4)], ['Soften edge', '', () => AA.selOp('feather', 8)]],
    Filter: [['Adjust', null]].concat(filt('Adjust'), [0, ['Blur and sharpen', null]], filt('Blur'), [0, ['Effects', null]], filt('Effect'), [0, ['Draw for me', null]], filt('Render')),
    View: [['Zoom in', 'Ctrl++', () => AA.zoomAt(1.4)], ['Zoom out', 'Ctrl+-', () => AA.zoomAt(1 / 1.4)], ['Fit to window', 'Ctrl+0', () => AA.fit()], ['Actual size', 'Ctrl+1', () => AA.setView({ z: 1 })], 0, ['Flip view', 'F', () => AA.setView({ flip: !S.view.flip })], ['Straighten view', '', () => AA.setView({ rot: 0 })], 0, ['Grid', '', () => { S.grid = !S.grid; AA.redraw(1); }], ['Symmetry', '', () => { S.sym.on = !S.sym.on; AA.renderOptions(); AA.redraw(0); }], ['Onion skin', '', () => { S.onion = !S.onion; AA.emit('play'); AA.redraw(2); }], 0, ['Timeline', '', () => { document.body.classList.toggle('no-tl'); AA.emit('ws'); }], ['Hide or show panels', 'Tab', () => document.body.classList.toggle('bare')]].concat(window.alikeNative ? [['Full screen', 'F11', () => alikeNative.fullscreen()]] : []),
    Animation: [['New drawing on this frame', 'Alt+N', () => AA.anim.newCel()], ['Copy drawing to this frame', '', () => AA.anim.dupCel()], ['Remove drawing', '', () => AA.anim.delCel()], 0, ['Add keyframe', 'K', () => AA.anim.addKey()], ['Delete keyframe', '', () => AA.anim.delKey()], ['Next keyframe or drawing', 'Alt+.', () => AA.anim.prevKey(1)], ['Previous keyframe or drawing', 'Alt+,', () => AA.anim.prevKey(-1)], 0, ['Play or pause', 'Enter', () => AA.play()], 0, ['Reset camera', '', () => AA.camReset()], ['Clear all bone animation', '', () => AA.rig.clearAnim()], ['Remove sound', '', () => AA.audioRemove()]],
    Help: [['Tutorials', '', () => AA.showHome('tuts')], ['Start screen', '', () => AA.showHome()], ['Update notes', '', () => AA.showHome('notes')], ['Keyboard shortcuts', '', () => AA.dlgKeys()], ['About Alike Arts', '', () => AA.dlgAbout()]]
  });
  function buildMenus(el) {
    let open = null; const closeM = () => { if (open) { open.m.remove(); open.b.classList.remove('on'); open = null; } };
    const show = (b, name) => { closeM(); const r = b.getBoundingClientRect(), m = h('div', { class: 'menu', role: 'menu', style: { left: r.left + 'px', top: r.bottom + 'px' } }, MENUS()[name].map(it => !it ? h('div', { class: 'msep' }) : it[1] === null ? h('div', { class: 'mhead' }, it[0]) : h('button', { role: 'menuitem', onclick: () => { closeM(); it[2](); } }, h('span', null, it[0]), h('kbd', null, AA.keyLabel(it[1]))))); document.body.append(m); b.classList.add('on'); open = { m, b }; };
    for (const name of Object.keys(MENUS())) { const b = h('button', { class: 'mb', onclick: e => { e.stopPropagation(); open && open.b === b ? closeM() : show(b, name); }, onpointerenter: () => { if (open && open.b !== b) show(b, name); } }, name); el.append(b); }
    window.addEventListener('pointerdown', e => { if (open && !open.m.contains(e.target) && !e.target.classList.contains('mb')) closeM(); });
  }

  /* ---------- keyboard ---------- */
  const TOOLKEY = { v: 'move', m: 'select', l: 'select', w: 'wand', b: 'brush', e: 'eraser', n: 'blend', g: 'fill', d: 'gradient', u: 'shape', o: 'object', a: 'points', t: 'text', y: 'ruler', p: 'bone', c: 'camera', i: 'eyedropper', h: 'hand', z: 'zoom', r: 'rotate' };
  function keys() {
    window.addEventListener('keydown', e => {
      const tg = e.target, typing = tg && (tg.tagName === 'TEXTAREA' || tg.tagName === 'SELECT' || tg.isContentEditable || (tg.tagName === 'INPUT' && !['range', 'checkbox', 'button'].includes(tg.type)));
      if (e.key === 'Escape') { if (AA._dlg) return AA._dlg.close(); if (AA._home) return AA.homeBack(); if (document.querySelector('.cocard') && !AA._cur && !AA.live && !AA.sel) return AA.coachEnd(); if (typing) return tg.blur(); if (AA._cur || AA.live || (AA.xf && AA.xf.kind !== 'layer') || AA.tools.shape.poly) AA.cancelTool(); else if (AA.sel) AA.setSel(null); return; }
      /* undo and redo always reach the drawing, unless you are typing words in a text box */
      const words = tg && (tg.tagName === 'TEXTAREA' || tg.isContentEditable || (tg.tagName === 'INPUT' && ['text', 'search', 'number', ''].includes(tg.type)));
      if ((e.ctrlKey || e.metaKey) && !e.altKey && /^[zy]$/i.test(e.key) && !words && !AA._dlg && !AA._home) { e.preventDefault(); if (tg && tg !== document.body && tg.blur) tg.blur(); (e.key.toLowerCase() === 'y' || e.shiftKey) ? AA.redo() : AA.undo(); return; }
      if (typing || AA._dlg || AA._home) return; const k = e.key.toLowerCase(), cm = e.ctrlKey || e.metaKey, stop = () => e.preventDefault();
      if (e.code === 'Space') { stop(); if (!AA.keys.space) { AA.keys.space = true; AA.stage.style.cursor = 'grab'; AA.redraw(0); } return; }
      if (cm) {
        if (k === 'z') { stop(); e.shiftKey ? AA.redo() : AA.undo(); } else if (k === 'y') { stop(); AA.redo(); } else if (k === 's') { stop(); e.shiftKey ? AA.saveAs() : AA.save(); } else if (k === 'n' && !e.shiftKey && window.alikeNative) { stop(); AA.dlgNew(); } else if (k === 'o') { stop(); AA.pickFiles('.alike,image/*', true); } else if (k === 'n' && e.shiftKey) { stop(); AA.addLayer('raster'); }
        else if (k === 'a') { stop(); S.tool === 'object' ? AA.vecOp('all') : AA.selOp('all'); } else if (k === 'd') { stop(); AA.selOp('none'); } else if (k === 'i' && e.shiftKey) { stop(); AA.selOp('invert'); } else if (k === 'c') { AA.copySel(false); } else if (k === 'x') { AA.copySel(true); } else if (k === 't') { stop(); AA.startTransform(); }
        else if (k === 'e' && e.shiftKey) { stop(); AA.dlgExportImage(); } else if (k === 'e') { stop(); AA.mergeDown(S.layer); } else if (k === 'j') { stop(); AA.dupLayer(S.layer); } else if (k === '0') { stop(); AA.fit(); } else if (k === '1') { stop(); AA.setView({ z: 1 }); } else if (k === '=' || k === '+') { stop(); AA.zoomAt(1.4); } else if (k === '-') { stop(); AA.zoomAt(1 / 1.4); }
        return;
      }
      if (e.altKey) { if (k === 'n') { stop(); AA.anim.newCel(); } else if (k === 'backspace') { stop(); AA.fillSel(S.fg); } else if (k === '.') { stop(); AA.anim.prevKey(1); } else if (k === ',') { stop(); AA.anim.prevKey(-1); } return; }
      if (k === 'enter') { stop(); if ((AA.xf && AA.xf.kind !== 'layer') || AA.tools.shape.poly) AA.commitTool(); else AA.play(); }
      else if (k === 'delete' || k === 'backspace') { stop(); if (S.tool === 'object' || (AA.vsel.size && AA.active().type === 'vector')) AA.vecOp('delete'); else AA.fillSel(null, true); }
      else if (k.startsWith('arrow') && AA.sel && ['select', 'wand', 'move'].includes(S.tool)) { stop(); const n = e.shiftKey ? 10 : 1; AA.nudgeSel(k === 'arrowleft' ? -n : k === 'arrowright' ? n : 0, k === 'arrowup' ? -n : k === 'arrowdown' ? n : 0); }
      else if (k === '[' || k === ']') { const b = AA.curBrush(); b.size = clamp(Math.round(b.size * (k === ']' ? 1.15 : 1 / 1.15) + (k === ']' ? 1 : -1)), 1, 800); AA.renderOptions(); AA.redraw(0); }
      else if (k === 'x') { [S.fg, S.bg] = [S.bg, S.fg]; AA.emit('color'); } else if (k === 'f') AA.setView({ flip: !S.view.flip }); else if (k === ',') AA.setFrame(S.frame - 1); else if (k === '.') AA.setFrame(S.frame + 1); else if (k === 'home') AA.setFrame(0); else if (k === 'end') AA.setFrame(AA.doc.frames - 1);
      else if (k === 'k') AA.anim.addKey(); else if (k === 'tab') { stop(); document.body.classList.toggle('bare'); }
      else if (TOOLKEY[k]) { if (k === 'm') S.selOpt.shape = 'rect'; if (k === 'l') S.selOpt.shape = 'lasso'; AA.setTool(TOOLKEY[k]); if (k === 'm' || k === 'l') AA.renderOptions(); }
    });
    window.addEventListener('keyup', e => { if (e.code === 'Space') { AA.keys.space = false; AA.stage.style.cursor = (AA.tools[S.tool] || {}).cursor || 'default'; AA.redraw(0); } });
    window.addEventListener('blur', () => { AA.keys.space = false; });
    window.addEventListener('paste', async e => { const tg = e.target; if (tg && (tg.tagName === 'TEXTAREA' || tg.tagName === 'INPUT')) return; const it = [...(e.clipboardData ? e.clipboardData.items : [])].find(i => i.type.startsWith('image/')); if (it) { e.preventDefault(); const bmp = await createImageBitmap(it.getAsFile()); AA.pasteImage(bmp); AA.toast('Pasted as a new layer'); } else if (AA.clip) { AA.pasteImage(AA.clip); AA.toast('Pasted as a new layer'); } });
    window.addEventListener('dragover', e => e.preventDefault()); window.addEventListener('drop', async e => { e.preventDefault(); if (!e.dataTransfer.files.length) return; const d0 = AA.doc; await AA.openFiles([...e.dataTransfer.files], !!AA._home); if (AA._home && AA.doc !== d0) AA.hideHome(); });
    if (!window.alikeNative) window.addEventListener('beforeunload', e => { if (AA.dirty) { AA.autosave(); e.preventDefault(); e.returnValue = ''; } });
  }
  const HINTS = { brush: 'Draw on the canvas. Pick a brush on the left.', eraser: 'Rub out paint, or lines on a vector layer.', blend: 'Drag over paint to smear and soften it.', fill: 'Click an area to fill it with the drawing color.', gradient: 'Drag to lay down a gradient.', shape: 'Drag to draw a shape with the current brush.', select: 'Drag to select an area.', wand: 'Click a color to select it.', move: 'Drag to move. Use the handles to resize and rotate.', object: 'Click lines on a vector layer to select and change them.', points: 'Drag the square points to reshape a line.', text: 'Click where the text should go.', balloon: 'Drag to place a speech balloon.', panel: 'Drag to draw a panel border.', ruler: 'Drag the round handles to place symmetry and rulers.', bone: 'Draw bones, attach layers, then pose them on later frames.', camera: 'Drag to move the camera across the scene.', eyedropper: 'Click to pick a color from the canvas.', hand: 'Drag to pan the view.', zoom: 'Click to zoom in, Alt-click to zoom out, or drag.', rotate: 'Drag to rotate the view. Shift snaps to 15 degrees.' };
  function statusBar(el) {
    const hintEl = h('span', { class: 'shint' }), pos = h('span', { class: 'spos' }), z = h('button', { class: 'sz', id: 'zoomPct', title: 'Fit to window', onclick: () => AA.fit() }), rot = h('button', { class: 'sz', title: 'Straighten the view', onclick: () => AA.setView({ rot: 0, flip: false }) }), size = h('span', { class: 'spos' });
    el.append(hintEl, h('span', { class: 'grow' }), pos, size, rot, h('button', { class: 'ib', title: 'Zoom out', onclick: () => AA.zoomAt(1 / 1.3) }, '−'), z, h('button', { class: 'ib', title: 'Zoom in', onclick: () => AA.zoomAt(1.3) }, '+'));
    AA.on('tool', () => { hintEl.textContent = HINTS[S.tool] || ''; }); AA.on('view', () => { z.textContent = Math.round(S.view.z * 100) + '%'; const r = ((Math.round(S.view.rot) % 360) + 360) % 360; rot.textContent = (S.view.flip ? 'Flipped, ' : '') + r + '°'; rot.style.display = r || S.view.flip ? '' : 'none'; });
    AA.on('doc', () => { size.textContent = AA.doc.w + ' × ' + AA.doc.h; document.title = AA.doc.name + ' · Alike Arts'; });
    const N = window.alikeNative, sync = () => { if (N) N.state({ dirty: !!AA.dirty, name: AA.doc.name }); }; AA.on('doc', sync); AA.on('hist', sync); AA.on('saved', () => { sync(); if (N) N.recent().then(r => { AA.recent = r; }); });
    if (N) { N.recent().then(r => { AA.recent = r; }); N.onOpenPath(async f => { await AA.openFiles([AA.nativeFile(f)], true); if (AA._home) AA.hideHome(); }); N.onSaveAndClose(async () => { if (await AA.save()) N.closeNow(); }); if (N.onAskClose) N.onAskClose(async () => { N.closeAck(); if (AA._cur && AA.cancelTool) AA.cancelTool(); AA.commitTool(); if (!AA.dirty) return N.closeNow(); const r = await AA.askSave('close'); if (r === 'discard') N.closeNow(); else if (r === 'save' && await AA.save()) N.closeNow(); else N.closeCancel(); }); N.pending().then(async f => { if (f) { if (AA._dlg) AA._dlg.close(); await AA.openFiles([AA.nativeFile(f)], true); if (AA._home) AA.hideHome(); } }); }
    AA.stage.addEventListener('pointermove', e => { const c = AA.cursor; if (c) pos.textContent = Math.round(c.x) + ', ' + Math.round(c.y); });
  }

  /* ---------- start ---------- */
  /* on a Mac, Command does what Ctrl does on Windows: with tools, the mouse wheel and shortcuts */
  if (AA.isMac) for (const t of ['pointerdown', 'pointermove', 'pointerup', 'mousedown', 'mousemove', 'mouseup', 'click', 'wheel', 'keydown', 'keyup']) window.addEventListener(t, e => { if (e.metaKey && !e.ctrlKey) try { Object.defineProperty(e, 'ctrlKey', { value: true }); } catch (er) { } }, true);
  function boot() {
    const ws = $('#ws'); ws.append(seg([['draw', 'Draw', 'Illustration and painting'], ['comic', 'Comic', 'Adds panels and balloons'], ['animate', 'Animate', 'Adds the timeline, bones and camera']], () => S.workspace, v => AA.setWorkspace(v)));
    AA.on('ws', () => { for (const b of ws.querySelectorAll('button')) b.classList.toggle('on', b.textContent.toLowerCase() === S.workspace); });
    $('#quick').append(h('button', { class: 'ib', id: 'bUndo', title: 'Undo (Ctrl+Z)', html: AA.icon('undo'), onclick: () => AA.undo() }), h('button', { class: 'ib', id: 'bRedo', title: 'Redo (Ctrl+Y)', html: AA.icon('redo'), onclick: () => AA.redo() }));
    AA.on('hist', () => { $('#bUndo').disabled = AA.hist.i <= 0; $('#bRedo').disabled = AA.hist.i >= AA.hist.st.length; });
    AA.initStage($('#stage'), $('#view'), $('#overlay')); AA.initInput(); AA.buildPanels(); buildMenus($('#menus')); AA.initTimeline($('#timeline')); statusBar($('#status')); keys();
    $('#stage').addEventListener('pointerdown', () => { const a = document.activeElement; if (a && a !== document.body && a.id !== 'textEd') a.blur(); }, true);
    AA.applyOpts(); AA.newDoc({ bg: AA.opt.paper || null, fps: AA.opt.fps, frames: Math.max(1, Math.round(AA.opt.fps * AA.opt.seconds)) }); AA.dirty = false; AA.loadBrushes(); document.getElementById('logo').addEventListener('click', () => AA.showHome()); let w = 'draw'; try { w = localStorage.getItem('aa.ws') || 'draw'; } catch (e) { }
    AA.setWorkspace(w); AA.setTool(AA.opt.startTool || 'brush'); AA.emit('hist'); AA.emit('brush'); setTimeout(() => AA.fit(), 50);
    if (!/[?&]nowelcome/.test(location.search) && AA.opt.startHome) AA.showHome(); else AA._started = true;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
