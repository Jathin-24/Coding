import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Switch, Alert, Platform } from 'react-native';
import { Stack } from 'expo-router';
import { Plus, Clock, Trash2, Edit3 } from 'lucide-react-native';
import { useProductivity } from '@/hooks/useProductivityStore';
import { Alarm } from '@/types';
import TimePicker from '@/components/TimePicker';
export default function AlarmsScreen() {
  const { addAlarm, updateAlarm, deleteAlarm, alarms, addAlarmWithTask } = useProductivity();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingAlarm, setEditingAlarm] = useState<Alarm | null>(null);
  const [newAlarm, setNewAlarm] = useState({
    title: '',
    time: '07:00',
    recurring: [false, false, false, false, false, false, false], // Sun-Sat
    sound: 'default',
    createTask: false,
  });

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const resetForm = () => {
    setNewAlarm({
      title: '',
      time: '07:00',
      recurring: [false, false, false, false, false, false, false],
      sound: 'default',
      createTask: false,
    });
    setEditingAlarm(null);
  };

  const handleSaveAlarm = () => {
    if (!newAlarm.title.trim()) return;

    const alarmData = {
      title: newAlarm.title.trim(),
      time: newAlarm.time,
      enabled: true,
      recurring: newAlarm.recurring,
      sound: newAlarm.sound,
    };

    if (editingAlarm) {
      updateAlarm(editingAlarm.id, alarmData);
    } else {
      if (newAlarm.createTask) {
        addAlarmWithTask(alarmData, true);
      } else {
        addAlarm(alarmData);
      }
    }

    resetForm();
    setShowAddModal(false);
  };

  const handleEditAlarm = (alarm: Alarm) => {
    setEditingAlarm(alarm);
    setNewAlarm({
      title: alarm.title,
      time: alarm.time,
      recurring: alarm.recurring,
      sound: alarm.sound,
      createTask: false,
    });
    setShowAddModal(true);
  };

  const handleDeleteAlarm = (alarm: Alarm) => {
    if (Platform.OS === 'web') {
      if (confirm('Are you sure you want to delete this alarm?')) {
        deleteAlarm(alarm.id);
      }
    } else {
      Alert.alert(
        'Delete Alarm',
        'Are you sure you want to delete this alarm?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', style: 'destructive', onPress: () => deleteAlarm(alarm.id) },
        ]
      );
    }
  };

  const formatTime = (time: string) => {
    const [hour, minute] = time.split(':');
    const hourNum = parseInt(hour);
    const ampm = hourNum >= 12 ? 'PM' : 'AM';
    const displayHour = hourNum === 0 ? 12 : hourNum > 12 ? hourNum - 12 : hourNum;
    return `${displayHour}:${minute} ${ampm}`;
  };

  const getRecurringText = (recurring: boolean[]) => {
    const activeDays = recurring.map((active, index) => active ? weekDays[index] : null).filter(Boolean);
    
    if (activeDays.length === 0) return 'Never';
    if (activeDays.length === 7) return 'Every day';
    if (activeDays.length === 5 && !recurring[0] && !recurring[6]) return 'Weekdays';
    if (activeDays.length === 2 && recurring[0] && recurring[6]) return 'Weekends';
    
    return activeDays.join(', ');
  };

  const sortedAlarms = [...alarms].sort((a, b) => a.time.localeCompare(b.time));

  return (
    <>
      <Stack.Screen options={{ title: 'Alarms', headerShown: true }} />
      
      <View style={styles.container}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.section}>
            {sortedAlarms.length === 0 ? (
              <View style={styles.emptyState}>
                <Clock size={48} color="#ccc" />
                <Text style={styles.emptyText}>No alarms set</Text>
                <Text style={styles.emptySubtext}>Tap + to add your first alarm</Text>
              </View>
            ) : (
              sortedAlarms.map(alarm => (
                <View key={alarm.id} style={styles.alarmCard}>
                  <View style={styles.alarmContent}>
                    <View style={styles.alarmInfo}>
                      <Text style={[styles.alarmTime, !alarm.enabled && styles.disabledText]}>
                        {formatTime(alarm.time)}
                      </Text>
                      <Text style={[styles.alarmTitle, !alarm.enabled && styles.disabledText]}>
                        {alarm.title}
                      </Text>
                      <Text style={[styles.alarmRecurring, !alarm.enabled && styles.disabledText]}>
                        {getRecurringText(alarm.recurring)}
                      </Text>
                    </View>
                    <View style={styles.alarmControls}>
                      <Switch
                        value={alarm.enabled}
                        onValueChange={(enabled) => updateAlarm(alarm.id, { enabled })}
                        trackColor={{ false: '#e9ecef', true: '#007AFF40' }}
                        thumbColor={alarm.enabled ? '#007AFF' : '#f4f3f4'}
                      />
                    </View>
                  </View>
                  <View style={styles.alarmActions}>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleEditAlarm(alarm)}
                    >
                      <Edit3 size={16} color="#007AFF" />
                      <Text style={styles.actionButtonText}>Edit</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleDeleteAlarm(alarm)}
                    >
                      <Trash2 size={16} color="#dc3545" />
                      <Text style={[styles.actionButtonText, { color: '#dc3545' }]}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>
        </ScrollView>

        {/* Add Alarm Button */}
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddModal(true)}
        >
          <Plus size={24} color="white" />
        </TouchableOpacity>

        {/* Add/Edit Alarm Modal */}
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
                {editingAlarm ? 'Edit Alarm' : 'New Alarm'}
              </Text>
              <TouchableOpacity onPress={handleSaveAlarm}>
                <Text style={styles.saveButton}>Save</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalContent}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Label</Text>
                <TextInput
                  style={styles.textInput}
                  value={newAlarm.title}
                  onChangeText={(text) => setNewAlarm(prev => ({ ...prev, title: text }))}
                  placeholder="Enter alarm label"
                  autoFocus
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Time</Text>
                <TimePicker
                  value={newAlarm.time}
                  onTimeChange={(time) => setNewAlarm(prev => ({ ...prev, time }))}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Repeat</Text>
                <View style={styles.weekDaysContainer}>
                  {weekDays.map((day, index) => (
                    <TouchableOpacity
                      key={day}
                      style={[
                        styles.weekDayButton,
                        newAlarm.recurring[index] && styles.selectedWeekDay
                      ]}
                      onPress={() => {
                        const newRecurring = [...newAlarm.recurring];
                        newRecurring[index] = !newRecurring[index];
                        setNewAlarm(prev => ({ ...prev, recurring: newRecurring }));
                      }}
                    >
                      <Text style={[
                        styles.weekDayText,
                        newAlarm.recurring[index] && styles.selectedWeekDayText
                      ]}>
                        {day}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                
                {/* Quick Select Options */}
                <View style={styles.quickSelectContainer}>
                  <TouchableOpacity
                    style={styles.quickSelectButton}
                    onPress={() => setNewAlarm(prev => ({ 
                      ...prev, 
                      recurring: [false, true, true, true, true, true, false] 
                    }))}
                  >
                    <Text style={styles.quickSelectText}>Weekdays</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.quickSelectButton}
                    onPress={() => setNewAlarm(prev => ({ 
                      ...prev, 
                      recurring: [true, false, false, false, false, false, true] 
                    }))}
                  >
                    <Text style={styles.quickSelectText}>Weekends</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.quickSelectButton}
                    onPress={() => setNewAlarm(prev => ({ 
                      ...prev, 
                      recurring: [true, true, true, true, true, true, true] 
                    }))}
                  >
                    <Text style={styles.quickSelectText}>Every day</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Sound</Text>
                <View style={styles.soundOptions}>
                  {['Default', 'Gentle', 'Loud', 'Chimes'].map(sound => (
                    <TouchableOpacity
                      key={sound}
                      style={[
                        styles.soundOption,
                        newAlarm.sound === sound.toLowerCase() && styles.selectedSoundOption
                      ]}
                      onPress={() => setNewAlarm(prev => ({ ...prev, sound: sound.toLowerCase() }))}
                    >
                      <Text style={[
                        styles.soundOptionText,
                        newAlarm.sound === sound.toLowerCase() && styles.selectedSoundOptionText
                      ]}>
                        {sound}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Integration Options - only show when not editing */}
              {!editingAlarm && (
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Create Related Items</Text>
                  
                  <View style={styles.integrationOption}>
                    <View style={styles.integrationInfo}>
                      <Text style={styles.integrationTitle}>Create Task</Text>
                      <Text style={styles.integrationDescription}>Add a task for this alarm to track completion</Text>
                    </View>
                    <Switch
                      value={newAlarm.createTask}
                      onValueChange={(value) => setNewAlarm(prev => ({ ...prev, createTask: value }))}
                      trackColor={{ false: '#e9ecef', true: '#007AFF40' }}
                      thumbColor={newAlarm.createTask ? '#007AFF' : '#f4f3f4'}
                    />
                  </View>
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
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 16,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
  },
  alarmCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  alarmContent: {
    flexDirection: 'row',
    padding: 20,
    alignItems: 'center',
  },
  alarmInfo: {
    flex: 1,
  },
  alarmTime: {
    fontSize: 32,
    fontWeight: '300',
    color: '#333',
    marginBottom: 4,
  },
  alarmTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  alarmRecurring: {
    fontSize: 14,
    color: '#666',
  },
  disabledText: {
    color: '#999',
  },
  alarmControls: {
    alignItems: 'center',
  },
  alarmActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
  },
  actionButtonText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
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
    marginBottom: 32,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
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
  weekDaysContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  weekDayButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
    backgroundColor: '#f8f9fa',
    alignItems: 'center',
  },
  selectedWeekDay: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  weekDayText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  selectedWeekDayText: {
    color: 'white',
    fontWeight: '600',
  },
  quickSelectContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  quickSelectButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#e9ecef',
    alignItems: 'center',
  },
  quickSelectText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  soundOptions: {
    gap: 8,
  },
  soundOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
    backgroundColor: '#f8f9fa',
  },
  selectedSoundOption: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  soundOptionText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  selectedSoundOptionText: {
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
});