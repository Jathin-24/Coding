/**
 * Base class for AI providers
 * Makes it easy to add new providers
 */
class AIProvider {
  constructor(apiKey) {
    if (new.target === AIProvider) {
      throw new Error('Cannot instantiate abstract class');
    }
    this.apiKey = apiKey;
  }

  /**
   * Analyze code with the AI provider
   * @param {string} code - The code to analyze
   * @param {string} filePath - Path to the file
   * @returns {Promise<Object>} Analysis result
   */
  async analyzeCode(code, filePath) {
    throw new Error('Method must be implemented');
  }

  /**
   * Summarize entire project
   * @param {Array} fileAnalyses - Array of individual file analyses
   * @returns {Promise<Object>} Project summary
   */
  async summarizeProject(fileAnalyses) {
    throw new Error('Method must be implemented');
  }
}

module.exports = AIProvider;