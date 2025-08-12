const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Building Deciball Desktop Application...\n');

// Check if required files exist
const requiredFiles = [
    'index.js',
    'preload.js',
    'discord-embedded-sdk.js',
    'assets/icon.png'
];

console.log('📋 Checking required files...');
for (const file of requiredFiles) {
    if (!fs.existsSync(file)) {
        console.error(`❌ Required file missing: ${file}`);
        process.exit(1);
    } else {
        console.log(`✅ ${file}`);
    }
}

console.log('\n📦 Installing dependencies...');
try {
    execSync('npm install', { stdio: 'inherit' });
    console.log('✅ Dependencies installed successfully');
} catch (error) {
    console.error('❌ Failed to install dependencies');
    process.exit(1);
}

console.log('\n🔨 Building application for Windows...');
try {
    execSync('npm run build:win', { stdio: 'inherit' });
    console.log('\n🎉 Build completed successfully!');
    console.log('📁 Check the "dist" folder for your built application');
    console.log('📋 Built files:');
    console.log('   • Deciball Setup.exe (Windows Installer)');
    console.log('   • Deciball.exe (Portable Version)');
} catch (error) {
    console.error('❌ Build failed');
    console.error('Please check the error messages above');
    process.exit(1);
}

console.log('\n🚀 Your Deciball Desktop app is ready for distribution!');
