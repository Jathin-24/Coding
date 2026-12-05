export interface ScriptConfig {
    check?: string;
    install: string;
    configure?: string[];
}

export interface ToolVersion {
    version: string;
    recommended?: boolean;
    scripts: {
        win32?: ScriptConfig;
        darwin?: ScriptConfig;
        linux?: ScriptConfig;
    };
}

export interface InputPrompt {
    id: string;
    prompt: string;
    default?: string;
}

export interface ToolTemplate {
    id: string;
    name: string;
    versions: ToolVersion[];
    inputs?: InputPrompt[];
}

export interface HistoryEntry {
    toolId: string;
    version: string;
    timestamp: string;
    status: 'success' | 'failed';
    actions: string[];
}
