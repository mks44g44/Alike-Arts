'use strict';
/* Alike Arts — fonts: hundreds of bundled families (loaded only when used), the fonts installed on
   this computer, and a searchable picker that shows each font in its own style */
(function () {
  const CATS = { s: 'Sans serif', r: 'Serif', d: 'Display', h: 'Handwriting', m: 'Monospace', p: 'Pixel', c: 'On this computer' };
  const PIXEL = /pixel|press start|vt323|silkscreen|jersey|tiny5|micro 5|dotgothic|sixtyfour|workbench|8bit|bitmap|pixelify|kode mono/i;
  const SYS = ['Arial', 'Segoe UI', 'Verdana', 'Tahoma', 'Trebuchet MS', 'Calibri', 'Bahnschrift', 'Times New Roman', 'Georgia', 'Cambria', 'Garamond', 'Palatino Linotype', 'Courier New', 'Consolas', 'Impact', 'Arial Black', 'Comic Sans MS', 'Segoe Print', 'Segoe Script', 'Ink Free', 'Gabriola', 'Candara', 'Constantia', 'Corbel', 'Franklin Gothic Medium', 'Lucida Console', 'Sitka Text', 'Yu Gothic', 'Meiryo', 'MS Gothic', 'Malgun Gothic', 'Microsoft YaHei'];
  const byName = new Map();
  for (const [f, id, c, bold, ext] of AA.FONT_LIST) byName.set(f, { f, id, c: PIXEL.test(f) ? 'p' : c, bold, ext, bundled: true });
  for (const f of SYS) if (!byName.has(f)) byName.set(f, { f, c: 'c', sys: true });
  AA.fontInfo = n => byName.get(n);
  AA.fontNames = () => [...byName.keys()];
  /* the old short list is kept for anything that still reads it */
  AA.FONTS = SYS.slice();

  /* ---- loading ---- */
  const loaded = new Map();
  const base = () => new URL('fonts/', document.baseURI).href;
  AA.fontReady = n => { const i = byName.get(n); return !i || !i.bundled || loaded.get(n) === true; };
  AA.loadFont = function (n) {
    const i = byName.get(n); if (!i || !i.bundled) return Promise.resolve(true);
    const have = loaded.get(n); if (have === true) return Promise.resolve(true); if (have) return have;
    const R = AA.FONT_RANGES, faces = [new FontFace(n, `url(${base()}${i.id}-latin-400-normal.woff2) format("woff2")`, { weight: '400', unicodeRange: R.latin })];
    if (i.ext) faces.push(new FontFace(n, `url(${base()}${i.id}-latin-ext-400-normal.woff2) format("woff2")`, { weight: '400', unicodeRange: R.ext }));
    if (i.bold) faces.push(new FontFace(n, `url(${base()}${i.id}-latin-700-normal.woff2) format("woff2")`, { weight: '700', unicodeRange: R.latin }));
    const p = Promise.all(faces.map(f => f.load().then(x => { document.fonts.add(x); return true; }, () => false))).then(r => { loaded.set(n, true); return r[0]; });
    loaded.set(n, p); return p;
  };
  /* text drawn before its font arrived is drawn again once it has */
  AA.ensureTextFont = function (l) { const n = l.text && l.text.font; if (!n || AA.fontReady(n)) return true; AA.loadFont(n).then(() => { if (l.text && l.text.font === n && AA.doc && AA.doc.layers.includes(l)) AA.renderText(l); }); return false; };

  /* ---- fonts installed on this computer ---- */
  let localTried = false;
  AA.loadLocalFonts = async function (quiet) {
    if (!window.queryLocalFonts) { if (!quiet) AA.toast('This version cannot list the fonts on this computer.'); return 0; }
    try {
      const fs = await window.queryLocalFonts(); let n = 0;
      for (const f of fs) if (!byName.has(f.family)) { byName.set(f.family, { f: f.family, c: 'c', sys: true }); n++; }
      localTried = true; if (!quiet) AA.toast(n ? n + ' fonts from this computer added' : 'All the fonts on this computer are already listed'); return n;
    } catch (e) { if (!quiet) AA.toast('Font access was not allowed.'); return 0; }
  };
  if (window.alikeNative) setTimeout(() => AA.loadLocalFonts(true), 1500);

  /* ---- picker ---- */
  let recent = []; try { recent = JSON.parse(localStorage.getItem('aa.fontsRecent') || '[]'); } catch (e) { }
  const remember = n => { recent = [n].concat(recent.filter(q => q !== n)).slice(0, 8); try { localStorage.setItem('aa.fontsRecent', JSON.stringify(recent)); } catch (e) { } };
  let pop = null;
  const closePop = () => { if (pop) { pop.io.disconnect(); pop.el.remove(); pop = null; } };
  window.addEventListener('pointerdown', e => { if (pop && !pop.el.contains(e.target) && !pop.btn.contains(e.target)) closePop(); });
  AA.fontButton = function (get, set) {
    const b = h('button', { class: 'fontbtn', title: 'Choose a font', 'aria-haspopup': 'listbox' });
    const show = () => { const n = get(); b.replaceChildren(h('span', { style: { fontFamily: `"${n}", sans-serif` } }, n), h('i', { 'aria-hidden': 'true' }, '▾')); AA.loadFont(n); };
    b.onclick = e => { e.stopPropagation(); if (pop) { closePop(); return; } open(b, get, n => { remember(n); set(n); show(); }); };
    show(); return h('label', { class: 'ctl sel' }, h('span', null, 'Font'), b);
  };
  function open(btn, get, pick) {
    let cat = 'all';
    const q = h('input', { class: 'palq', placeholder: 'Search ' + byName.size + ' fonts', 'aria-label': 'Search fonts' }), sample = h('input', { class: 'palq fsample', placeholder: 'Preview text', value: '', 'aria-label': 'Preview text' });
    const chips = h('div', { class: 'fchips' }), list = h('div', { class: 'pallist flist', role: 'listbox' }), r = btn.getBoundingClientRect(), W = Math.max(300, r.width + 60);
    const el = h('div', { class: 'palpop fontpop', style: `left:${Math.min(r.left, innerWidth - W - 8)}px;top:${r.bottom + 4}px;width:${W}px;max-height:${Math.max(240, innerHeight - r.bottom - 24)}px`, onpointerdown: e => e.stopPropagation() }, q, chips, sample, list);
    const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const row = e.target, n = row.dataset.f; io.unobserve(row); AA.loadFont(n).then(() => row.querySelector('.fprev').style.fontFamily = `"${n}", sans-serif`); } }, { root: list, rootMargin: '200px' });
    pop = { el, io, btn };
    const drawChips = () => chips.replaceChildren(...[['all', 'All']].concat(Object.entries(CATS)).map(([k, t]) => h('button', { class: k === cat ? 'on' : '', onclick: () => { cat = k; drawChips(); fill(); } }, t)));
    const row = (n, cur) => { const i = byName.get(n), el2 = h('button', { class: 'frow' + (n === cur ? ' on' : ''), role: 'option', 'data-f': n, onclick: () => { pick(n); closePop(); } }, h('span', { class: 'fprev', style: i && !i.bundled ? { fontFamily: `"${n}", sans-serif` } : null }, sample.value || n), h('small', null, sample.value ? n : CATS[i ? i.c : 'c'])); if (i && i.bundled) io.observe(el2); return el2; };
    function fill() {
      io.disconnect(); const t = q.value.trim().toLowerCase(), cur = get(), out = [];
      const names = [...byName.values()].filter(i => (cat === 'all' || i.c === cat) && (!t || i.f.toLowerCase().includes(t) || CATS[i.c].toLowerCase().includes(t))).map(i => i.f).sort((a, b) => a.localeCompare(b));
      if (!t && cat === 'all' && recent.length) { out.push(h('div', { class: 'palg' }, 'Recently used')); for (const n of recent) if (byName.has(n)) out.push(row(n, cur)); out.push(h('div', { class: 'palg' }, 'All fonts')); }
      for (const n of names) out.push(row(n, cur));
      if (!names.length) out.push(h('p', { class: 'hint' }, 'No font has that name.'));
      if (cat === 'c' && window.queryLocalFonts && !localTried) out.push(h('button', { class: 'tb', onclick: async () => { await AA.loadLocalFonts(); fill(); } }, 'List every font on this computer'));
      list.replaceChildren(...out); const on = list.querySelector('.frow.on'); if (on) on.scrollIntoView({ block: 'center' });
    }
    q.oninput = fill; sample.oninput = () => { for (const r2 of list.querySelectorAll('.frow')) { r2.querySelector('.fprev').textContent = sample.value || r2.dataset.f; const i = byName.get(r2.dataset.f); r2.querySelector('small').textContent = sample.value ? r2.dataset.f : CATS[i ? i.c : 'c']; } };
    for (const inp of [q, sample]) inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') closePop(); if (e.key === 'Enter') { const f = list.querySelector('.frow'); if (f) f.click(); } };
    drawChips(); fill(); document.body.append(el); q.focus();
  }
})();
