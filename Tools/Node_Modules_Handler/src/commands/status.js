const fs = require('fs');
const colors = require('../utils/colors');
const { loadRegistry } = require('../utils/registry');
const { formatBytes } = require('../utils/filesystem');

const c = colors;

function cmdStatus() {
    const registry = loadRegistry();

    if (registry.tracked.length === 0) {
        console.log(`${c.yellow}  ⚠  Not set up yet. Run ${c.white}nmh scan <path>${c.yellow} to start.${c.reset}`);
        return;
    }

    const present = registry.tracked.filter(t => fs.existsSync(t.nodeModulesPath));
    const presentSize = present.reduce((sum, t) => sum + t.size, 0);
    const clean = registry.tracked.length - present.length;

    console.log(`${c.bold}  📊 Status${c.reset}`);
    console.log(`${c.dim}  ─────────────────────────────${c.reset}`);
    console.log(`  ${c.white}Tracked projects:${c.reset}  ${registry.tracked.length}`);
    console.log(`  ${c.green}●${c.reset} ${c.white}With node_modules:${c.reset} ${present.length} (${formatBytes(presentSize)})`);
    console.log(`  ${c.dim}○${c.reset} ${c.white}Already clean:${c.reset}     ${clean}`);

    if (registry.totalCleaned > 0) {
        console.log(`  ${c.magenta}🎉 Total freed:${c.reset}      ${formatBytes(registry.totalCleaned)}`);
    }

    if (registry.lastScan) {
        console.log(`  ${c.dim}Last scan:${c.reset}           ${new Date(registry.lastScan).toLocaleString()}`);
    }
    console.log('');
}

module.exports = cmdStatus;
