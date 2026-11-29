'use strict';
/* Alike Arts — desktop shell */
const { app, BrowserWindow, dialog, ipcMain, Menu, shell, net } = require('electron');
const { pathToFileURL } = require('url');
const fs = require('fs'), path = require('path');
let win = null, dirty = false, closing = false, pending = null, asking = false, acked = false, askT = 0;
const DOC_RE = /\.(alike|psd|png|apng|jpe?g|jpe|jfif|webp|avif|gif|bmp|dib|tiff?|tga|icb|vda|vst|ico|cur|ora|kra|svg|qoi|ppm|pgm|pbm|pam|pnm)$/i;
const fileArg = argv => argv.slice(1).find(a => !a.startsWith('-') && DOC_RE.test(a) && fs.existsSync(a)) || null;
const recentFile = () => path.join(app.getPath('userData'), 'recent.json');
const recentGet = () => { try { return JSON.parse(fs.readFileSync(recentFile(), 'utf8')).filter(p => fs.existsSync(p)); } catch (e) { return []; } };
const recentAdd = p => { try { const r = [p].concat(recentGet().filter(q => q !== p)).slice(0, 12); fs.mkdirSync(path.dirname(recentFile()), { recursive: true }); fs.writeFileSync(recentFile(), JSON.stringify(r)); app.addRecentDocument(p); } catch (e) { } };
const readOne = p => ({ path: p, name: path.basename(p), data: fs.readFileSync(p) });

