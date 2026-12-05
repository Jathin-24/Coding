import createContextHook from '@nkzw/create-context-hook';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useCallback } from 'react';
import { Task, CalendarEvent, Alarm, RecurringTaskTemplate } from '@/types';
import { Platform } from 'react-native';

const AsyncStorage = Platform.select({
  web: {
    getItem: async (key: string) => {
      return localStorage.getItem(key);
    },
    setItem: async (key: string, value: string) => {
      localStorage.setItem(key, value);
    },
  },
  default: require('@react-native-async-storage/async-storage').default,
});

const STORAGE_KEYS = {
  TASKS: 'productivity_tasks',
  EVENTS: 'productivity_events',
  ALARMS: 'productivity_alarms',
  RECURRING_TEMPLATES: 'productivity_recurring_templates',
};

export const [ProductivityProvider, useProductivity] = createContextHook(() => {
  const queryClient = useQueryClient();
  
  // Load data from storage
  const tasksQuery = useQuery({
    queryKey: ['tasks'],
    queryFn: async (): Promise<Task[]> => {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.TASKS);
      return stored ? JSON.parse(stored) : [];
    }
  });

  const eventsQuery = useQuery({
    queryKey: ['events'],
    queryFn: async (): Promise<CalendarEvent[]> => {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.EVENTS);
      return stored ? JSON.parse(stored) : [];
    }
  });

  const alarmsQuery = useQuery({
    queryKey: ['alarms'],
    queryFn: async (): Promise<Alarm[]> => {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.ALARMS);
      return stored ? JSON.parse(stored) : [];
    }
  });

  const recurringTemplatesQuery = useQuery({
    queryKey: ['recurringTemplates'],
    queryFn: async (): Promise<RecurringTaskTemplate[]> => {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.RECURRING_TEMPLATES);
      return stored ? JSON.parse(stored) : [];
    }
  });

  // Mutations for saving data
  const saveTasksMutation = useMutation({
    mutationFn: async (tasks: Task[]) => {
      await AsyncStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
      return tasks;
    },
    onSuccess: (tasks) => {
      queryClient.setQueryData(['tasks'], tasks);
    }
  });

  const saveEventsMutation = useMutation({
    mutationFn: async (events: CalendarEvent[]) => {
      await AsyncStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(events));
      return events;
    },
    onSuccess: (events) => {
      queryClient.setQueryData(['events'], events);
    }
  });

  const saveAlarmsMutation = useMutation({
    mutationFn: async (alarms: Alarm[]) => {
      await AsyncStorage.setItem(STORAGE_KEYS.ALARMS, JSON.stringify(alarms));
      return alarms;
    },
    onSuccess: (alarms) => {
      queryClient.setQueryData(['alarms'], alarms);
    }
  });

  const saveRecurringTemplatesMutation = useMutation({
    mutationFn: async (templates: RecurringTaskTemplate[]) => {
      await AsyncStorage.setItem(STORAGE_KEYS.RECURRING_TEMPLATES, JSON.stringify(templates));
      return templates;
    },
    onSuccess: (templates) => {
      queryClient.setQueryData(['recurringTemplates'], templates);
    }
  });

  // Integrated operations - create related items across functionalities
  const createTaskWithIntegrations = useCallback((task: Omit<Task, 'id' | 'createdAt'>, options?: {
    createAlarm?: boolean;
    createEvent?: boolean;
    eventDuration?: number; // minutes
  }) => {
    const tasks = tasksQuery.data || [];
    const events = eventsQuery.data || [];
    const alarms = alarmsQuery.data || [];
    
    const newTask: Task = {
      ...task,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    
    // Save the task
    saveTasksMutation.mutate([...tasks, newTask]);
    
    // Create alarm if requested and task has time
    if (options?.createAlarm && task.dueTime && task.dueDate) {
      const newAlarm: Alarm = {
        id: `alarm_${newTask.id}`,
        title: `${task.title} Reminder`,
        time: task.dueTime,
        enabled: true,
        recurring: task.recurring === 'daily' ? [true, true, true, true, true, true, true] : [false, false, false, false, false, false, false],
        sound: 'default',
        createdAt: new Date(),
      };
      saveAlarmsMutation.mutate([...alarms, newAlarm]);
    }
    
    // Create calendar event if requested
    if (options?.createEvent && task.dueTime && task.dueDate) {
      const startTime = task.dueTime;
      const [hour, minute] = startTime.split(':').map(Number);
      const endDate = new Date();
      endDate.setHours(hour, minute + (options.eventDuration || 60));
      const endTime = `${endDate.getHours().toString().padStart(2, '0')}:${endDate.getMinutes().toString().padStart(2, '0')}`;
      
      const newEvent: CalendarEvent = {
        id: `event_${newTask.id}`,
        title: task.title,
        description: task.description,
        date: task.dueDate,
        startTime,
        endTime,
        color: task.priority === 'high' ? '#dc3545' : task.priority === 'medium' ? '#ffc107' : '#28a745',
        createdAt: new Date(),
      };
      saveEventsMutation.mutate([...events, newEvent]);
    }
    
    return newTask;
  }, [tasksQuery.data, eventsQuery.data, alarmsQuery.data, saveTasksMutation, saveAlarmsMutation, saveEventsMutation]);

  // Task operations
  const addTask = useCallback((task: Omit<Task, 'id' | 'createdAt'>) => {
    const tasks = tasksQuery.data || [];
    const newTask: Task = {
      ...task,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    saveTasksMutation.mutate([...tasks, newTask]);
    return newTask;
  }, [tasksQuery.data, saveTasksMutation]);

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    const tasks = tasksQuery.data || [];
    const updatedTasks = tasks.map(task => 
      task.id === id ? { ...task, ...updates } : task
    );
    saveTasksMutation.mutate(updatedTasks);
  }, [tasksQuery.data, saveTasksMutation]);

  const deleteTask = useCallback((id: string) => {
    const tasks = tasksQuery.data || [];
    const filteredTasks = tasks.filter(task => task.id !== id);
    saveTasksMutation.mutate(filteredTasks);
  }, [tasksQuery.data, saveTasksMutation]);

  const toggleTaskComplete = useCallback((id: string) => {
    const tasks = tasksQuery.data || [];
    const updatedTasks = tasks.map(task => 
      task.id === id 
        ? { 
            ...task, 
            completed: !task.completed,
            completedAt: !task.completed ? new Date() : undefined
          } 
        : task
    );
    saveTasksMutation.mutate(updatedTasks);
  }, [tasksQuery.data, saveTasksMutation]);

  // Event operations with task integration
  const addEventWithTask = useCallback((event: Omit<CalendarEvent, 'id' | 'createdAt'>, createTask?: boolean) => {
    const events = eventsQuery.data || [];
    const tasks = tasksQuery.data || [];
    
    const newEvent: CalendarEvent = {
      ...event,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    
    saveEventsMutation.mutate([...events, newEvent]);
    
    // Create corresponding task if requested
    if (createTask) {
      const newTask: Task = {
        id: `task_${newEvent.id}`,
        title: event.title,
        description: event.description,
        completed: false,
        priority: 'medium',
        dueDate: event.date,
        dueTime: event.startTime,
        recurring: 'none',
        createdAt: new Date(),
      };
      saveTasksMutation.mutate([...tasks, newTask]);
    }
    
    return newEvent;
  }, [eventsQuery.data, tasksQuery.data, saveEventsMutation, saveTasksMutation]);

  const addEvent = useCallback((event: Omit<CalendarEvent, 'id' | 'createdAt'>) => {
    const events = eventsQuery.data || [];
    const newEvent: CalendarEvent = {
      ...event,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    saveEventsMutation.mutate([...events, newEvent]);
    return newEvent;
  }, [eventsQuery.data, saveEventsMutation]);

  const updateEvent = useCallback((id: string, updates: Partial<CalendarEvent>) => {
    const events = eventsQuery.data || [];
    const updatedEvents = events.map(event => 
      event.id === id ? { ...event, ...updates } : event
    );
    saveEventsMutation.mutate(updatedEvents);
  }, [eventsQuery.data, saveEventsMutation]);

  const deleteEvent = useCallback((id: string) => {
    const events = eventsQuery.data || [];
    const filteredEvents = events.filter(event => event.id !== id);
    saveEventsMutation.mutate(filteredEvents);
  }, [eventsQuery.data, saveEventsMutation]);

  // Alarm operations with task integration
  const addAlarmWithTask = useCallback((alarm: Omit<Alarm, 'id' | 'createdAt'>, createTask?: boolean) => {
    const alarms = alarmsQuery.data || [];
    const tasks = tasksQuery.data || [];
    
    const newAlarm: Alarm = {
      ...alarm,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    
    saveAlarmsMutation.mutate([...alarms, newAlarm]);
    
    // Create corresponding task if requested
    if (createTask) {
      const today = new Date();
      const newTask: Task = {
        id: `task_${newAlarm.id}`,
        title: alarm.title,
        description: `Task created from alarm`,
        completed: false,
        priority: 'medium',
        dueDate: today,
        dueTime: alarm.time,
        recurring: alarm.recurring.some(day => day) ? 'daily' : 'none',
        createdAt: new Date(),
      };
      saveTasksMutation.mutate([...tasks, newTask]);
    }
    
    return newAlarm;
  }, [alarmsQuery.data, tasksQuery.data, saveAlarmsMutation, saveTasksMutation]);

  const addAlarm = useCallback((alarm: Omit<Alarm, 'id' | 'createdAt'>) => {
    const alarms = alarmsQuery.data || [];
    const newAlarm: Alarm = {
      ...alarm,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    saveAlarmsMutation.mutate([...alarms, newAlarm]);
    return newAlarm;
  }, [alarmsQuery.data, saveAlarmsMutation]);

  const updateAlarm = useCallback((id: string, updates: Partial<Alarm>) => {
    const alarms = alarmsQuery.data || [];
    const updatedAlarms = alarms.map(alarm => 
      alarm.id === id ? { ...alarm, ...updates } : alarm
    );
    saveAlarmsMutation.mutate(updatedAlarms);
  }, [alarmsQuery.data, saveAlarmsMutation]);

  const deleteAlarm = useCallback((id: string) => {
    const alarms = alarmsQuery.data || [];
    const filteredAlarms = alarms.filter(alarm => alarm.id !== id);
    saveAlarmsMutation.mutate(filteredAlarms);
  }, [alarmsQuery.data, saveAlarmsMutation]);

  // Recurring template operations
  const addRecurringTemplate = useCallback((template: Omit<RecurringTaskTemplate, 'id'>) => {
    const templates = recurringTemplatesQuery.data || [];
    const newTemplate: RecurringTaskTemplate = {
      ...template,
      id: Date.now().toString(),
    };
    saveRecurringTemplatesMutation.mutate([...templates, newTemplate]);
  }, [recurringTemplatesQuery.data, saveRecurringTemplatesMutation]);

  const updateRecurringTemplate = useCallback((id: string, updates: Partial<RecurringTaskTemplate>) => {
    const templates = recurringTemplatesQuery.data || [];
    const updatedTemplates = templates.map(template => 
      template.id === id ? { ...template, ...updates } : template
    );
    saveRecurringTemplatesMutation.mutate(updatedTemplates);
  }, [recurringTemplatesQuery.data, saveRecurringTemplatesMutation]);

  const deleteRecurringTemplate = useCallback((id: string) => {
    const templates = recurringTemplatesQuery.data || [];
    const filteredTemplates = templates.filter(template => template.id !== id);
    saveRecurringTemplatesMutation.mutate(filteredTemplates);
  }, [recurringTemplatesQuery.data, saveRecurringTemplatesMutation]);

  // Generate recurring tasks
  const generateRecurringTasks = useCallback(() => {
    const templates = recurringTemplatesQuery.data || [];
    const tasks = tasksQuery.data || [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const newTasks: Task[] = [];

    templates.forEach(template => {
      if (!template.enabled) return;

      const existingTaskToday = tasks.find(task => 
        task.title === template.title &&
        task.dueDate &&
        new Date(task.dueDate).toDateString() === today.toDateString()
      );

      if (!existingTaskToday) {
        const newTask: Task = {
          id: `${template.id}_${today.getTime()}`,
          title: template.title,
          description: template.description,
          priority: template.priority,
          completed: false,
          dueDate: today,
          dueTime: template.time,
          recurring: template.recurring,
          createdAt: new Date(),
        };
        newTasks.push(newTask);
      }
    });

    if (newTasks.length > 0) {
      saveTasksMutation.mutate([...tasks, ...newTasks]);
    }
  }, [recurringTemplatesQuery.data, tasksQuery.data, saveTasksMutation]);

  // Auto-generate recurring tasks on app start
  useEffect(() => {
    if (recurringTemplatesQuery.data && tasksQuery.data) {
      generateRecurringTasks();
    }
  }, [recurringTemplatesQuery.data, tasksQuery.data, generateRecurringTasks]);

  // Helper functions for cross-functionality queries
  const getRelatedItems = useCallback((itemId: string, itemType: 'task' | 'event' | 'alarm') => {
    const tasks = tasksQuery.data || [];
    const events = eventsQuery.data || [];
    const alarms = alarmsQuery.data || [];
    
    const relatedTasks = tasks.filter(task => 
      task.id.includes(itemId) || itemId.includes(task.id.replace('task_', '').replace('event_', '').replace('alarm_', ''))
    );
    const relatedEvents = events.filter(event => 
      event.id.includes(itemId) || itemId.includes(event.id.replace('task_', '').replace('event_', '').replace('alarm_', ''))
    );
    const relatedAlarms = alarms.filter(alarm => 
      alarm.id.includes(itemId) || itemId.includes(alarm.id.replace('task_', '').replace('event_', '').replace('alarm_', ''))
    );
    
    return { relatedTasks, relatedEvents, relatedAlarms };
  }, [tasksQuery.data, eventsQuery.data, alarmsQuery.data]);

  return useMemo(() => ({
    // Data
    tasks: tasksQuery.data || [],
    events: eventsQuery.data || [],
    alarms: alarmsQuery.data || [],
    recurringTemplates: recurringTemplatesQuery.data || [],
    
    // Loading states
    isLoading: tasksQuery.isLoading || eventsQuery.isLoading || alarmsQuery.isLoading || recurringTemplatesQuery.isLoading,
    
    // Task operations
    addTask,
    updateTask,
    deleteTask,
    toggleTaskComplete,
    createTaskWithIntegrations,
    
    // Event operations
    addEvent,
    updateEvent,
    deleteEvent,
    addEventWithTask,
    
    // Alarm operations
    addAlarm,
    updateAlarm,
    deleteAlarm,
    addAlarmWithTask,
    
    // Recurring template operations
    addRecurringTemplate,
    updateRecurringTemplate,
    deleteRecurringTemplate,
    generateRecurringTasks,
    
    // Cross-functionality helpers
    getRelatedItems,
  }), [
    tasksQuery.data, eventsQuery.data, alarmsQuery.data, recurringTemplatesQuery.data,
    tasksQuery.isLoading, eventsQuery.isLoading, alarmsQuery.isLoading, recurringTemplatesQuery.isLoading,
    addTask, updateTask, deleteTask, toggleTaskComplete, createTaskWithIntegrations,
    addEvent, updateEvent, deleteEvent, addEventWithTask,
    addAlarm, updateAlarm, deleteAlarm, addAlarmWithTask,
    addRecurringTemplate, updateRecurringTemplate, deleteRecurringTemplate, generateRecurringTasks,
    getRelatedItems
  ]);
});

export const useTodayTasks = () => {
  const { tasks } = useProductivity();
  
  return useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return tasks.filter(task => {
      if (!task.dueDate) return false;
      const taskDate = new Date(task.dueDate);
      taskDate.setHours(0, 0, 0, 0);
      return taskDate.getTime() === today.getTime();
    }).sort((a, b) => {
      if (a.dueTime && b.dueTime) {
        return a.dueTime.localeCompare(b.dueTime);
      }
      if (a.dueTime && !b.dueTime) return -1;
      if (!a.dueTime && b.dueTime) return 1;
      return 0;
    });
  }, [tasks]);
};

export const useTodayEvents = () => {
  const { events } = useProductivity();
  
  return useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return events.filter(event => {
      const eventDate = new Date(event.date);
      eventDate.setHours(0, 0, 0, 0);
      return eventDate.getTime() === today.getTime();
    }).sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [events]);
};