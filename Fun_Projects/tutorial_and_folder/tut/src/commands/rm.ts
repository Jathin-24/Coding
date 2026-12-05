import chalk from 'chalk';
import inquirer from 'inquirer';
import { removeTutorial, hasConfig, getTutorials, removeConfig } from '../utils/config.js';
import { removeFromRegistry } from '../utils/registry.js';
import type { TutorialEntry } from '../types/index.js';

interface RmOptions {
    force?: boolean;
    all?: boolean;
}

export async function rmCommand(options: RmOptions): Promise<void> {
    if (!hasConfig()) {
        console.log(chalk.yellow('⚠ No tutorials linked to this folder.'));
        return;
    }

    const tutorials = getTutorials();
    if (tutorials.length === 0) {
        console.log(chalk.yellow('⚠ No tutorials linked to this folder.'));
        return;
    }

    if (options.all) {
        if (!options.force) {
            const { confirm } = await inquirer.prompt([
                {
                    type: 'confirm',
                    name: 'confirm',
                    message: `Remove ALL (${tutorials.length}) tutorial links from this folder?`,
                    default: false
                }
            ]);
            if (!confirm) return;
        }
        removeConfig();
        removeFromRegistry(process.cwd());
        console.log(chalk.green('✓ All tutorial links removed.'));
        return;
    }

    let selected: TutorialEntry;

    if (tutorials.length === 1) {
        selected = tutorials[0];
    } else {
        const { tutorial } = await inquirer.prompt([
            {
                type: 'list',
                name: 'tutorial',
                message: 'Select a tutorial to remove:',
                choices: tutorials.map(t => ({
                    name: `${t.name} (${t.type})`,
                    value: t
                }))
            }
        ]);
        selected = tutorial;
    }

    // Confirm unless --force
    if (!options.force) {
        const { confirm } = await inquirer.prompt([
            {
                type: 'confirm',
                name: 'confirm',
                message: `Remove link to "${selected.name}"?`,
                default: false
            }
        ]);

        if (!confirm) {
            console.log(chalk.dim('Cancelled.'));
            return;
        }
    }

    // Remove specific tutorial
    const success = removeTutorial(selected.id);

    if (success) {
        // If it was the last tutorial, also remove from registry
        if (getTutorials().length === 0) {
            removeFromRegistry(process.cwd());
        }
        console.log(chalk.green(`✓ Tutorial "${selected.name}" removed.`));
    } else {
        console.log(chalk.red('✗ Failed to remove tutorial.'));
    }
}
