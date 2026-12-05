import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Alert, Platform, Switch } from 'react-native';
import { Stack } from 'expo-router';
import { Plus, Check, Clock, Repeat, Trash2, Edit3 } from 'lucide-react-native';
import { useProductivity, useTodayTasks } from '@/hooks/useProductivityStore';
import { Task } from '@/types';
import TimePicker from '@/components/TimePicker';
import PrioritySelector from '@/components/PrioritySelector';
export default function TasksScreen() {
  const { addTask, updateTask, deleteTask, toggleTaskComplete, tasks, createTaskWithIntegrations } = useProductivity();
  const todayTasks = useTodayTasks();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [newTask, setNewTask] = useState<{
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high';
    dueTime: string;
    recurring: 'none' | 'daily' | 'weekly' | 'monthly';
    createAlarm: boolean;
    createEvent: boolean;
    eventDuration: number;
  }>({
    title: '',
    description: '',
    priority: 'medium',
    dueTime: '',
    recurring: 'none',
    createAlarm: false,
    createEvent: false,
    eventDuration: 60,
  });

  const resetForm = () => {
    setNewTask({
      title: '',
      description: '',
      priority: 'medium',
      dueTime: '',
      recurring: 'none',
      createAlarm: false,
      createEvent: false,
      eventDuration: 60,
    });
    setEditingTask(null);
  };

  const handleSaveTask = () => {
    if (!newTask.title.trim()) return;

    const taskData = {
      title: newTask.title.trim(),
      description: newTask.description.trim(),
      priority: newTask.priority,
      completed: false,
      dueDate: new Date(),
      dueTime: newTask.dueTime || undefined,
      recurring: newTask.recurring,
    };

    if (editingTask) {
      updateTask(editingTask.id, taskData);
    } else {
      // Use integrated creation if user wants alarm or event
      if ((newTask.createAlarm || newTask.createEvent) && newTask.dueTime) {
        createTaskWithIntegrations(taskData, {
          createAlarm: newTask.createAlarm,
          createEvent: newTask.createEvent,
          eventDuration: newTask.eventDuration,
        });
      } else {
        addTask(taskData);
      }
    }

    resetForm();
    setShowAddModal(false);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setNewTask({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      dueTime: task.dueTime || '',
      recurring: task.recurring,
      createAlarm: false,
      createEvent: false,
      eventDuration: 60,
    });
    setShowAddModal(true);
  };

  const handleDeleteTask = (task: Task) => {
    if (Platform.OS === 'web') {
      if (confirm('Are you sure you want to delete this task?')) {
        deleteTask(task.id);
      }
    } else {
      Alert.alert(
        'Delete Task',
        'Are you sure you want to delete this task?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', style: 'destructive', onPress: () => deleteTask(task.id) },
        ]
      );
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#dc3545';
      case 'medium': return '#ffc107';
      case 'low': return '#28a745';
      default: return '#6c757d';
    }
  };

  const formatTime = (time: string) => {
    const [hour, minute] = time.split(':');
    const hourNum = parseInt(hour);
    const ampm = hourNum >= 12 ? 'PM' : 'AM';
    const displayHour = hourNum === 0 ? 12 : hourNum > 12 ? hourNum - 12 : hourNum;
    return `${displayHour}:${minute} ${ampm}`;
  };

  const upcomingTasks = tasks.filter(task => {
    if (!task.dueDate || task.completed) return false;
    const taskDate = new Date(task.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    taskDate.setHours(0, 0, 0, 0);
    return taskDate.getTime() > today.getTime();
  }).slice(0, 5);

  return (
    <>
      <Stack.Screen options={{ title: 'Tasks', headerShown: true }} />
      
      <View style={styles.container}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Today's Tasks */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Today&apos;s Tasks</Text>
            {todayTasks.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No tasks for today</Text>
                <Text style={styles.emptySubtext}>Add a task to get started</Text>
              </View>
            ) : (
              todayTasks.map(task => (
                <View key={task.id} style={styles.taskCard}>
                  <TouchableOpacity
                    style={styles.taskContent}
                    onPress={() => toggleTaskComplete(task.id)}
                  >
                    <View style={[styles.priorityIndicator, { backgroundColor: getPriorityColor(task.priority) }]} />
                    <View style={styles.taskInfo}>
                      <Text style={[styles.taskTitle, task.completed && styles.completedTask]}>
                        {task.title}
                      </Text>
                      {task.description && (
                        <Text style={styles.taskDescription}>{task.description}</Text>
                      )}
                      <View style={styles.taskMeta}>
                        {task.dueTime && (
                          <View style={styles.metaItem}>
                            <Clock size={14} color="#666" />
                            <Text style={styles.metaText}>{formatTime(task.dueTime)}</Text>
                          </View>
                        )}
                        {task.recurring !== 'none' && (
                          <View style={styles.metaItem}>
                            <Repeat size={14} color="#666" />
                            <Text style={styles.metaText}>{task.recurring}</Text>
                          </View>
                        )}
                      </View>
                    </View>
                    <View style={styles.taskActions}>
                      <TouchableOpacity
                        style={[styles.checkButton, task.completed && styles.checkedButton]}
                        onPress={() => toggleTaskComplete(task.id)}
                      >
                        {task.completed && <Check size={16} color="white" />}
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>
                  <View style={styles.taskButtons}>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleEditTask(task)}
                    >
                      <Edit3 size={16} color="#007AFF" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleDeleteTask(task)}
                    >
                      <Trash2 size={16} color="#dc3545" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>

          {/* Upcoming Tasks */}
          {upcomingTasks.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Upcoming</Text>
              {upcomingTasks.map(task => (
                <View key={task.id} style={styles.taskCard}>
                  <TouchableOpacity
                    style={styles.taskContent}
                    onPress={() => toggleTaskComplete(task.id)}
                  >
                    <View style={[styles.priorityIndicator, { backgroundColor: getPriorityColor(task.priority) }]} />
                    <View style={styles.taskInfo}>
                      <Text style={styles.taskTitle}>{task.title}</Text>
                      {task.description && (
                        <Text style={styles.taskDescription}>{task.description}</Text>
                      )}
                      <View style={styles.taskMeta}>
                        {task.dueDate && (
                          <Text style={styles.metaText}>
                            {new Date(task.dueDate).toLocaleDateString()}
                          </Text>
                        )}
                        {task.dueTime && (
                          <View style={styles.metaItem}>
                            <Clock size={14} color="#666" />
                            <Text style={styles.metaText}>{formatTime(task.dueTime)}</Text>
                          </View>
                        )}
                      </View>
                    </View>
                  </TouchableOpacity>
                  <View style={styles.taskButtons}>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleEditTask(task)}
                    >
                      <Edit3 size={16} color="#007AFF" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleDeleteTask(task)}
                    >
                      <Trash2 size={16} color="#dc3545" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          )}
        </ScrollView>

        {/* Add Task Button */}
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddModal(true)}
        >
          <Plus size={24} color="white" />
        </TouchableOpacity>

        {/* Add/Edit Task Modal */}
        <Modal visible={showAddModal} animationType="slide" presentationStyle="pageSheet">
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => {
                setShowAddModal(false);
                resetForm();
              }}>
                <Text style={styles.cancelButton}>Cancel</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>
                {editingTask ? 'Edit Task' : 'New Task'}
              </Text>
              <TouchableOpacity onPress={handleSaveTask}>
                <Text style={styles.saveButton}>Save</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalContent}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Title</Text>
                <TextInput
                  style={styles.textInput}
                  value={newTask.title}
                  onChangeText={(text) => setNewTask(prev => ({ ...prev, title: text }))}
                  placeholder="Enter task title"
                  autoFocus
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Description</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  value={newTask.description}
                  onChangeText={(text) => setNewTask(prev => ({ ...prev, description: text }))}
                  placeholder="Enter task description (optional)"
                  multiline
                  numberOfLines={3}
                />
              </View>

              <View style={styles.inputGroup}>
                <PrioritySelector
                  value={newTask.priority}
                  onValueChange={(priority) => setNewTask(prev => ({ ...prev, priority }))}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Time</Text>
                <TimePicker
                  value={newTask.dueTime}
                  onTimeChange={(time) => setNewTask(prev => ({ ...prev, dueTime: time }))}
                  placeholder="Set time (optional)"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Recurring</Text>
                <View style={styles.recurringOptions}>
                  {[
                    { key: 'none', label: 'None' },
                    { key: 'daily', label: 'Daily' },
                    { key: 'weekly', label: 'Weekly' },
                    { key: 'monthly', label: 'Monthly' },
                  ].map(option => (
                    <TouchableOpacity
                      key={option.key}
                      style={[
                        styles.recurringOption,
                        newTask.recurring === option.key && styles.selectedRecurringOption
                      ]}
                      onPress={() => setNewTask(prev => ({ ...prev, recurring: option.key as any }))}
                    >
                      <Text style={[
                        styles.recurringOptionText,
                        newTask.recurring === option.key && styles.selectedRecurringOptionText
                      ]}>
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Integration Options - only show when not editing and has time */}
              {!editingTask && newTask.dueTime && (
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Create Related Items</Text>
                  
                  <View style={styles.integrationOption}>
                    <View style={styles.integrationInfo}>
                      <Text style={styles.integrationTitle}>Create Alarm</Text>
                      <Text style={styles.integrationDescription}>Set a reminder alarm for this task</Text>
                    </View>
                    <Switch
                      value={newTask.createAlarm}
                      onValueChange={(value) => setNewTask(prev => ({ ...prev, createAlarm: value }))}
                      trackColor={{ false: '#e9ecef', true: '#007AFF40' }}
                      thumbColor={newTask.createAlarm ? '#007AFF' : '#f4f3f4'}
                    />
                  </View>

                  <View style={styles.integrationOption}>
                    <View style={styles.integrationInfo}>
                      <Text style={styles.integrationTitle}>Create Calendar Event</Text>
                      <Text style={styles.integrationDescription}>Block time in your calendar</Text>
                    </View>
                    <Switch
                      value={newTask.createEvent}
                      onValueChange={(value) => setNewTask(prev => ({ ...prev, createEvent: value }))}
                      trackColor={{ false: '#e9ecef', true: '#007AFF40' }}
                      thumbColor={newTask.createEvent ? '#007AFF' : '#f4f3f4'}
                    />
                  </View>

                  {newTask.createEvent && (
                    <View style={styles.durationContainer}>
                      <Text style={styles.durationLabel}>Event Duration (minutes)</Text>
                      <View style={styles.durationButtons}>
                        {[30, 60, 90, 120].map(duration => (
                          <TouchableOpacity
                            key={duration}
                            style={[
                              styles.durationButton,
                              newTask.eventDuration === duration && styles.selectedDurationButton
                            ]}
                            onPress={() => setNewTask(prev => ({ ...prev, eventDuration: duration }))}
                          >
                            <Text style={[
                              styles.durationButtonText,
                              newTask.eventDuration === duration && styles.selectedDurationButtonText
                            ]}>
                              {duration}m
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  )}
                </View>
              )}
            </ScrollView>
          </View>
        </Modal>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
  },
  taskCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  taskContent: {
    flexDirection: 'row',
    padding: 16,
  },
  priorityIndicator: {
    width: 4,
    borderRadius: 2,
    marginRight: 12,
  },
  taskInfo: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  completedTask: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  taskDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  taskMeta: {
    flexDirection: 'row',
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: '#666',
  },
  taskActions: {
    justifyContent: 'center',
  },
  checkButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#ddd',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkedButton: {
    backgroundColor: '#28a745',
    borderColor: '#28a745',
  },
  taskButtons: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  actionButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
  },
  addButton: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'white',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  cancelButton: {
    fontSize: 16,
    color: '#666',
  },
  saveButton: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#f8f9fa',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  recurringOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  recurringOption: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
    backgroundColor: '#f8f9fa',
    alignItems: 'center',
  },
  selectedRecurringOption: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  recurringOptionText: {
    fontSize: 14,
    color: '#666',
  },
  selectedRecurringOptionText: {
    color: 'white',
    fontWeight: '600',
  },
  integrationOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    marginBottom: 12,
  },
  integrationInfo: {
    flex: 1,
  },
  integrationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  integrationDescription: {
    fontSize: 14,
    color: '#666',
  },
  durationContainer: {
    marginTop: 8,
  },
  durationLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    marginBottom: 8,
  },
  durationButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  durationButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
    backgroundColor: '#f8f9fa',
    alignItems: 'center',
  },
  selectedDurationButton: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  durationButtonText: {
    fontSize: 14,
    color: '#666',
  },
  selectedDurationButtonText: {
    color: 'white',
    fontWeight: '600',
  },
});