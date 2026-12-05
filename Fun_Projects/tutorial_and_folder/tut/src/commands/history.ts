import chalk from 'chalk';
import { getRecentSessions } from '../utils/activity.js';

interface HistoryOptions {
    count?: string;
}

export function historyCommand(options: HistoryOptions): void {
    const count = options.count ? parseInt(options.count, 10) : 10;
    const sessions = getRecentSessions(count);

    if (sessions.length === 0) {
        console.log(chalk.yellow('⚠ No activity yet.'));
        console.log(chalk.dim('Open a tutorial with ') + chalk.bold('tut go') + chalk.dim(' to start tracking.'));
        return;
    }

    console.log(chalk.cyan.bold('📜 Recent Activity:\n'));

    sessions.forEach((session, index) => {
        const date = new Date(session.openedAt);
        const timeAgo = getTimeAgo(date);

        console.log(chalk.bold(`${index + 1}. ${session.name}`));
        console.log(chalk.dim(`   ${session.folder}`));
        console.log(chalk.dim(`   Opened ${timeAgo}`));
        console.log('');
    });
}

function getTimeAgo(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} minute(s) ago`;
    if (diffHours < 24) return `${diffHours} hour(s) ago`;
    if (diffDays < 7) return `${diffDays} day(s) ago`;
    return date.toLocaleDateString();
}
