#!/usr/bin/env node
import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import * as inquirer from 'inquirer';

const program = new Command();

program
    .name('setupx')
    .description('A universal tool installer and configuration helper')
    .version('0.1.0');

import { executeCommand } from './utils/executor';
import { logHistory } from './utils/history';
import { ToolTemplate } from './types';

// Mock registry for initial testing
const registry: Record<string, ToolTemplate> = {
    'python': {
        id: 'python',
        name: 'Python',
        versions: [
            {
                version: '3.11.0',
                recommended: true,
                scripts: { win32: { install: 'winget install Python.Python.3.11 --silent' } }
            },
            {
                version: '3.10.0',
                scripts: { win32: { install: 'winget install Python.Python.3.10 --silent' } }
            }
        ],
        inputs: [
            { id: 'install_dir', prompt: 'Custom install directory? (Press enter for default)', default: 'C:\\Python' }
        ]
    }
};

program
    .command('get <tool>')
    .alias('g')
    .description('Install and configure a tool (Shortcut: g)')
    .option('-d, --dry-run', 'Show steps without executing')
    .option('-v, --verbose', 'Show detailed command output')
    .action(async (tool, options) => {
        const template = registry[tool.toLowerCase()];

        if (!template) {
            console.log(chalk.red(`\n❌ Tool '${tool}' not found in the SetupX registry.`));
            return;
        }

        console.log(chalk.cyan(`\n🚀 SetupX is preparing to install: ${chalk.bold(template.name)}`));

        // 1. Version Selection
        const versionChoices = template.versions.map(v => ({
            name: `${v.version}${v.recommended ? chalk.yellow(' (Recommended)') : ''}`,
            value: v
        }));

        const { selectedVersion } = await inquirer.prompt([
            {
                type: 'list',
                name: 'selectedVersion',
                message: 'Which version would you like to install?',
                choices: versionChoices
            }
        ]);

        // 2. Interactive Prompts
        const configData: Record<string, string> = {};
        if (template.inputs) {
            const answers = await inquirer.prompt(
                template.inputs.map(i => ({
                    type: 'input',
                    name: i.id,
                    message: i.prompt,
                    default: i.default
                }))
            );
            Object.assign(configData, answers);
        }

        // 3. Command Breakdown (Transparency)
        const script = selectedVersion.scripts.win32; // Assuming win32 for now
        if (!script) {
            console.log(chalk.red('\n❌ This tool is not supported on your operating system.'));
            return;
        }

        console.log(chalk.blue('\n📋 Action Plan:'));
        console.log(chalk.gray(` - Run installation: ${chalk.white(script.install)}`));
        if (script.configure) {
            script.configure.forEach((c: string, i: number) => console.log(chalk.gray(` - Configure step ${i + 1}: ${chalk.white(c)}`)));
        }

        if (options.dryRun) {
            console.log(chalk.yellow('\n⚠️  Dry-run active. Exiting without making changes.'));
            return;
        }

        // 4. Execution
        const success = await executeCommand(script.install, `Installing ${template.name} ${selectedVersion.version}`, options.verbose);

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
    .command('history')
    .alias('h')
    .description('View installation history (Shortcut: h)')
    .action(() => {
        console.log(chalk.blue('\n📜 Installation History:'));
        console.log(chalk.gray('No history found yet. Install something first!'));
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
                name: 'toolName',
                message: 'What is the name of the tool?'
            },
            {
                type: 'input',
                name: 'version',
                message: 'Primary version number?',
                default: 'latest'
            }
        ]);

        console.log(chalk.green(`\nTemplate skeleton for ${answers.toolName} created locally.`));
    });

program
    .command('config')
    .alias('c')
    .description('View or modify SetupX configuration (Shortcut: c)')
    .action(() => {
        console.log(chalk.blue('\n⚙️  SetupX Configuration:'));
        console.log(chalk.gray('Shortcuts: h=history, g=get, i=init, c=config'));
    });

program.parse(process.argv);
