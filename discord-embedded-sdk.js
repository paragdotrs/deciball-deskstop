
require('dotenv').config();
const { Client } = require('@xhayper/discord-rpc');

let client = null;
let isConnected = false;
let reconnectInterval = null;

async function startDiscordRPC() {
    if (client) {
        console.log('Discord RPC already initialized');
        return;
    }
    
    console.log('🎮 Initializing Discord RPC client...');
    
    try {
        client = new Client({
            clientId: "1399126402510618688"
        });

        client.on("ready", () => {
            console.log('✅ Discord RPC connected successfully');
            isConnected = true;
            
            // Set immediate welcome activity (no timestamps for static status)
            client.user?.setActivity({
                details: 'Just Opened Deciball',
                state: 'Ready to Listen',
                type: 2,
                largeImageKey: 'deciball_logo',
                largeImageText: 'Deciball - Music Together',
                smallImageKey: 'play_icon',
                smallImageText: 'Ready to Play'
                // No timestamps for welcome message
            }).catch(err => console.error('Error setting welcome activity:', err));
        });

        client.on("disconnected", () => {
            console.log('❌ Discord RPC disconnected');
            isConnected = false;
            
            // Try to reconnect after 5 seconds
            setTimeout(() => {
                if (!isConnected && !client) {
                    console.log('🔄 Attempting to reconnect Discord RPC...');
                    startDiscordRPC();
                }
            }, 5000);
        });

        // Login immediately
        await client.login();
        console.log('🎯 Discord RPC login initiated');
        
    } catch (error) {
        console.error('❌ Error initializing Discord SDK:', error);
        isConnected = false;
        client = null;
        
        // Retry after 3 seconds
        setTimeout(() => {
            console.log('🔄 Retrying Discord RPC connection...');
            startDiscordRPC();
        }, 3000);
    }
}



async function setActivity(track, artist, options = {}) {
    if (!client || !isConnected) {
        console.warn('Cannot set Discord activity - not connected');
        return;
    }

    console.log('Setting Discord activity:', { track, artist, options: { ...options, albumArt: options?.albumArt ? '(url omitted)' : undefined } });
    
    try {
        // Base activity object
        const activity = {
            details: track,
            state: artist,
            type: 2, // Type 2 is for "Listening to"
            largeImageKey: options?.albumArt || 'deciball_logo',
            smallImageKey: options?.isPaused ? 'pause_icon' : 'play_icon',
            smallImageText: options?.isPaused ? 'Paused' : (options?.spaceName ? `Playing in ${options.spaceName}` : 'Playing on Deciball')
        };
        
        // Only add timestamps if we have valid duration and current time AND not paused
        if (options.duration && options.currentTime !== undefined && !options.isPaused) {
            const durationMs = options.duration * 1000;
            const currentPositionMs = options.currentTime * 1000;
            
            // Discord expects timestamps in seconds, not milliseconds
            activity.startTimestamp = Math.floor((Date.now() - currentPositionMs) / 1000);
            activity.endTimestamp = Math.floor((Date.now() - currentPositionMs + durationMs) / 1000);
        }
        
        // Only add buttons if we have a spaceId
        if (options?.spaceId) {
            activity.buttons = [
                {
                    label: "Coming Soon",
                    url: `https://zeusnotfound.tech`
                }
            ];
        }

        await client.user?.setActivity(activity);
        
    } catch (error) {
        console.error('❌ Error setting Discord activity:', error);
    }
}


function cleanupDiscordRPC() {
    // Clear reconnect interval
    if (reconnectInterval) {
        clearInterval(reconnectInterval);
        reconnectInterval = null;
    }
    
    // Disconnect the client
    if (client) {
        try {
            client.destroy();
        } catch (error) {
            console.error('Error destroying Discord client:', error);
        }
        client = null;
    }
    
    isConnected = false;
}

module.exports = {
    startDiscordRPC,
    setActivity,
    cleanupDiscordRPC,
    isConnected: () => isConnected
};
