const fs = require('fs');
const colors = require('../utils/colors');
const { loadRegistry } = require('../utils/registry');
const { formatBytes } = require('../utils/filesystem');

const c = colors;

function cmdList() {
    const registry = loadRegistry();

    if (registry.tracked.length === 0) {
        console.log(`${c.yellow}  ⚠  No tracked node_modules. Run ${c.white}nmh scan${c.yellow} first.${c.reset}`);
        return;
    }

    let existCount = 0;
    let existSize = 0;
    let missingCount = 0;

    console.log(`${c.blue}  📋 Tracked node_modules:${c.reset}`);
    if (registry.lastScan) {
        console.log(`${c.dim}     Last scan: ${new Date(registry.lastScan).toLocaleString()}${c.reset}`);
    }
    console.log('');

    registry.tracked.forEach((item, i) => {
        const exists = fs.existsSync(item.nodeModulesPath);
        const num = String(i + 1).padStart(3);

        if (exists) {
            existCount++;
            existSize += item.size;
            const sizeStr = formatBytes(item.size);
            let sizeColor = c.green;
            const mb = item.size / (1024 * 1024);
            if (mb > 200) sizeColor = c.red;
            else if (mb > 50) sizeColor = c.yellow;

            console.log(`  ${c.green}●${c.reset} ${c.dim}${num}.${c.reset} ${c.white}${item.projectName}${c.reset} ${sizeColor}(${sizeStr})${c.reset}`);
            console.log(`       ${c.dim}${item.projectPath}${c.reset}`);
        } else {
            missingCount++;
            console.log(`  ${c.dim}○ ${num}. ${item.projectName} (already clean)${c.reset}`);
        }
    });

    console.log('');
    console.log(`${c.bold}  ${c.green}●${c.reset}${c.bold} ${existCount} present${c.reset} (${formatBytes(existSize)})  ${c.dim}○${c.reset} ${missingCount} already clean`);

    if (registry.totalCleaned > 0) {
        console.log(`${c.magenta}  🎉 Total space freed historically: ${formatBytes(registry.totalCleaned)}${c.reset}`);
    }
    console.log('');
}

module.exports = cmdList;
