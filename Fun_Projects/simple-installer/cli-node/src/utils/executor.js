import { exec } from 'child_process';
import { promisify } from 'util';
import chalk from 'chalk';
import ora from 'ora';

const execPromise = promisify(exec);

export async function executeCommand(command, description, verbose = false) {
    const spinner = ora(description).start();

    try {
        if (verbose) {
            spinner.stop();
            console.log(chalk.gray(`Running: ${chalk.white(command)}`));
        }

        const { stdout, stderr } = await execPromise(command);

        if (verbose && stdout) {
            console.log(chalk.gray(stdout));
        }

        if (verbose && stderr) {
            console.log(chalk.red(stderr));
        }

        spinner.succeed(chalk.green(`Finished: ${description}`));
        return true;
    } catch (error) {
        spinner.fail(chalk.red(`Failed: ${description}`));
        console.log(chalk.red(`Error: ${error.message}`));
        return false;
    }
}
