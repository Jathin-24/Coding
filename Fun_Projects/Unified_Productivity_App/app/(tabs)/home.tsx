import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Stack, router } from 'expo-router';
import { Calendar, CheckSquare, Clock, Plus } from 'lucide-react-native';
import { useProductivity, useTodayTasks, useTodayEvents } from '@/hooks/useProductivityStore';
export default function HomeScreen() {
  const { alarms } = useProductivity();
  const todayTasks = useTodayTasks();
  const todayEvents = useTodayEvents();

  const formatTime = (time: string) => {
    const [hour, minute] = time.split(':');
    const hourNum = parseInt(hour);
    const ampm = hourNum >= 12 ? 'PM' : 'AM';
    const displayHour = hourNum === 0 ? 12 : hourNum > 12 ? hourNum - 12 : hourNum;
    return `${displayHour}:${minute} ${ampm}`;
  };

  const completedTasks = todayTasks.filter(task => task.completed).length;
  const totalTasks = todayTasks.length;
  const activeAlarms = alarms.filter(alarm => alarm.enabled).length;

  const quickActions = [
    {
      title: 'Add Task',
      icon: CheckSquare,
      color: '#28a745',
      onPress: () => router.push('/(tabs)/tasks'),
    },
    {
      title: 'Add Event',
      icon: Calendar,
      color: '#007AFF',
      onPress: () => router.push('/(tabs)/calendar'),
    },
    {
      title: 'Add Alarm',
      icon: Clock,
      color: '#ffc107',
      onPress: () => router.push('/(tabs)/alarms'),
    },
  ];

  return (
    <>
      <Stack.Screen options={{ title: 'Today', headerShown: true }} />
      
      <View style={styles.container}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Welcome Section */}
          <View style={styles.welcomeSection}>
            <Text style={styles.welcomeTitle}>Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 18 ? 'Afternoon' : 'Evening'}!</Text>
            <Text style={styles.welcomeSubtitle}>Here&apos;s your day at a glance</Text>
          </View>

          {/* Stats Cards */}
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: '#28a74520' }]}>
                <CheckSquare size={24} color="#28a745" />
              </View>
              <Text style={styles.statNumber}>{completedTasks}/{totalTasks}</Text>
              <Text style={styles.statLabel}>Tasks Done</Text>
            </View>
            
            <View style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: '#007AFF20' }]}>
                <Calendar size={24} color="#007AFF" />
              </View>
              <Text style={styles.statNumber}>{todayEvents.length}</Text>
              <Text style={styles.statLabel}>Events Today</Text>
            </View>
            
            <View style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: '#ffc10720' }]}>
                <Clock size={24} color="#ffc107" />
              </View>
              <Text style={styles.statNumber}>{activeAlarms}</Text>
              <Text style={styles.statLabel}>Active Alarms</Text>
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.quickActionsContainer}>
              {quickActions.map((action, index) => {
                const IconComponent = action.icon;
                return (
                  <TouchableOpacity
                    key={action.title}
                    style={styles.quickActionCard}
                    onPress={action.onPress}
                  >
                    <View style={[styles.quickActionIcon, { backgroundColor: `${action.color}20` }]}>
                      <IconComponent size={24} color={action.color} />
                    </View>
                    <Text style={styles.quickActionTitle}>{action.title}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Today's Tasks Preview */}
          {todayTasks.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Today&apos;s Tasks</Text>
                <TouchableOpacity onPress={() => router.push('/(tabs)/tasks')}>
                  <Text style={styles.seeAllText}>See All</Text>
                </TouchableOpacity>
              </View>
              {todayTasks.slice(0, 3).map(task => (
                <View key={task.id} style={styles.previewCard}>
                  <View style={styles.previewContent}>
                    <View style={[styles.taskIndicator, { 
                      backgroundColor: task.priority === 'high' ? '#dc3545' : 
                                     task.priority === 'medium' ? '#ffc107' : '#28a745' 
                    }]} />
                    <View style={styles.previewInfo}>
                      <Text style={[styles.previewTitle, task.completed && styles.completedText]}>
                        {task.title}
                      </Text>
                      {task.dueTime && (
                        <Text style={styles.previewTime}>{formatTime(task.dueTime)}</Text>
                      )}
                    </View>
                    <View style={[styles.statusDot, { 
                      backgroundColor: task.completed ? '#28a745' : '#e9ecef' 
                    }]} />
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Today's Events Preview */}
          {todayEvents.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Today&apos;s Events</Text>
                <TouchableOpacity onPress={() => router.push('/(tabs)/calendar')}>
                  <Text style={styles.seeAllText}>See All</Text>
                </TouchableOpacity>
              </View>
              {todayEvents.slice(0, 3).map(event => (
                <View key={event.id} style={styles.previewCard}>
                  <View style={styles.previewContent}>
                    <View style={[styles.taskIndicator, { backgroundColor: event.color }]} />
                    <View style={styles.previewInfo}>
                      <Text style={styles.previewTitle}>{event.title}</Text>
                      <Text style={styles.previewTime}>
                        {formatTime(event.startTime)} - {formatTime(event.endTime)}
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Empty State */}
          {todayTasks.length === 0 && todayEvents.length === 0 && (
            <View style={styles.emptyState}>
              <Plus size={48} color="#ccc" />
              <Text style={styles.emptyTitle}>Nothing planned for today</Text>
              <Text style={styles.emptySubtitle}>Use the quick actions above to get started</Text>
            </View>
          )}
        </ScrollView>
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
  welcomeSection: {
    padding: 20,
    paddingBottom: 16,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: '#666',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  section: {
    padding: 20,
    paddingTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  seeAllText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  quickActionsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  quickActionCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  quickActionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  previewCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  previewContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  taskIndicator: {
    width: 4,
    height: 32,
    borderRadius: 2,
    marginRight: 12,
  },
  previewInfo: {
    flex: 1,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  previewTime: {
    fontSize: 14,
    color: '#666',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});