import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

/**
 * Check if a tool is already installed on the system
 * @param {string} toolName - Name of the tool to check
 * @returns {Promise<boolean>} - True if installed, false otherwise
 */
export async function isToolInstalled(toolName) {
    const platform = process.platform;

    try {
        // If command contains spaces, assume it's a full command (e.g., "npm list -g pkg") and run it directly
        if (toolName.includes(' ')) {
            try {
                // If the command runs with exit code 0, we consider it installed/present
                await execAsync(toolName);
                return true;
            } catch (e) {
                return false;
            }
        }

        if (platform === 'win32') {
            // Check using 'where' command on Windows
            await execAsync(`where ${toolName}`);
            return true;
        } else {
            // Check using 'which' command on Unix-like systems
            await execAsync(`which ${toolName}`);
            return true;
        }
    } catch (error) {
        // Command failed, tool is not installed
        return false;
    }
}

/**
 * Get the version of an installed tool
 * @param {string} toolName - Name of the tool
 * @returns {Promise<string|null>} - Version string or null if not found
 */
export async function getInstalledVersion(toolName) {
    try {
        // Try common version flags
        const versionFlags = ['--version', '-v', 'version'];

        for (const flag of versionFlags) {
            try {
                const { stdout } = await execAsync(`${toolName} ${flag}`);
                // Extract version number from output (first line usually)
                const versionMatch = stdout.match(/\d+\.\d+(\.\d+)?/);
                if (versionMatch) {
                    return versionMatch[0];
                }
            } catch {
                continue;
            }
        }

        return null;
    } catch (error) {
        return null;
    }
}
