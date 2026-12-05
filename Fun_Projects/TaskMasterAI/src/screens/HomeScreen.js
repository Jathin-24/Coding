import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../contexts/ThemeContext';
import Database from '../database/Database';
import AIService from '../services/AIService';
import { format, isToday, isTomorrow, isPast } from 'date-fns';

export default function HomeScreen({ navigation }) {
  const { colors } = useTheme();
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    overdue: 0,
  });
  const [todayTasks, setTodayTasks] = useState([]);
  const [motivation, setMotivation] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const allTasks = await Database.getAllTasks();
      const today = format(new Date(), 'yyyy-MM-dd');
      
      const todaysTasks = allTasks.filter(t => t.dueDate === today && !t.completed);
      const completed = allTasks.filter(t => t.completed).length;
      const pending = allTasks.filter(t => !t.completed).length;
      const overdue = allTasks.filter(t => {
        if (!t.dueDate || t.completed) return false;
        return isPast(new Date(t.dueDate)) && !isToday(new Date(t.dueDate));
      }).length;

      setStats({
        total: allTasks.length,
        completed,
        pending,
        overdue,
      });
      
      setTodayTasks(todaysTasks);

      // Get AI motivation
      const motivationMsg = await AIService.generateMotivationalMessage({
        completedTasks: completed,
        totalTasks: allTasks.length,
        timeOfDay: getTimeOfDay(),
        streak: 5, // This would come from actual streak calculation
      });
      setMotivation(motivationMsg);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getTimeOfDay = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'morning';
    if (hour < 17) return 'afternoon';
    if (hour < 21) return 'evening';
    return 'night';
  };

  const StatCard = ({ icon, label, value, color }) => (
    <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
      <Icon name={icon} size={30} color={color} />
      <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{label}</Text>
    </View>
  );

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={[styles.greeting, { color: colors.text }]}>
          Good {getTimeOfDay()}! 👋
        </Text>
        {motivation ? (
          <Text style={[styles.motivation, { color: colors.textSecondary }]}>
            {motivation}
          </Text>
        ) : null}
      </View>

      <View style={styles.statsContainer}>
        <StatCard
          icon="format-list-checks"
          label="Total"
          value={stats.total}
          color={colors.primary}
        />
        <StatCard
          icon="check-circle"
          label="Completed"
          value={stats.completed}
          color={colors.success}
        />
        <StatCard
          icon="clock-outline"
          label="Pending"
          value={stats.pending}
          color={colors.warning}
        />
        <StatCard
          icon="alert-circle"
          label="Overdue"
          value={stats.overdue}
          color={colors.error}
        />
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Today's Tasks
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Tasks')}>
            <Text style={[styles.seeAll, { color: colors.primary }]}>See All</Text>
          </TouchableOpacity>
        </View>

        {todayTasks.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.surface }]}>
            <Icon name="check-all" size={50} color={colors.success} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              No tasks for today! 🎉
            </Text>
          </View>
        ) : (
          todayTasks.slice(0, 5).map(task => (
            <TouchableOpacity
              key={task.id}
              style={[styles.taskCard, { backgroundColor: colors.surface }]}
              onPress={() => navigation.navigate('Tasks', { 
                screen: 'TaskDetail', 
                params: { taskId: task.id } 
              })}
            >
              <View style={styles.taskContent}>
                <Text style={[styles.taskTitle, { color: colors.text }]}>
                  {task.title}
                </Text>
                <Text style={[styles.taskTime, { color: colors.textSecondary }]}>
                  {task.dueTime || 'No time set'}
                </Text>
              </View>
              <View style={[
                styles.priorityBadge,
                { backgroundColor: colors[`${task.priority}Priority`] }
              ]}>
                <Text style={styles.priorityText}>
                  {task.priority.toUpperCase()}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>

      <TouchableOpacity
        style={[styles.addButton, { backgroundColor: colors.primary }]}
        onPress={() => navigation.navigate('Tasks', { screen: 'AddTask' })}
      >
        <Icon name="plus" size={24} color="#fff" />
        <Text style={styles.addButtonText}>Add New Task</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  motivation: {
    fontSize: 16,
    lineHeight: 22,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    width: '48%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 14,
    marginTop: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '600',
  },
  taskCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  taskContent: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  taskTime: {
    fontSize: 14,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  priorityText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  emptyCard: {
    padding: 32,
    borderRadius: 12,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    marginTop: 12,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});