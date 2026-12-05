const path = require('path');
const colors = require('../utils/colors');

const c = colors;

function cmdSetupHook() {
    // We point to the bin/nmh.js as it's the global entry point
    const nmhPath = path.resolve(__dirname, '../../bin/nmh.js');
    
    const hookCode = `
# ── NMH Auto-Track Hook ──
# Added by Node Modules Handler
function npm {
    & (Get-Command npm.cmd).Source @args
    if ($args[0] -eq 'install' -or $args[0] -eq 'i' -or $args[0] -eq 'ci') {
        if (Test-Path (Join-Path (Get-Location) "node_modules")) {
            node "${nmhPath.replace(/\\/g, '\\\\')}" track 2>$null
        }
    }
}
# ── End NMH Hook ──`;

    console.log(`${c.blue}  🔗 PowerShell Auto-Track Hook${c.reset}`);
    console.log('');
    console.log(`${c.dim}  Add this to your PowerShell profile to auto-track whenever you run npm install:${c.reset}`);
    console.log(`${c.dim}  Profile location: $PROFILE${c.reset}`);
    console.log('');
    console.log(`${c.yellow}─────────────── Copy below ───────────────${c.reset}`);
    console.log(hookCode);
    console.log(`${c.yellow}─────────────── Copy above ───────────────${c.reset}`);
    console.log('');
    console.log(`${c.dim}  After adding, restart your terminal or run: ${c.white}. $PROFILE${c.reset}`);
    console.log('');
}

module.exports = cmdSetupHook;
