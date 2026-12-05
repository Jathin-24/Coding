const fs = require('fs');
const colors = require('../utils/colors');
const { loadRegistry, saveRegistry, loadConfig, saveConfig, REGISTRY_FILE } = require('../utils/registry');
const { formatBytes, getDirSizeFast, findNodeModules } = require('../utils/filesystem');

const c = colors;

async function cmdScan(scanPath) {
    const config = loadConfig();
    const root = scanPath || config.scanRoots[0];

    if (!fs.existsSync(root)) {
        console.log(`${c.red}  ✗ Path does not exist: ${root}${c.reset}`);
        return;
    }

    console.log(`${c.blue}  🔍 Scanning: ${c.white}${root}${c.reset}`);
    console.log(`${c.dim}     This may take a moment...${c.reset}`);
    console.log('');

    const found = findNodeModules(root);
    
    if (found.length === 0) {
        console.log(`${c.yellow}  ⚠  No node_modules directories found.${c.reset}`);
        return;
    }

    console.log(`${c.dim}     Calculating sizes (${found.length} projects)...${c.reset}`);
    const tracked = [];
    for (let i = 0; i < found.length; i++) {
        const item = found[i];
        process.stdout.write(`\r${c.dim}     [${i + 1}/${found.length}] ${item.projectName}...                    ${c.reset}`);
        const size = getDirSizeFast(item.nodeModulesPath);
        tracked.push({
            projectName: item.projectName,
            projectPath: item.projectPath,
            nodeModulesPath: item.nodeModulesPath,
            size: size,
            addedAt: new Date().toISOString(),
        });
    }
    tracked.sort((a, b) => b.size - a.size);
    process.stdout.write('\r' + ' '.repeat(60) + '\r');

    const registry = loadRegistry();
    registry.tracked = tracked;
    registry.lastScan = new Date().toISOString();
    saveRegistry(registry);

    if (scanPath) {
        config.scanRoots = [scanPath];
        saveConfig(config);
    }

    const totalSize = tracked.reduce((sum, t) => sum + t.size, 0);

    console.log(`${c.green}${c.bold}  ✔ Found ${tracked.length} node_modules directories${c.reset}`);
    console.log(`${c.yellow}${c.bold}  💿 Total space used: ${formatBytes(totalSize)}${c.reset}`);
    console.log('');
    
    // Summary table logic could be here, or modularized
    renderTable(tracked);

    console.log('');
    console.log(`${c.dim}  Registry saved to: ${REGISTRY_FILE}${c.reset}`);
    console.log(`${c.dim}  Run ${c.white}nmh clean${c.dim} to delete all node_modules${c.reset}`);
    console.log('');
}

function renderTable(tracked) {
    console.log(`${c.dim}  ┌──────┬──────────────────────────────────┬────────────┐${c.reset}`);
    console.log(`${c.dim}  │${c.white}${c.bold}  #   ${c.dim}│${c.white}${c.bold} Project                          ${c.dim}│${c.white}${c.bold}    Size    ${c.dim}│${c.reset}`);
    console.log(`${c.dim}  ├──────┼──────────────────────────────────┼────────────┤${c.reset}`);

    tracked.forEach((item, i) => {
        const num = String(i + 1).padStart(4);
        const name = item.projectName.padEnd(32).substring(0, 32);
        const size = formatBytes(item.size).padStart(10);
        
        let sizeColor = c.green;
        const mb = item.size / (1024 * 1024);
        if (mb > 200) sizeColor = c.red;
        else if (mb > 50) sizeColor = c.yellow;

        console.log(`${c.dim}  │${c.white} ${num} ${c.dim}│ ${c.cyan}${name}${c.dim}│${sizeColor}${size} ${c.dim}│${c.reset}`);
    });

    console.log(`${c.dim}  └──────┴──────────────────────────────────┴────────────┘${c.reset}`);
}

module.exports = cmdScan;
