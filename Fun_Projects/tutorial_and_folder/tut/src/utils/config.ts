import fs from 'fs';
import path from 'path';
import type { TutorialConfig, TutorialEntry, LegacyTutorialConfig } from '../types/index.js';

const CONFIG_FILE = '.tutorial.json';

// Generate unique ID
function generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

// Get config file path for a directory
export function getConfigPath(dir: string = process.cwd()): string {
    return path.join(dir, CONFIG_FILE);
}

// Check if current folder has tutorials linked
export function hasConfig(dir: string = process.cwd()): boolean {
    return fs.existsSync(getConfigPath(dir));
}

// Migrate legacy config to new format
function migrateLegacyConfig(legacy: LegacyTutorialConfig): TutorialConfig {
    return {
        tutorials: [{
            id: generateId(),
            name: legacy.name,
            url: legacy.url,
            type: legacy.type,
            createdAt: legacy.createdAt,
            notes: legacy.notes
        }]
    };
}

// Check if config is legacy format
function isLegacyConfig(data: any): data is LegacyTutorialConfig {
    return data && typeof data.name === 'string' && typeof data.url === 'string' && !data.tutorials;
}

// Get tutorial config for a folder
export function getConfig(dir: string = process.cwd()): TutorialConfig | null {
    const configPath = getConfigPath(dir);
    if (!fs.existsSync(configPath)) {
        return null;
    }
    const data = JSON.parse(fs.readFileSync(configPath, 'utf-8'));

    // Migrate legacy format if needed
    if (isLegacyConfig(data)) {
        const migrated = migrateLegacyConfig(data);
        saveConfig(migrated, dir);
        return migrated;
    }

    return data;
}

// Get all tutorials for a folder
export function getTutorials(dir: string = process.cwd()): TutorialEntry[] {
    const config = getConfig(dir);
    return config?.tutorials || [];
}

// Get a specific tutorial by ID
export function getTutorialById(id: string, dir: string = process.cwd()): TutorialEntry | undefined {
    return getTutorials(dir).find(t => t.id === id);
}

// Save tutorial config to folder
export function saveConfig(config: TutorialConfig, dir: string = process.cwd()): void {
    const configPath = getConfigPath(dir);
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
}

// Add a new tutorial
export function addTutorial(tutorial: Omit<TutorialEntry, 'id'>, dir: string = process.cwd()): TutorialEntry {
    const config = getConfig(dir) || { tutorials: [] };
    const newTutorial: TutorialEntry = {
        id: generateId(),
        ...tutorial
    };
    config.tutorials.push(newTutorial);
    saveConfig(config, dir);
    return newTutorial;
}

// Update an existing tutorial
export function updateTutorial(id: string, updates: Partial<Omit<TutorialEntry, 'id'>>, dir: string = process.cwd()): boolean {
    const config = getConfig(dir);
    if (!config) return false;

    const index = config.tutorials.findIndex(t => t.id === id);
    if (index === -1) return false;

    config.tutorials[index] = { ...config.tutorials[index], ...updates };
    saveConfig(config, dir);
    return true;
}

// Remove a tutorial by ID
export function removeTutorial(id: string, dir: string = process.cwd()): boolean {
    const config = getConfig(dir);
    if (!config) return false;

    const originalLength = config.tutorials.length;
    config.tutorials = config.tutorials.filter(t => t.id !== id);

    if (config.tutorials.length === 0) {
        // Remove file if no tutorials left
        removeConfig(dir);
        return originalLength > 0;
    }

    saveConfig(config, dir);
    return config.tutorials.length < originalLength;
}

// Remove entire config file
export function removeConfig(dir: string = process.cwd()): boolean {
    const configPath = getConfigPath(dir);
    if (fs.existsSync(configPath)) {
        fs.unlinkSync(configPath);
        return true;
    }
    return false;
}

// Detect URL type
export function detectUrlType(url: string): 'youtube' | 'website' | 'documentation' {
    const lowerUrl = url.toLowerCase();
    if (lowerUrl.includes('youtube.com') || lowerUrl.includes('youtu.be')) {
        return 'youtube';
    }
    if (lowerUrl.includes('docs.') || lowerUrl.includes('/docs') || lowerUrl.includes('documentation')) {
        return 'documentation';
    }
    return 'website';
}
