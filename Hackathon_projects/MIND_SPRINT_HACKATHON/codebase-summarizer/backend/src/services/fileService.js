// backend/src/services/fileService.js

const fs = require('fs-extra');
const path = require('path');
const { glob } = require('glob');

/**
 * Service to handle file operations
 */
class FileService {
  constructor() {
    // File extensions to analyze
    this.supportedExtensions = [
      '.js', '.jsx', '.ts', '.tsx',
      '.py', '.java', '.cpp', '.c',
      '.go', '.rs', '.rb', '.php',
      '.cs', '.swift', '.kt', '.scala',
      '.html', '.css', '.scss', '.vue'
    ];

    // Directories to ignore
    this.ignoreDirs = [
      'node_modules',
      'dist',
      'build',
      '.git',
      'coverage',
      '__pycache__',
      '.venv',
      'venv',
      'target',
      '.next',
      '.nuxt'
    ];

    // Maximum file size (1MB)
    this.maxFileSize = 1024 * 1024;
  }

  /**
   * Validate if the project path exists
   */
  async validateProjectPath(projectPath) {
    try {
      const stats = await fs.stat(projectPath);
      return stats.isDirectory();
    } catch (error) {
      return false;
    }
  }

  /**
   * Get all code files from a project directory
   */
  async getProjectFiles(projectPath) {
    try {
      // Create glob patterns for supported extensions
      const patterns = this.supportedExtensions.map(ext => 
        `**/*${ext}`
      );

      // Find all matching files
      const files = await glob(patterns, {
        cwd: projectPath,
        ignore: this.ignoreDirs.map(dir => `**/${dir}/**`),
        absolute: false,
        nodir: true
      });

      // Filter by file size and return file info
      const fileInfos = await Promise.all(
        files.map(async (file) => {
          const fullPath = path.join(projectPath, file);
          const stats = await fs.stat(fullPath);
          
          if (stats.size <= this.maxFileSize) {
            return {
              relativePath: file,
              fullPath: fullPath,
              size: stats.size,
              extension: path.extname(file)
            };
          }
          return null;
        })
      );

      return fileInfos.filter(info => info !== null);
    } catch (error) {
      console.error('Error getting project files:', error);
      throw new Error(`Failed to read project files: ${error.message}`);
    }
  }

  /**
   * Read content of a file
   */
  async readFile(filePath) {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      return content;
    } catch (error) {
      console.error(`Error reading file ${filePath}:`, error);
      throw new Error(`Failed to read file: ${error.message}`);
    }
  }

  /**
   * Analyze a single file
   */
  async analyzeFile(fileInfo, provider) {
    try {
      const content = await this.readFile(fileInfo.fullPath);
      
      // Skip empty files
      if (!content.trim()) {
        return null;
      }

      // Get AI analysis
      const analysis = await provider.analyzeCode(content, fileInfo.relativePath);

      return {
        path: fileInfo.relativePath,
        size: fileInfo.size,
        extension: fileInfo.extension,
        ...analysis
      };
    } catch (error) {
      console.error(`Error analyzing file ${fileInfo.relativePath}:`, error);
      return {
        path: fileInfo.relativePath,
        size: fileInfo.size,
        extension: fileInfo.extension,
        purpose: 'Analysis failed',
        tasks: [`Error: ${error.message}`],
        dependencies: [],
        complexity: 'unknown',
        error: true
      };
    }
  }

  /**
   * Analyze entire project
   */
  async analyzeProject(projectPath, provider, onProgress = null) {
    // Validate path
    const isValid = await this.validateProjectPath(projectPath);
    if (!isValid) {
      throw new Error('Invalid project path');
    }

    // Get all files
    const files = await this.getProjectFiles(projectPath);
    
    if (files.length === 0) {
      throw new Error('No supported code files found in project');
    }

    // Analyze files with progress tracking
    const fileAnalyses = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      if (onProgress) {
        onProgress({
          current: i + 1,
          total: files.length,
          file: file.relativePath
        });
      }

      const analysis = await this.analyzeFile(file, provider);
      if (analysis) {
        fileAnalyses.push(analysis);
      }

      // Rate limiting: wait 500ms between requests to avoid API limits
      if (i < files.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }

    // Get project summary
    const projectSummary = await provider.summarizeProject(fileAnalyses);

    return {
      projectName: path.basename(projectPath),
      projectPath: projectPath,
      fileCount: fileAnalyses.length,
      totalFiles: files.length,
      files: fileAnalyses,
      summary: projectSummary
    };
  }

  /**
   * Get project statistics
   */
  async getProjectStats(projectPath) {
    const files = await this.getProjectFiles(projectPath);
    
    const stats = {
      totalFiles: files.length,
      totalSize: files.reduce((sum, file) => sum + file.size, 0),
      extensions: {}
    };

    // Count by extension
    files.forEach(file => {
      const ext = file.extension;
      stats.extensions[ext] = (stats.extensions[ext] || 0) + 1;
    });

    return stats;
  }
}

module.exports = FileService;