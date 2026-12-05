import chalk from 'chalk';
import inquirer from 'inquirer';
import { getTutorials, hasConfig } from '../utils/config.js';
import { openInBrowser } from '../utils/browser.js';
import { logSession } from '../utils/activity.js';
import type { TutorialEntry } from '../types/index.js';

export async function goCommand(): Promise<void> {
    if (!hasConfig()) {
        console.log(chalk.yellow('⚠ No tutorial linked to this folder.'));
        console.log(chalk.dim('Run ') + chalk.bold('tut add <url>') + chalk.dim(' to link one.'));
        return;
    }

    const tutorials = getTutorials();
    if (tutorials.length === 0) {
        console.log(chalk.yellow('⚠ No tutorials linked to this folder.'));
        return;
    }

    let selectedTutorials: TutorialEntry[] = [];

    if (tutorials.length === 1) {
        selectedTutorials = [tutorials[0]];
    } else {
        const choices = [
            { name: chalk.cyan.bold('🚀 Open ALL tutorials'), value: 'all' },
            new inquirer.Separator(),
            ...tutorials.map(t => ({
                name: `${t.name} ${chalk.dim(`(${t.type})`)}`,
                value: t
            }))
        ];

        const { selection } = await inquirer.prompt([
            {
                type: 'checkbox',
                name: 'selection',
                message: 'Select tutorials to open (Space to select, Enter to confirm):',
                choices: choices,
                validate: (answer) => answer.length > 0 || 'You must choose at least one.'
            }
        ]);

        if (selection.includes('all')) {
            selectedTutorials = tutorials;
        } else {
            selectedTutorials = selection;
        }
    }

    for (const selected of selectedTutorials) {
        console.log(chalk.cyan('📚 Opening: ') + chalk.bold(selected.name));

        // Log activity
        logSession({
            folder: process.cwd(),
            name: selected.name,
            url: selected.url
        });

        // Open in browser
        await openInBrowser(selected.url);
    }

    console.log(chalk.green(`✓ Opened ${selectedTutorials.length} tutorial(s) in browser!`));
}
