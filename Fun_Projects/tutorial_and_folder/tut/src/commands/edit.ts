import chalk from 'chalk';
import inquirer from 'inquirer';
import { getTutorials, hasConfig, updateTutorial, detectUrlType } from '../utils/config.js';
import type { TutorialEntry } from '../types/index.js';

export async function editCommand(): Promise<void> {
    if (!hasConfig()) {
        console.log(chalk.yellow('⚠ No tutorials linked to this folder.'));
        return;
    }

    const tutorials = getTutorials();
    if (tutorials.length === 0) {
        console.log(chalk.yellow('⚠ No tutorials linked to this folder.'));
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
                message: 'Select a tutorial to edit:',
                choices: tutorials.map(t => ({
                    name: `${t.name} (${t.type})`,
                    value: t
                }))
            }
        ]);
        selected = tutorial;
    }

    const answers = await inquirer.prompt([
        {
            type: 'input',
            name: 'name',
            message: 'Tutorial name:',
            default: selected.name
        },
        {
            type: 'input',
            name: 'url',
            message: 'Tutorial URL:',
            default: selected.url,
            validate: (input: string) => input.trim().length > 0 || 'URL is required'
        },
        {
            type: 'input',
            name: 'notes',
            message: 'Notes:',
            default: selected.notes || ''
        }
    ]);

    const type = detectUrlType(answers.url);

    const success = updateTutorial(selected.id, {
        name: answers.name,
        url: answers.url,
        type,
        notes: answers.notes
    });

    if (success) {
        console.log(chalk.green('✓ Tutorial updated!'));
    } else {
        console.log(chalk.red('✗ Failed to update tutorial.'));
    }
}
