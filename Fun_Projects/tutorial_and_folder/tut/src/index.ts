#!/usr/bin/env node

import { Command } from 'commander';
import { addCommand } from './commands/add.js';
import { goCommand } from './commands/go.js';
import { listCommand } from './commands/list.js';
import { rmCommand } from './commands/rm.js';
import { infoCommand } from './commands/info.js';
import { editCommand } from './commands/edit.js';
import { checkCommand } from './commands/check.js';
import { shellCommand } from './commands/shell.js';
import { historyCommand } from './commands/history.js';
import { interactiveCommand } from './commands/interactive.js';

const program = new Command();

program
    .name('tut')
    .description('Link project folders to their tutorial sources')
    .version('1.0.0');

// Interactive mode (default when no command)
program
    .action(async () => {
        await interactiveCommand();
    });

// Add/Link command
program
    .command('add [url]')
    .description('Link a tutorial URL to this folder')
    .option('-n, --name <name>', 'Name for the tutorial')
    .option('--notes <notes>', 'Additional notes')
    .action(async (url, options) => {
        await addCommand(url, options);
    });

// Go/Open command
program
    .command('go')
    .alias('open')
    .description('Open the linked tutorial in browser')
    .action(async () => {
        await goCommand();
    });

// List command
program
    .command('list')
    .alias('ls')
    .description('List all folders with linked tutorials')
    .action(() => {
        listCommand();
    });

// Edit command
program
    .command('edit')
    .description('Edit an existing tutorial link in this folder')
    .action(async () => {
        await editCommand();
    });

// Remove command
program
    .command('rm')
    .alias('remove')
    .description('Remove tutorial link from this folder')
    .option('-f, --force', 'Skip confirmation')
    .option('-a, --all', 'Remove all tutorial links in current folder')
    .action(async (options) => {
        await rmCommand(options);
    });

// Info command
program
    .command('info')
    .description('Show tutorial info for current folder')
    .action(() => {
        infoCommand();
    });

// Check command (for shell integration)
program
    .command('check')
    .description('Silent check for tutorials (used for shell hints)')
    .action(() => {
        checkCommand();
    });

// Shell integration manager
program
    .command('shell')
    .description('Manage terminal shell integration (CMD/PowerShell)')
    .option('-i, --install', 'Install shell integration and shortcuts')
    .option('-u, --uninstall', 'Remove shell integration')
    .option('-s, --status', 'Check integration status')
    .action(async (options) => {
        await shellCommand(options);
    });

// History command
program
    .command('history')
    .description('Show recent activity')
    .option('-c, --count <count>', 'Number of entries to show', '10')
    .action((options) => {
        historyCommand(options);
    });

program.parse();
