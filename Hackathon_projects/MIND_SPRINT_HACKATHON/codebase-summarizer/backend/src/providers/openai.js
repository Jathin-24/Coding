const OpenAI = require('openai');
const AIProvider = require('./base');

class OpenAIProvider extends AIProvider {
  constructor(apiKey) {
    super(apiKey);
    this.client = new OpenAI({ apiKey });
  }

  async analyzeCode(code, filePath) {
    const prompt = `Analyze this code file: ${filePath}\n\nCode:\n${code}\n\nProvide JSON with: purpose, tasks, dependencies, complexity`;

    try {
      const completion = await this.client.chat.completions.create({
        model: 'gpt-4o',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3
      });

      const response = completion.choices[0].message.content;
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
      console.error('OpenAI API Error:', error);
      throw error;
    }
  }

  async summarizeProject(fileAnalyses) {
    const prompt = `Summarize project from analyses: ${JSON.stringify(fileAnalyses)}`;

    try {
      const completion = await this.client.chat.completions.create({
        model: 'gpt-4o',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3
      });

      const response = completion.choices[0].message.content;
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }

      return { overview: response, workflow: '', keyComponents: [], techStack: [] };
    } catch (error) {
      console.error('OpenAI API Error:', error);
      throw error;
    }
  }
}

module.exports = OpenAIProvider;