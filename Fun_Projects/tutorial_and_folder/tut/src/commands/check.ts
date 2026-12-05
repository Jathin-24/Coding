import chalk from 'chalk';
import { getTutorials, hasConfig } from '../utils/config.js';

export function checkCommand(): void {
    if (hasConfig()) {
        const tutorials = getTutorials();
        if (tutorials.length > 0) {
            process.stdout.write(chalk.cyan(`\n📚 ${tutorials.length} Tutorial(s) linked to this folder:\n`));
            tutorials.forEach((t, i) => {
                const icon = t.type === 'youtube' ? '🎬' : t.type === 'documentation' ? '📖' : '🌐';
                process.stdout.write(chalk.dim(`   ${i + 1}. ${icon} `) + chalk.bold(t.name) + `\n`);
            });
            process.stdout.write(chalk.dim(`\n   Type 'tut go' to open.\n\n`));
        }
    }
}
