import chalk from 'chalk';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Detect if we are on Windows
const isWindows = process.platform === 'win32';

export async function shellCommand(options: { install?: boolean; uninstall?: boolean; status?: boolean }): Promise<void> {
    if (!isWindows) {
        console.log(chalk.yellow('⚠ Shell integration is currently only optimized for Windows (CMD/PowerShell).'));
        return;
    }

    if (options.install) {
        await installIntegration();
    } else if (options.uninstall) {
        await uninstallIntegration();
    } else {
        showStatus();
    }
}

async function installIntegration() {
    console.log(chalk.cyan('🚀 Setting up Shell Integration...'));

    // 1. Path to the internal scripts
    // When installed via npm, these files live in the package directory
    const packageDir = path.join(__dirname, '..', '..');
    const cmdScript = path.resolve(path.join(packageDir, 'shell', 'cmd_init.bat'));
    const psScript = path.resolve(path.join(packageDir, 'shell', 'powershell.ps1'));

    // --- CMD Setup ---
    try {
        const regCmd = `reg add "HKCU\\Software\\Microsoft\\Command Processor" /v AutoRun /t REG_EXPAND_SZ /d "${cmdScript}" /f`;
        execSync(regCmd, { stdio: 'ignore' });
        console.log(chalk.green('✓ CMD integration enabled (Registry AutoRun).'));
    } catch (e) {
        console.log(chalk.red('✗ Failed to enable CMD integration.'));
    }

    // --- PowerShell Setup ---
    try {
        const profilePath = execSync('powershell -NoProfile -Command "echo $PROFILE"', { encoding: 'utf-8' }).trim();
        const profileDir = path.dirname(profilePath);

        if (!fs.existsSync(profileDir)) {
            fs.mkdirSync(profileDir, { recursive: true });
        }

        const psLine = `\n# TUT Shell Integration\nif (Test-Path "${psScript}") { . "${psScript}" }\n`;

        let existingProfile = '';
        if (fs.existsSync(profilePath)) {
            existingProfile = fs.readFileSync(profilePath, 'utf-8');
        }

        if (!existingProfile.includes('TUT Shell Integration')) {
            fs.appendFileSync(profilePath, psLine);
            console.log(chalk.green('✓ PowerShell integration enabled ($PROFILE updated).'));
        } else {
            console.log(chalk.yellow('ℹ PowerShell integration already exists in profile.'));
        }
    } catch (e) {
        console.log(chalk.red('✗ Failed to enable PowerShell integration.'));
    }

    console.log(chalk.bold('\n✨ All set! Restart your terminal to see the magic.'));
    console.log(chalk.dim('Shortcuts enabled: tg (go), ti (info), tl (list), ta (add)'));
}

async function uninstallIntegration() {
    console.log(chalk.cyan('🗑 Removing Shell Integration...'));

    // --- CMD Remove ---
    try {
        execSync('reg delete "HKCU\\Software\\Microsoft\\Command Processor" /v AutoRun /f', { stdio: 'ignore' });
        console.log(chalk.green('✓ CMD integration removed.'));
    } catch (e) {
        console.log(chalk.dim('ℹ CMD integration was not found.'));
    }

    // --- PowerShell Remove ---
    try {
        const profilePath = execSync('powershell -NoProfile -Command "echo $PROFILE"', { encoding: 'utf-8' }).trim();
        if (fs.existsSync(profilePath)) {
            let content = fs.readFileSync(profilePath, 'utf-8');
            // Simple removal of the block
            const lines = content.split('\n');
            const newLines = [];
            let skipping = false;
            for (const line of lines) {
                if (line.includes('# TUT Shell Integration')) {
                    skipping = true;
                    continue;
                }
                if (skipping && line.includes('powershell.ps1')) {
                    skipping = false;
                    continue;
                }
                if (!skipping) newLines.push(line);
            }
            fs.writeFileSync(profilePath, newLines.join('\n'));
            console.log(chalk.green('✓ PowerShell integration removed.'));
        }
    } catch (e) {
        console.log(chalk.red('✗ Failed to modify PowerShell profile.'));
    }
}

function showStatus() {
    console.log(chalk.bold('\n📚 TUT Shell Integration Status:'));

    // Check CMD
    try {
        const check = execSync('reg query "HKCU\\Software\\Microsoft\\Command Processor" /v AutoRun', { encoding: 'utf-8' });
        if (check.includes('cmd_init.bat')) {
            console.log(chalk.green('  CMD:         Active ✅'));
        } else {
            console.log(chalk.dim('  CMD:         Not Active ❌'));
        }
    } catch (e) {
        console.log(chalk.dim('  CMD:         Not Active ❌'));
    }

    // Check PS
    try {
        const profilePath = execSync('powershell -NoProfile -Command "echo $PROFILE"', { encoding: 'utf-8' }).trim();
        if (fs.existsSync(profilePath) && fs.readFileSync(profilePath, 'utf-8').includes('TUT Shell Integration')) {
            console.log(chalk.green('  PowerShell:  Active ✅'));
        } else {
            console.log(chalk.dim('  PowerShell:  Not Active ❌'));
        }
    } catch (e) {
        console.log(chalk.dim('  PowerShell:  Unknown (Requires PowerShell installed)'));
    }

    console.log('\nCommands:');
    console.log(chalk.cyan('  tut shell --install   ') + chalk.dim('Activate integration'));
    console.log(chalk.cyan('  tut shell --uninstall ') + chalk.dim('Remove integration'));
}
