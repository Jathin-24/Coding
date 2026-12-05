// src/services/AIService.js

import axios from 'axios';
import { API_CONFIG, CATEGORIES, PRIORITIES } from '../utils/constants';

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

class AIService {
  constructor() {
    this.apiKey = API_CONFIG.GEMINI_API_KEY;
  }

  async makeGeminiRequest(prompt) {
    try {
      const response = await axios.post(
        `${GEMINI_API_URL}?key=${this.apiKey}`,
        {
          contents: [{
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
          },
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data.candidates[0].content.parts[0].text;
    } catch (error) {
      console.error('Gemini API Error:', error.response?.data || error.message);
      throw new Error('Failed to get AI response');
    }
  }

  // Parse natural language task input
  async parseNaturalLanguageTask(input) {
    try {
      const prompt = `
You are a task parsing assistant. Extract structured information from the following task description.

Task: "${input}"

Return ONLY a valid JSON object (no markdown, no code blocks) with these fields:
{
  "title": "concise task title",
  "description": "detailed description if provided, otherwise empty string",
  "category": "one of: work, personal, health, shopping, finance, education, social, other",
  "priority": "one of: high, medium, low",
  "dueDate": "YYYY-MM-DD format if date mentioned, otherwise null",
  "dueTime": "HH:MM format if time mentioned, otherwise null",
  "estimatedDuration": number in minutes (default 30),
  "location": "location name if mentioned, otherwise null"
}

Rules:
- Infer priority from urgency words (urgent/ASAP=high, soon=medium, someday=low)
- Recognize date patterns: today, tomorrow, next week, days of week, specific dates
- Recognize time patterns: morning (9:00), afternoon (14:00), evening (18:00), specific times
- Category should match task context
- Keep title under 60 characters
`;

      const response = await this.makeGeminiRequest(prompt);
      
      // Clean the response and parse JSON
      const cleanedResponse = response
        .replace(/```json/g, '')
        .replace(/```/g, '')
        .trim();
      
      const parsed = JSON.parse(cleanedResponse);
      
      // Validate and set defaults
      return {
        title: parsed.title || input,
        description: parsed.description || '',
        category: this.validateCategory(parsed.category),
        priority: this.validatePriority(parsed.priority),
        dueDate: parsed.dueDate || null,
        dueTime: parsed.dueTime || null,
        estimatedDuration: parsed.estimatedDuration || 30,
        location: parsed.location || null,
      };
    } catch (error) {
      console.error('Error parsing natural language:', error);
      // Return basic task structure as fallback
      return {
        title: input,
        description: '',
        category: CATEGORIES.OTHER,
        priority: PRIORITIES.MEDIUM,
        dueDate: null,
        dueTime: null,
        estimatedDuration: 30,
        location: null,
      };
    }
  }

  // Auto-categorize existing task
  async categorizeTask(title, description = '') {
    try {
      const prompt = `
Categorize this task into ONE of these categories: work, personal, health, shopping, finance, education, social, other

Task Title: "${title}"
Description: "${description}"

Return ONLY the category name, nothing else.
`;

      const response = await this.makeGeminiRequest(prompt);
      return this.validateCategory(response.toLowerCase().trim());
    } catch (error) {
      console.error('Error categorizing task:', error);
      return CATEGORIES.OTHER;
    }
  }

  // Suggest task priority
  async suggestPriority(title, description, dueDate) {
    try {
      const prompt = `
Suggest a priority level (high, medium, or low) for this task:

Title: "${title}"
Description: "${description}"
Due Date: ${dueDate || 'Not specified'}

Consider:
- Urgency based on due date
- Task importance from context
- Potential consequences of delay

Return ONLY one word: high, medium, or low
`;

      const response = await this.makeGeminiRequest(prompt);
      return this.validatePriority(response.toLowerCase().trim());
    } catch (error) {
      console.error('Error suggesting priority:', error);
      return PRIORITIES.MEDIUM;
    }
  }

  // Break down complex task into subtasks
  async breakdownTask(title, description) {
    try {
      const prompt = `
Break down this task into 3-7 actionable subtasks:

Task: "${title}"
Description: "${description}"

Return ONLY a JSON array of subtask titles (no markdown, no code blocks):
["subtask 1", "subtask 2", "subtask 3", ...]

Each subtask should be:
- Specific and actionable
- Take 15-45 minutes
- In logical order
`;

      const response = await this.makeGeminiRequest(prompt);
      
      const cleanedResponse = response
        .replace(/```json/g, '')
        .replace(/```/g, '')
        .trim();
      
      const subtasks = JSON.parse(cleanedResponse);
      return Array.isArray(subtasks) ? subtasks : [];
    } catch (error) {
      console.error('Error breaking down task:', error);
      return [];
    }
  }

  // Generate daily schedule
  async generateDailySchedule(tasks, preferences = {}) {
    try {
      const {
        workingHoursStart = '09:00',
        workingHoursEnd = '18:00',
        breakDuration = 5,
        preferredWorkTime = 'morning',
      } = preferences;

      const taskList = tasks.map(t => ({
        id: t.id,
        title: t.title,
        priority: t.priority,
        category: t.category,
        estimatedDuration: t.estimatedDuration,
        dueDate: t.dueDate,
        dueTime: t.dueTime,
      }));

      const prompt = `
You are a productivity scheduler. Create an optimized daily schedule.

Available time: ${workingHoursStart} to ${workingHoursEnd}
Break duration: ${breakDuration} minutes
Preferred productive time: ${preferredWorkTime}
Tasks: ${JSON.stringify(taskList)}

Create a schedule that:
1. Prioritizes high-priority tasks during peak productivity hours
2. Groups similar category tasks together
3. Includes breaks between tasks
4. Respects due times
5. Balances different task types

Return ONLY a JSON array (no markdown, no code blocks):
[
  {
    "taskId": number,
    "startTime": "HH:MM",
    "endTime": "HH:MM",
    "reason": "brief explanation"
  }
]
`;

      const response = await this.makeGeminiRequest(prompt);
      
      const cleanedResponse = response
        .replace(/```json/g, '')
        .replace(/```/g, '')
        .trim();
      
      return JSON.parse(cleanedResponse);
    } catch (error) {
      console.error('Error generating schedule:', error);
      return [];
    }
  }

  // Identify task dependencies
  async identifyDependencies(tasks) {
    try {
      const taskList = tasks.map(t => ({
        id: t.id,
        title: t.title,
        description: t.description,
        category: t.category,
      }));

      const prompt = `
Analyze these tasks and identify dependencies (which tasks should be done before others):

Tasks: ${JSON.stringify(taskList)}

Return ONLY a JSON array (no markdown, no code blocks):
[
  {
    "taskId": number,
    "dependsOn": [array of task IDs that must be completed first],
    "reason": "brief explanation"
  }
]

Only include tasks that have dependencies.
`;

      const response = await this.makeGeminiRequest(prompt);
      
      const cleanedResponse = response
        .replace(/```json/g, '')
        .replace(/```/g, '')
        .trim();
      
      return JSON.parse(cleanedResponse);
    } catch (error) {
      console.error('Error identifying dependencies:', error);
      return [];
    }
  }

  // Generate productivity insights
  async generateProductivityInsights(stats) {
    try {
      const prompt = `
Analyze this productivity data and provide personalized insights:

${JSON.stringify(stats, null, 2)}

Provide 3-5 specific, actionable insights about:
- Productivity patterns (best/worst days, peak hours)
- Task completion trends
- Category balance
- Suggestions for improvement

Return ONLY a JSON array (no markdown, no code blocks):
[
  {
    "title": "insight title",
    "description": "detailed explanation",
    "actionable": "specific action to take",
    "type": "positive|neutral|warning"
  }
]
`;

      const response = await this.makeGeminiRequest(prompt);
      
      const cleanedResponse = response
        .replace(/```json/g, '')
        .replace(/```/g, '')
        .trim();
      
      return JSON.parse(cleanedResponse);
    } catch (error) {
      console.error('Error generating insights:', error);
      return [];
    }
  }

  // Answer user questions about tasks
  async answerTaskQuestion(question, context) {
    try {
      const prompt = `
You are a helpful task management assistant. Answer this question based on the context:

Question: "${question}"

Context:
- Total tasks: ${context.totalTasks}
- Completed today: ${context.completedToday}
- Pending tasks: ${context.pendingTasks}
- Overdue tasks: ${context.overdueTasks}
- Upcoming tasks: ${JSON.stringify(context.upcomingTasks)}

Provide a helpful, concise response (2-3 sentences). Be encouraging and actionable.
`;

      return await this.makeGeminiRequest(prompt);
    } catch (error) {
      console.error('Error answering question:', error);
      return "I'm having trouble processing that right now. Please try again.";
    }
  }

  // Generate motivational message
  async generateMotivationalMessage(context) {
    try {
      const { completedTasks, totalTasks, timeOfDay, streak } = context;
      
      const prompt = `
Generate a personalized motivational message for a user:

Time: ${timeOfDay}
Tasks completed today: ${completedTasks}/${totalTasks}
Current streak: ${streak} days

Create an encouraging, specific message (1-2 sentences) that:
- Acknowledges their progress
- Motivates them to continue
- Is positive but not generic
- Relates to their current situation
`;

      return await this.makeGeminiRequest(prompt);
    } catch (error) {
      console.error('Error generating motivation:', error);
      return "You're doing great! Keep up the momentum!";
    }
  }

  // Morning briefing
  async generateMorningBriefing(tasks, weather, preferences) {
    try {
      const todayTasks = tasks.filter(t => !t.completed);
      const highPriority = todayTasks.filter(t => t.priority === 'high');

      const prompt = `
Create a concise morning briefing:

Weather: ${weather?.condition || 'Unknown'}, ${weather?.temp || 'N/A'}°C
Tasks today: ${todayTasks.length}
High priority: ${highPriority.length}
Top tasks: ${todayTasks.slice(0, 3).map(t => t.title).join(', ')}

Create a friendly, motivating briefing (3-4 sentences) that:
- Mentions weather relevance
- Highlights key tasks
- Offers a productivity tip
- Sets a positive tone
`;

      return await this.makeGeminiRequest(prompt);
    } catch (error) {
      console.error('Error generating briefing:', error);
      return `Good morning! You have ${todayTasks.length} tasks today. Let's make it productive!`;
    }
  }

  // Validation helpers
  validateCategory(category) {
    const validCategories = Object.values(CATEGORIES);
    return validCategories.includes(category) ? category : CATEGORIES.OTHER;
  }

  validatePriority(priority) {
    const validPriorities = Object.values(PRIORITIES);
    return validPriorities.includes(priority) ? priority : PRIORITIES.MEDIUM;
  }
}

export default new AIService();