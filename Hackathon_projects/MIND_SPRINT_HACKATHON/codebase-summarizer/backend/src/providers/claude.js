const Anthropic = require('@anthropic-ai/sdk');
const AIProvider = require('./base');

class ClaudeProvider extends AIProvider {
  constructor(apiKey) {
    super(apiKey);
    this.client = new Anthropic({ apiKey });
  }

  async analyzeCode(code, filePath) {
    const prompt = `Analyze this code file and provide a structured summary.

File: ${filePath}

Code:
\`\`\`
${code}
\`\`\`

Provide your analysis in JSON format with: purpose, tasks, dependencies, complexity`;

    try {
      const message = await this.client.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }]
      });

      const response = message.content[0].text;
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }

      return {
        purpose: 'Analysis completed',
        tasks: [response.substring(0, 200)],
        dependencies: [],
        complexity: 'unknown'
      };
    } catch (error) {
      console.error('Claude API Error:', error);
      throw error;
    }
  }

  async summarizeProject(fileAnalyses) {
    const prompt = `Summarize this project based on file analyses: ${JSON.stringify(fileAnalyses)}`;

    try {
      const message = await this.client.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 2048,
        messages: [{ role: 'user', content: prompt }]
      });

      const response = message.content[0].text;
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }

      return { overview: response, workflow: '', keyComponents: [], techStack: [] };
    } catch (error) {
      console.error('Claude API Error:', error);
      throw error;
    }
  }
}

module.exports = ClaudeProvider;