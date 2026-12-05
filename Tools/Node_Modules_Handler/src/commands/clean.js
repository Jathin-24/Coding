const fs = require('fs');
const readline = require('readline');
const colors = require('../utils/colors');
const { loadRegistry, saveRegistry } = require('../utils/registry');
const { formatBytes } = require('../utils/filesystem');

const c = colors;

function ask(question) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    return new Promise(resolve => {
        rl.question(question, answer => {
            rl.close();
            resolve(answer.trim().toLowerCase());
        });
    });
}

async function cmdClean() {
    const registry = loadRegistry();

    if (registry.tracked.length === 0) {
        console.log(`${c.yellow}  ⚠  No tracked node_modules. Run ${c.white}nmh scan${c.yellow} first.${c.reset}`);
        return;
    }

    const toDelete = registry.tracked.filter(item => fs.existsSync(item.nodeModulesPath));

    if (toDelete.length === 0) {
        console.log(`${c.green}  ✔ All node_modules are already clean! Nothing to delete.${c.reset}`);
        return;
    }

    const totalSize = toDelete.reduce((sum, t) => sum + t.size, 0);

    console.log(`${c.yellow}${c.bold}  ⚠  About to delete ${toDelete.length} node_modules directories${c.reset}`);
    console.log(`${c.yellow}     This will free up approximately ${c.white}${c.bold}${formatBytes(totalSize)}${c.reset}`);
    console.log('');

    toDelete.forEach((item, i) => {
        console.log(`${c.dim}  ${i + 1}. ${c.cyan}${item.projectName}${c.dim} (${formatBytes(item.size)})${c.reset}`);
    });

    console.log('');
    const answer = await ask(`${c.yellow}  ❓ Proceed? (y/n): ${c.reset}`);

    if (answer !== 'y' && answer !== 'yes') {
        console.log(`${c.dim}  Cancelled.${c.reset}`);
        return;
    }

    console.log('');
    let deleted = 0;
    let freedBytes = 0;

    for (const item of toDelete) {
        process.stdout.write(`  ${c.red}🗑️  Deleting${c.reset} ${c.cyan}${item.projectName}${c.reset}...`);
        try {
            fs.rmSync(item.nodeModulesPath, { recursive: true, force: true });
            deleted++;
            freedBytes += item.size;
            console.log(` ${c.green}✔${c.reset} ${c.dim}(${formatBytes(item.size)})${c.reset}`);
        } catch (err) {
            console.log(` ${c.red}✗ ${err.message}${c.reset}`);
        }
    }

    registry.totalCleaned = (registry.totalCleaned || 0) + freedBytes;
    saveRegistry(registry);

    console.log('');
    console.log(`${c.green}${c.bold}  ══════════════════════════════════════${c.reset}`);
    console.log(`${c.green}${c.bold}  ✔ Deleted ${deleted}/${toDelete.length} node_modules${c.reset}`);
    console.log(`${c.green}${c.bold}  💾 Freed: ${formatBytes(freedBytes)}${c.reset}`);
    console.log(`${c.green}${c.bold}  🎉 Total freed (all time): ${formatBytes(registry.totalCleaned)}${c.reset}`);
    console.log(`${c.green}${c.bold}  ══════════════════════════════════════${c.reset}`);
    console.log('');
    console.log(`${c.dim}  Run ${c.white}npm install${c.dim} in any project to restore its dependencies.${c.reset}`);
    console.log('');
}

module.exports = cmdClean;
