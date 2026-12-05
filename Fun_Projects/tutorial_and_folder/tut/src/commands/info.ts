import chalk from 'chalk';
import { getTutorials, hasConfig } from '../utils/config.js';

export function infoCommand(): void {
    if (!hasConfig()) {
        console.log(chalk.yellow('⚠ No tutorial linked to this folder.'));
        console.log(chalk.dim('Run ') + chalk.bold('tut add <url>') + chalk.dim(' to link one.'));
        return;
    }

    const tutorials = getTutorials();

    console.log(chalk.cyan.bold(`📚 Tutorials Info (${tutorials.length}):\n`));

    tutorials.forEach((config, index) => {
        const typeIcon = config.type === 'youtube' ? '🎬' : config.type === 'documentation' ? '📖' : '🌐';
        console.log(chalk.bold(`${index + 1}. ${typeIcon} ${config.name}`));
        console.log(`   ${chalk.bold('URL:')}   ${config.url}`);
        console.log(`   ${chalk.bold('Type:')}  ${config.type}`);
        console.log(`   ${chalk.bold('Added:')} ${new Date(config.createdAt).toLocaleDateString()}`);
        if (config.notes) {
            console.log(`   ${chalk.bold('Notes:')} ${config.notes}`);
        }
        console.log('');
    });

    console.log(chalk.dim('Run ') + chalk.bold('tut go') + chalk.dim(' to open a tutorial.'));
}
