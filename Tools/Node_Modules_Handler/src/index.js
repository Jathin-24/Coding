const colors = require('./utils/colors');
const commands = require('./commands');

const c = colors;

function printHeader() {
    console.log('');
    console.log(`${c.cyan}${c.bold}  ╔══════════════════════════════════════╗${c.reset}`);
    console.log(`${c.cyan}${c.bold}  ║   📦  Node Modules Handler (NMH)    ║${c.reset}`);
    console.log(`${c.cyan}${c.bold}  ╚══════════════════════════════════════╝${c.reset}`);
    console.log('');
}

function cmdHelp() {
    console.log(`${c.bold}  Commands:${c.reset}`);
    console.log('');
    console.log(`  ${c.cyan}nmh scan [path]${c.reset}     Scan directory for node_modules & save to registry`);
    console.log(`                      ${c.dim}Default: ~/Documents/Coding${c.reset}`);
    console.log(`  ${c.cyan}nmh list${c.reset}            Show all tracked node_modules with sizes`);
    console.log(`  ${c.cyan}nmh clean${c.reset}           ${c.red}Delete ALL tracked node_modules${c.reset} (asks confirmation)`);
    console.log(`  ${c.cyan}nmh track [path]${c.reset}    Add a project to the registry (default: current dir)`);
    console.log(`  ${c.cyan}nmh status${c.reset}          Quick overview of tracked projects`);
    console.log(`  ${c.cyan}nmh setup-hook${c.reset}      Show PowerShell hook for auto-tracking npm installs`);
    console.log(`  ${c.cyan}nmh help${c.reset}            Show this help`);
    console.log('');
    console.log(`${c.bold}  Workflow:${c.reset}`);
    console.log(`${c.dim}  1. nmh scan C:\\path\\to\\projects   (find & register all node_modules)`);
    console.log(`  2. nmh clean                        (delete all to free space)`);
    console.log(`  3. cd project && npm install         (reinstall when needed)`);
    console.log(`  4. nmh setup-hook                   (auto-track future installs)${c.reset}`);
    console.log('');
}

async function run() {
    const args = process.argv.slice(2);
    const command = args[0] || 'help';
    const param = args[1];

    printHeader();

    switch (command) {
        case 'scan':
            await commands.scan(param);
            break;
        case 'list':
        case 'ls':
            commands.list();
            break;
        case 'clean':
        case 'delete':
            await commands.clean();
            break;
        case 'track':
        case 'add':
            commands.track(param);
            break;
        case 'status':
        case 'st':
            commands.status();
            break;
        case 'setup-hook':
        case 'hook':
            commands.hook();
            break;
        case 'help':
        case '-h':
        case '--help':
            cmdHelp();
            break;
        default:
            console.log(`${c.red}  ✗ Unknown command: ${command}${c.reset}`);
            console.log('');
            cmdHelp();
    }
}

module.exports = { run };
