import * as fs from 'fs';
import * as path from 'path';

const HISTORY_FILE = path.join(process.cwd(), '.setupx-history.json');

export function logHistory(entry) {
    let history = [];

    if (fs.existsSync(HISTORY_FILE)) {
        const data = fs.readFileSync(HISTORY_FILE, 'utf-8');
        history = JSON.parse(data);
    }

    history.push(entry);
    fs.writeFileSync(HISTORY_FILE, JSON.stringify(history, null, 2));
}

export function getHistory() {
    if (fs.existsSync(HISTORY_FILE)) {
        const data = fs.readFileSync(HISTORY_FILE, 'utf-8');
        return JSON.parse(data);
    }
    return [];
}
