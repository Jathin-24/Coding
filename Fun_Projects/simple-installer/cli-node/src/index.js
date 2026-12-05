#!/usr/bin/env node
import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import ora from 'ora';
import { executeCommand } from './utils/executor.js';
import { logHistory, getHistory } from './utils/history.js';
import { getConfig, updateConfig } from './utils/config.js';
import { isToolInstalled, getInstalledVersion } from './utils/checker.js';
import { execSync } from 'child_process';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const registry = require('./registry.json');
import { fetchToolFromApi } from './utils/api.js';

const program = new Command();
const config = getConfig();

program
    .name('setupx')
    .description('A universal tool installer and configuration helper')
    .version('0.1.0');

program
    .command('get <tool>')
    .alias('g')
    .description('Install and configure a tool (Shortcut: g)')
    .option('-d, --dry-run', 'Show steps without executing')
    .option('-v, --verbose', 'Show detailed command output')
    .action(async (tool, options) => {
        // 0. Check for winget on Windows
        if (process.platform === 'win32') {
            try {
                execSync('winget --version', { stdio: 'ignore' });
            } catch (e) {
                console.log(chalk.red(`\n❌ Error: 'winget' not found.`));
                console.log(chalk.yellow(`SetupX requires the Windows Package Manager (winget) to work on Windows 10/11.`));
                console.log(chalk.gray(`Please install it from the Microsoft Store (App Installer) or visit: https://aka.ms/getwinget`));
                return;
            }
        }



        // ... (imports)

        // ...

        let template = registry[tool.toLowerCase()];

        if (!template) {
            const spinner = ora(`Searching registry for '${tool}'...`).start();
            try {
                const remoteTool = await fetchToolFromApi(tool.toLowerCase());
                if (remoteTool) {
                    template = remoteTool;
                    template.id = remoteTool.tool_id; // Ensure ID is present
                    spinner.succeed('Found in online registry!');
                } else {
                    spinner.fail('Not found locally or online.');
                }
            } catch (e) {
                spinner.fail('Search failed.');
            }
        }

        if (!template) {
            console.log(chalk.red(`\n❌ Tool '${tool}' not found.`));
            console.log(chalk.gray(`Available local tools: ${Object.keys(registry).join(', ')}`));
            return;
        }

        console.log(chalk.cyan(`\n🚀 SetupX is preparing to install: ${chalk.bold(template.name)}`));

        // Check if tool is already installed
        const toolCommand = (template && template.binary) ? template.binary : (template ? template.id : tool.toLowerCase());
        const isInstalled = await isToolInstalled(toolCommand);

        if (isInstalled) {
            const installedVersion = await getInstalledVersion(toolCommand);
            console.log(chalk.green(`\n✅ ${template.name} is already installed${installedVersion ? ` (version ${installedVersion})` : ''}`));

            const { shouldReinstall } = await inquirer.prompt([
                {
                    type: 'confirm',
                    name: 'shouldReinstall',
                    message: 'Do you want to reinstall?',
                    default: false
                }
            ]);

            if (!shouldReinstall) {
                console.log(chalk.gray('Installation cancelled.'));
                return;
            }
        }

        // 1. Version Selection
        let selectedVersion;
        if (template.versions.length > 1) {
            const { selectedVersionStr } = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'selectedVersionStr',
                    message: 'Which version would you like to install?',
                    choices: template.versions.map(v => ({
                        name: `${v.version}${v.recommended ? chalk.yellow(' (Recommended)') : ''}`,
                        value: v.version
                    }))
                }
            ]);
            selectedVersion = template.versions.find(v => v.version === selectedVersionStr);
        } else {
            selectedVersion = template.versions[0];
            console.log(chalk.gray(`Selected version: ${selectedVersion.version}`));
        }

        // 2. Interactive Prompts
        if (template.inputs) {
            console.log(chalk.blue('\n🔧 Configuration:'));
            await inquirer.prompt(
                template.inputs.map(i => ({
                    type: 'input',
                    name: i.id,
                    message: i.prompt,
                    default: i.default
                }))
            );
        }

        // 3. Command Breakdown (Transparency)
        const platform = config.preferredPlatform || process.platform;
        const script = selectedVersion.scripts[platform] || selectedVersion.scripts.win32; // Default to win32 if platform not found

        if (!script) {
            console.log(chalk.red('\n❌ This tool is not supported on your operating system.'));
            return;
        }

        console.log(chalk.blue('\n📋 Action Plan:'));
        console.log(chalk.gray(` - Run: ${chalk.white(script.install)}`));

        if (options.dryRun) {
            console.log(chalk.yellow('\n⚠️  Dry-run active. Exiting without making changes.'));
            return;
        }

        // 4. Execution
        const isVerbose = options.verbose || config.verbose;
        const success = await executeCommand(script.install, `Installing ${template.name} ${selectedVersion.version}`, isVerbose);

        if (success) {
            logHistory({
                toolId: template.id,
                version: selectedVersion.version,
                timestamp: new Date().toISOString(),
                status: 'success',
                actions: [script.install]
            });
            console.log(chalk.green(`\n✅ ${template.name} has been successfully set up!`));
        }
    });

