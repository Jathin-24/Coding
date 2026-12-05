// Single tutorial entry
export interface TutorialEntry {
    id: string;
    name: string;
    url: string;
    type: 'youtube' | 'website' | 'documentation';
    createdAt: string;
    notes?: string;
}

// Tutorial configuration stored per folder (supports multiple tutorials)
export interface TutorialConfig {
    tutorials: TutorialEntry[];
}

// Legacy single tutorial format (for migration)
export interface LegacyTutorialConfig {
    name: string;
    url: string;
    type: 'youtube' | 'website' | 'documentation';
    createdAt: string;
    notes?: string;
}

// Entry in global registry
export interface RegistryEntry {
    path: string;
    name: string;
    url: string;
    type: 'youtube' | 'website' | 'documentation';
    createdAt: string;
}

// Global registry structure
export interface Registry {
    folders: RegistryEntry[];
}

// Activity session log
export interface ActivitySession {
    folder: string;
    name: string;
    url: string;
    openedAt: string;
}

// Activity log structure
export interface ActivityLog {
    sessions: ActivitySession[];
}
