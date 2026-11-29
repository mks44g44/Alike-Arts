'use strict';
/* Alike Arts — image formats. Opens, saves and exports every common picture format, with a choice of
   background (the paper, see-through, white, black or any color) whenever a picture is written. */
(function () {
  const extOf = n => (n.match(/\.([^.]+)$/) || [, ''])[1].toLowerCase(), stem = n => n.replace(/\.[^.]+$/, '');
  const loadScript = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('A part of the program is missing: ' + src)); document.head.append(s); });
  let utifP = null; const needUtif = () => window.UTIF ? Promise.resolve() : (utifP || (utifP = loadScript('vendor/pako_inflate.min.js').then(() => loadScript('vendor/UTIF.js'))));
  const io = () => AA._io;
  const u8 = b => b instanceof Uint8Array ? b : new Uint8Array(b);
  const blobU8 = async b => new Uint8Array(await b.arrayBuffer());
  const zlib = async (data, raw) => blobU8(await new Response(new Blob([data]).stream().pipeThrough(new CompressionStream(raw ? 'deflate-raw' : 'deflate'))).blob());
  const unz = async (data, raw) => blobU8(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream(raw ? 'deflate-raw' : 'deflate'))).blob());
  const imgData = cv => X(cv).getImageData(0, 0, cv.width, cv.height);
  const fromRGBA = (rgba, w, hh) => { const cv = mk(w, hh), c = X(cv), im = c.createImageData(w, hh); im.data.set(rgba.subarray ? rgba.subarray(0, w * hh * 4) : rgba); c.putImageData(im, 0, 0); return cv; };

  /* ---------- the formats ---------- */
  /* alpha: can be see-through. layers: keeps layers. lossy: has a quality setting. read/write: what Alike Arts can do with it */
  const F = AA.IMG_FORMATS = [
    { id: 'png', name: 'PNG', ext: ['png', 'apng'], alpha: 1, read: 1, write: 1, anim: 1, desc: 'Sharp, lossless, can be see-through. Best for art and sharing.' },
    { id: 'jpg', name: 'JPEG', ext: ['jpg', 'jpeg', 'jpe', 'jfif'], alpha: 0, lossy: 1, read: 1, write: 1, desc: 'Small files for photos and the web. Cannot be see-through.' },
    { id: 'webp', name: 'WebP', ext: ['webp'], alpha: 1, lossy: 1, read: 1, write: 1, desc: 'Small files for the web, can be see-through.' },
    { id: 'avif', name: 'AVIF', ext: ['avif'], alpha: 1, lossy: 1, read: 1, write: 0, desc: 'Very small modern web pictures.' },
    { id: 'gif', name: 'GIF', ext: ['gif'], alpha: 1, read: 1, write: 1, anim: 1, desc: 'Up to 256 colors. Can be animated.' },
    { id: 'bmp', name: 'BMP (Windows bitmap)', ext: ['bmp', 'dib'], alpha: 1, read: 1, write: 1, desc: 'Plain uncompressed Windows picture.' },
    { id: 'tif', name: 'TIFF', ext: ['tif', 'tiff'], alpha: 1, read: 1, write: 1, desc: 'Lossless picture for printing and archives.' },
    { id: 'tga', name: 'TGA (Targa)', ext: ['tga', 'icb', 'vda', 'vst'], alpha: 1, read: 1, write: 1, desc: 'Used by games and 3D programs.' },
    { id: 'ico', name: 'ICO (Windows icon)', ext: ['ico', 'cur'], alpha: 1, read: 1, write: 1, desc: 'An icon with several sizes inside.' },
    { id: 'psd', name: 'Photoshop', ext: ['psd'], alpha: 1, layers: 1, read: 1, write: 1, desc: 'Keeps layers. Opens in Photoshop, Clip Studio Paint, Krita and more.' },
    { id: 'ora', name: 'OpenRaster', ext: ['ora'], alpha: 1, layers: 1, read: 1, write: 1, desc: 'Keeps layers. Opens in Krita, GIMP and MyPaint.' },
    { id: 'svg', name: 'SVG', ext: ['svg'], alpha: 1, layers: 1, read: 1, write: 1, desc: 'Vector lines stay sharp at any size; painted layers are kept as pictures.' },
    { id: 'pdf', name: 'PDF', ext: ['pdf'], alpha: 1, read: 0, write: 1, desc: 'A one-page document for printing or sending.' },
    { id: 'qoi', name: 'QOI', ext: ['qoi'], alpha: 1, read: 1, write: 1, desc: 'Fast lossless picture used by some game tools.' },
    { id: 'pnm', name: 'Netpbm (PPM, PGM, PBM, PAM)', ext: ['ppm', 'pgm', 'pbm', 'pam', 'pnm'], alpha: 1, read: 1, write: 1, desc: 'Simple pictures used by science and command-line tools. Only PAM can be see-through.' },
    { id: 'kra', name: 'Krita', ext: ['kra'], alpha: 1, read: 1, write: 0, desc: 'Opens the finished picture of a Krita file.' }
  ];
  const byExt = {}; for (const f of F) for (const e of f.ext) byExt[e] = f;
  AA.fmtFor = name => byExt[extOf(name)] || null;
  AA.READ_EXTS = F.filter(f => f.read).flatMap(f => f.ext);
  AA.WRITE_FORMATS = () => F.filter(f => f.write || (f.id === 'avif' && avifOK));
  let avifOK = false;
  (function () { try { const c = mk(2, 2); X(c).fillRect(0, 0, 1, 1); c.toBlob(b => { avifOK = !!b && b.type === 'image/avif'; if (avifOK) byExt.avif.write = 1; }, 'image/avif', .8); } catch (e) { } })();
  const alphaFor = (fmt, ext) => fmt.id === 'pnm' ? ext === 'pam' : !!fmt.alpha;

  /* ---------- zip reading (OpenRaster, Krita) ---------- */
  async function unzip(buf) {
    const b = u8(buf), dv = new DataView(b.buffer, b.byteOffset, b.byteLength), out = new Map(); let e = -1;
    for (let i = b.length - 22; i >= Math.max(0, b.length - 66000); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('The file is damaged or is not a zip package.');
    let p = dv.getUint32(e + 16, true); const n = dv.getUint16(e + 10, true), dec = new TextDecoder();
    for (let k = 0; k < n; k++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break; const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true), name = dec.decode(b.subarray(p + 46, p + 46 + nl));
      const ds = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true), raw = b.subarray(ds, ds + csize);
      out.set(name, () => method === 0 ? Promise.resolve(raw) : unz(raw, true)); p += 46 + nl + xl + cl;
    }
    return out;
  }
  const pngToCanvas = async data => { const bm = await createImageBitmap(new Blob([data], { type: 'image/png' })); const cv = mk(bm.width, bm.height); X(cv).drawImage(bm, 0, 0); bm.close && bm.close(); return cv; };

  /* ---------- readers: each gives { w, h, layers: [{ name, cv, x, y, opacity, visible, blend }], frames?: [{ cv, dur }] } ---------- */
  const one = (cv, name) => ({ w: cv.width, h: cv.height, layers: [{ name: name || 'Picture', cv }] });
  async function decodeAnimated(blob, type) {
    if (!window.ImageDecoder) return null;
    try { if (!(await ImageDecoder.isTypeSupported(type))) return null; } catch (e) { return null; }
    const dec = new ImageDecoder({ data: blob.stream(), type });
    try {
      await dec.tracks.ready; await dec.completed; const tr = dec.tracks.selectedTrack; if (!tr || !tr.animated || tr.frameCount < 2) return null;
      const frames = []; let bytes = 0;
      for (let i = 0; i < tr.frameCount; i++) { const r = await dec.decode({ frameIndex: i }), vf = r.image, cv = mk(vf.displayWidth, vf.displayHeight); X(cv).drawImage(vf, 0, 0); frames.push({ cv, dur: Math.max(10, (vf.duration || 100000) / 1000) }); vf.close(); bytes += cv.width * cv.height * 4; if (bytes > 1.6e9) { AA.toast('Only the first ' + frames.length + ' frames fit in memory.'); break; } }
      return frames;
    } finally { dec.close(); }
  }
  async function nativeImage(file, mime) {
    const blob = file.type ? file : new Blob([await file.arrayBuffer()], { type: mime });
    try { const fr = await decodeAnimated(blob, blob.type || mime); if (fr) return { w: fr[0].cv.width, h: fr[0].cv.height, frames: fr }; } catch (e) { console.warn(e); }
    const bm = await createImageBitmap(blob); const cv = mk(bm.width, bm.height); X(cv).drawImage(bm, 0, 0); bm.close && bm.close(); return one(cv);
  }
  function readTga(b) {
    const idl = b[0], cmt = b[1], it = b[2], cmFirst = b[3] | b[4] << 8, cmLen = b[5] | b[6] << 8, cmBits = b[7], w = b[12] | b[13] << 8, hh = b[14] | b[15] << 8, bpp = b[16], desc = b[17];
    if (!w || !hh || ![1, 2, 3, 9, 10, 11].includes(it)) throw new Error('This TGA file uses a kind Alike Arts cannot read.');
    let p = 18 + idl; const cm = []; const px16 = v => [((v >> 10) & 31) * 255 / 31, ((v >> 5) & 31) * 255 / 31, (v & 31) * 255 / 31, 255];
    const readPx = (bits, at) => bits === 8 ? [b[at], b[at], b[at], 255] : bits === 15 || bits === 16 ? px16(b[at] | b[at + 1] << 8) : bits === 24 ? [b[at + 2], b[at + 1], b[at], 255] : [b[at + 2], b[at + 1], b[at], b[at + 3]];
    if (cmt) { const eb = Math.ceil(cmBits / 8); for (let i = 0; i < cmLen; i++) cm[cmFirst + i] = readPx(cmBits === 15 ? 16 : cmBits, p + i * eb); p += cmLen * eb; }
    const n = w * hh, out = new Uint8ClampedArray(n * 4), Bp = Math.ceil(bpp / 8), rle = it > 8, mapped = (it & 7) === 1;
    const get = at => mapped ? (cm[Bp === 2 ? b[at] | b[at + 1] << 8 : b[at]] || [0, 0, 0, 255]) : readPx((it & 7) === 3 ? 8 : bpp, at);
    let i = 0;
    while (i < n && p < b.length) { if (rle) { const c = b[p++], cnt = (c & 127) + 1; if (c & 128) { const v = get(p); p += Bp; for (let k = 0; k < cnt && i < n; k++, i++) out.set(v, i * 4); } else for (let k = 0; k < cnt && i < n; k++, i++, p += Bp) out.set(get(p), i * 4); } else { out.set(get(p), i * 4); p += Bp; i++; } }
    if (bpp === 32 && !(desc & 15)) for (let k = 3; k < out.length; k += 4) out[k] = 255; else if (bpp === 32) { let any = false; for (let k = 3; k < out.length; k += 4) if (out[k]) { any = true; break; } if (!any) for (let k = 3; k < out.length; k += 4) out[k] = 255; }
    const top = desc & 32, right = desc & 16, fin = new Uint8ClampedArray(n * 4);
    for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const sy = top ? y : hh - 1 - y, sx = right ? w - 1 - x : x; fin.set(out.subarray((sy * w + sx) * 4, (sy * w + sx) * 4 + 4), (y * w + x) * 4); }
    return one(fromRGBA(fin, w, hh));
  }
  function readQoi(b) {
    const dv = new DataView(b.buffer, b.byteOffset, b.byteLength); if (dv.getUint32(0) !== 0x716f6966) throw new Error('This is not a QOI picture.');
    const w = dv.getUint32(4), hh = dv.getUint32(8), n = w * hh, out = new Uint8ClampedArray(n * 4), idx = new Uint8Array(256); let p = 14, r = 0, g = 0, bl = 0, a = 255, run = 0;
    for (let i = 0; i < n; i++) {
      if (run) run--; else { const c = b[p++];
        if (c === 0xfe) { r = b[p++]; g = b[p++]; bl = b[p++]; } else if (c === 0xff) { r = b[p++]; g = b[p++]; bl = b[p++]; a = b[p++]; }
        else if ((c & 0xc0) === 0) { const k = (c & 63) * 4; r = idx[k]; g = idx[k + 1]; bl = idx[k + 2]; a = idx[k + 3]; }
        else if ((c & 0xc0) === 0x40) { r = (r + ((c >> 4) & 3) - 2) & 255; g = (g + ((c >> 2) & 3) - 2) & 255; bl = (bl + (c & 3) - 2) & 255; }
        else if ((c & 0xc0) === 0x80) { const c2 = b[p++], dg = (c & 63) - 32; r = (r + dg - 8 + ((c2 >> 4) & 15)) & 255; g = (g + dg) & 255; bl = (bl + dg - 8 + (c2 & 15)) & 255; }
        else run = c & 63;
        const k = ((r * 3 + g * 5 + bl * 7 + a * 11) % 64) * 4; idx[k] = r; idx[k + 1] = g; idx[k + 2] = bl; idx[k + 3] = a; }
      out[i * 4] = r; out[i * 4 + 1] = g; out[i * 4 + 2] = bl; out[i * 4 + 3] = a;
    }
    return one(fromRGBA(out, w, hh));
  }
  function readPnm(b) {
    let p = 0; const tok = () => { while (p < b.length) { const c = b[p]; if (c === 35) { while (p < b.length && b[p] !== 10) p++; } else if (c <= 32) p++; else break; } let s = ''; while (p < b.length && b[p] > 32) s += String.fromCharCode(b[p++]); return s; };
    const mag = tok(), out = []; let w, hh, max = 1, ch = 3, kind = mag;
    if (mag === 'P7') { const hd = {}; for (;;) { const t = tok(); if (t === 'ENDHDR' || !t) break; hd[t] = tok(); } w = +hd.WIDTH; hh = +hd.HEIGHT; max = +hd.MAXVAL || 255; ch = +hd.DEPTH || 3; }
    else { w = +tok(); hh = +tok(); if (mag !== 'P1' && mag !== 'P4') max = +tok(); ch = mag === 'P3' || mag === 'P6' ? 3 : 1; }
    if (!(w > 0 && hh > 0)) throw new Error('This Netpbm picture is damaged.'); p++;
    const n = w * hh, o = new Uint8ClampedArray(n * 4), two = max > 255, sc = 255 / max;
    if (mag === 'P4') { const row = Math.ceil(w / 8); for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const v = (b[p + y * row + (x >> 3)] >> (7 - (x & 7))) & 1 ? 0 : 255, k = (y * w + x) * 4; o[k] = o[k + 1] = o[k + 2] = v; o[k + 3] = 255; } }
    else if (mag === 'P1' || mag === 'P2' || mag === 'P3') { for (let i = 0; i < n; i++) { const k = i * 4; if (mag === 'P1') { let t; do { t = b[p++]; } while (t !== 48 && t !== 49 && p < b.length); o[k] = o[k + 1] = o[k + 2] = t === 49 ? 0 : 255; } else if (ch === 1) { o[k] = o[k + 1] = o[k + 2] = +tok() * sc; } else { o[k] = +tok() * sc; o[k + 1] = +tok() * sc; o[k + 2] = +tok() * sc; } o[k + 3] = 255; } }
    else { const rd = () => { const v = two ? b[p] << 8 | b[p + 1] : b[p]; p += two ? 2 : 1; return v * sc; }; for (let i = 0; i < n; i++) { const k = i * 4; if (ch >= 3) { o[k] = rd(); o[k + 1] = rd(); o[k + 2] = rd(); o[k + 3] = ch === 4 ? rd() : 255; } else { const v = rd(); o[k] = o[k + 1] = o[k + 2] = (mag === 'P7' && max === 1) ? (v ? 0 : 255) : v; o[k + 3] = ch === 2 ? rd() : 255; } } }
    return one(fromRGBA(o, w, hh));
  }
  async function readTiff(buf) {
    await needUtif(); const ifds = UTIF.decode(buf).filter(d => d.t256 && d.t257 && !(d.t254 && d.t254[0] & 1)); if (!ifds.length) throw new Error('No pictures were found in this TIFF.');
    const layers = []; for (let i = 0; i < ifds.length; i++) { const d = ifds[i]; UTIF.decodeImage(buf, d, ifds); const rgba = UTIF.toRGBA8(d); layers.push({ name: ifds.length > 1 ? 'Page ' + (i + 1) : 'Picture', cv: fromRGBA(rgba, d.width, d.height), visible: i === 0 }); }
    return { w: Math.max(...layers.map(l => l.cv.width)), h: Math.max(...layers.map(l => l.cv.height)), layers };
  }
  async function readSvg(file) {
    const txt = await file.text(), doc = new DOMParser().parseFromString(txt, 'image/svg+xml'), svg = doc.documentElement; if (!svg || svg.nodeName.toLowerCase() !== 'svg') throw new Error('This SVG file is damaged.');
    const num = v => { const m = /^\s*([\d.]+)\s*(px)?\s*$/.exec(v || ''); return m ? +m[1] : 0; }, vb = (svg.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
    let w = num(svg.getAttribute('width')), hh = num(svg.getAttribute('height')); if (!(w && hh) && vb.length === 4 && vb[2] > 0) { const k = w ? w / vb[2] : hh ? hh / vb[3] : 1; w = vb[2] * k; hh = vb[3] * k; } if (!(w && hh)) { w = w || 1024; hh = hh || 1024; }
    const sized = num(svg.getAttribute('width')) && num(svg.getAttribute('height')), k = sized ? 1 : Math.max(1, 1024 / Math.max(w, hh)), lim = Math.min(1, 8192 / Math.max(w * k, hh * k)); w = Math.max(1, Math.round(w * k * lim)); hh = Math.max(1, Math.round(hh * k * lim));
    const ow = num(svg.getAttribute('width')), oh = num(svg.getAttribute('height')); if (!svg.getAttribute('viewBox') && ow && oh) svg.setAttribute('viewBox', '0 0 ' + ow + ' ' + oh); svg.setAttribute('width', w); svg.setAttribute('height', hh);
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' }));
    try { const im = new Image(); im.src = url; await im.decode(); const cv = mk(w, hh); X(cv).drawImage(im, 0, 0, w, hh); return one(cv, 'Drawing'); } finally { URL.revokeObjectURL(url); }
  }
  const ORA_OPS = { 'svg:src-over': 'source-over', 'svg:multiply': 'multiply', 'svg:screen': 'screen', 'svg:overlay': 'overlay', 'svg:darken': 'darken', 'svg:lighten': 'lighten', 'svg:color-dodge': 'color-dodge', 'svg:color-burn': 'color-burn', 'svg:hard-light': 'hard-light', 'svg:soft-light': 'soft-light', 'svg:plus': 'lighter', 'svg:difference': 'difference', 'svg:exclusion': 'exclusion', 'svg:hue': 'hue', 'svg:saturation': 'saturation', 'svg:color': 'color', 'svg:luminosity': 'luminosity' };
  async function readOra(buf) {
    const z = await unzip(buf), st = z.get('stack.xml'); if (!st) throw new Error('This OpenRaster file has no layer list.');
    const xml = new DOMParser().parseFromString(new TextDecoder().decode(await st()), 'application/xml'), im = xml.querySelector('image'), w = +im.getAttribute('w'), hh = +im.getAttribute('h'), layers = [];
    const walk = (node, hidden, pre) => { for (const el of node.children) { const vis = (el.getAttribute('visibility') || 'visible') !== 'hidden'; if (el.nodeName === 'stack') walk(el, hidden || !vis, pre + (el.getAttribute('name') ? el.getAttribute('name') + ' / ' : '')); else if (el.nodeName === 'layer') layers.push({ el, name: (pre + (el.getAttribute('name') || 'Layer')).slice(0, 60), visible: vis && !hidden }); } };
    walk(xml.querySelector('image > stack') || im, false, '');
    const out = [];
    for (const L of layers) { const src = L.el.getAttribute('src'), get = z.get(src); if (!get || !/\.png$/i.test(src)) continue; const part = await pngToCanvas(await get()), cv = mk(w, hh); X(cv).drawImage(part, +L.el.getAttribute('x') || 0, +L.el.getAttribute('y') || 0); out.push({ name: L.name, cv, opacity: L.el.hasAttribute('opacity') ? +L.el.getAttribute('opacity') : 1, visible: L.visible, blend: ORA_OPS[L.el.getAttribute('composite-op')] || 'source-over' }); }
    if (!out.length) { const m = z.get('mergedimage.png'); if (m) return one(await pngToCanvas(await m())); throw new Error('No layers were found in this OpenRaster file.'); }
    return { w, h: hh, layers: out };
  }
  async function readKra(buf) { const z = await unzip(buf), m = z.get('mergedimage.png'); if (!m) throw new Error('This Krita file has no finished picture inside. In Krita, save it again with "Save as" to include one.'); const r = one(await pngToCanvas(await m()), 'Krita picture'); r.note = 'Krita layers are joined into one picture. To keep them, save from Krita as OpenRaster (.ora) or Photoshop (.psd).'; return r; }
  AA.readImage = async function (file) {
    const fmt = AA.fmtFor(file.name), id = fmt ? fmt.id : (file.type.startsWith('image/') ? 'native' : null);
    if (id === 'tga') return readTga(u8(await file.arrayBuffer()));
    if (id === 'qoi') return readQoi(u8(await file.arrayBuffer()));
    if (id === 'pnm') return readPnm(u8(await file.arrayBuffer()));
    if (id === 'tif') return readTiff(await file.arrayBuffer());
    if (id === 'svg' || file.type === 'image/svg+xml') return readSvg(file);
    if (id === 'ora') return readOra(await file.arrayBuffer());
    if (id === 'kra') return readKra(await file.arrayBuffer());
    if (id === 'psd') { await AA.needPsd(); const psd = agPsd.readPsd(await file.arrayBuffer(), { skipLayerImageData: true, skipThumbnail: true }); if (!psd.canvas) throw new Error('This Photoshop file has no finished picture inside.'); return one(psd.canvas); }
    const mime = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif', gif: 'image/gif', bmp: 'image/bmp', ico: extOf(file.name) === 'cur' ? 'image/x-icon' : 'image/x-icon' }[id] || file.type;
    try { return await nativeImage(file, mime); } catch (e) { throw new Error('This picture could not be read. It may be damaged, or saved in a kind Alike Arts does not know.'); }
  };
  /* turn what was read into a drawing */
  AA.imageToDoc = function (r, name) {
    if (r.frames) {
      const fr = r.frames, w = fr[0].cv.width, hh = fr[0].cv.height, avg = fr.reduce((s, f) => s + f.dur, 0) / fr.length, fps = clamp(Math.round(1000 / avg), 1, 60);
      AA.newDoc({ w, h: hh, name, bg: null, fps, frames: fr.length }); const l = AA.active(); l.name = 'Animation'; l.cels = fr.map((f, i) => ({ f: i, cv: f.cv })); AA.setWorkspace('animate'); AA.emit('doc'); AA.toast('Opened ' + fr.length + ' frames at ' + fps + ' frames per second'); AA.redraw(2); return;
    }
    AA.newDoc({ w: r.w, h: r.h, name, bg: null }); const L = [];
    for (const q of r.layers) { const l = AA.makeLayer('raster', q.name); const c = X(l.cels[0].cv); c.drawImage(q.cv, q.x || 0, q.y || 0); if (q.opacity != null) l.opacity = q.opacity; if (q.visible === false) l.visible = false; if (q.blend) l.blend = q.blend; L.push(l); }
    AA.doc.layers = L; S.layer = AA.doc.layers[0].id; AA.emit('doc'); AA.redraw(2); if (r.note) AA.toast(r.note);
  };

  /* ---------- the finished picture, on the chosen background ---------- */
  AA.bgColor = bg => bg === 'transparent' ? null : bg === 'paper' || !bg ? (AA.doc.bg || null) : bg;
  function flat(o, alphaOK, f) {
    const d = AA.doc, sc = o.scale || 1, w = Math.max(1, Math.round(d.w * sc)), hh = Math.max(1, Math.round(d.h * sc)), cv = mk(d.w, d.h);
    AA.compose(X(cv), f == null ? S.frame : f, { cam: true, noLive: true, noBg: true }); rst(X(cv));
    let bg = AA.bgColor(o.bg); if (!alphaOK && !bg) bg = '#ffffff';
    const out = mk(w, hh), c = X(out); if (bg) { c.fillStyle = bg; c.fillRect(0, 0, w, hh); }
    const sharp = sc >= 2 && Math.abs(sc - Math.round(sc)) < 1e-6; c.imageSmoothingEnabled = !sharp; c.imageSmoothingQuality = 'high'; c.drawImage(cv, 0, 0, w, hh); return out;
  }
  AA.flatImage = flat;
  const layerCanvas = (l, sc) => { const cv = AA.layerImage(l, S.frame); if (sc === 1) return cv; const o = mk(Math.round(cv.width * sc), Math.round(cv.height * sc)), c = X(o); c.imageSmoothingQuality = 'high'; c.drawImage(cv, 0, 0, o.width, o.height); return o; };

  /* ---------- writers ---------- */
  function gifFrame(px, w, hh, pal, map, tIdx) { const idx = new Uint8Array(w * hh); for (let i = 0, j = 0; i < px.length; i += 4, j++) idx[j] = tIdx >= 0 && px[i + 3] < 128 ? tIdx : map[(px[i] >> 3) << 10 | (px[i + 1] >> 3) << 5 | px[i + 2] >> 3]; const z = io().lzw(idx), blocks = []; for (let i = 0; i < z.length; i += 255) { const n = Math.min(255, z.length - i); blocks.push(n); for (let k = 0; k < n; k++) blocks.push(z[i + k]); } return blocks; }
  /* GIF for one picture or many frames; see-through pixels get their own palette slot */
  AA.encodeGif = async function (get, n, w, hh, delayMs, progress) {
    const hist = new Uint32Array(32768); let anyT = false; const pause = () => new Promise(r => setTimeout(r));
    for (let k = 0; k < n; k++) { const px = await get(k); for (let i = 0; i < px.length; i += 4) { if (px[i + 3] < 128) anyT = true; else hist[(px[i] >> 3) << 10 | (px[i + 1] >> 3) << 5 | px[i + 2] >> 3]++; } if (progress) { progress((k + 1) / n * .4); await pause(); } }
    const { pal, map } = io().palette(hist, anyT ? 255 : 256), u16 = v => [v & 255, v >> 8], tIdx = anyT ? 255 : -1, delay = Math.max(2, Math.round(delayMs / 10)), parts = [];
    parts.push(new Uint8Array([71, 73, 70, 56, 57, 97, ...u16(w), ...u16(hh), 0xF7, anyT ? 255 : 0, 0]), pal);
    if (n > 1) parts.push(new Uint8Array([0x21, 0xFF, 11, 78, 69, 84, 83, 67, 65, 80, 69, 50, 46, 48, 3, 1, 0, 0, 0]));
    for (let k = 0; k < n; k++) { const px = n === 1 && get._last ? get._last : await get(k); parts.push(new Uint8Array([0x21, 0xF9, 4, (anyT ? 2 << 2 : 1 << 2) | (anyT ? 1 : 0), ...u16(n > 1 ? delay : 0), anyT ? 255 : 0, 0, 0x2C, 0, 0, 0, 0, ...u16(w), ...u16(hh), 0, 8]), new Uint8Array(gifFrame(px, w, hh, pal, map, tIdx)), new Uint8Array([0])); if (progress) { progress(.4 + (k + 1) / n * .6); await pause(); } }
    parts.push(new Uint8Array([0x3B])); return new Blob(parts, { type: 'image/gif' });
  };
  /* animated PNG: every frame whole, rows filtered for smaller files */
  AA.encodeApng = async function (get, n, w, hh, fps, progress) {
    const crc = io().crc32, parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])], chunk = (type, data) => { const t = new TextEncoder().encode(type), b = new Uint8Array(12 + data.length), dv = new DataView(b.buffer); dv.setUint32(0, data.length); b.set(t, 4); b.set(data, 8); const c = new Uint8Array(4 + data.length); c.set(t); c.set(data, 4); dv.setUint32(8 + data.length, crc(c)); parts.push(b); };
    const be = (...v) => { const b = new Uint8Array(v.length * 4), dv = new DataView(b.buffer); v.forEach((x, i) => dv.setUint32(i * 4, x)); return b; };
    const ihdr = new Uint8Array(13), dv = new DataView(ihdr.buffer); dv.setUint32(0, w); dv.setUint32(4, hh); ihdr.set([8, 6, 0, 0, 0], 8); chunk('IHDR', ihdr);
    if (n > 1) chunk('acTL', be(n, 0));
    let seq = 0;
    for (let k = 0; k < n; k++) {
      const px = await get(k), row = w * 4, raw = new Uint8Array((row + 1) * hh);
      for (let y = 0; y < hh; y++) { const o = y * (row + 1), s = y * row; raw[o] = 1; for (let x = 0; x < row; x++) raw[o + 1 + x] = (px[s + x] - (x >= 4 ? px[s + x - 4] : 0)) & 255; }
      const z = await zlib(raw);
      if (n > 1) { const fc = new Uint8Array(26), d2 = new DataView(fc.buffer); d2.setUint32(0, seq++); d2.setUint32(4, w); d2.setUint32(8, hh); d2.setUint32(12, 0); d2.setUint32(16, 0); d2.setUint16(20, 1); d2.setUint16(22, fps); fc[24] = 0; fc[25] = 0; chunk('fcTL', fc); }
      if (k === 0) chunk('IDAT', z); else { const fd = new Uint8Array(4 + z.length); new DataView(fd.buffer).setUint32(0, seq++); fd.set(z, 4); chunk('fdAT', fd); }
      if (progress) { progress((k + 1) / n); await new Promise(r => setTimeout(r)); }
    }
    chunk('IEND', new Uint8Array(0)); return new Blob(parts, { type: 'image/png' });
  };
  function bmp(im, alpha) {
    const w = im.width, hh = im.height, d = im.data, bpp = alpha ? 32 : 24, row = alpha ? w * 4 : (w * 3 + 3) & ~3, hdr = alpha ? 108 : 40, off = 14 + hdr, out = new Uint8Array(off + row * hh), dv = new DataView(out.buffer);
    out[0] = 66; out[1] = 77; dv.setUint32(2, out.length, true); dv.setUint32(10, off, true); dv.setUint32(14, hdr, true); dv.setInt32(18, w, true); dv.setInt32(22, hh, true); dv.setUint16(26, 1, true); dv.setUint16(28, bpp, true); dv.setUint32(30, alpha ? 3 : 0, true); dv.setUint32(34, row * hh, true); dv.setUint32(38, 2835, true); dv.setUint32(42, 2835, true);
    if (alpha) { dv.setUint32(54, 0x00FF0000, true); dv.setUint32(58, 0x0000FF00, true); dv.setUint32(62, 0x000000FF, true); dv.setUint32(66, 0xFF000000, true); dv.setUint32(70, 0x73524742, true); }
    for (let y = 0; y < hh; y++) { let o = off + (hh - 1 - y) * row; for (let x = 0; x < w; x++) { const s = (y * w + x) * 4; out[o++] = d[s + 2]; out[o++] = d[s + 1]; out[o++] = d[s]; if (alpha) out[o++] = d[s + 3]; } }
    return out;
  }
  function tga(im, alpha) {
    const w = im.width, hh = im.height, d = im.data, B = alpha ? 4 : 3, out = new Uint8Array(18 + w * hh * B + 26); out[2] = 2; out[12] = w & 255; out[13] = w >> 8; out[14] = hh & 255; out[15] = hh >> 8; out[16] = B * 8; out[17] = 0x20 | (alpha ? 8 : 0);
    let o = 18; for (let i = 0; i < w * hh; i++) { const s = i * 4; out[o++] = d[s + 2]; out[o++] = d[s + 1]; out[o++] = d[s]; if (alpha) out[o++] = d[s + 3]; }
    out.set(new TextEncoder().encode('TRUEVISION-XFILE.\0'), o + 8); return out;
  }
  function qoi(im) {
    const w = im.width, hh = im.height, d = im.data, out = new Uint8Array(14 + w * hh * 5 + 8), dv = new DataView(out.buffer), idx = new Uint8Array(256); dv.setUint32(0, 0x716f6966); dv.setUint32(4, w); dv.setUint32(8, hh); out[12] = 4; out[13] = 0;
    let p = 14, pr = 0, pg = 0, pb = 0, pa = 255, run = 0; const n = w * hh;
    for (let i = 0; i < n; i++) {
      const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], a = d[i * 4 + 3];
      if (r === pr && g === pg && b === pb && a === pa) { run++; if (run === 62 || i === n - 1) { out[p++] = 0xc0 | (run - 1); run = 0; } continue; }
      if (run) { out[p++] = 0xc0 | (run - 1); run = 0; }
      const k = ((r * 3 + g * 5 + b * 7 + a * 11) % 64);
      if (idx[k * 4] === r && idx[k * 4 + 1] === g && idx[k * 4 + 2] === b && idx[k * 4 + 3] === a) out[p++] = k;
      else { idx[k * 4] = r; idx[k * 4 + 1] = g; idx[k * 4 + 2] = b; idx[k * 4 + 3] = a;
        if (a === pa) { const vr = ((r - pr + 384) & 255) - 128, vg = ((g - pg + 384) & 255) - 128, vb = ((b - pb + 384) & 255) - 128, vgr = vr - vg, vgb = vb - vg;
          if (vr > -3 && vr < 2 && vg > -3 && vg < 2 && vb > -3 && vb < 2) out[p++] = 0x40 | (vr + 2) << 4 | (vg + 2) << 2 | (vb + 2);
          else if (vgr > -9 && vgr < 8 && vg > -33 && vg < 32 && vgb > -9 && vgb < 8) { out[p++] = 0x80 | (vg + 32); out[p++] = (vgr + 8) << 4 | (vgb + 8); }
          else { out[p++] = 0xfe; out[p++] = r; out[p++] = g; out[p++] = b; } }
        else { out[p++] = 0xff; out[p++] = r; out[p++] = g; out[p++] = b; out[p++] = a; } }
      pr = r; pg = g; pb = b; pa = a;
    }
    out.set([0, 0, 0, 0, 0, 0, 0, 1], p); return out.slice(0, p + 8);
  }
  function pnm(im, ext) {
    const w = im.width, hh = im.height, d = im.data, n = w * hh, enc = s => new TextEncoder().encode(s); let head, body;
    if (ext === 'pam') { head = enc(`P7\nWIDTH ${w}\nHEIGHT ${hh}\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n`); body = new Uint8Array(d.buffer.slice(0)); }
    else if (ext === 'pgm') { head = enc(`P5\n${w} ${hh}\n255\n`); body = new Uint8Array(n); for (let i = 0; i < n; i++) body[i] = Math.round(.299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2]); }
    else if (ext === 'pbm') { head = enc(`P4\n${w} ${hh}\n`); const row = Math.ceil(w / 8); body = new Uint8Array(row * hh); for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (.299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2] < 128) body[y * row + (x >> 3)] |= 128 >> (x & 7); } }
    else { head = enc(`P6\n${w} ${hh}\n255\n`); body = new Uint8Array(n * 3); for (let i = 0; i < n; i++) { body[i * 3] = d[i * 4]; body[i * 3 + 1] = d[i * 4 + 1]; body[i * 3 + 2] = d[i * 4 + 2]; } }
    const out = new Uint8Array(head.length + body.length); out.set(head); out.set(body, head.length); return out;
  }
  async function ico(cv, sizes) {
    const imgs = []; for (const s of sizes) { const c = mk(s, s), x = X(c), k = Math.min(s / cv.width, s / cv.height), w = Math.max(1, Math.round(cv.width * k)), hh = Math.max(1, Math.round(cv.height * k)); x.imageSmoothingQuality = 'high'; x.drawImage(cv, Math.floor((s - w) / 2), Math.floor((s - hh) / 2), w, hh); imgs.push({ s, data: await blobU8(await io().toBlob(c, 'image/png')) }); }
    const head = new Uint8Array(6 + 16 * imgs.length), dv = new DataView(head.buffer); dv.setUint16(2, 1, true); dv.setUint16(4, imgs.length, true); let off = head.length;
    imgs.forEach((m, i) => { const o = 6 + i * 16; head[o] = m.s >= 256 ? 0 : m.s; head[o + 1] = m.s >= 256 ? 0 : m.s; dv.setUint16(o + 4, 1, true); dv.setUint16(o + 6, 32, true); dv.setUint32(o + 8, m.data.length, true); dv.setUint32(o + 12, off, true); off += m.data.length; });
    return new Blob([head, ...imgs.map(m => m.data)], { type: 'image/x-icon' });
  }
  async function pdf(cv, alpha) {
    const w = cv.width, hh = cv.height, d = imgData(cv).data, rgb = new Uint8Array(w * hh * 3), a = alpha ? new Uint8Array(w * hh) : null; let anyA = false;
    for (let i = 0; i < w * hh; i++) { rgb[i * 3] = d[i * 4]; rgb[i * 3 + 1] = d[i * 4 + 1]; rgb[i * 3 + 2] = d[i * 4 + 2]; if (a) { a[i] = d[i * 4 + 3]; if (a[i] < 255) anyA = true; } }
    const zr = await zlib(rgb), za = anyA ? await zlib(a) : null, pw = +(w * .75).toFixed(2), ph = +(hh * .75).toFixed(2), enc = s => new TextEncoder().encode(s), parts = [], offs = []; let pos = 0;
    const add = b => { parts.push(b); pos += b.length; }, obj = (n, head, stream) => { offs[n] = pos; add(enc(n + ' 0 obj\n' + head + (stream ? '\nstream\n' : '\nendobj\n'))); if (stream) { add(stream); add(enc('\nendstream\nendobj\n')); } };
    const content = enc(`q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`);
    add(enc('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'));
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>'); obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
    obj(4, `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${hh} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /Length ${zr.length}${za ? ' /SMask 6 0 R' : ''} >>`, zr);
    obj(5, `<< /Length ${content.length} >>`, content);
    if (za) obj(6, `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${hh} /ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /FlateDecode /Length ${za.length} >>`, za);
    const n = za ? 7 : 6, xref = pos; let x = 'xref\n0 ' + n + '\n0000000000 65535 f \n'; for (let i = 1; i < n; i++) x += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
    add(enc(x + `trailer\n<< /Size ${n} /Root 1 0 R /Info << /Producer (Alike Arts ${AA.version}) >> >>\nstartxref\n${xref}\n%%EOF\n`));
    return new Blob(parts, { type: 'application/pdf' });
  }
  const PSDB = { 'source-over': 'normal', multiply: 'multiply', screen: 'screen', overlay: 'overlay', darken: 'darken', lighten: 'lighten', 'color-dodge': 'color dodge', 'color-burn': 'color burn', 'hard-light': 'hard light', 'soft-light': 'soft light', lighter: 'linear dodge', difference: 'difference', exclusion: 'exclusion', hue: 'hue', saturation: 'saturation', color: 'color', luminosity: 'luminosity' };
  async function psd(o) {
    await AA.needPsd(); const d = AA.doc, sc = o.scale || 1, w = Math.round(d.w * sc), hh = Math.round(d.h * sc), kids = [], bg = AA.bgColor(o.bg);
    if (bg) { const p = mk(w, hh), c = X(p); c.fillStyle = bg; c.fillRect(0, 0, w, hh); kids.push({ name: 'Background', canvas: p }); }
    for (let i = d.layers.length - 1; i >= 0; i--) { const l = d.layers[i]; kids.push({ name: l.name, canvas: layerCanvas(l, sc), opacity: l.opacity, hidden: !l.visible, clipping: !!(l.clip && i < d.layers.length - 1), blendMode: PSDB[l.blend] || 'normal' }); }
    return new Blob([agPsd.writePsd({ width: w, height: hh, children: kids, canvas: flat(o, true) }, { generateThumbnail: false })], { type: 'image/vnd.adobe.photoshop' });
  }
  const OPS_ORA = {}; for (const k in ORA_OPS) OPS_ORA[ORA_OPS[k]] = k;
  async function ora(o) {
    const d = AA.doc, sc = o.scale || 1, w = Math.round(d.w * sc), hh = Math.round(d.h * sc), files = [{ name: 'mimetype', data: new TextEncoder().encode('image/openraster') }], esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); let xml = '';
    for (let i = 0; i < d.layers.length; i++) { const l = d.layers[i], src = 'data/layer' + i + '.png'; files.push({ name: src, data: await blobU8(await io().toBlob(layerCanvas(l, sc), 'image/png')) }); xml += `  <layer name="${esc(l.name)}" src="${src}" x="0" y="0" opacity="${l.opacity.toFixed(3)}" visibility="${l.visible ? 'visible' : 'hidden'}" composite-op="${OPS_ORA[l.blend] || 'svg:src-over'}"/>\n`; }
    const bg = AA.bgColor(o.bg); if (bg) { const p = mk(w, hh), c = X(p); c.fillStyle = bg; c.fillRect(0, 0, w, hh); files.push({ name: 'data/background.png', data: await blobU8(await io().toBlob(p, 'image/png')) }); xml += `  <layer name="Background" src="data/background.png" x="0" y="0" opacity="1.000" visibility="visible"/>\n`; }
    files.splice(1, 0, { name: 'stack.xml', data: new TextEncoder().encode(`<?xml version="1.0" encoding="UTF-8"?>\n<image version="0.0.5" w="${w}" h="${hh}" xres="72" yres="72">\n <stack>\n${xml} </stack>\n</image>\n`) });
    const merged = flat(o, true), k = Math.min(1, 256 / Math.max(w, hh)), th = mk(Math.max(1, Math.round(w * k)), Math.max(1, Math.round(hh * k))); X(th).drawImage(merged, 0, 0, th.width, th.height);
    files.push({ name: 'mergedimage.png', data: await blobU8(await io().toBlob(merged, 'image/png')) }, { name: 'Thumbnails/thumbnail.png', data: await blobU8(await io().toBlob(th, 'image/png')) });
    return new Blob([io().zip(files)], { type: 'image/openraster' });
  }
  async function svg(o) {
    const d = AA.doc, f = S.frame, sc = o.scale || 1, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), mat = m => `matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].map(v => +v.toFixed(5)).join(' ')})`;
    const n2 = v => +v.toFixed(2), out = [`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(d.w * sc)}" height="${Math.round(d.h * sc)}" viewBox="0 0 ${d.w} ${d.h}">`, `<title>${esc(d.name || 'Untitled')}</title>`, '<desc>Made with Alike Arts</desc>'];
    const bg = AA.bgColor(o.bg); if (bg) out.push(`<rect width="${d.w}" height="${d.h}" fill="${bg}"/>`);
    const cam = AA.camM(f); out.push(cam.isIdentity ? '<g>' : `<g transform="${mat(cam)}">`);
    for (let i = d.layers.length - 1; i >= 0; i--) {
      const l = d.layers[i]; if (!l.visible) continue; const op = l.opacity * AA.evalCh(l.ch.op, f, 1), style = (l.blend !== 'source-over' ? `mix-blend-mode:${l.blend === 'lighter' ? 'plus-lighter' : l.blend}` : '');
      const attrs = `${op < 1 ? ` opacity="${+op.toFixed(3)}"` : ''}${style ? ` style="${style}"` : ''}`, cel = AA.celAt(l, f);
      const plainVec = l.type === 'vector' && cel && !l.clip && !l.mask && !(l.bone != null && l.bind === 'flex') && !l.tween;
      if (plainVec) {
        out.push(`<g data-layer="${esc(l.name)}"${attrs} transform="${mat(AA.layerM(l, f))}" stroke-linecap="round" stroke-linejoin="round">`);
        for (const s of cel.strokes) {
          const pts = AA.dense(s); if (!pts.length) continue; const P = pts.map(p => n2(p.x) + ' ' + n2(p.y)), so = s.op != null && s.op < 1 ? ` opacity="${s.op}"` : '';
          if (s.fill) out.push(`<path d="M${P.join(' L')}Z" fill="${s.fill}" stroke="none"${so}/>`);
          if (!s.color) continue;
          if (pts.length === 1) { out.push(`<circle cx="${n2(pts[0].x)}" cy="${n2(pts[0].y)}" r="${n2(pts[0].w / 2)}" fill="${s.color}"${so}/>`); continue; }
          let run = [0], rw = Math.round(pts[0].w * 2) / 2; const flush = (a, b, wd) => { if (b > a) out.push(`<path d="M${P.slice(a, b + 1).join(' L')}${s.closed && a === 0 && b === pts.length - 1 ? 'Z' : ''}" fill="none" stroke="${s.color}" stroke-width="${Math.max(.1, wd)}"${so}/>`); };
          let a0 = 0; for (let k = 1; k < pts.length; k++) { const wk = Math.round((pts[k - 1].w + pts[k].w) / 2 * 2) / 2; if (wk !== rw && k - 1 > a0) { flush(a0, k - 1, rw); a0 = k - 1; } rw = wk; } flush(a0, pts.length - 1, rw);
        }
        out.push('</g>');
      } else {
        let cv = AA.layerImage(l, f);
        if (l.clip && i < d.layers.length - 1) { let j = i + 1; while (j < d.layers.length - 1 && d.layers[j].clip) j++; const c = X(cv); c.globalCompositeOperation = 'destination-in'; c.drawImage(AA.layerImage(d.layers[j], f), 0, 0); rst(c); }
        const b = AA.alphaBounds(cv); if (!b) continue; const part = mk(b.w, b.h); X(part).drawImage(cv, -b.x, -b.y);
        out.push(`<image data-layer="${esc(l.name)}"${attrs} x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" href="${part.toDataURL('image/png')}"/>`);
      }
    }
    out.push('</g>', '</svg>'); return new Blob([out.join('\n')], { type: 'image/svg+xml' });
  }
  /* write the drawing in a format; o = { bg, scale, quality, sizes, anim } */
  AA.encodeImage = async function (fmtId, ext, o) {
    const fmt = F.find(f => f.id === fmtId), alpha = alphaFor(fmt, ext), q = (o.quality == null ? 92 : o.quality) / 100;
    if (fmtId === 'psd') return psd(o); if (fmtId === 'ora') return ora(o); if (fmtId === 'svg') return svg(o);
    if (o.anim && (fmtId === 'gif' || fmtId === 'png')) {
      const d = AA.doc, f0 = o.f0 || 0, f1 = o.f1 == null ? d.frames - 1 : o.f1, first = flat(o, true, f0), get = k => imgData(flat(o, true, f0 + k)).data;
      return fmtId === 'gif' ? AA.encodeGif(get, f1 - f0 + 1, first.width, first.height, 1000 / d.fps, o.progress) : AA.encodeApng(get, f1 - f0 + 1, first.width, first.height, d.fps, o.progress);
    }
    const cv = flat(o, alpha);
    if (fmtId === 'png') return io().toBlob(cv, 'image/png');
    if (fmtId === 'jpg') return io().toBlob(cv, 'image/jpeg', q);
    if (fmtId === 'webp') return io().toBlob(cv, 'image/webp', q);
    if (fmtId === 'avif') return io().toBlob(cv, 'image/avif', q);
    if (fmtId === 'gif') { const px = imgData(cv).data; return AA.encodeGif(() => px, 1, cv.width, cv.height, 0); }
    if (fmtId === 'ico') return ico(cv, o.sizes && o.sizes.length ? o.sizes : [16, 24, 32, 48, 64, 128, 256]);
    if (fmtId === 'pdf') return pdf(cv, alpha);
    const im = imgData(cv), opaque = !AA.bgColor(o.bg) ? false : true;
    if (fmtId === 'bmp') return new Blob([bmp(im, alpha && !opaque)], { type: 'image/bmp' });
    if (fmtId === 'tga') return new Blob([tga(im, alpha && !opaque)], { type: 'image/x-tga' });
    if (fmtId === 'qoi') return new Blob([qoi(im)], { type: 'image/qoi' });
    if (fmtId === 'pnm') return new Blob([pnm(im, ext)], { type: 'image/x-portable-anymap' });
    if (fmtId === 'tif') { await needUtif(); return new Blob([UTIF.encodeImage(im.data.buffer, im.width, im.height, { t305: ['Alike Arts ' + AA.version], t338: [2] })], { type: 'image/tiff' }); }
    throw new Error('Alike Arts cannot write this format.');
  };

  /* ---------- the options window ---------- */
  const hasLayers = () => AA.doc.layers.length > 1 || AA.doc.layers.some(l => l.type !== 'raster' || l.mask);
  const isAnimated = () => AA.doc.frames > 1 && (AA.doc.layers.some(l => l.cels.length > 1 || Object.values(l.ch).some(k => k.length)) || AA.doc.bones.some(b => b.ch.ang.length) || Object.values(AA.doc.cam.ch).some(k => k.length));
  AA.lastImgOpts = AA.lastImgOpts || {};
  AA.dlgImageOpts = function (o) {
    return new Promise(res => {
      const { slider, seg, check, hint } = AA.ctl, d = AA.doc; let fmtId = o.fmt || 'png', ext = o.ext || byExt[fmtId] && F.find(f => f.id === fmtId).ext[0];
      const prev = AA.lastImgOpts[fmtId] || {}, st = { bg: prev.bg || 'paper', custom: prev.custom || '#ffd34d', scale: (o.scale || prev.scale || 1) * 100, quality: prev.quality || 92, sizes: prev.sizes || [16, 24, 32, 48, 64, 128, 256], anim: prev.anim != null ? prev.anim : false };
      const body = h('div', { class: 'imgopts' }); let done = false;
      const finish = v => { if (done) return; done = true; dlg.close(); res(v); };
      const draw = () => {
        const fmt = F.find(f => f.id === fmtId), alpha = alphaFor(fmt, ext), kids = [];
        if (o.pickFormat) { const s = h('select', { 'aria-label': 'Format', onchange: () => { fmtId = s.value; ext = F.find(f => f.id === fmtId).ext[0]; const p = AA.lastImgOpts[fmtId]; if (p) Object.assign(st, { bg: p.bg, custom: p.custom || st.custom, quality: p.quality || st.quality }); draw(); } }, AA.WRITE_FORMATS().map(f => h('option', { value: f.id }, f.name + ' (.' + f.ext[0] + ')'))); s.value = fmtId; kids.push(h('label', { class: 'fld' }, h('span', null, 'Format'), s)); }
        if (fmtId === 'pnm' && o.pickFormat) { kids.push(h('label', { class: 'fld' }, h('span', null, 'Kind'), seg([['ppm', 'Color (PPM)'], ['pgm', 'Gray (PGM)'], ['pbm', 'Black and white (PBM)'], ['pam', 'See-through (PAM)']], () => ext, v => { ext = v; draw(); }))); }
        kids.push(h('p', { class: 'hint' }, fmt.desc));
        const paperName = d.bg ? 'Paper' : 'Paper (see-through)';
        kids.push(h('div', { class: 'fld' }, h('span', null, 'Background'), h('div', { class: 'bgpick' }, [['paper', paperName, d.bg || 'transparent'], ['transparent', 'See-through', 'transparent'], ['#ffffff', 'White', '#ffffff'], ['#000000', 'Black', '#000000'], ['custom', 'Color', st.custom]].map(([v, label, sw]) => {
          const off = !alpha && (v === 'transparent' || (v === 'paper' && !d.bg)), on = st.bg === v || (v === 'custom' && st.bg === 'custom');
          return h('button', { class: 'bgopt' + (on ? ' on' : '') + (off ? ' off' : ''), disabled: off, title: off ? fmt.name + ' cannot be see-through' : label, onclick: () => { st.bg = v; draw(); } }, h('i', { class: sw === 'transparent' ? 'see' : '', style: sw === 'transparent' ? null : { background: sw } }), h('span', null, label));
        })), st.bg === 'custom' ? h('input', { type: 'color', value: st.custom, oninput: e => { st.custom = e.target.value; const sw = body.querySelector('.bgopt.on i'); if (sw) sw.style.background = st.custom; } }) : null));
        if (!alpha && (st.bg === 'transparent' || (st.bg === 'paper' && !d.bg))) kids.push(hint(fmt.name + ' cannot be see-through, so white is used behind the picture.'));
        if (fmtId !== 'svg') { const sz = h('span', { class: 'kv' }); const upd = () => { sz.textContent = Math.round(d.w * st.scale / 100) + ' × ' + Math.round(d.h * st.scale / 100) + ' pixels'; }; kids.push(slider('Size %', 10, 800, 5, () => st.scale, v => { st.scale = v; upd(); }, { pow: 1.6 }), sz); upd(); }
        else kids.push(slider('Size %', 10, 800, 5, () => st.scale, v => { st.scale = v; }, { pow: 1.6 }));
        if (fmt.lossy && fmtId !== 'png') kids.push(slider('Quality', 1, 100, 1, () => st.quality, v => { st.quality = v; }, { tip: 'Higher keeps more detail and makes a bigger file.' }));
        if (fmtId === 'ico') kids.push(h('div', { class: 'fld' }, h('span', null, 'Icon sizes inside the file'), h('div', { class: 'brow' }, [16, 24, 32, 48, 64, 128, 256].map(s => check(s + ' px', () => st.sizes.includes(s), v => { st.sizes = v ? st.sizes.concat(s).sort((a, b) => a - b) : st.sizes.filter(q => q !== s); })))));
        if ((fmtId === 'gif' || fmtId === 'png') && isAnimated()) kids.push(check('Save the whole animation (' + d.frames + ' frames)' + (fmtId === 'png' ? ' as an animated PNG' : ''), () => st.anim, v => { st.anim = v; }));
        if (!fmt.layers && hasLayers()) kids.push(hint('This format keeps only the finished picture: layers are joined in the file. Save an Alike Arts project too if you want to keep editing the layers.'));
        if (fmtId === 'svg') kids.push(hint('Vector layers become real lines. Painted layers are kept as pictures inside the file.'));
        body.replaceChildren(...kids.flat(9).filter(Boolean));
      };
      draw();
      const dlg = AA.dialog(o.title || 'Save as ' + F.find(f => f.id === fmtId).name, body, [['Cancel', () => { finish(null); return false; }], [o.ok || 'Save', () => { const opts = { fmt: fmtId, ext, bg: st.bg === 'custom' ? st.custom : st.bg, bgKey: st.bg, custom: st.custom, scale: st.scale / 100, quality: st.quality, sizes: st.sizes, anim: st.anim }; AA.lastImgOpts[fmtId] = { bg: st.bg === 'custom' ? 'custom' : st.bg, custom: st.custom, scale: st.scale / 100, quality: st.quality, sizes: st.sizes, anim: st.anim }; finish(Object.assign({}, opts, { bg: opts.bg })); return false; }, 1]], { cls: 'imgw', onclose: () => { if (!done) { done = true; res(null); } } });
    });
  };
  const optsBg = o => o && o.bg === 'custom' ? o.custom : o && o.bg;

  /* ---------- Save, Save as and Export ---------- */
  const N = () => window.alikeNative;
  const filtersFor = (first, withProject) => { const list = AA.WRITE_FORMATS().map(f => ({ id: f.id, name: f.name, extensions: f.ext.filter(e => e !== 'apng' && e !== 'cur') })); const proj = { id: 'alike', name: 'Alike Arts project', extensions: ['alike'] }; let all = withProject ? [proj].concat(list) : list; const i = all.findIndex(f => f.id === first); if (i > 0) all.unshift(all.splice(i, 1)[0]); return all.map(f => ({ name: f.name, extensions: f.extensions })); };
  async function writeTo(path, blob) { return N().save({ path, data: await blob.arrayBuffer(), recent: true }); }
  function becomeFile(r, fmtId, opts) { AA.filePath = r.path; AA.fileFmt = fmtId; AA.fileOpts = opts; AA.lastDir = r.dir; AA.doc.name = stem(r.name); AA.dirty = false; AA.emit('doc'); AA.emit('saved'); }
  AA.save = async function () {
    AA.commitTool(); const fmt = AA.fileFmt;
    if (!AA.filePath || !fmt || fmt === 'alike') return AA.saveProject(!AA.filePath);
    if (!N()) return AA.saveAs();
    const opts = AA.fileOpts || Object.assign({ bg: 'paper', scale: 1, quality: 92 }, AA.lastImgOpts[fmt] || {}, { scale: 1 });
    try { const blob = await AA.encodeImage(fmt, extOf(AA.filePath), Object.assign({}, opts, { bg: optsBg(opts) || 'paper' })); const r = await writeTo(AA.filePath, blob); if (!r) return false; becomeFile(r, fmt, opts); AA.toast('Saved ' + r.name); return true; }
    catch (e) { console.error(e); AA.toast('Could not save: ' + e.message); return false; }
  };
  AA.saveAs = async function () {
    AA.commitTool(); const cur = AA.fileFmt || 'alike', base = AA.doc.name || 'Untitled';
    if (N() && N().pickSave) {
      const r = await N().pickSave({ title: 'Save as', name: base + '.' + (cur === 'alike' ? 'alike' : (F.find(f => f.id === cur) || { ext: ['png'] }).ext[0]), dir: AA.lastDir, filters: filtersFor(cur, true) }); if (!r) return false;
      const ext = extOf(r.path); if (ext === 'alike' || !ext) return AA.saveProject(false, ext ? r.path : r.path + '.alike');
      const fmt = AA.fmtFor(r.path); if (!fmt || !(fmt.write || (fmt.id === 'avif' && avifOK))) { AA.toast('Alike Arts cannot save .' + ext + ' files. Pick a format from the list.'); return false; }
      const opts = await AA.dlgImageOpts({ fmt: fmt.id, ext, title: 'Save as ' + fmt.name }); if (!opts) return false;
      try { const blob = await AA.encodeImage(fmt.id, ext, opts); const w = await writeTo(r.path, blob); if (!w) return false; becomeFile(w, fmt.id, Object.assign({}, opts, { bg: opts.bgKey, custom: opts.custom })); AA.toast('Saved ' + w.name); return true; }
      catch (e) { console.error(e); AA.toast('Could not save: ' + e.message); return false; }
    }
    const opts = await AA.dlgImageOpts({ pickFormat: true, fmt: 'png', title: 'Save as', ok: 'Save' }); if (!opts) return false;
    const blob = await AA.encodeImage(opts.fmt, opts.ext, opts); return io().saveBlob(blob, base + '.' + opts.ext, F.find(f => f.id === opts.fmt).name, '.' + opts.ext);
  };
  AA.exportAs = async function (fmtId) {
    AA.commitTool(); const opts = await AA.dlgImageOpts({ pickFormat: true, fmt: fmtId || (AA.lastImgOpts._fmt || 'png'), title: 'Export image', ok: 'Export…' }); if (!opts) return;
    AA.lastImgOpts._fmt = opts.fmt; const fmt = F.find(f => f.id === opts.fmt);
    try { const blob = await AA.encodeImage(opts.fmt, opts.ext, opts); if (await io().saveBlob(blob, io().safe() + '.' + opts.ext, fmt.name, '.' + opts.ext)) AA.toast('Exported as ' + fmt.name); }
    catch (e) { console.error(e); AA.toast('Could not export: ' + e.message); }
  };
})();
