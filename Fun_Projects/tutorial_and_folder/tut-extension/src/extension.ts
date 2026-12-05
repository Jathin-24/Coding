import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
// import fetch from 'node-fetch'; // Built-in in VS Code extension host usually, but let's use dynamic import or require due to commonjs
const youtubeTranscript = require('youtube-transcript');
const cheerio = require('cheerio');
const fetch = require('node-fetch');

export function activate(context: vscode.ExtensionContext) {
    console.log('TUT Extension is now active!');

    const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
    const tutDataProvider = new TutDataProvider(workspaceRoot);
    const tutGlobalProvider = new TutGlobalDataProvider();

    vscode.window.registerTreeDataProvider('tutListView', tutDataProvider);
    vscode.window.registerTreeDataProvider('tutGlobalView', tutGlobalProvider);

    // Command: Open URL
    let openCommand = vscode.commands.registerCommand('tut.openTutorial', (urlOrItem: string | TutItem) => {
        const url = typeof urlOrItem === 'string' ? urlOrItem : urlOrItem.url;
        if (url) {
            vscode.env.openExternal(vscode.Uri.parse(url));
        }
    });

    // Command: Refresh
    let refreshCommand = vscode.commands.registerCommand('tut.refresh', () => {
        tutDataProvider.refresh();
        tutGlobalProvider.refresh();
    });

    // Command: Add Tutorial (Interactive)
    let addCommand = vscode.commands.registerCommand('tut.addTutorial', async () => {
        if (!workspaceRoot) {
            vscode.window.showErrorMessage('Please open a folder first to add tutorials.');
            return;
        }

        const url = await vscode.window.showInputBox({
            prompt: 'Enter Tutorial URL',
            placeHolder: 'https://youtube.com/...'
        });
        if (!url) return;

        const name = await vscode.window.showInputBox({
            prompt: 'Enter Tutorial Name',
            placeHolder: 'e.g. Project Setup'
        });
        if (!name) return;

        const notes = await vscode.window.showInputBox({
            prompt: 'Enter Notes (Optional)',
            placeHolder: 'Any specific context?'
        });

        await saveTutorialToLocal(workspaceRoot, {
            name,
            url,
            notes,
            createdAt: new Date().toISOString(),
            type: detectUrlType(url)
        });
        tutDataProvider.refresh();
        vscode.window.showInformationMessage(`✓ Tutorial "${name}" added!`);
    });

    // Command: Toggle Complete
    let toggleCompleteCommand = vscode.commands.registerCommand('tut.toggleComplete', async (item: TutItem) => {
        if (!workspaceRoot || !item.url) return;
        await toggleLocalTutorialStatus(workspaceRoot, item.url);
        tutDataProvider.refresh();
    });

    // Command: Add from Selection (Context Menu)
    let addFromSelectionCommand = vscode.commands.registerCommand('tut.addFromSelection', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor || !workspaceRoot) return;

        const selection = editor.document.getText(editor.selection).trim();
        if (!selection || !selection.startsWith('http')) {
            vscode.window.showErrorMessage('Please select a valid URL.');
            return;
        }

        const name = await vscode.window.showInputBox({ prompt: 'Enter Name for this Tutorial' });
        if (!name) return;

        await saveTutorialToLocal(workspaceRoot, {
            name,
            url: selection,
            createdAt: new Date().toISOString(),
            type: detectUrlType(selection)
        });
        tutDataProvider.refresh();
        vscode.window.showInformationMessage('✓ Linked as project tutorial!');
    });

    // Command: Edit Tutorial
    let editTutorialCommand = vscode.commands.registerCommand('tut.editTutorial', async (item: TutItem) => {
        if (!workspaceRoot || !item.url) return;
        await editLocalTutorial(workspaceRoot, item.url, async (target: any) => {
            const newName = await vscode.window.showInputBox({ prompt: 'Edit Name', value: target.name });
            if (newName !== undefined) target.name = newName;

            const newUrl = await vscode.window.showInputBox({ prompt: 'Edit URL', value: target.url });
            if (newUrl !== undefined) {
                target.url = newUrl;
                target.type = detectUrlType(newUrl);
            }

            const newNotes = await vscode.window.showInputBox({ prompt: 'Edit Notes', value: target.notes || '' });
            if (newNotes !== undefined) target.notes = newNotes;
        });
        tutDataProvider.refresh();
    });

    // Command: Edit Note (File Based)
    let editNoteInFileCommand = vscode.commands.registerCommand('tut.editNoteInFile', async (item: TutItem) => {
        if (!workspaceRoot) return;
        const targetUrl = item.url || item.parentUrl;
        if (!targetUrl) return;

        // Ensure .tut/notes directory exists
        const notesDir = path.join(workspaceRoot, '.tut', 'notes');
        if (!fs.existsSync(notesDir)) {
            fs.mkdirSync(notesDir, { recursive: true });
        }

        // 1. Try to find an existing file for this URL
        let noteFilePath: string | undefined;
        try {
            const files = fs.readdirSync(notesDir);
            for (const file of files) {
                if (file.endsWith('.md')) {
                    const fullPath = path.join(notesDir, file);
                    const content = fs.readFileSync(fullPath, 'utf-8');
                    // Check for URL in frontmatter
                    // Robust check: look for "url: <exact_url>"
                    if (content.includes(`url: ${targetUrl}`)) {
                        noteFilePath = fullPath;
                        break;
                    }
                }
            }
        } catch (e) { }

        // 2. If no existing file, generate a new one
        if (!noteFilePath) {
            // Generate a consistently safe filename using hash of URL to avoid dupes if name changes
            const safeName = (item.label || 'Note').toString().replace(/[^a-z0-9]/gi, '_').replace(/_+/g, '_').toLowerCase().substring(0, 30);
            const urlHash = Buffer.from(targetUrl).toString('base64').replace(/=/g, '').substring(0, 8);
            noteFilePath = path.join(notesDir, `${safeName}_${urlHash}.md`);

            let currentNote = item.notes || '';

            // If item has no notes attached but is a tutorial item, check config just in case
            if (!currentNote && item.contextValue?.includes('tutorial')) {
                const configPath = path.join(workspaceRoot, '.tutorial.json');
                if (fs.existsSync(configPath)) {
                    const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
                    const tutorials = config.tutorials || (config.name ? [config] : []);
                    const t = tutorials.find((x: any) => x.url === targetUrl);
                    if (t) currentNote = t.notes || '';
                }
            }

            const fileContent = `---
url: ${targetUrl}
created: ${new Date().toISOString()}
---

# Notes: ${item.label}

${currentNote}

<!-- Write your notes below. They will be auto-saved to your dashboard! -->
`;
            fs.writeFileSync(noteFilePath, fileContent);
        }

        const doc = await vscode.workspace.openTextDocument(noteFilePath);
        vscode.window.showTextDocument(doc);
    });

    // Watch for note file saves
    vscode.workspace.onDidSaveTextDocument(async (doc) => {
        if (!workspaceRoot) return;
        const notesDir = path.join(workspaceRoot, '.tut', 'notes');

        if (path.dirname(doc.fileName).toLowerCase().startsWith(notesDir.toLowerCase())) {
            const content = doc.getText();
            // Looser match for the URL in frontmatter
            const match = content.match(/url:\s*(https?:\/\/[^\s\n]+)/);

            if (match) {
                const targetUrl = match[1].trim();
                // Extract everything after the frontmatter (second ---)
                const noteParts = content.split('---');
                const newNote = noteParts.length > 2 ? noteParts.slice(2).join('---').trim() : content;

                // Remove comments
                const cleanNote = newNote.replace(/<!--[\s\S]*?-->/g, '').trim();

                await editLocalTutorial(workspaceRoot, targetUrl, (target: any) => {
                    target.notes = cleanNote.substring(0, 100) + (cleanNote.length > 100 ? '...' : ''); // Store preview
                });
                tutDataProvider.refresh();
            }
        }
    });

    // Command: Fetch Content (Transcript/Summary)
    let fetchContentCommand = vscode.commands.registerCommand('tut.fetchContent', async (item: TutItem) => {
        if (!workspaceRoot || !item.url) return;

        vscode.window.withProgress({
            location: vscode.ProgressLocation.Notification,
            title: "Fetching content...",
            cancellable: false
        }, async (progress) => {
            try {
                let content = '';
                // Fake User-Agent for better success rate
                const headers = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36' };

                if (item.type === 'youtube') {
                    progress.report({ message: "Downloading transcript..." });
                    try {
                        const transcript = await youtubeTranscript.default.fetchTranscript(item.url);
                        content = transcript.map((t: any) => t.text).join(' ');
                    } catch (e) {
                        // Fallback 1: Force English
                        try {
                            const transcript = await youtubeTranscript.default.fetchTranscript(item.url, { lang: 'en' });
                            content = transcript.map((t: any) => t.text).join(' ');
                        } catch (e2) {
                            // Fallback 2: Manual Scraping (Robust)
                            try {
                                content = await fetchYouTubeManual(item.url);
                            } catch (e3) {
                                console.error('All fetch methods failed', e3);
                                throw new Error('No transcripts found');
                            }
                        }
                    }
                } else {
                    progress.report({ message: "Fetching website..." });
                    const res = await fetch(item.url, { headers });
                    const text = await res.text();
                    const $ = cheerio.load(text);
                    $('script').remove();
                    $('style').remove();
                    content = $('body').text().replace(/\s\s+/g, ' ').trim();
                }

                if (!content || content.length < 10) throw new Error("Empty content");

                // Save content
                await editLocalTutorial(workspaceRoot, item.url, (target: any) => {
                    target.content = content;
                    target.contentDate = new Date().toISOString();
                });

                vscode.window.showInformationMessage('✓ Content fetched and saved!');
                tutDataProvider.refresh();

            } catch (err) {
                vscode.window.showErrorMessage('Failed to fetch content. Video may not have captions.');
            }
        });
    });

    // Command: View Content
    let viewContentCommand = vscode.commands.registerCommand('tut.viewContent', async (item: TutItem) => {
        if (!workspaceRoot) return;

        let targetUrl = item.url;
        if (item.type === 'content' && item.parentUrl) targetUrl = item.parentUrl;

        // Read content from json
        const configPath = path.join(workspaceRoot, '.tutorial.json');
        if (!fs.existsSync(configPath)) return;
        const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
        const tutorials = config.tutorials || (config.name ? [config] : []);
        const target = tutorials.find((t: any) => t.url === targetUrl);

        if (target && target.content) {
            const doc = await vscode.workspace.openTextDocument({
                content: `SOURCE: ${target.url}\nFETCHED: ${target.contentDate}\n\n${target.content}`,
                language: 'markdown'
            });
            vscode.window.showTextDocument(doc);
        } else {
            vscode.window.showInformationMessage('No content fetched yet. Right click -> "Fetch Transcript/Content" first.');
        }
    });

    // Sync views on file changes
    const localWatcher = vscode.workspace.createFileSystemWatcher('**/.tutorial.json');
    localWatcher.onDidChange(() => tutDataProvider.refresh());
    localWatcher.onDidCreate(() => tutDataProvider.refresh());
    localWatcher.onDidDelete(() => tutDataProvider.refresh());

    // Global Registry Watcher
    const registryPath = path.join(os.homedir(), '.tut', 'registry.json');
    if (fs.existsSync(registryPath)) {
        const globalWatcher = vscode.workspace.createFileSystemWatcher(new vscode.RelativePattern(path.dirname(registryPath), 'registry.json'));
        globalWatcher.onDidChange(() => tutGlobalProvider.refresh());
        context.subscriptions.push(globalWatcher);
    }

    context.subscriptions.push(
        openCommand,
        refreshCommand,
        addCommand,
        toggleCompleteCommand,
        addFromSelectionCommand,
        editTutorialCommand,
        editNoteInFileCommand,
        fetchContentCommand,
        viewContentCommand,
        localWatcher
    );
}

