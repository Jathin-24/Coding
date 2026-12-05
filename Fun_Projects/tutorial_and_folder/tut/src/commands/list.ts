import chalk from 'chalk';
import { getRegistry } from '../utils/registry.js';

export function listCommand(): void {
    const registry = getRegistry();

    if (registry.folders.length === 0) {
        console.log(chalk.yellow('⚠ No tutorials linked yet.'));
        console.log(chalk.dim('Navigate to a project folder and run ') + chalk.bold('tut add <url>'));
        return;
    }

    console.log(chalk.cyan.bold('📚 Linked Tutorials:\n'));

    registry.folders.forEach((entry, index) => {
        const typeIcon = entry.type === 'youtube' ? '🎬' : entry.type === 'documentation' ? '📖' : '🌐';
        console.log(chalk.bold(`${index + 1}. ${typeIcon} ${entry.name}`));
        console.log(chalk.dim(`   Path: ${entry.path}`));
        console.log(chalk.dim(`   URL: ${entry.url}`));
        console.log('');
    });

    console.log(chalk.dim(`Total: ${registry.folders.length} folder(s) linked`));
}
