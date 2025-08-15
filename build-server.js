const express = require('express');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const multer = require('multer');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Store for build jobs
const buildJobs = new Map();

// API endpoint to create church app
app.post('/api/create-church-app', async (req, res) => {
    try {
        const { churchId, churchName, appName, appId } = req.body;
        
        if (!churchId || !churchName || !appName || !appId) {
            return res.status(400).json({ 
                error: 'Missing required fields: churchId, churchName, appName, appId' 
            });
        }

        // Generate unique job ID
        const jobId = `job-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        
        // Create job entry
        buildJobs.set(jobId, {
            status: 'started',
            churchName,
            appName,
            startTime: new Date(),
            progress: 0
        });

        // Start async build process
        buildChurchApp(jobId, { churchId, churchName, appName, appId });

        res.json({ 
            jobId, 
            message: 'Build started successfully',
            estimatedTime: '5-10 minutes'
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// API endpoint to check build status
app.get('/api/build-status/:jobId', (req, res) => {
    const { jobId } = req.params;
    const job = buildJobs.get(jobId);
    
    if (!job) {
        return res.status(404).json({ error: 'Job not found' });
    }
    
    res.json(job);
});

// API endpoint to download APK
app.get('/api/download/:jobId', (req, res) => {
    const { jobId } = req.params;
    const job = buildJobs.get(jobId);
    
    if (!job || job.status !== 'completed') {
        return res.status(404).json({ error: 'APK not ready' });
    }
    
    const apkPath = path.join(__dirname, 'builds', jobId, 'app-debug.apk');
    
    if (fs.existsSync(apkPath)) {
        res.download(apkPath, `${job.churchName}-app.apk`);
    } else {
        res.status(404).json({ error: 'APK file not found' });
    }
});

async function buildChurchApp(jobId, config) {
    const job = buildJobs.get(jobId);
    const { churchId, churchName, appName, appId } = config;
    
    try {
        // Update status
        job.status = 'building';
        job.progress = 10;
        
        // Create build directory
        const buildDir = path.join(__dirname, 'builds', jobId);
        fs.mkdirSync(buildDir, { recursive: true });
        
        // Copy project template
        job.progress = 20;
        await execAsync(`cp -r /path/to/your/project/template/* ${buildDir}/`);
        
        // Generate environment file
        job.progress = 30;
        const envContent = generateEnvironmentFile(churchId, churchName);
        fs.writeFileSync(path.join(buildDir, 'src/environments/environment.church.ts'), envContent);
        
        // Generate capacitor config
        job.progress = 40;
        const capacitorConfig = generateCapacitorConfig(appId, appName);
        fs.writeFileSync(path.join(buildDir, 'capacitor.config.ts'), capacitorConfig);
        
        // Install dependencies
        job.progress = 50;
        await execAsync('npm install', { cwd: buildDir });
        
        // Build web assets
        job.progress = 60;
        await execAsync('npm run build:church', { cwd: buildDir });
        
        // Add Android platform
        job.progress = 70;
        await execAsync('npx cap add android', { cwd: buildDir });
        
        // Sync to Android
        job.progress = 80;
        await execAsync('npx cap sync android', { cwd: buildDir });
        
        // Build APK
        job.progress = 90;
        await execAsync('./gradlew assembleDebug', { cwd: path.join(buildDir, 'android') });
        
        // Copy APK to accessible location
        job.progress = 95;
        const apkSource = path.join(buildDir, 'android/app/build/outputs/apk/debug/app-debug.apk');
        const apkDest = path.join(buildDir, 'app-debug.apk');
        fs.copyFileSync(apkSource, apkDest);
        
        // Mark as completed
        job.status = 'completed';
        job.progress = 100;
        job.completedTime = new Date();
        job.downloadUrl = `/api/download/${jobId}`;
        
    } catch (error) {
        job.status = 'failed';
        job.error = error.message;
        console.error(`Build failed for job ${jobId}:`, error);
    }
}

function generateEnvironmentFile(churchId, churchName) {
    return `export const environment = {
  production: true,
  base_url: 'https://iglesia-tech-api.e2api.com',
  api_url: '',
  stripe_key: 'pk_test_1oZ34jJFJPKacd1IuoFccKJu',
  redirect_url: 'https://redirect.iglesiatech.app',
  site_url: 'https://events.iglesiatech.app',
  singleChurchMode: true,
  churchId: '${churchId}',
  churchName: '${churchName}',
  firebase: {
    apiKey: 'AIzaSyCY_XOuio1JgIW6EmUhmP7SCbUj8fXQJw0',
    authDomain: 'igletechv1.firebaseapp.com',
    projectId: 'igletechv1',
    storageBucket: 'igletechv1.firebasestorage.app',
    messagingSenderId: '656473490321',
    appId: '1:656473490321:web:0ed1496532e9c6be8ad030',
    measurementId: 'G-F6BKQ4VWQJ'
  }
};
environment.api_url = \`\${environment.base_url}/api/iglesiaTechApp\`;`;
}

function generateCapacitorConfig(appId, appName) {
    return `import { CapacitorConfig } from '@capacitor/cli';
const config: CapacitorConfig = {
  appId: '${appId}',
  appName: '${appName}',
  webDir: 'www',
  bundledWebRuntime: false
};
export default config;`;
}

function execAsync(command, options = {}) {
    return new Promise((resolve, reject) => {
        exec(command, options, (error, stdout, stderr) => {
            if (error) reject(error);
            else resolve(stdout);
        });
    });
}

app.listen(PORT, () => {
    console.log(`🚀 Church APK Builder API running on http://localhost:${PORT}`);
    console.log(`📱 Web interface: http://localhost:${PORT}/church-apk-generator.html`);
});

module.exports = app;
