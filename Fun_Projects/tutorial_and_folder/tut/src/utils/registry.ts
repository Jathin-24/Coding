import fs from 'fs';
import path from 'path';
import os from 'os';
import type { Registry, RegistryEntry } from '../types/index.js';

const TUT_DIR = path.join(os.homedir(), '.tut');
const REGISTRY_FILE = path.join(TUT_DIR, 'registry.json');

// Ensure .tut directory exists
function ensureDir(): void {
    if (!fs.existsSync(TUT_DIR)) {
        fs.mkdirSync(TUT_DIR, { recursive: true });
    }
}

// Get current registry
export function getRegistry(): Registry {
    ensureDir();
    if (!fs.existsSync(REGISTRY_FILE)) {
        return { folders: [] };
    }
    const data = fs.readFileSync(REGISTRY_FILE, 'utf-8');
    return JSON.parse(data);
}

// Save registry
export function saveRegistry(registry: Registry): void {
    ensureDir();
    fs.writeFileSync(REGISTRY_FILE, JSON.stringify(registry, null, 2));
}

// Add entry to registry
export function addToRegistry(entry: RegistryEntry): void {
    const registry = getRegistry();
    // Remove existing entry for same path
    registry.folders = registry.folders.filter(f => f.path !== entry.path);
    registry.folders.push(entry);
    saveRegistry(registry);
}

// Remove entry from registry
export function removeFromRegistry(folderPath: string): void {
    const registry = getRegistry();
    registry.folders = registry.folders.filter(f => f.path !== folderPath);
    saveRegistry(registry);
}

// Find entry in registry
export function findInRegistry(folderPath: string): RegistryEntry | undefined {
    const registry = getRegistry();
    return registry.folders.find(f => f.path === folderPath);
}
