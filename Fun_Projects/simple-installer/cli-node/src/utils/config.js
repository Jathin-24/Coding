import * as fs from 'fs';
import * as path from 'path';

const CONFIG_FILE = path.join(process.cwd(), '.setupx-config.json');

const DEFAULT_CONFIG = {
    verbose: false,
    preferredPlatform: process.platform === 'win32' ? 'win32' : (process.platform === 'darwin' ? 'darwin' : 'linux'),
    shortcuts: {
        'g': 'get',
        'h': 'history',
        'i': 'init',
        'c': 'config'
    }
};

export function getConfig() {
    if (fs.existsSync(CONFIG_FILE)) {
        try {
            const data = fs.readFileSync(CONFIG_FILE, 'utf-8');
            return { ...DEFAULT_CONFIG, ...JSON.parse(data) };
        } catch (e) {
            return DEFAULT_CONFIG;
        }
    }
    return DEFAULT_CONFIG;
}

export function updateConfig(updates) {
    const current = getConfig();
    const next = { ...current, ...updates };
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(next, null, 2));
    return next;
}
