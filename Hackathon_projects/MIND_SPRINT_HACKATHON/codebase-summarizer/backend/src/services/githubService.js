// backend/src/services/githubService.js

const simpleGit = require('simple-git');
const fs = require('fs-extra');
const path = require('path');
const os = require('os');

/**
 * Service to handle GitHub repository operations
 */
class GitHubService {
  constructor() {
    // Directory to store cloned repos
    this.tempDir = path.join(os.tmpdir(), 'codebase-analyzer');
  }

  /**
   * Ensure temp directory exists
   */
  async ensureTempDir() {
    await fs.ensureDir(this.tempDir);
  }

  /**
   * Validate GitHub URL
   */
  validateGitHubUrl(url) {
    const githubRegex = /^https?:\/\/(www\.)?github\.com\/[\w-]+\/[\w.-]+/;
    return githubRegex.test(url);
  }

  /**
   * Extract repo info from GitHub URL
   */
  parseGitHubUrl(url) {
    // Remove .git suffix if present
    const cleanUrl = url.replace(/\.git$/, '');
    
    // Extract owner and repo name
    const match = cleanUrl.match(/github\.com\/([\w-]+)\/([\w.-]+)/);
    
    if (!match) {
      throw new Error('Invalid GitHub URL format');
    }

    return {
      owner: match[1],
      repo: match[2],
      fullName: `${match[1]}/${match[2]}`
    };
  }

  /**
   * Clone a GitHub repository
   */
  async cloneRepository(githubUrl, onProgress = null) {
    // Validate URL
    if (!this.validateGitHubUrl(githubUrl)) {
      throw new Error('Invalid GitHub URL');
    }

    const repoInfo = this.parseGitHubUrl(githubUrl);
    
    // Create unique directory for this clone
    await this.ensureTempDir();
    const clonePath = path.join(
      this.tempDir, 
      `${repoInfo.owner}-${repoInfo.repo}-${Date.now()}`
    );

    try {
      if (onProgress) {
        onProgress({ stage: 'cloning', message: 'Cloning repository...' });
      }

      // Clone the repository
      const git = simpleGit();
      await git.clone(githubUrl, clonePath, ['--depth', '1']); // Shallow clone

      if (onProgress) {
        onProgress({ stage: 'cloned', message: 'Repository cloned successfully' });
      }

      return {
        clonePath,
        repoInfo
      };
    } catch (error) {
      // Cleanup on error
      await this.cleanup(clonePath);
      throw new Error(`Failed to clone repository: ${error.message}`);
    }
  }

  /**
   * Get repository metadata
   */
  async getRepositoryMetadata(clonePath) {
    try {
      const git = simpleGit(clonePath);
      
      // Get latest commit info
      const log = await git.log({ maxCount: 1 });
      const latestCommit = log.latest;

      // Get remote URL
      const remotes = await git.getRemotes(true);
      const origin = remotes.find(r => r.name === 'origin');

      // Get branch name
      const branch = await git.revparse(['--abbrev-ref', 'HEAD']);

      return {
        latestCommit: {
          hash: latestCommit?.hash,
          message: latestCommit?.message,
          author: latestCommit?.author_name,
          date: latestCommit?.date
        },
        remote: origin?.refs?.fetch,
        branch: branch.trim()
      };
    } catch (error) {
      console.error('Error getting repository metadata:', error);
      return null;
    }
  }

  /**
   * Analyze GitHub repository
   */
  async analyzeRepository(githubUrl, provider, fileService, onProgress = null) {
    let clonePath = null;

    try {
      // Clone repository
      const { clonePath: path, repoInfo } = await this.cloneRepository(
        githubUrl, 
        onProgress
      );
      clonePath = path;

      if (onProgress) {
        onProgress({ stage: 'analyzing', message: 'Analyzing repository...' });
      }

      // Get metadata
      const metadata = await this.getRepositoryMetadata(clonePath);

      // Analyze the cloned project
      const analysis = await fileService.analyzeProject(
        clonePath,
        provider,
        (progress) => {
          if (onProgress) {
            onProgress({
              stage: 'analyzing',
              message: `Analyzing file ${progress.current}/${progress.total}`,
              progress: {
                current: progress.current,
                total: progress.total,
                file: progress.file
              }
            });
          }
        }
      );

      // Add GitHub-specific info
      return {
        ...analysis,
        source: 'github',
        githubUrl,
        repoInfo,
        metadata
      };
    } catch (error) {
      throw error;
    } finally {
      // Always cleanup cloned repository
      if (clonePath) {
        await this.cleanup(clonePath);
      }
    }
  }

  /**
   * Cleanup cloned repository
   */
  async cleanup(clonePath) {
    try {
      if (await fs.pathExists(clonePath)) {
        await fs.remove(clonePath);
      }
    } catch (error) {
      console.error('Cleanup error:', error);
    }
  }

  /**
   * Cleanup old temporary directories
   */
  async cleanupOldRepos(maxAgeHours = 24) {
    try {
      await this.ensureTempDir();
      const dirs = await fs.readdir(this.tempDir);
      
      const now = Date.now();
      const maxAge = maxAgeHours * 60 * 60 * 1000;

      for (const dir of dirs) {
        const dirPath = path.join(this.tempDir, dir);
        const stats = await fs.stat(dirPath);
        
        if (now - stats.mtimeMs > maxAge) {
          await fs.remove(dirPath);
        }
      }
    } catch (error) {
      console.error('Error cleaning up old repos:', error);
    }
  }
}

module.exports = GitHubService;