async function fetchYouTubeManual(url: string): Promise<string> {
    // Fake User-Agent is crucial for raw scraping
    const headers = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36' };

    const res = await fetch(url, { headers });
    const text = await res.text();
    // Look for captionTracks
    const match = text.match(/"captionTracks":\s*(\[.*?\])/);
    if (!match) throw new Error("No captionTracks found in HTML");

    const tracks = JSON.parse(match[1]);
    const track = tracks.find((t: any) => t.languageCode === 'en') || tracks[0];
    if (!track) throw new Error("No suitable track");

    const xmlRes = await fetch(track.baseUrl, { headers });
    const xml = await xmlRes.text();

    // Simple regex parse for XML text
    // <text start="0.2" dur="3.4">Hello world</text>
    const lines = xml.match(/<text[^>]*>(.*?)<\/text>/g);
    if (!lines) return "";

    return lines.map((l: string) => {
        return l.replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
    }).join(' ');
}

// --- Data Providers ---

class TutDataProvider implements vscode.TreeDataProvider<TutItem> {
    private _onDidChangeTreeData: vscode.EventEmitter<TutItem | undefined | void> = new vscode.EventEmitter<TutItem | undefined | void>();
    readonly onDidChangeTreeData: vscode.Event<TutItem | undefined | void> = this._onDidChangeTreeData.event;

