export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  dueDate?: Date;
  dueTime?: string;
  recurring: 'none' | 'daily' | 'weekly' | 'monthly';
  createdAt: Date;
  completedAt?: Date;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  date: Date;
  startTime: string;
  endTime: string;
  reminder?: number; // minutes before event
  color: string;
  createdAt: Date;
}

export interface Alarm {
  id: string;
  title: string;
  time: string;
  enabled: boolean;
  recurring: boolean[];
  sound: string;
  createdAt: Date;
}

export interface RecurringTaskTemplate {
  id: string;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high';
  time?: string;
  recurring: 'daily' | 'weekly' | 'monthly';
  enabled: boolean;
}