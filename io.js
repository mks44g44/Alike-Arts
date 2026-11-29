'use strict';
/* Alike Arts — project files, autosave, image and animation export */
(function () {
  function download(blob, name) { const a = h('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
  async function saveBlob(blob, name, desc, ext) {
    if (window.alikeNative) { const r = await alikeNative.save({ name, dir: AA.lastDir, filters: [{ name: desc, extensions: [ext.replace('.', '')] }], data: await blob.arrayBuffer() }); if (r) AA.lastDir = r.dir; return !!r; }
    if (window.showSaveFilePicker && !AA.noPicker) { try { const fh = await window.showSaveFilePicker({ suggestedName: name, types: [{ description: desc, accept: { [blob.type.split(';')[0] || 'application/octet-stream']: [ext] } }] }), w = await fh.createWritable(); await w.write(blob); await w.close(); return true; } catch (e) { if (e.name === 'AbortError') return false; } }
    download(blob, name); return true;
  }
  const safe = () => (AA.doc.name || 'Untitled').replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'Untitled';
  const toBlob = (cv, type, q) => new Promise(r => cv.toBlob(r, type, q));
  /* a layer is only re-encoded when its pixels changed since the last save */
  const png = c => (c._png && c._pv === (c._v | 0)) ? c._png : (c._pv = c._v | 0, c._png = c.toDataURL('image/png'));
  AA.serialize = function () {
    const d = AA.doc;
    return JSON.stringify({ app: 'Alike Arts', v: 1, w: d.w, h: d.h, fps: d.fps, frames: d.frames, bg: d.bg, name: d.name, nid: d.nid, bones: d.bones, cam: d.cam, audio: d.audio, sym: S.sym, ruler: S.ruler, layers: d.layers.map(l => { const o = {}; for (const k in l) if (k[0] !== '_' && k !== 'cels' && k !== 'mask') o[k] = l[k]; if (l.mask) o.mask = png(l.mask); o.cels = l.cels.map(c => c.strokes ? { f: c.f, strokes: c.strokes.map(s => { const q = { ...s }; delete q._d; return q; }) } : { f: c.f, png: png(c.cv) }); return o; }) });
  };
  AA.deserialize = async function (json) {
    const o = JSON.parse(json); if (o.app !== 'Alike Arts') throw new Error('This file is not an Alike Arts project.');
    const layers = [];
    for (const l of o.layers) { const cels = []; for (const c of l.cels) { if (c.strokes) cels.push({ f: c.f, strokes: c.strokes }); else { const cv = mk(o.w, o.h), img = new Image(); img.src = c.png; await img.decode(); X(cv).drawImage(img, 0, 0); cv._png = c.png; cv._pv = 0; cels.push({ f: c.f, cv }); } } const L = Object.assign({}, l, { cels }); if (l.mask) { const cv = mk(o.w, o.h), img = new Image(); img.src = l.mask; await img.decode(); X(cv).drawImage(img, 0, 0); L.mask = cv; } layers.push(L); }
    AA.newDoc({ w: o.w, h: o.h, fps: o.fps, frames: o.frames, bg: o.bg, name: o.name });
    Object.assign(AA.doc, { nid: o.nid, bones: o.bones || [], cam: o.cam || AA.doc.cam, layers }); if (o.sym) Object.assign(S.sym, o.sym); if (o.ruler) Object.assign(S.ruler, o.ruler);
    S.layer = layers[0].id; AA.touchRig(); if (o.audio && o.audio.data) { try { await AA.audioLoad(o.audio.data, o.audio.name); } catch (e) { } } AA.dirty = false; AA.emit('doc'); AA.emit('saved'); AA.redraw(2);
  };
  AA.saveProject = async function (as, toPath) {
    AA.commitTool(); if (AA.fileFmt && AA.fileFmt !== 'alike' && !toPath) as = true;
    if (window.alikeNative) { const r = await alikeNative.save({ path: toPath || (as ? null : AA.filePath), name: safe() + '.alike', dir: AA.lastDir, title: 'Save project', filters: [{ name: 'Alike Arts project', extensions: ['alike'] }], data: AA.serialize(), recent: true }); if (!r) return false; AA.filePath = r.path; AA.fileFmt = 'alike'; AA.fileOpts = null; AA.lastDir = r.dir; AA.doc.name = r.name.replace(/\.alike$/i, ''); AA.dirty = false; AA.emit('doc'); AA.emit('saved'); AA.toast('Saved ' + r.name); return true; }
    const ok = await saveBlob(new Blob([AA.serialize()], { type: 'application/json' }), safe() + '.alike', 'Alike Arts project', '.alike'); if (ok) { AA.dirty = false; AA.emit('saved'); AA.toast('Project saved'); } return ok;
  };
  const stem = n => n.replace(/\.[^.]+$/, ''), extOf = n => (n.match(/\.([^.]+)$/) || [, ''])[1].toLowerCase();
  AA.openFiles = async function (files, asDoc) {
    for (const f of files) {
      try {
        const ext = extOf(f.name);
        if (ext === 'alike' || f.type === 'application/json') { await AA.deserialize(await f.text()); AA.filePath = f._path || null; AA.fileFmt = 'alike'; AA.fileOpts = null; AA.emit('saved'); AA.toast('Opened ' + f.name); }
        else if (ext === 'psd' && asDoc) { await AA.needPsd(); AA.importPsd(await f.arrayBuffer(), stem(f.name)); AA.filePath = f._path || null; AA.fileFmt = 'psd'; AA.fileOpts = { bg: 'paper', scale: 1 }; AA.toast('Opened ' + f.name); }
        else if (ext === 'psd') { await AA.needPsd(); const psd = agPsd.readPsd(await f.arrayBuffer(), { skipLayerImageData: true, skipThumbnail: true }); if (psd.canvas) AA.pasteImage(psd.canvas, stem(f.name)); }
        else if (ext === 'abr') { await AA.needPsd(); AA.importAbr(await f.arrayBuffer(), f.name); }
        else if (f.type.startsWith('audio/') || ['mp3', 'wav', 'ogg', 'm4a', 'flac'].includes(ext)) await AA.audioImport(f);
        else if (AA.fmtFor(f.name) || f.type.startsWith('image/')) {
          const r = await AA.readImage(f);
          if (asDoc) { AA.imageToDoc(r, stem(f.name)); AA.filePath = f._path || null; const fm = AA.fmtFor(f.name); AA.fileFmt = fm && (fm.write || fm.id === 'avif') && (!r.frames || fm.id === 'gif' || fm.id === 'png') ? fm.id : null; AA.fileOpts = AA.fileFmt ? { bg: 'paper', scale: 1, quality: 92, anim: !!r.frames } : null; if (!AA.fileFmt) AA.filePath = null; AA.dirty = false; AA.emit('doc'); AA.emit('saved'); AA.toast('Opened ' + f.name); }
          else if (r.frames) AA.pasteImage(r.frames[0].cv, stem(f.name));
          else { const cv = mk(r.w, r.h), c = X(cv); for (let i = r.layers.length - 1; i >= 0; i--) { const q = r.layers[i]; if (q.visible === false) continue; c.globalAlpha = q.opacity == null ? 1 : q.opacity; c.globalCompositeOperation = q.blend || 'source-over'; c.drawImage(q.cv, q.x || 0, q.y || 0); } rst(c); AA.pasteImage(cv, stem(f.name)); }
        }
        else AA.toast('Alike Arts cannot open .' + ext + ' files yet. It opens projects, pictures (PNG, JPEG, WebP, GIF, TIFF, PSD, SVG and more), .abr brushes and sound files.');
      } catch (e) { console.error(e); AA.toast('Could not open ' + f.name + ': ' + e.message); }
    }
  };
  const MIME = { png: 'image/png', apng: 'image/apng', jpg: 'image/jpeg', jpeg: 'image/jpeg', jpe: 'image/jpeg', jfif: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', bmp: 'image/bmp', dib: 'image/bmp', avif: 'image/avif', ico: 'image/x-icon', cur: 'image/x-icon', svg: 'image/svg+xml', tif: 'image/tiff', tiff: 'image/tiff', mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', m4a: 'audio/mp4', flac: 'audio/flac', alike: 'application/json' };
  AA.nativeFile = f => { const file = new File([f.data], f.name, { type: MIME[extOf(f.name)] || '' }); file._path = f.path; return file; };
  AA.pickFiles = async function (accept, asDoc) {
    if (window.alikeNative) {
      const img = AA.READ_EXTS, each = AA.IMG_FORMATS.filter(f => f.read).map(f => ({ name: f.name, extensions: f.ext })), kinds = { 'image/*': [{ name: 'All pictures', extensions: img }].concat(each), '.psd': [{ name: 'Photoshop file', extensions: ['psd'] }], '.abr': [{ name: 'Photoshop brushes', extensions: ['abr'] }], 'audio/*': [{ name: 'Sound', extensions: ['mp3', 'wav', 'ogg', 'm4a', 'flac'] }] };
      const fs = await alikeNative.open({ recent: !!asDoc, multi: accept !== '.psd' && accept !== 'audio/*', filters: kinds[accept] || [{ name: 'Projects and pictures', extensions: ['alike'].concat(img) }, { name: 'Alike Arts project', extensions: ['alike'] }].concat(each) }); return AA.openFiles(fs.map(AA.nativeFile), asDoc);
    }
    const i = h('input', { type: 'file', accept: accept === '.alike,image/*' ? '.alike,image/*,' + AA.READ_EXTS.map(e => '.' + e).join(',') : accept === 'image/*' ? 'image/*,' + AA.READ_EXTS.map(e => '.' + e).join(',') : accept, multiple: true, style: 'display:none', onchange: () => { AA.openFiles([...i.files], asDoc); i.remove(); } }); document.body.append(i); i.click();
  };
  AA.openRecent = async function (p) { const f = await alikeNative.read(p); if (!f) return AA.toast('That file is no longer there.'); AA.openFiles([AA.nativeFile(f)], true); };
  /* ---- Photoshop files ---- */
  const PSDB = { 'source-over': 'normal', multiply: 'multiply', screen: 'screen', overlay: 'overlay', darken: 'darken', lighten: 'lighten', 'color-dodge': 'color dodge', 'color-burn': 'color burn', 'hard-light': 'hard light', 'soft-light': 'soft light', lighter: 'linear dodge', difference: 'difference', exclusion: 'exclusion', hue: 'hue', saturation: 'saturation', color: 'color', luminosity: 'luminosity' };
  AA.importPsd = function (buf, name) {
    const psd = agPsd.readPsd(buf, { skipThumbnail: true }), out = [], back = {}; for (const k in PSDB) back[PSDB[k]] = k;
    AA.newDoc({ w: psd.width, h: psd.height, name });
    const walk = (ch, pre, hid) => { for (const c of ch || []) { if (c.children) { walk(c.children, pre + (c.name || 'Group') + ' / ', hid || c.hidden); continue; } const l = AA.makeLayer('raster', (pre + (c.name || 'Layer')).slice(0, 60)); if (c.canvas) X(l.cels[0].cv).drawImage(c.canvas, c.left || 0, c.top || 0); l.opacity = c.opacity == null ? 1 : c.opacity; l.visible = !(c.hidden || hid); l.clip = !!c.clipping; l.blend = back[c.blendMode] || 'source-over';
      if (c.mask && c.mask.canvas && c.mask.canvas.width) { const mc = c.mask.canvas, md = X(mc).getImageData(0, 0, mc.width, mc.height), m = mk(psd.width, psd.height), mx = X(m); for (let i = 0; i < md.data.length; i += 4) { md.data[i + 3] = md.data[i]; } const t = mk(mc.width, mc.height); X(t).putImageData(md, 0, 0); if (c.mask.defaultColor) { mx.fillRect(0, 0, m.width, m.height); mx.clearRect(c.mask.left || 0, c.mask.top || 0, mc.width, mc.height); } mx.drawImage(t, c.mask.left || 0, c.mask.top || 0); l.mask = m; l.maskOn = !c.mask.disabled; }
      out.push(l); } };
    walk(psd.children, '', false);
    if (!out.length) { const l = AA.makeLayer('raster', 'Image'); if (psd.canvas) X(l.cels[0].cv).drawImage(psd.canvas, 0, 0); out.push(l); }
    AA.doc.layers = out.reverse(); AA.doc.bg = null; S.layer = AA.doc.layers[0].id; AA.dirty = false; AA.emit('doc'); AA.emit('saved'); AA.redraw(2);
  };
  let psdP = null;
  /* the Photoshop reader is big, so it is only loaded the first time it is needed */
  AA.needPsd = () => window.agPsd ? Promise.resolve() : (psdP || (psdP = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'vendor/ag-psd.js'; s.onload = res; s.onerror = () => { psdP = null; rej(new Error('The Photoshop file reader could not be loaded.')); }; document.head.append(s); })));
  AA.exportPsd = async function () {
    await AA.needPsd(); AA.commitTool(); const d = AA.doc, kids = [];
    if (d.bg) { const p = mk(d.w, d.h), c = X(p); c.fillStyle = d.bg; c.fillRect(0, 0, d.w, d.h); kids.push({ name: 'Paper', canvas: p }); }
    for (let i = d.layers.length - 1; i >= 0; i--) { const l = d.layers[i]; kids.push({ name: l.name, canvas: AA.layerImage(l, S.frame), opacity: l.opacity, hidden: !l.visible, clipping: !!(l.clip && i < d.layers.length - 1), blendMode: PSDB[l.blend] || 'normal' }); }
    const buf = agPsd.writePsd({ width: d.w, height: d.h, children: kids, canvas: frameCanvas(S.frame, 1) }, { generateThumbnail: false });
    if (await saveBlob(new Blob([buf], { type: 'image/vnd.adobe.photoshop' }), safe() + '.psd', 'Photoshop file', '.psd')) AA.toast('Photoshop file exported');
  };
  /* ---- brushes: Photoshop .abr packs and stamps made from artwork ---- */
  AA.importAbr = function (buf, fileName) {
    const abr = agPsd.readAbr(new Uint8Array(buf)), cat = (stem(fileName).slice(0, 26) || 'Imported') + ' (imported)', tipOf = {}; let n = 0, first = null; AA._noPersist = true;
    for (const sm of abr.samples) { const w = sm.bounds.w, hh = sm.bounds.h; if (!(w > 0 && hh > 0) || sm.alpha.length < w * hh) continue; const cv = mk(w, hh), c = X(cv), im = c.createImageData(w, hh); for (let i = 0; i < w * hh; i++) { im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = 255; im.data[i * 4 + 3] = sm.alpha[i]; } c.putImageData(im, 0, 0); AA.addTip('c:' + sm.id, cv); tipOf[sm.id] = 'c:' + sm.id; }
    for (const b of abr.brushes) {
      const sh = b.shape || {}, o = {}; if (sh.type === 'sampled') { if (!tipOf[sh.sampledData]) continue; o.tip = tipOf[sh.sampledData]; } else if (sh.type === 'computed') { o.tip = 'round'; o.hard = clamp(sh.hardness == null ? 1 : sh.hardness, 0, 1); } else continue;
      o.size = clamp(sh.size || 20, 1, 800); o.spacing = clamp(sh.spacingOn === false ? .1 : (sh.spacing || .25), .02, 3); o.angle = sh.angle || 0; o.round = clamp(sh.roundness == null ? 1 : sh.roundness, .04, 1);
      const sd = b.shapeDynamics; if (sd) { if (sd.sizeDynamics) { if (sd.sizeDynamics.control === 'pen pressure') o.minSize = clamp(sd.minimumDiameter || 0, 0, 1); o.sizeJit = clamp(sd.sizeDynamics.jitter || 0, 0, 1); } if (sd.angleDynamics) { o.angleJit = clamp(sd.angleDynamics.jitter || 0, 0, 1); if (/direction/.test(sd.angleDynamics.control)) o.angleMode = 'dir'; } }
      if (b.scatter) { o.scatter = clamp((b.scatter.scatterDynamics && b.scatter.scatterDynamics.jitter) || 0, 0, 3); o.count = clamp(Math.round(b.scatter.count || 1), 1, 8); }
      if (b.transfer) { if (b.transfer.flowDynamics && b.transfer.flowDynamics.control === 'pen pressure') o.minFlow = clamp(b.transfer.flowDynamics.minimum || 0, 0, 1); if (b.transfer.opacityDynamics) o.opJit = clamp(b.transfer.opacityDynamics.jitter || 0, 0, 1); }
      if (b.colorDynamics) { o.hueJit = clamp(b.colorDynamics.hue || 0, 0, 1); o.lumJit = clamp(b.colorDynamics.brightness || 0, 0, 1); }
      const nb = AA.saveCustomBrush(Object.assign({}, AA.BRUSH_DEF, o), (b.name || 'Brush ' + (n + 1)).slice(0, 40), cat); first = first || nb; n++;
    }
    AA._noPersist = false; if (!n) return AA.toast('No usable brushes were found in ' + fileName); AA.persistBrushes(); S.brushBy.brush = first.id; if (AA.setTool) AA.setTool('brush'); AA.emit('brush'); AA.toast(n + ' brushes added from ' + fileName);
  };
  AA.brushFromArt = async function () {
    const l = AA.active(); if (!l) return; const cv = AA.layerImage(l, S.frame); if (AA.sel) { const c = X(cv); c.globalCompositeOperation = 'destination-in'; c.drawImage(AA.sel, 0, 0); rst(c); }
    const b = AA.alphaBounds(cv); if (!b) return AA.toast('Draw the brush shape first, or select it, then try again.');
    const t = mk(b.w, b.h, true), c = X(t); c.drawImage(cv, -b.x, -b.y); const im = c.getImageData(0, 0, b.w, b.h), d = im.data; let opaque = true; for (let i = 3; i < d.length; i += 4) if (d[i] < 250) { opaque = false; break; }
    for (let i = 0; i < d.length; i += 4) { if (opaque) d[i + 3] = 255 - (.299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2]); d[i] = d[i + 1] = d[i + 2] = 255; } c.putImageData(im, 0, 0);
    const name = await AA.askText('Make a brush from my drawing', 'Give your new brush a name. It will be listed under My brushes.', 'My stamp', 'Make brush'); if (!name) return; const id = 'c:u' + Date.now(); AA.addTip(id, t);
    const nb = AA.saveCustomBrush(Object.assign({}, AA.BRUSH_DEF, { tip: id, size: clamp(Math.max(b.w, b.h), 4, 400), spacing: 1.05 }), name); S.brushBy.brush = nb.id; AA.setTool('brush'); AA.emit('brush'); AA.toast('Brush added to My brushes. Lower Spacing for a continuous stroke.');
  };
  /* ---- sound track ---- */
  let actx = null, asrc = null;
  AA.audioLoad = async function (dataUrl, name) {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const buf = await actx.decodeAudioData(await (await fetch(dataUrl)).arrayBuffer()); AA._abuf = buf;
    const ch = buf.getChannelData(0), per = Math.max(1, Math.floor(buf.sampleRate / 120)), pk = new Float32Array(Math.ceil(ch.length / per)); for (let i = 0; i < pk.length; i++) { let m = 0; for (let j = i * per, e = Math.min(ch.length, j + per); j < e; j += 4) { const v = Math.abs(ch[j]); if (v > m) m = v; } pk[i] = m; }
    AA._apeaks = pk; AA.doc.audio = { name, data: dataUrl, dur: buf.duration };
  };
  AA.audioImport = async function (file) { const url = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); }); AA.pushStruct(); await AA.audioLoad(url, file.name); const need = Math.ceil(AA._abuf.duration * AA.doc.fps); if (need > AA.doc.frames && await AA.confirmBox('Make the animation longer?', 'The sound is ' + need + ' frames long, but the animation has ' + AA.doc.frames + '. Make the animation long enough to fit the sound?', 'Make it longer')) AA.doc.frames = Math.min(5000, need); AA.emit('doc'); AA.emit('frame'); AA.toast('Sound added. It plays with the timeline.'); };
  AA.audioRemove = function () { if (!AA.doc.audio) return; AA.pushStruct(); AA.audioStop(); delete AA.doc.audio; AA.emit('doc'); };
  AA.audioStop = function () { if (asrc) { try { asrc.stop(); } catch (e) { } asrc = null; } };
  AA.audioPlay = function (frame, dest) { AA.audioStop(); if (!AA.doc.audio || !AA._abuf || !actx) return; const off = frame / AA.doc.fps; if (off >= AA._abuf.duration) return; try { actx.resume(); asrc = actx.createBufferSource(); asrc.buffer = AA._abuf; asrc.connect(dest || actx.destination); asrc.start(0, off); } catch (e) { } };
  AA.audioDest = () => actx && AA.doc.audio && AA._abuf ? actx.createMediaStreamDestination() : null;
  function frameCanvas(f, scale, transparent) {
    const d = AA.doc, cv = mk(d.w, d.h); AA.compose(X(cv), f, { cam: true, noLive: true, noBg: transparent }); rst(X(cv)); if (scale === 1) return cv;
    const o = mk(d.w * scale, d.h * scale), c = X(o); c.imageSmoothingQuality = 'high'; c.drawImage(cv, 0, 0, o.width, o.height); return o;
  }
  AA.frameCanvas = frameCanvas;
  AA.exportImage = async function (type, scale, transparent) {
    AA.commitTool(); const mime = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' }[type]; let cv = frameCanvas(S.frame, scale || 1, transparent && type !== 'jpg');
    if (type === 'jpg' && !AA.doc.bg) { const o = mk(cv.width, cv.height), c = X(o); c.fillStyle = '#fff'; c.fillRect(0, 0, o.width, o.height); c.drawImage(cv, 0, 0); cv = o; }
    if (await saveBlob(await toBlob(cv, mime, .95), safe() + '.' + type, type.toUpperCase() + ' image', '.' + type)) AA.toast('Image exported');
  };
  /* ---- GIF ---- */
  function palette(hist, max) {
    max = max || 256; const cols = []; for (let i = 0; i < 32768; i++) if (hist[i]) cols.push(i); let boxes = [cols];
    const info = b => { let r0 = 31, r1 = 0, g0 = 31, g1 = 0, b0 = 31, b1 = 0, n = 0; for (const c of b) { const r = c >> 10, g = (c >> 5) & 31, bl = c & 31; if (r < r0) r0 = r; if (r > r1) r1 = r; if (g < g0) g0 = g; if (g > g1) g1 = g; if (bl < b0) b0 = bl; if (bl > b1) b1 = bl; n += hist[c]; } return { dr: r1 - r0, dg: g1 - g0, db: b1 - b0, n }; };
    while (boxes.length < max) {
      let bi = -1, bs = -1, ax = 0; boxes.forEach((b, i) => { if (b.length < 2) return; const q = info(b), m = Math.max(q.dr, q.dg, q.db), sc = (m + 1) * Math.sqrt(q.n); if (sc > bs) { bs = sc; bi = i; ax = q.dr >= q.dg && q.dr >= q.db ? 10 : q.dg >= q.db ? 5 : 0; } });
      if (bi < 0) break; const b = boxes[bi]; b.sort((x, y) => ((x >> ax) & 31) - ((y >> ax) & 31)); let tot = 0; for (const c of b) tot += hist[c]; let acc = 0, k = 0; while (k < b.length - 1 && acc + hist[b[k]] < tot / 2) { acc += hist[b[k]]; k++; } k = Math.max(1, k); boxes.splice(bi, 1, b.slice(0, k), b.slice(k));
    }
    const pal = new Uint8Array(768), map = new Uint8Array(32768);
    boxes.forEach((b, i) => { let r = 0, g = 0, bl = 0, n = 0; for (const c of b) { const k = hist[c]; r += (c >> 10) * k; g += ((c >> 5) & 31) * k; bl += (c & 31) * k; n += k; map[c] = i; } n = n || 1; pal[i * 3] = r / n * 8.226; pal[i * 3 + 1] = g / n * 8.226; pal[i * 3 + 2] = bl / n * 8.226; });
    return { pal, map };
  }
  function lzw(idx) {
    const out = [], min = 8, clear = 256, eoi = 257; let cur = 0, bits = 0, size = 9, next = eoi + 1, dict = new Map();
    const emit = c => { cur |= c << bits; bits += size; while (bits >= 8) { out.push(cur & 255); cur >>>= 8; bits -= 8; } };
    emit(clear); let p = idx[0];
    for (let i = 1; i < idx.length; i++) { const c = idx[i], k = (p << 8) | c, v = dict.get(k); if (v !== undefined) p = v; else { emit(p); if (next === 4096) { emit(clear); next = eoi + 1; size = 9; dict = new Map(); } else { if (next >= (1 << size)) size++; dict.set(k, next++); } p = c; } }
    emit(p); emit(eoi); if (bits > 0) out.push(cur & 255); return out;
  }
  let crcT = null;
  function crc32(u) { if (!crcT) { crcT = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; crcT[n] = c >>> 0; } } let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = crcT[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(files) {
    const parts = [], cd = []; let off = 0; const enc = new TextEncoder();
    for (const f of files) {
      const name = enc.encode(f.name), crc = crc32(f.data), hd = new DataView(new ArrayBuffer(30)); hd.setUint32(0, 0x04034b50, true); hd.setUint16(4, 20, true); hd.setUint16(12, 0x21, true); hd.setUint32(14, crc, true); hd.setUint32(18, f.data.length, true); hd.setUint32(22, f.data.length, true); hd.setUint16(26, name.length, true);
      parts.push(new Uint8Array(hd.buffer), name, f.data);
      const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(14, 0x21, true); c.setUint32(16, crc, true); c.setUint32(20, f.data.length, true); c.setUint32(24, f.data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, off, true); cd.push(new Uint8Array(c.buffer), name); off += 30 + name.length + f.data.length;
    }
    let cs = 0; for (const p of cd) cs += p.length; const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...cd, new Uint8Array(e.buffer)], { type: 'application/zip' });
  }
  AA._io = { zip, crc32, palette, lzw, saveBlob: (...a) => saveBlob(...a), safe: () => safe(), toBlob: (...a) => toBlob(...a), frameCanvas };
  AA.exportAnim = async function (kind, scale, f0, f1, progress, bg) {
    AA.commitTool(); AA.play(false); const d = AA.doc; progress = progress || (() => { }); if (window.alikeNative && alikeNative.busy) alikeNative.busy(true); try { return await exportAnim2(kind, scale, f0, f1, progress, bg || 'paper'); } finally { if (window.alikeNative && alikeNative.busy) alikeNative.busy(false); }
  };
  async function exportAnim2(kind, scale, f0, f1, progress, bg) {
    const d = AA.doc; f0 = clamp(f0 | 0, 0, d.frames - 1); f1 = clamp(f1 | 0, f0, d.frames - 1); const n = f1 - f0 + 1; let blob, ext, desc;
    const fr = (f, alpha) => AA.flatImage({ bg, scale }, alpha, f);
    if (kind === 'gif' || kind === 'apng') { blob = await AA.encodeImage(kind === 'gif' ? 'gif' : 'png', kind === 'gif' ? 'gif' : 'png', { bg, scale, anim: true, f0, f1, progress }); ext = kind === 'gif' ? '.gif' : '.png'; desc = kind === 'gif' ? 'Animated GIF' : 'Animated PNG'; }
    else if (kind === 'zip') { const files = []; for (let f = f0; f <= f1; f++) { const b = await toBlob(fr(f, true), 'image/png'); files.push({ name: safe() + '_' + String(f).padStart(4, '0') + '.png', data: new Uint8Array(await b.arrayBuffer()) }); progress((f - f0 + 1) / n); } blob = zip(files); ext = '.zip'; desc = 'PNG sequence'; }
    else if (kind === 'sheet') { const cols = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols), first = fr(f0, true), w = first.width, hh = first.height, cv = mk(w * cols, hh * rows), c = X(cv); for (let f = f0; f <= f1; f++) { const i = f - f0; c.drawImage(f === f0 ? first : fr(f, true), (i % cols) * w, Math.floor(i / cols) * hh); progress((i + 1) / n); } blob = await toBlob(cv, 'image/png'); ext = '.png'; desc = 'Sprite sheet'; }
    else {
      const mp4 = kind === 'mp4', adest = AA.audioDest(), mime = adest ? (mp4 ? 'video/mp4' : 'video/webm') : mp4 ? 'video/mp4;codecs=avc1.42E01E' : (MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm'); if (!window.MediaRecorder || !MediaRecorder.isTypeSupported(mime)) throw new Error('This browser cannot record ' + (mp4 ? 'MP4. Try WebM instead.' : 'video.'));
      const w = Math.round(d.w * scale / 2) * 2, hh = Math.round(d.h * scale / 2) * 2, cv = mk(w, hh), c = X(cv); const stream = cv.captureStream(0), track = stream.getVideoTracks()[0]; if (adest) stream.addTrack(adest.stream.getAudioTracks()[0]); const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: Math.min(4e7, w * hh * d.fps * .22) }), chunks = [];
      rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); }; const done = new Promise(r => { rec.onstop = r; }); rec.start(); if (adest) AA.audioPlay(f0, adest);
      for (let f = f0; f <= f1; f++) { c.fillStyle = AA.bgColor(bg) || '#fff'; c.fillRect(0, 0, w, hh); c.drawImage(AA.flatImage({ bg: 'transparent', scale: 1 }, true, f), 0, 0, w, hh); if (track.requestFrame) track.requestFrame(); progress((f - f0 + 1) / n); await new Promise(r => setTimeout(r, 1000 / d.fps)); }
      await new Promise(r => setTimeout(r, 120)); AA.audioStop(); rec.stop(); await done; blob = new Blob(chunks, { type: mime.split(';')[0] }); ext = mp4 ? '.mp4' : '.webm'; desc = 'Video';
    }
    if (await saveBlob(blob, safe() + ext, desc, ext)) AA.toast('Animation exported');
  }
  /* ---- autosave (IndexedDB) ---- */
  function idb() { return new Promise((res, rej) => { const r = indexedDB.open('alike-arts', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
  AA.autosave = async function () { try { if (!AA.dirty || AA._cur || AA._home || document.hidden || Date.now() - (AA._lastInput || 0) < 2500 || AA.xf && AA.xf.kind !== 'layer' || S.playing) return; let n = 0; for (const l of AA.doc.layers) n += l.cels.length; if (n > 120) return; const json = AA.serialize(), db = await idb(); await new Promise((res, rej) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put({ json, time: Date.now(), name: AA.doc.name }, 'autosave'); t.oncomplete = res; t.onerror = () => rej(t.error); }); AA._autosaved = Date.now(); } catch (e) { } };
  AA.autosaveGet = async function () { try { const db = await idb(); return await new Promise(res => { const r = db.transaction('kv').objectStore('kv').get('autosave'); r.onsuccess = () => res(r.result || null); r.onerror = () => res(null); }); } catch (e) { return null; } };
  const kvPut = async (k, v) => { const db = await idb(); return new Promise((res, rej) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = res; t.onerror = () => rej(t.error); }); };
  const kvGet = async k => { const db = await idb(); return new Promise(res => { const r = db.transaction('kv').objectStore('kv').get(k); r.onsuccess = () => res(r.result || null); r.onerror = () => res(null); }); };
  AA.persistBrushes = async function () { if (AA._noPersist) return; try { const cu = AA.brushes.filter(b => b.custom), tips = {}; for (const b of cu) if (b.tip.startsWith('c:') && AA.customTips[b.tip] && !tips[b.tip]) tips[b.tip] = AA.customTips[b.tip].toDataURL('image/png'); await kvPut('brushes', { brushes: cu, tips }); } catch (e) { console.error(e); } };
  AA.loadBrushes = async function () { try { const r = await kvGet('brushes'); if (!r) return; for (const id in r.tips) { const img = new Image(); img.src = r.tips[id]; await img.decode(); const cv = mk(img.width, img.height); X(cv).drawImage(img, 0, 0); AA.addTip(id, cv); } for (const b of r.brushes) { if (AA.brushes.some(q => q.id === b.id)) continue; if (!AA.brushCats.includes(b.cat)) AA.brushCats.push(b.cat); AA.brushes.push(Object.assign({}, AA.BRUSH_DEF, b)); } AA.emit('brush'); } catch (e) { console.error(e); } };
  /* recovery copies wait for a pause in drawing so they never interrupt a stroke */
  let lastAuto = Date.now(); setInterval(() => { const m = AA.opt.autosaveMin; if (!m || Date.now() - lastAuto < m * 60000 - 500) return; if (Date.now() - (AA._lastInput || 0) < 2500 || AA._cur) return; lastAuto = Date.now(); AA.autosave(); }, 4000);
})();