    constructor(private workspaceRoot: string | undefined) { }

    refresh(): void {
        this._onDidChangeTreeData.fire();
    }

    getTreeItem(element: TutItem): vscode.TreeItem {
        return element;
    }

    async getChildren(element?: TutItem): Promise<TutItem[]> {
        if (!this.workspaceRoot) return [];

        if (element) {
            if (element.contextValue?.startsWith('tutorial')) {
                const subItems: TutItem[] = [];
                // Pass parentUrl for editing
                if (element.notes) subItems.push(new TutItem('📝 ' + element.notes, '', 'note', vscode.TreeItemCollapsibleState.None, undefined, undefined, false, undefined, element.url));
                if (element.hasContent) subItems.push(new TutItem('📄 (View Content)', '', 'content', vscode.TreeItemCollapsibleState.None, undefined, undefined, false, undefined, element.url));
                if (element.date) {
                    const d = new Date(element.date);
                    subItems.push(new TutItem('📅 ' + d.toLocaleDateString(), '', 'date', vscode.TreeItemCollapsibleState.None));
                }
                return subItems;
            }
            return [];
        } else {
            const configPath = path.join(this.workspaceRoot, '.tutorial.json');
            if (fs.existsSync(configPath)) {
                try {
                    const content = fs.readFileSync(configPath, 'utf-8');
                    const config = JSON.parse(content);
                    const tutorials = config.tutorials || (config.name ? [config] : []);

                    if (tutorials.length === 0) return [new TutItem('No tutorials linked', '', 'empty', vscode.TreeItemCollapsibleState.None)];

                    return tutorials.map((t: any) => new TutItem(
                        t.name,
                        t.url,
                        t.type,
                        t.notes || t.content ? vscode.TreeItemCollapsibleState.Collapsed : vscode.TreeItemCollapsibleState.None,
                        t.notes,
                        t.createdAt,
                        !!t.completed,
                        undefined,
                        undefined,
                        !!t.content
                    ));
                } catch (e) {
                    return [new TutItem('Error reading .tutorial.json', '', 'error', vscode.TreeItemCollapsibleState.None)];
                }
            } else {
                return [new TutItem('No .tutorial.json found in workspace', '', 'empty', vscode.TreeItemCollapsibleState.None)];
            }
        }
    }
}