app.commandLine.appendSwitch('enable-gpu-rasterization');
let rendererReady = false;
/* Mac: files opened from Finder or dropped on the Dock icon arrive here, sometimes before the window exists */
app.on('open-file', (e, p) => { e.preventDefault(); if (!DOC_RE.test(p)) return; if (win && rendererReady) { try { win.webContents.send('open-path', readOne(p)); win.show(); win.focus(); } catch (er) { } } else pending = p; });
app.on('activate', () => { if (win) { win.show(); win.focus(); } });
if (!app.requestSingleInstanceLock()) app.quit();
else {
  pending = pending || fileArg(process.argv);
  app.on('second-instance', (e, argv) => { if (!win) return; if (win.isMinimized()) win.restore(); win.focus(); const f = fileArg(argv); if (f) win.webContents.send('open-path', readOne(f)); });
  app.whenReady().then(() => {
    /* Windows and Linux use the app's own menu bar. A Mac always has a menu at the top of the screen; it holds
       Quit and Hide, and Cut, Copy and Paste for typing in text boxes. The drawing's own shortcuts come first. */
    if (process.platform === 'darwin') Menu.setApplicationMenu(Menu.buildFromTemplate([
      { role: 'appMenu', submenu: [{ role: 'about' }, { type: 'separator' }, { role: 'hide' }, { role: 'hideOthers' }, { role: 'unhide' }, { type: 'separator' }, { role: 'quit' }] },
      { label: 'Edit', submenu: [{ role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }] },
      { role: 'windowMenu' }]));
    else Menu.setApplicationMenu(null);
    if (process.platform === 'darwin') app.setAboutPanelOptions({ applicationName: 'Alike Arts', applicationVersion: app.getVersion(), copyright: 'Copyright (c) 2026 Alike' });
    const ses = require('electron').session.defaultSession; ses.setPermissionCheckHandler(() => true); ses.setPermissionRequestHandler((wc, perm, cb) => cb(true));
    win = new BrowserWindow({ width: 1500, height: 940, minWidth: 940, minHeight: 600, backgroundColor: '#1c1c1e', title: 'Alike Arts', show: false, icon: path.join(__dirname, 'icon.png'), webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, spellcheck: false } });
    win.once('ready-to-show', () => { win.maximize(); win.show(); });
    win.loadFile(path.join(__dirname, 'app', 'index.html'));
    win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
    win.webContents.on('will-navigate', e => e.preventDefault());
    win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } if (i.type === 'keyDown' && i.key === 'F12' && process.env.ALIKE_DEV) win.webContents.toggleDevTools(); });
    /* the question is asked inside the app, in its own style; if the drawing ever stops responding,
       the system's own box is used so the program can still be closed */
    win.on('close', e => {
      if (closing || !dirty) return; e.preventDefault(); if (asking) return; asking = true; acked = false; win.webContents.send('ask-close');
      clearTimeout(askT); askT = setTimeout(() => { if (acked || !win) return; asking = false;
        const r = dialog.showMessageBoxSync(win, { type: 'question', buttons: ['Save', "Don't save", 'Cancel'], defaultId: 0, cancelId: 2, title: 'Alike Arts', message: 'Save your changes before closing?', detail: 'Your drawing has changes that are not saved yet.' });
        if (r === 0) win.webContents.send('save-and-close'); else if (r === 1) { closing = true; win.close(); } }, 3000);
    });
    win.on('closed', () => { win = null; });
  });
  app.on('window-all-closed', () => app.quit());
}
const filt = f => (f && f.length ? f : [{ name: 'All files', extensions: ['*'] }]);
ipcMain.handle('save', async (e, o) => {
  let p = o.path;
  if (!p) { const r = await dialog.showSaveDialog(win, { title: o.title || 'Save', defaultPath: path.join(o.dir || app.getPath('documents'), o.name || 'Untitled'), filters: filt(o.filters) }); if (r.canceled || !r.filePath) return null; p = r.filePath; }
  await fs.promises.writeFile(p, typeof o.data === 'string' ? o.data : Buffer.from(o.data)); if (o.recent) recentAdd(p); return { path: p, name: path.basename(p), dir: path.dirname(p) };
});
ipcMain.handle('pick-save', async (e, o) => { const r = await dialog.showSaveDialog(win, { title: o.title || 'Save as', defaultPath: path.join(o.dir || app.getPath('documents'), o.name || 'Untitled'), filters: filt(o.filters) }); if (r.canceled || !r.filePath) return null; return { path: r.filePath, name: path.basename(r.filePath), dir: path.dirname(r.filePath) }; });
ipcMain.handle('open', async (e, o) => { const r = await dialog.showOpenDialog(win, { title: o.title || 'Open', properties: o.multi ? ['openFile', 'multiSelections'] : ['openFile'], filters: filt(o.filters) }); if (r.canceled) return []; const out = r.filePaths.map(readOne); for (const f of out) if (o.recent && DOC_RE.test(f.path)) recentAdd(f.path); return out; });
ipcMain.handle('read', async (e, p) => { try { const f = readOne(p); if (DOC_RE.test(p)) recentAdd(p); return f; } catch (er) { return null; } });
ipcMain.handle('recent', () => recentGet().map(p => ({ path: p, name: path.basename(p) })));
ipcMain.handle('pending', () => { rendererReady = true; const p = pending; pending = null; try { return p ? readOne(p) : null; } catch (e) { return null; } });
ipcMain.on('state', (e, s) => { dirty = !!s.dirty; if (win) win.setTitle((s.dirty ? '● ' : '') + (s.name || 'Untitled') + ' — Alike Arts'); });
ipcMain.on('close-now', () => { closing = true; if (win) win.close(); });
ipcMain.on('close-ack', () => { acked = true; });
ipcMain.on('close-cancel', () => { asking = false; });
ipcMain.on('fullscreen', () => { if (win) win.setFullScreen(!win.isFullScreen()); });
ipcMain.on('show-file', (e, p) => { try { shell.showItemInFolder(p); } catch (er) { } });
ipcMain.on('busy', (e, b) => { try { if (win) win.webContents.setBackgroundThrottling(!b); } catch (er) { } });

