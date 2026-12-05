const fs = require('fs');
const path = require('path');
const colors = require('../utils/colors');
const { loadRegistry, saveRegistry } = require('../utils/registry');
const { formatBytes, getDirSizeFast } = require('../utils/filesystem');

const c = colors;

function cmdTrack(projectPath) {
    const targetDir = projectPath || process.cwd();
    const nmPath = path.join(targetDir, 'node_modules');

    if (!fs.existsSync(nmPath)) {
        console.log(`${c.yellow}  ⚠  No node_modules found in: ${targetDir}${c.reset}`);
        return;
    }

    const registry = loadRegistry();
    
    // Check if already tracked
    const exists = registry.tracked.find(t => t.nodeModulesPath === nmPath);
    if (exists) {
        // Update size
        exists.size = getDirSizeFast(nmPath);
        exists.addedAt = new Date().toISOString();
        saveRegistry(registry);
        console.log(`${c.blue}  📦 Updated: ${c.cyan}${path.basename(targetDir)}${c.reset} (${formatBytes(exists.size)})`);
        return;
    }

    // Add new entry
    const size = getDirSizeFast(nmPath);
    registry.tracked.push({
        projectName: path.basename(targetDir),
        projectPath: targetDir,
        nodeModulesPath: nmPath,
        size: size,
        addedAt: new Date().toISOString(),
    });
    saveRegistry(registry);

    console.log(`${c.green}  ✔ Tracked: ${c.cyan}${path.basename(targetDir)}${c.reset} (${formatBytes(size)})`);
}

module.exports = cmdTrack;
