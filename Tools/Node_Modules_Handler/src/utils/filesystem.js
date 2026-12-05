const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function getDirSizeFast(dirPath) {
    try {
        const cmd = `powershell -NoProfile -Command "(Get-ChildItem -Path '${dirPath.replace(/'/g, "''")}' -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum"`;
        const result = execSync(cmd, { encoding: 'utf-8', timeout: 30000, stdio: ['pipe', 'pipe', 'pipe'] }).trim();
        return parseInt(result) || 0;
    } catch (e) {
        try {
            let size = 0;
            const entries = fs.readdirSync(dirPath, { withFileTypes: true });
            for (const entry of entries) {
                if (entry.isFile()) {
                    size += fs.statSync(path.join(dirPath, entry.name)).size;
                }
            }
            return size;
        } catch (e2) { return 0; }
    }
}

function findNodeModules(rootDir, maxDepth = 6) {
    const results = [];
    function walk(dir, depth) {
        if (depth > maxDepth) return;
        try {
            const entries = fs.readdirSync(dir, { withFileTypes: true });
            for (const entry of entries) {
                if (!entry.isDirectory()) continue;
                if (entry.name.startsWith('.') || entry.name === '__pycache__' || entry.name === 'venv') continue;

                const fullPath = path.join(dir, entry.name);
                if (entry.name === 'node_modules') {
                    results.push({
                        projectPath: dir,
                        nodeModulesPath: fullPath,
                        projectName: path.basename(dir),
                    });
                    continue;
                }
                walk(fullPath, depth + 1);
            }
        } catch (e) { }
    }
    walk(rootDir, 0);
    return results;
}

module.exports = {
    formatBytes,
    getDirSizeFast,
    findNodeModules
};
