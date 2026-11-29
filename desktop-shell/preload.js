'use strict';
const { contextBridge, ipcRenderer, webFrame } = require('electron');
contextBridge.exposeInMainWorld('alikeNative', {
  save: o => ipcRenderer.invoke('save', o), pickSave: o => ipcRenderer.invoke('pick-save', o), open: o => ipcRenderer.invoke('open', o), read: p => ipcRenderer.invoke('read', p), recent: () => ipcRenderer.invoke('recent'), pending: () => ipcRenderer.invoke('pending'),
  state: s => ipcRenderer.send('state', s), closeNow: () => ipcRenderer.send('close-now'), fullscreen: () => ipcRenderer.send('fullscreen'), busy: b => ipcRenderer.send('busy', !!b), gallery: allow => ipcRenderer.invoke('gallery', !!allow), galleryClear: () => ipcRenderer.invoke('gallery-clear'), onGallery: fn => ipcRenderer.on('gallery', (e, l) => fn(l)), zoom: f => { try { webFrame.setZoomFactor(Math.min(2, Math.max(.5, +f || 1))); } catch (e) { } }, showFile: p => ipcRenderer.send('show-file', p),
  onOpenPath: fn => ipcRenderer.on('open-path', (e, f) => fn(f)), onSaveAndClose: fn => ipcRenderer.on('save-and-close', () => fn()), onAskClose: fn => ipcRenderer.on('ask-close', () => fn()), closeAck: () => ipcRenderer.send('close-ack'), closeCancel: () => ipcRenderer.send('close-cancel')
});
