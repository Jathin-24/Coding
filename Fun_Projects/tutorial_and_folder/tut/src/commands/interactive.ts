import chalk from 'chalk';
import inquirer from 'inquirer';
import { addCommand } from './add.js';
import { goCommand } from './go.js';
import { listCommand } from './list.js';
import { editCommand } from './edit.js';
import { historyCommand } from './history.js';
import { hasConfig, getTutorials } from '../utils/config.js';

export async function interactiveCommand(): Promise<void> {
    console.log(chalk.cyan.bold('\n📚 Welcome to TUT!\n'));

    // Show current folder status
    if (hasConfig()) {
        const tutorials = getTutorials();
        if (tutorials.length === 1) {
            console.log(chalk.dim(`Current folder has: `) + chalk.bold(tutorials[0].name));
        } else {
            console.log(chalk.dim(`Current folder has `) + chalk.bold(tutorials.length) + chalk.dim(` tutorials linked.`));
        }
        console.log('');
    }

    const { action } = await inquirer.prompt([
        {
            type: 'list',
            name: 'action',
            message: 'What would you like to do?',
            choices: [
                { name: '🔗 Link a new tutorial', value: 'add' },
                { name: '🚀 Open a tutorial', value: 'go' },
                { name: '📝 Edit a tutorial link', value: 'edit' },
                { name: '📋 View all linked folders', value: 'list' },
                { name: '📜 View activity history', value: 'history' },
                { name: '❌ Exit', value: 'exit' }
            ]
        }
    ]);

    switch (action) {
        case 'add':
            await addCommand(undefined, {});
            break;
        case 'go':
            await goCommand();
            break;
        case 'edit':
            await editCommand();
            break;
        case 'list':
            listCommand();
            break;
        case 'history':
            historyCommand({});
            break;
        case 'exit':
            console.log(chalk.dim('Bye! 👋'));
            break;
    }
}
