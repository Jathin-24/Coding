import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { ThemeProvider } from './src/contexts/ThemeContext';
import AppNavigator from './src/navigation/AppNavigator';
import Database from './src/database/Database';
import NotificationService from './src/services/NotificationService';

export default function App() {
  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // Initialize database
      await Database.initDB();
      console.log('Database initialized');

      // Request notification permissions
      await NotificationService.requestPermissions();
      console.log('Notification permissions requested');

      // Schedule daily summary
      NotificationService.scheduleDailySummary(8, 0);
    } catch (error) {
      console.error('App initialization error:', error);
    }
  };

  return (
    <ThemeProvider>
      <StatusBar barStyle="light-content" />
      <AppNavigator />
    </ThemeProvider>
  );
}