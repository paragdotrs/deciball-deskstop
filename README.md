# Deciball Desktop App

An Electron-based desktop application for Deciball music platform with Discord integration.

## Discord Integration Options

This app supports two types of Discord integration:

### Option 1: Discord RPC (Recommended for External Apps)
- ✅ **Rich presence** with detailed track information
- ✅ **Spotify-like progress bar** showing real-time playback progress
- ✅ Clickable buttons to join music rooms
- ✅ Album art display
- ✅ **Works with external Electron applications**
- ❌ Requires Discord application setup

### Option 2: Discord Embedded App SDK (Discord Activities Only)
- ✅ **"Listening to" status** with proper Discord activity type
- ✅ Modern Discord SDK
- ❌ **Only works for Discord Activities/Apps that run inside Discord**
- ❌ **Not suitable for external Electron applications**

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Choose Integration Type

In `index.js`, set the `INTEGRATION_TYPE` variable:
```javascript
const INTEGRATION_TYPE = 'rpc';        // Recommended for external Electron apps
// const INTEGRATION_TYPE = 'embedded-sdk'; // Only for Discord Activities (inside Discord)
```

### 3. Discord Application Setup

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application" and give it a name (e.g., "Deciball Music")
3. Copy the **Application ID** from the "General Information" section

### 4. Upload Art Assets

Go to "Rich Presence" → "Art Assets" and upload images:
- `deciball_logo` (large image, 1024x1024)
- `deciball_icon` (small image, 256x256)
- `play_icon` (play button icon)
- `pause_icon` (pause button icon)

### 5. Environment Configuration

1. Copy `.env.example` to `.env`:
   ```bash
   copy .env.example .env
   ```

2. Fill in your Discord Client ID in the `.env` file:
   ```env
   DISCORD_CLIENT_ID=1399126402510618688
   ```

### 6. Run the Application

```bash
npm run dev
```

## Features

### Discord RPC Features (INTEGRATION_TYPE = 'rpc')
- **🎵 Rich Presence**: Detailed track information
- **📊 Progress Bar**: Shows playback progress like Spotify
- **🖼️ Album Art**: Displays track artwork
- **🔗 Join Buttons**: Clickable buttons to join music rooms
- **�️ External App Support**: Works perfectly with Electron applications
- **⚡ Reliable**: Stable connection with automatic reconnection

### Discord Embedded App SDK Features (INTEGRATION_TYPE = 'embedded-sdk')
- **🎵 "Listening to" Status**: Shows proper "Listening to Deciball" status
- **📊 Real-time Progress Bar**: Shows current playback position like Spotify
- **� Modern SDK**: Uses latest Discord Embedded App SDK
- ❌ **Only for Discord Activities**: Not suitable for external applications
- ❌ **Connection Issues**: Won't work with standalone Electron apps

## Discord Embedded App SDK Implementation

The Discord Embedded App SDK provides the most authentic Discord experience:

```javascript
// Activity with type 2 (LISTENING)
const activity = {
    type: 2, // LISTENING activity type - shows "Listening to"
    details: track,
    state: `by ${artist}`,
    timestamps: {
        start: startTimestamp,
        end: endTimestamp
    },
    assets: {
        large_image: 'deciball_logo',
        large_text: `${track} - ${artist}`,
        small_image: 'play_icon',
        small_text: 'Playing on Deciball'
    },
    buttons: [
        { label: 'Join Music Room', url: 'https://deciball-main.vercel.app/space/123' }
    ]
};

await discordSdk.commands.setActivity({ activity });
```

## Progress Bar Implementation

The progress bar calculates timestamps to create a Spotify-like experience:

```javascript
const now = Date.now();
const startTimestamp = now - (currentTime * 1000); // When song started
const endTimestamp = startTimestamp + (duration * 1000); // When song ends
```

This creates a progress bar that:
- Shows the correct current position
- Advances in real-time
- Displays time remaining
- Pauses when the track is paused

## Troubleshooting

### "Listening to" Not Showing
- Make sure `INTEGRATION_TYPE = 'embedded-sdk'` in `index.js`
- Verify your Discord Client ID is correct
- Check that Discord is running and updated
- Ensure you've uploaded art assets to your Discord application

### Progress Bar Not Working
- Verify timestamps are being calculated correctly
- Check console logs for timestamp validation errors
- Ensure `currentTime` and `duration` are provided in seconds

### SDK Connection Issues
- Discord must be running on your computer
- Make sure no other applications are using the same Client ID
- Check console logs for specific error messages
- Try restarting Discord and the application

## File Structure

- `index.js` - Main Electron process and integration selector
- `discord-embedded-sdk.js` - **Discord Embedded App SDK integration (recommended)**
- `discord-rpc-alternative.js` - Discord RPC integration
- `preload.js` - Bridge between renderer and main process
- `package.json` - Dependencies and scripts

## License

ISC
