
const path = require('path');

// Using Discord Embedded App SDK only
const { startDiscordRPC, setActivity, cleanupDiscordRPC, isConnected } = require('./discord-embedded-sdk');

let mainWindow = null;
const { app, BrowserWindow, ipcMain, Menu } = require('electron');

// Start Discord RPC as early as possible
console.log('🚀 Pre-initializing Discord RPC...');
startDiscordRPC().catch(err => console.error('Early Discord RPC init failed:', err));

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1920,
    height: 1080,
    minWidth: 1200,
    minHeight: 800,
    icon: path.join(__dirname, 'assets', 'icon.png'),
    title: 'Deciball - Music Together',
    titleBarStyle: 'default',
    show: false, // Don't show until ready
    backgroundColor: '#1a1a1a',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, './preload.js'),
      webSecurity: true,
      allowRunningInsecureContent: false,
    },
  });

  mainWindow.loadURL('https://deciball-main.vercel.app/'); 
  
  // Show window when ready to prevent flash
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    console.log('✅ Deciball window is ready and shown');
  });
  
  // Remove default menu
  Menu.setApplicationMenu(null);
  
  // Handle window events
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Handle external links
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    require('electron').shell.openExternal(url);
    return { action: 'deny' };
  });

  // Optimize window performance
  mainWindow.webContents.on('dom-ready', () => {
    console.log('✅ DOM is ready');
  });

  // Handle page title updates
  mainWindow.on('page-title-updated', (event, title) => {
    event.preventDefault();
    mainWindow.setTitle(`${title} - Deciball`);
  });
}

app.whenReady().then(async () => {
  console.log('🚀 Deciball Electron App Starting...');
  
  // Start Discord RPC immediately before creating window
  console.log('🎵 Starting Discord RPC integration instantly...');
  try {
    startDiscordRPC(); // Start without await to make it non-blocking
    console.log('✅ Discord RPC initialization started');
  } catch (error) {
    console.error('❌ Failed to initialize Discord RPC:', error);
  }
  
  createWindow();
  
  // Set initial Discord activity
  setTimeout(() => {
    if (isConnected()) {
      setActivity('Welcome to Deciball', 'Getting Ready', {
        albumArt: undefined,
        duration: undefined,
        startTime: undefined,
        currentTime: undefined,
        isPaused: true,
        spaceId: undefined,
        spaceName: 'Deciball Desktop'
      });
      console.log('🎯 Initial Discord activity set');
    }
  }, 2000); // Give Discord RPC 2 seconds to connect

  // Set up IPC listener for song updates
  ipcMain.on('update-discord-activity', (event, songData) => {
    console.log('📡 Main process received song data:', songData);
    
    if (!songData) {
      console.error('❌ Song data is null or undefined');
      return;
    }
    
    // Handle "no song playing" state
    if (!songData.title || !songData.artist || songData.title === 'Choosing a song...') {
      console.log('⏸️  No song currently playing, setting idle Discord status');
      setActivity('Choosing a song...', 'Deciball Music', {
        albumArt: undefined,
        duration: undefined,
        startTime: undefined,
        currentTime: undefined,
        isPaused: true,
        spaceId: songData.spaceId,
        spaceName: songData.spaceName || 'Music Room'
      });
      return;
    }
    
    const options = {
      albumArt: songData.image,
      duration: songData.duration,
      startTime: songData.startTime,
      currentTime: songData.currentTime, // Current playback position
      isPaused: !songData.isPlaying, // Pass whether the song is paused
      spaceId: songData.spaceId,
      spaceName: songData.spaceName
    };
    
    console.log(`🎶 Setting Discord activity with options (connected: ${isConnected()}):`, JSON.stringify(options, null, 2));
    setActivity(songData.title, songData.artist, options);
  });

  // Handle app events
  app.on('before-quit', (event) => {
    console.log('🔄 App is preparing to quit...');
  });

  // Add global error handling
  process.on('uncaughtException', (error) => {
    console.error('💥 Uncaught Exception:', error);
  });

  process.on('unhandledRejection', (error) => {
    console.error('💥 Unhandled Rejection:', error);
  });
});

// Clean up resources before quitting
app.on('will-quit', () => {
  console.log('🧹 App is quitting, cleaning up Discord Embedded App SDK...');
  cleanupDiscordRPC();
});

// Handle app activation (macOS)
app.on('activate', () => {
  console.log('🔄 App activated');
  // On macOS it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (mainWindow === null) {
    console.log('📱 Recreating window on activation');
    createWindow();
  }
});

// Quit when all windows are closed
app.on('window-all-closed', () => {
  console.log('🚪 All windows closed');
  if (process.platform !== 'darwin') {
    console.log('💻 Quitting app (non-macOS)');
    app.quit();
  }
});