class TutGlobalDataProvider implements vscode.TreeDataProvider<TutItem> {
    private _onDidChangeTreeData: vscode.EventEmitter<TutItem | undefined | void> = new vscode.EventEmitter<TutItem | undefined | void>();
    readonly onDidChangeTreeData: vscode.Event<TutItem | undefined | void> = this._onDidChangeTreeData.event;

    refresh(): void {
        this._onDidChangeTreeData.fire();
    }

    getTreeItem(element: TutItem): vscode.TreeItem {
        return element;
    }

    async getChildren(element?: TutItem): Promise<TutItem[]> {
        if (element) return [];

        const registryDir = path.join(os.homedir(), '.tut');
        const registryPath = path.join(registryDir, 'registry.json');

        if (fs.existsSync(registryPath)) {
            try {
                const content = fs.readFileSync(registryPath, 'utf-8');
                const registry = JSON.parse(content);
                if (!Array.isArray(registry)) return [];

                return registry.map((r: any) => new TutItem(
                    r.name,
                    r.url,
                    r.type,
                    vscode.TreeItemCollapsibleState.None,
                    undefined,
                    r.createdAt,
                    false,
                    r.path
                ));
            } catch (e) {
                console.error('Error loading registry:', e);
                return [new TutItem('Error reading Global Registry', '', 'error', vscode.TreeItemCollapsibleState.None)];
            }
        }
        return [new TutItem('Global Registry empty or not found', '', 'empty', vscode.TreeItemCollapsibleState.None)];
    }
}

// --- Item Model ---

