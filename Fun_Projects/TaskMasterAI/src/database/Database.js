// src/database/Database.js

import SQLite from 'react-native-sqlite-storage';

SQLite.DEBUG(true);
SQLite.enablePromise(true);

const database_name = 'TaskMasterAI.db';
const database_version = '1.0';
const database_displayname = 'TaskMaster AI Database';
const database_size = 200000;

class Database {
  constructor() {
    this.db = null;
  }

  async initDB() {
    try {
      this.db = await SQLite.openDatabase(
        database_name,
        database_version,
        database_displayname,
        database_size
      );
      console.log('Database opened successfully');
      await this.createTables();
      return this.db;
    } catch (error) {
      console.error('Error opening database:', error);
      throw error;
    }
  }

  async createTables() {
    try {
      // Tasks table
      await this.db.executeSql(`
        CREATE TABLE IF NOT EXISTS tasks (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT,
          priority TEXT DEFAULT 'medium',
          category TEXT DEFAULT 'other',
          dueDate TEXT,
          dueTime TEXT,
          completed INTEGER DEFAULT 0,
          completedAt TEXT,
          estimatedDuration INTEGER DEFAULT 30,
          actualDuration INTEGER,
          location TEXT,
          locationLat REAL,
          locationLng REAL,
          reminderTime TEXT,
          notificationId TEXT,
          parentTaskId INTEGER,
          orderIndex INTEGER DEFAULT 0,
          syncStatus TEXT DEFAULT 'pending',
          cloudId TEXT,
          createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
          updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (parentTaskId) REFERENCES tasks(id) ON DELETE CASCADE
        )
      `);

      // Subtasks table
      await this.db.executeSql(`
        CREATE TABLE IF NOT EXISTS subtasks (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          taskId INTEGER NOT NULL,
          title TEXT NOT NULL,
          completed INTEGER DEFAULT 0,
          orderIndex INTEGER DEFAULT 0,
          createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (taskId) REFERENCES tasks(id) ON DELETE CASCADE
        )
      `);

      // Task history for analytics
      await this.db.executeSql(`
        CREATE TABLE IF NOT EXISTS task_history (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          taskId INTEGER NOT NULL,
          action TEXT NOT NULL,
          timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
          metadata TEXT,
          FOREIGN KEY (taskId) REFERENCES tasks(id) ON DELETE CASCADE
        )
      `);

      // User preferences
      await this.db.executeSql(`
        CREATE TABLE IF NOT EXISTS user_preferences (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          key TEXT UNIQUE NOT NULL,
          value TEXT NOT NULL,
          updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Productivity logs
      await this.db.executeSql(`
        CREATE TABLE IF NOT EXISTS productivity_logs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          date TEXT NOT NULL UNIQUE,
          tasksCompleted INTEGER DEFAULT 0,
          tasksCreated INTEGER DEFAULT 0,
          totalTimeSpent INTEGER DEFAULT 0,
          focusScore REAL DEFAULT 0,
          categories TEXT,
          createdAt TEXT DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // AI insights cache
      await this.db.executeSql(`
        CREATE TABLE IF NOT EXISTS ai_insights (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          type TEXT NOT NULL,
          content TEXT NOT NULL,
          relevantDate TEXT,
          createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
          expiresAt TEXT
        )
      `);

      // Create indexes for better performance
      await this.db.executeSql(`
        CREATE INDEX IF NOT EXISTS idx_tasks_dueDate ON tasks(dueDate);
      `);
      
      await this.db.executeSql(`
        CREATE INDEX IF NOT EXISTS idx_tasks_completed ON tasks(completed);
      `);
      
      await this.db.executeSql(`
        CREATE INDEX IF NOT EXISTS idx_tasks_category ON tasks(category);
      `);

      console.log('All tables created successfully');
    } catch (error) {
      console.error('Error creating tables:', error);
      throw error;
    }
  }

  // Tasks CRUD operations
  async createTask(task) {
    try {
      const {
        title,
        description = '',
        priority = 'medium',
        category = 'other',
        dueDate = null,
        dueTime = null,
        estimatedDuration = 30,
        location = null,
        locationLat = null,
        locationLng = null,
        reminderTime = null,
        parentTaskId = null,
      } = task;

      const result = await this.db.executeSql(
        `INSERT INTO tasks (
          title, description, priority, category, dueDate, dueTime,
          estimatedDuration, location, locationLat, locationLng,
          reminderTime, parentTaskId, syncStatus, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', CURRENT_TIMESTAMP)`,
        [
          title, description, priority, category, dueDate, dueTime,
          estimatedDuration, location, locationLat, locationLng,
          reminderTime, parentTaskId
        ]
      );

      const insertId = result[0].insertId;
      
      // Log task creation
      await this.logTaskHistory(insertId, 'created', { priority, category });
      
      return await this.getTaskById(insertId);
    } catch (error) {
      console.error('Error creating task:', error);
      throw error;
    }
  }

  async getTaskById(id) {
    try {
      const results = await this.db.executeSql(
        'SELECT * FROM tasks WHERE id = ?',
        [id]
      );
      
      if (results[0].rows.length > 0) {
        const task = results[0].rows.item(0);
        task.subtasks = await this.getSubtasksByTaskId(id);
        return task;
      }
      return null;
    } catch (error) {
      console.error('Error getting task:', error);
      throw error;
    }
  }

  async getAllTasks(filters = {}) {
    try {
      let query = 'SELECT * FROM tasks WHERE 1=1';
      const params = [];

      if (filters.completed !== undefined) {
        query += ' AND completed = ?';
        params.push(filters.completed ? 1 : 0);
      }

      if (filters.category) {
        query += ' AND category = ?';
        params.push(filters.category);
      }

      if (filters.priority) {
        query += ' AND priority = ?';
        params.push(filters.priority);
      }

      if (filters.dueDate) {
        query += ' AND dueDate = ?';
        params.push(filters.dueDate);
      }

      if (filters.parentTaskId === null) {
        query += ' AND parentTaskId IS NULL';
      }

      query += ' ORDER BY orderIndex ASC, createdAt DESC';

      const results = await this.db.executeSql(query, params);
      const tasks = [];
      
      for (let i = 0; i < results[0].rows.length; i++) {
        const task = results[0].rows.item(i);
        task.subtasks = await this.getSubtasksByTaskId(task.id);
        tasks.push(task);
      }
      
      return tasks;
    } catch (error) {
      console.error('Error getting tasks:', error);
      throw error;
    }
  }

  async updateTask(id, updates) {
    try {
      const setClause = [];
      const params = [];

      Object.keys(updates).forEach(key => {
        if (key !== 'id') {
          setClause.push(`${key} = ?`);
          params.push(updates[key]);
        }
      });

      setClause.push('updatedAt = CURRENT_TIMESTAMP');
      setClause.push('syncStatus = ?');
      params.push('pending');
      params.push(id);

      await this.db.executeSql(
        `UPDATE tasks SET ${setClause.join(', ')} WHERE id = ?`,
        params
      );

      // Log task update
      await this.logTaskHistory(id, 'updated', updates);

      return await this.getTaskById(id);
    } catch (error) {
      console.error('Error updating task:', error);
      throw error;
    }
  }

  async deleteTask(id) {
    try {
      // Log deletion before deleting
      await this.logTaskHistory(id, 'deleted', {});
      
      await this.db.executeSql('DELETE FROM tasks WHERE id = ?', [id]);
      return true;
    } catch (error) {
      console.error('Error deleting task:', error);
      throw error;
    }
  }

  async markTaskComplete(id, completed = true) {
    try {
      const completedAt = completed ? new Date().toISOString() : null;
      const actualDuration = completed ? await this.calculateActualDuration(id) : null;

      await this.db.executeSql(
        `UPDATE tasks SET completed = ?, completedAt = ?, actualDuration = ?,
         syncStatus = 'pending', updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
        [completed ? 1 : 0, completedAt, actualDuration, id]
      );

      // Log completion
      await this.logTaskHistory(id, completed ? 'completed' : 'uncompleted', {
        completedAt,
        actualDuration
      });

      // Update productivity log
      if (completed) {
        await this.updateProductivityLog();
      }

      return await this.getTaskById(id);
    } catch (error) {
      console.error('Error marking task complete:', error);
      throw error;
    }
  }

  // Subtasks operations
  async createSubtask(taskId, title) {
    try {
      const result = await this.db.executeSql(
        'INSERT INTO subtasks (taskId, title) VALUES (?, ?)',
        [taskId, title]
      );
      return result[0].insertId;
    } catch (error) {
      console.error('Error creating subtask:', error);
      throw error;
    }
  }

  async getSubtasksByTaskId(taskId) {
    try {
      const results = await this.db.executeSql(
        'SELECT * FROM subtasks WHERE taskId = ? ORDER BY orderIndex ASC',
        [taskId]
      );
      
      const subtasks = [];
      for (let i = 0; i < results[0].rows.length; i++) {
        subtasks.push(results[0].rows.item(i));
      }
      return subtasks;
    } catch (error) {
      console.error('Error getting subtasks:', error);
      throw error;
    }
  }

  async toggleSubtask(id, completed) {
    try {
      await this.db.executeSql(
        'UPDATE subtasks SET completed = ? WHERE id = ?',
        [completed ? 1 : 0, id]
      );
      return true;
    } catch (error) {
      console.error('Error toggling subtask:', error);
      throw error;
    }
  }

  // Task history
  async logTaskHistory(taskId, action, metadata = {}) {
    try {
      await this.db.executeSql(
        'INSERT INTO task_history (taskId, action, metadata) VALUES (?, ?, ?)',
        [taskId, action, JSON.stringify(metadata)]
      );
    } catch (error) {
      console.error('Error logging task history:', error);
    }
  }

  // Productivity tracking
  async updateProductivityLog() {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      const tasksCompleted = await this.db.executeSql(
        'SELECT COUNT(*) as count FROM tasks WHERE completed = 1 AND DATE(completedAt) = ?',
        [today]
      );
      
      const tasksCreated = await this.db.executeSql(
        'SELECT COUNT(*) as count FROM tasks WHERE DATE(createdAt) = ?',
        [today]
      );

      const timeSpent = await this.db.executeSql(
        'SELECT SUM(actualDuration) as total FROM tasks WHERE completed = 1 AND DATE(completedAt) = ?',
        [today]
      );

      await this.db.executeSql(
        `INSERT OR REPLACE INTO productivity_logs (date, tasksCompleted, tasksCreated, totalTimeSpent)
         VALUES (?, ?, ?, ?)`,
        [
          today,
          tasksCompleted[0].rows.item(0).count,
          tasksCreated[0].rows.item(0).count,
          timeSpent[0].rows.item(0).total || 0
        ]
      );
    } catch (error) {
      console.error('Error updating productivity log:', error);
    }
  }

  async getProductivityStats(startDate, endDate) {
    try {
      const results = await this.db.executeSql(
        `SELECT * FROM productivity_logs 
         WHERE date BETWEEN ? AND ? 
         ORDER BY date DESC`,
        [startDate, endDate]
      );
      
      const stats = [];
      for (let i = 0; i < results[0].rows.length; i++) {
        stats.push(results[0].rows.item(i));
      }
      return stats;
    } catch (error) {
      console.error('Error getting productivity stats:', error);
      throw error;
    }
  }

  // User preferences
  async setPreference(key, value) {
    try {
      await this.db.executeSql(
        `INSERT OR REPLACE INTO user_preferences (key, value, updatedAt)
         VALUES (?, ?, CURRENT_TIMESTAMP)`,
        [key, JSON.stringify(value)]
      );
    } catch (error) {
      console.error('Error setting preference:', error);
      throw error;
    }
  }

  async getPreference(key) {
    try {
      const results = await this.db.executeSql(
        'SELECT value FROM user_preferences WHERE key = ?',
        [key]
      );
      
      if (results[0].rows.length > 0) {
        return JSON.parse(results[0].rows.item(0).value);
      }
      return null;
    } catch (error) {
      console.error('Error getting preference:', error);
      return null;
    }
  }

  // Helper methods
  async calculateActualDuration(taskId) {
    // This would be enhanced with actual time tracking
    // For now, return estimated duration
    const task = await this.getTaskById(taskId);
    return task ? task.estimatedDuration : 30;
  }

  async closeDatabase() {
    if (this.db) {
      await this.db.close();
      console.log('Database closed');
    }
  }
}

export default new Database();