const { GoogleGenerativeAI } = require('@google/generative-ai');
const AIProvider = require('./base');

class GeminiProvider extends AIProvider {
  constructor(apiKey) {
    super(apiKey);
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ 
      model: 'gemini-1.5-flash' 
    });
  }

  async analyzeCode(code, filePath) {
    const prompt = `Analyze this code file and provide a structured summary.

File: ${filePath}

Code:
\`\`\`
${code}
\`\`\`

Provide your analysis in this exact JSON format:
{
  "purpose": "Brief description of what this file does",
  "tasks": ["Task 1", "Task 2", "Task 3"],
  "dependencies": ["List of imports/dependencies"],
  "complexity": "low/medium/high"
}

Focus on clarity and simplicity.`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = result.response.text();
      
      // Extract JSON from response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      // Fallback if JSON parsing fails
      return {
        purpose: 'Unable to parse analysis',
        tasks: [response.substring(0, 200)],
        dependencies: [],
        complexity: 'unknown'
      };
    } catch (error) {
      console.error('Gemini API Error:', error);
      throw new Error(`Analysis failed: ${error.message}`);
    }
  }

  async summarizeProject(fileAnalyses) {
    const prompt = `Based on these file analyses, provide a comprehensive project summary.

Files analyzed: ${fileAnalyses.length}

Analyses:
${JSON.stringify(fileAnalyses, null, 2)}

Provide a summary in this JSON format:
{
  "overview": "Overall project description",
  "workflow": "How the application flows from user interaction to data processing",
  "keyComponents": ["Component 1", "Component 2"],
  "techStack": ["Technology 1", "Technology 2"]
}`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = result.response.text();
      
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return {
        overview: 'Project analysis completed',
        workflow: response,
        keyComponents: [],
        techStack: []
      };
    } catch (error) {
      console.error('Gemini API Error:', error);
      throw error;
    }
  }
}

module.exports = GeminiProvider;