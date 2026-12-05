import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { AlertCircle, Circle, Zap } from 'lucide-react-native';

interface PrioritySelectorProps {
  value: 'low' | 'medium' | 'high';
  onValueChange: (priority: 'low' | 'medium' | 'high') => void;
}

export default function PrioritySelector({ value, onValueChange }: PrioritySelectorProps) {
  const priorities = [
    { key: 'low' as const, label: 'Low', color: '#28a745', icon: Circle },
    { key: 'medium' as const, label: 'Medium', color: '#ffc107', icon: AlertCircle },
    { key: 'high' as const, label: 'High', color: '#dc3545', icon: Zap },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Priority</Text>
      <View style={styles.options}>
        {priorities.map(priority => {
          const Icon = priority.icon;
          const isSelected = value === priority.key;
          
          return (
            <TouchableOpacity
              key={priority.key}
              style={[
                styles.option,
                isSelected && { backgroundColor: priority.color + '20', borderColor: priority.color }
              ]}
              onPress={() => onValueChange(priority.key)}
            >
              <Icon 
                size={20} 
                color={isSelected ? priority.color : '#666'} 
              />
              <Text style={[
                styles.optionText,
                isSelected && { color: priority.color, fontWeight: '600' }
              ]}>
                {priority.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  options: {
    flexDirection: 'row',
    gap: 8,
  },
  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
    backgroundColor: '#f8f9fa',
    gap: 6,
  },
  optionText: {
    fontSize: 14,
    color: '#666',
  },
});