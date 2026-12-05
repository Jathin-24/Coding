import chalk from 'chalk';
import inquirer from 'inquirer';
import { addTutorial, detectUrlType } from '../utils/config.js';
import { addToRegistry } from '../utils/registry.js';
import type { TutorialEntry } from '../types/index.js';

interface AddOptions {
    name?: string;
    notes?: string;
}

export async function addCommand(url: string | undefined, options: AddOptions): Promise<void> {
    const cwd = process.cwd();

    // If no URL provided, prompt for it
    if (!url) {
        const answers = await inquirer.prompt([
            {
                type: 'input',
                name: 'url',
                message: 'Enter tutorial URL:',
                validate: (input: string) => input.trim().length > 0 || 'URL is required'
            }
        ]);
        url = answers.url;
    }

    // Ensure URL has protocol
    if (!url!.startsWith('http://') && !url!.startsWith('https://')) {
        url = 'https://' + url;
    }

    // Get name if not provided
    let name = options.name;
    if (!name) {
        const answers = await inquirer.prompt([
            {
                type: 'input',
                name: 'name',
                message: 'Give this tutorial a name:',
                default: cwd.split(/[/\\]/).pop() || 'Tutorial'
            }
        ]);
        name = answers.name;
    }

    // Detect URL type
    const type = detectUrlType(url!);

    // Create tutorial entry
    const tutorial: TutorialEntry = addTutorial({
        name: name!,
        url: url!,
        type,
        createdAt: new Date().toISOString(),
        notes: options.notes
    });

    // Add to global registry
    addToRegistry({
        path: cwd,
        name: name!,
        url: url!,
        type,
        createdAt: tutorial.createdAt
    });

    console.log(chalk.green('✓ Tutorial linked!'));
    console.log(chalk.dim(`  ID: ${tutorial.id}`));
    console.log(chalk.dim(`  Name: ${name}`));
    console.log(chalk.dim(`  URL: ${url}`));
    console.log(chalk.dim(`  Type: ${type}`));
    console.log('');
    console.log(chalk.cyan('Run ') + chalk.bold('tut go') + chalk.cyan(' to open the tutorial.'));
}
