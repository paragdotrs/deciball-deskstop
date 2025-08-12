const { contextBridge, ipcRenderer } = require('electron');

// Add debugging info
console.log('🔧 Deciball preload script loaded');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  updateDiscordActivity: (songData) => {
    console.log('📡 Preload received song data:', songData);
    ipcRenderer.send('update-discord-activity', songData);
  },
  
  // App info
  getAppInfo: () => ({
    name: 'Deciball',
    version: '1.0.0',
    platform: process.platform
  }),
  
  // System info
  getSystemInfo: () => ({
    platform: process.platform,
    arch: process.arch,
    nodeVersion: process.versions.node,
    electronVersion: process.versions.electron
  })
});

// Add window performance optimization
window.addEventListener('DOMContentLoaded', () => {
  console.log('🎯 DOM Content Loaded in Deciball');
});

// Prevent drag and drop
document.addEventListener('dragover', (e) => {
  e.preventDefault();
  return false;
});

document.addEventListener('drop', (e) => {
  e.preventDefault();
  return false;
});