/* ---- start screen gallery: public-domain paintings, fetched once from Wikipedia / Wikimedia Commons and kept on disk ---- */
const GALLERY = `Mona Lisa|The Starry Night|Girl with a Pearl Earring|The Great Wave off Kanagawa|The Birth of Venus|The Last Supper (Leonardo)|The Creation of Adam|The Night Watch|Las Meninas|The Scream|The Kiss (Klimt)|Sunflowers (Van Gogh series)|Impression, Sunrise|Water Lilies (Monet series)|A Sunday Afternoon on the Island of La Grande Jatte|The Milkmaid (Vermeer)|Arnolfini Portrait|The Garden of Earthly Delights|The School of Athens|Lady with an Ermine|Wanderer above the Sea of Fog|Liberty Leading the People|The Raft of the Medusa|The Third of May 1808|The Hay Wain|The Fighting Temeraire|Whistler's Mother|The Gleaners|The Angelus (painting)|Olympia (Manet)|Le Déjeuner sur l'herbe|A Bar at the Folies-Bergère|Bal du moulin de la Galette|Luncheon of the Boating Party|The Card Players|Café Terrace at Night|The Potato Eaters|Bedroom in Arles|Irises (painting)|Wheatfield with Crows|Almond Blossoms|The Sleeping Gypsy|The Dream (Rousseau painting)|Portrait of Adele Bloch-Bauer I|The Tower of Babel (Bruegel)|The Hunters in the Snow|Netherlandish Proverbs|The Peasant Wedding|Landscape with the Fall of Icarus|The Ambassadors (Holbein)|Primavera (Botticelli)|Venus of Urbino|Sistine Madonna|The Tempest (Giorgione)|The Anatomy Lesson of Dr. Nicolaes Tulp|The Art of Painting|View of Delft|The Little Street|Laughing Cavalier|The Swing (Fragonard)|The Blue Boy|Oath of the Horatii|The Death of Marat|Napoleon Crossing the Alps|The Coronation of Napoleon|Grande Odalisque|Saturn Devouring His Son|The Lady of Shalott (painting)|Ophelia (painting)|The Ninth Wave|Barge Haulers on the Volga|Washington Crossing the Delaware (1851 painting)|The Gross Clinic|Fine Wind, Clear Morning|L'Absinthe|Paris Street; Rainy Day|The Floor Scrapers|The Child's Bath|At the Moulin Rouge|Where Do We Come From? What Are We? Where Are We Going?|The Yellow Christ|Vision After the Sermon|Bathers at Asnières|Composition VII|The Astronomer (Vermeer)|The Geographer|The Lacemaker (Vermeer)|Woman Holding a Balance|The Jewish Bride|The Return of the Prodigal Son (Rembrandt)|The Storm on the Sea of Galilee|The Calling of Saint Matthew|Bacchus (Caravaggio)|The Triumph of Death|Ghent Altarpiece|Salvator Mundi (Leonardo)|Ginevra de' Benci|Virgin of the Rocks|Doni Tondo|Bacchus and Ariadne|The Burial of the Count of Orgaz|View of Toledo|The Surrender of Breda|Rokeby Venus|The Death of Socrates|The Nightmare|The Ancient of Days|Newton (Blake)|The Slave Ship|Portrait of Madame X|Carnation, Lily, Lily, Rose|The Daughters of Edward Darley Boit|Snap the Whip|The Gulf Stream (painting)|The Oxbow|The Heart of the Andes|Isle of the Dead (painting)|Flaming June|Proserpine (Rossetti painting)|Morning in a Pine Forest|Bogatyrs|Children's Games (Bruegel)|The Harvesters (painting)|Young Hare|The Ugly Duchess|The Railway|The Magpie (Monet)|Haystacks (Monet series)|Rouen Cathedral (Monet series)|Dance at Bougival|Two Sisters (On the Terrace)|Mont Sainte-Victoire (Cézanne)|The Basket of Apples|Starry Night Over the Rhône|The Night Café|The Red Vineyard|Portrait of Dr. Gachet|The Church at Auvers|Tiger in a Tropical Storm|The Snake Charmer (Rousseau)|Death and Life|The Large Blue Horses|Fate of the Animals|Whistlejacket|Mr and Mrs Andrews|The Skating Minister|An Experiment on a Bird in the Air Pump|The Monk by the Sea|The Sea of Ice|Chalk Cliffs on Rügen|The Valpinçon Bather|Self-Portrait with Bandaged Ear|The Cardsharps|The Fortune Teller (Caravaggio)|Judith Slaying Holofernes (Artemisia Gentileschi, Naples)|The Girl with the Wine Glass|The Love Letter (Vermeer)`.split('|');
const galDir = () => path.join(app.getPath('userData'), 'gallery');
const galList = () => { try { return fs.readdirSync(galDir()).filter(f => /\.(jpe?g|png|webp)$/i.test(f)).sort().map(f => { let t = f.replace(/^\d+-/, '').replace(/\.[a-z]+$/i, ''); try { t = decodeURIComponent(t); } catch (e) { } return { url: pathToFileURL(path.join(galDir(), f)).href, title: t }; }); } catch (e) { return []; } };
let galBusy = false;
async function galFetch() {
  if (galBusy) return; galBusy = true;
  try {
    const dir = galDir(), done = path.join(dir, 'done.json'); fs.mkdirSync(dir, { recursive: true }); if (fs.existsSync(done)) return;
    const api = process.env.ALIKE_GALLERY_API || 'https://en.wikipedia.org/w/api.php', headers = { 'User-Agent': 'AlikeArts/' + app.getVersion() + ' (desktop drawing app; start screen gallery of public-domain paintings)' };
    const have = new Set(fs.readdirSync(dir).map(f => parseInt(f, 10)).filter(n => !isNaN(n))); let got = have.size, extra = 500;
    for (let i = 0; i < GALLERY.length && got < 100; i += 40) {
      const batch = GALLERY.slice(i, i + 40), r = await net.fetch(api + '?action=query&format=json&formatversion=2&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=250&pilicense=free&pilimit=50&titles=' + encodeURIComponent(batch.join('|')), { headers }); if (!r.ok) throw new Error('gallery list ' + r.status);
      const j = await r.json(), q = j.query || {}, from = {}; for (const m of (q.redirects || []).concat(q.normalized || [])) from[m.to] = from[m.from] || m.from;
      for (const p of q.pages || []) {
        if (got >= 100) break; const src = p.thumbnail && p.thumbnail.source; if (!src) continue; let orig = p.title; for (let k = 0; k < 3 && from[orig]; k++) orig = from[orig];
        let idx = GALLERY.indexOf(orig); if (idx < 0) idx = GALLERY.indexOf(p.title); if (idx < 0) idx = extra++; if (have.has(idx)) continue;
        try { const ir = await net.fetch(src, { headers }); if (!ir.ok) continue; const buf = Buffer.from(await ir.arrayBuffer()); if (buf.length < 400 || buf.length > 4e6) continue; const ext = ((src.split('?')[0].match(/\.(jpe?g|png|webp)$/i) || [0, 'jpg'])[1]).toLowerCase(); fs.writeFileSync(path.join(dir, String(idx).padStart(3, '0') + '-' + encodeURIComponent(p.title).slice(0, 90) + '.' + ext), buf); have.add(idx); got++; if (got % 12 === 0 && win) win.webContents.send('gallery', galList()); } catch (e) { }
        await new Promise(res => setTimeout(res, 110));
      }
    }
    if (got >= 60) fs.writeFileSync(done, JSON.stringify({ time: Date.now(), count: got })); if (win) win.webContents.send('gallery', galList());
  } catch (e) { /* offline or blocked: the built-in pictures are used and this runs again next launch */ } finally { galBusy = false; }
}
ipcMain.handle('gallery', (e, allow) => { if (allow) galFetch(); return galList(); });
ipcMain.handle('gallery-clear', () => { try { fs.rmSync(galDir(), { recursive: true, force: true }); } catch (e) { } return true; });