class TutItem extends vscode.TreeItem {
    constructor(
        public readonly label: string,
        public readonly url: string,
        public readonly type: string,
        public readonly collapsibleState: vscode.TreeItemCollapsibleState,
        public readonly notes?: string,
        public readonly date?: string,
        public readonly completed: boolean = false,
        public readonly folderPath?: string,
        public readonly parentUrl?: string,
        public readonly hasContent: boolean = false
    ) {
        super(label, collapsibleState);

        this.tooltip = this.generateTooltip();
        this.description = this.folderPath ? path.basename(this.folderPath) : this.getTypeLabel(type);

        if (completed) {
            this.label = `(Done) ${this.label}`;
            this.contextValue = 'tutorial-completed';
        } else if (url) {
            this.contextValue = 'tutorial';
        } else if (type === 'note') {
            this.contextValue = 'note';
        } else if (type === 'content') {
            this.contextValue = 'content';
        }

        // Icons logic
        if (type === 'note') {
            this.iconPath = new vscode.ThemeIcon('comment-discussion');
        } else if (type === 'content') {
            this.iconPath = new vscode.ThemeIcon('file-text');
            this.command = { command: 'tut.viewContent', title: 'View Content', arguments: [{ url: parentUrl }] } as any;
        } else if (type === 'date') {
            this.iconPath = new vscode.ThemeIcon('calendar');
        } else {
            const iconName = completed ? 'check-all' : this.getIconForType(type);
            const iconColor = completed ? 'charts.green' : this.getColorForType(type);
            this.iconPath = new vscode.ThemeIcon(iconName, new vscode.ThemeColor(iconColor));
        }

        if (this.url && type !== 'content') {
            this.command = {
                command: 'tut.openTutorial',
                title: 'Open Tutorial',
                arguments: [this]
            };
        }
    }

    private getIconForType(type: string): string {
        switch (type) {
            case 'youtube': return 'play-circle';
            case 'documentation': return 'book';
            case 'website': return 'globe';
            default: return 'info';
        }
    }

    private getColorForType(type: string): string {
        switch (type) {
            case 'youtube': return 'charts.red';
            case 'documentation': return 'charts.blue';
            case 'website': return 'charts.green';
            default: return 'foreground';
        }
    }

    private getTypeLabel(type: string): string {
        const labels: any = { youtube: 'Video', documentation: 'Docs', website: 'Link' };
        return labels[type] || '';
    }

    private generateTooltip(): vscode.MarkdownString {
        const md = new vscode.MarkdownString('', true);
        md.appendMarkdown(`### ${this.label}\n\n`);
        if (this.url) md.appendMarkdown(`**URL:** [${this.url}](${this.url})\n\n`);
        if (this.folderPath) md.appendMarkdown(`**Project Path:** \`${this.folderPath}\`\n\n`);

        if (this.hasContent) md.appendMarkdown(`\n\n*(Transcript/Content Cached)*\n`);

        if (this.type === 'youtube' && this.url) {
            let videoId = '';
            if (this.url.includes('v=')) {
                videoId = this.url.split('v=')[1].split('&')[0];
            } else if (this.url.includes('youtu.be/')) {
                videoId = this.url.split('youtu.be/')[1];
            }
            if (videoId) {
                md.appendMarkdown(`![Thumbnail](https://img.youtube.com/vi/${videoId}/mqdefault.jpg)\n\n`);
            }
        }

        if (this.notes) md.appendMarkdown(`---\n**Notes:**  \n${this.notes}`);
        return md;
    }
}

// --- Helpers ---

function detectUrlType(url: string): string {
    if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube';
    if (url.includes('docs') || url.includes('documentation') || url.includes('gitbook') || url.includes('wiki')) return 'documentation';
    return 'website';
}

async function editLocalTutorial(workspaceRoot: string, url: string, callback: (target: any) => void | Promise<void>) {
    const configPath = path.join(workspaceRoot, '.tutorial.json');
    if (!fs.existsSync(configPath)) return;
    try {
        const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
        const tutorials = config.tutorials || (config.name ? [config] : []);
        const target = tutorials.find((t: any) => t.url === url);
        if (target) {
            await callback(target);
            config.tutorials = tutorials;
            fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
        }
    } catch (e) { }
}

async function saveTutorialToLocal(workspaceRoot: string, tutorial: any) {
    const configPath = path.join(workspaceRoot, '.tutorial.json');
    let config: any = { tutorials: [] };

    if (fs.existsSync(configPath)) {
        try {
            config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
            if (!config.tutorials) config.tutorials = config.name ? [config] : [];
        } catch (e) { }
    }

    config.tutorials.push(tutorial);
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
}

async function toggleLocalTutorialStatus(workspaceRoot: string, url: string): Promise<boolean> {
    const configPath = path.join(workspaceRoot, '.tutorial.json');
    if (!fs.existsSync(configPath)) return false;

    try {
        const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
        const tutorials = config.tutorials || (config.name ? [config] : []);

        tutorials.forEach((t: any) => {
            if (t.url === url) t.completed = !t.completed;
        });

        config.tutorials = tutorials;
        fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
        return true;
    } catch (e) {
        return false;
    }
}

export function deactivate() { }