program
    .command('check <tool>')
    .alias('status')
    .description('Check if a specific tool is installed')
    .action(async (tool) => {
        let template = registry[tool.toLowerCase()];

        // Try to find remote if not local
        if (!template) {
            try {
                const remoteTool = await fetchToolFromApi(tool.toLowerCase());
                if (remoteTool) {
                    template = remoteTool;
                    template.id = remoteTool.tool_id;
                }
            } catch (e) {
                // Ignore API errors for check command
            }
        }

        const toolName = template ? template.name : tool;
        // Use custom binary from registry if available, otherwise use ID (or lowercase name)
        const checkName = template ? (template.binary || template.id || tool.toLowerCase()) : tool.toLowerCase();

        console.log(chalk.blue(`\n🔍 Checking for ${chalk.bold(toolName)}...`));

        const isInstalled = await isToolInstalled(checkName);

        if (isInstalled) {
            const version = await getInstalledVersion(checkName);
            console.log(chalk.green(`\n✅ ${toolName} is installed!`));
            if (version) {
                // Try to be smart about version vs command output
                if (version.length < 50) {
                    console.log(chalk.gray(`   Version: ${version}`));
                }
            }
        } else {
            console.log(chalk.yellow(`\n❌ ${toolName} is NOT installed.`));
            if (template) {
                console.log(chalk.gray(`   Run 'setupx get ${tool}' to install it.`));
            }
        }
    });

program
    .command('history')
    .alias('h')
    .description('View installation history (Shortcut: h)')
    .action(() => {
        const history = getHistory();
        console.log(chalk.blue('\n📜 Installation History:'));

        if (history.length === 0) {
            console.log(chalk.gray('No history found yet. Install something first!'));
            return;
        }

        history.forEach((entry, i) => {
            const date = new Date(entry.timestamp).toLocaleString();
            console.log(`${chalk.gray(i + 1 + '.')} ${chalk.bold(entry.toolId)} v${entry.version} [${chalk.green(entry.status)}] - ${date}`);
        });
    });

program
    .command('init')
    .alias('i')
    .description('Create a new installation template (Shortcut: i)')
    .action(async () => {
        console.log(chalk.magenta('\n✨ Starting Template Wizard:'));

        const answers = await inquirer.prompt([
            {
                type: 'input',
                name: 'id',
                message: 'Tool ID (lowercased, e.g., "git"):',
                validate: input => input ? true : 'ID is required'
            },
            {
                type: 'input',
                name: 'name',
                message: 'Full tool name (e.g., "Git"):',
                default: (ans) => ans.id.charAt(0).toUpperCase() + ans.id.slice(1)
            },
            {
                type: 'input',
                name: 'version',
                message: 'Primary version number?',
                default: '1.0.0'
            },
            {
                type: 'input',
                name: 'cmd',
                message: 'Windows install command (winget/powershell):',
                default: (ans) => `winget install ${ans.name}`
            }
        ]);

        const templateSkeleton = {
            id: answers.id,
            name: answers.name,
            versions: [
                {
                    version: answers.version,
                    recommended: true,
                    scripts: {
                        win32: { install: answers.cmd }
                    }
                }
            ]
        };

        console.log(chalk.green(`\n✅ Template skeleton for ${chalk.bold(answers.name)} created!`));
        console.log(chalk.gray(JSON.stringify(templateSkeleton, null, 2)));
        console.log(chalk.blue('\nYou can now submit this template via the Web Platform.'));
    });

program
    .command('config')
    .alias('c')
    .description('View or modify SetupX configuration (Shortcut: c)')
    .option('-s, --set <key=value>', 'Update a configuration setting')
    .action((options) => {
        if (options.set) {
            const [key, value] = options.set.split('=');
            let typedValue = value;
            if (value === 'true') typedValue = true;
            if (value === 'false') typedValue = false;

            updateConfig({ [key]: typedValue });
            console.log(chalk.green(`\n✅ Updated ${key} to ${typedValue}`));
            return;
        }

        const currentConfig = getConfig();
        console.log(chalk.blue('\n⚙️  SetupX Configuration:'));
        Object.entries(currentConfig).forEach(([key, val]) => {
            if (typeof val === 'object') {
                console.log(`${chalk.bold(key)}: ${chalk.gray(JSON.stringify(val))}`);
            } else {
                console.log(`${chalk.bold(key)}: ${chalk.yellow(val)}`);
            }
        });
        console.log(chalk.gray('\nUse --set key=value to change settings.'));
    });

program.parse(process.argv);
