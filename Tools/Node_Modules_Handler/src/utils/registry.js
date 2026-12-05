const fs = require('fs');
const path = require('path');
const os = require('os');

const REGISTRY_DIR = path.join(os.homedir(), '.nmh');
const REGISTRY_FILE = path.join(REGISTRY_DIR, 'registry.json');
const CONFIG_FILE = path.join(REGISTRY_DIR, 'config.json');

// Ensure registry directory exists
if (!fs.existsSync(REGISTRY_DIR)) {
    fs.mkdirSync(REGISTRY_DIR, { recursive: true });
}

function loadRegistry() {
    try {
        if (fs.existsSync(REGISTRY_FILE)) {
            return JSON.parse(fs.readFileSync(REGISTRY_FILE, 'utf-8'));
        }
    } catch (e) { }
    return { tracked: [], totalCleaned: 0, lastScan: null };
}

function saveRegistry(registry) {
    fs.writeFileSync(REGISTRY_FILE, JSON.stringify(registry, null, 2), 'utf-8');
}

function loadConfig() {
    try {
        if (fs.existsSync(CONFIG_FILE)) {
            return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf-8'));
        }
    } catch (e) { }
    return { scanRoots: [path.join(os.homedir(), 'Documents', 'Coding')] };
}

function saveConfig(config) {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), 'utf-8');
}

module.exports = {
    loadRegistry,
    saveRegistry,
    loadConfig,
    saveConfig,
    REGISTRY_FILE,
    REGISTRY_DIR
};
