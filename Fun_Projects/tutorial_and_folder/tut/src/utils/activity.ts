import fs from 'fs';
import path from 'path';
import os from 'os';
import type { ActivityLog, ActivitySession } from '../types/index.js';

const TUT_DIR = path.join(os.homedir(), '.tut');
const ACTIVITY_FILE = path.join(TUT_DIR, 'activity.json');

// Ensure .tut directory exists
function ensureDir(): void {
    if (!fs.existsSync(TUT_DIR)) {
        fs.mkdirSync(TUT_DIR, { recursive: true });
    }
}

// Get activity log
export function getActivityLog(): ActivityLog {
    ensureDir();
    if (!fs.existsSync(ACTIVITY_FILE)) {
        return { sessions: [] };
    }
    const data = fs.readFileSync(ACTIVITY_FILE, 'utf-8');
    return JSON.parse(data);
}

// Save activity log
export function saveActivityLog(log: ActivityLog): void {
    ensureDir();
    fs.writeFileSync(ACTIVITY_FILE, JSON.stringify(log, null, 2));
}

// Log a new session
export function logSession(session: Omit<ActivitySession, 'openedAt'>): void {
    const log = getActivityLog();
    log.sessions.push({
        ...session,
        openedAt: new Date().toISOString()
    });
    // Keep only last 100 sessions
    if (log.sessions.length > 100) {
        log.sessions = log.sessions.slice(-100);
    }
    saveActivityLog(log);
}

// Get recent sessions
export function getRecentSessions(count: number = 10): ActivitySession[] {
    const log = getActivityLog();
    return log.sessions.slice(-count).reverse();
}
