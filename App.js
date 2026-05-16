import React, { useEffect } from 'react';
import { Provider as PaperProvider } from 'react-native-paper';
import AppNavigator from './navigation/AppNavigator';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { initDB } from './services/DBLite';
import { loadData } from './services/QAService';

export default function App() {
  useEffect(() => {
    const loadResources = async () => {
      // Initialize database
      try {
        await initDB();
        console.log('Database initialized successfully');
      } catch (error) {
        console.error('Failed to initialize database:', error);
        // Continue without database - app can still work for remedy search
      }
      
      // Load CSV data
      try {
        await loadData();
        console.log('Data loaded successfully');
      } catch (error) {
        console.error('Failed to load CSV data:', error);
        // Continue with fallback data
      }
    };
    
    loadResources();
  }, []);

  return (
    <SafeAreaProvider>
      <PaperProvider>
        <AppNavigator />
      </PaperProvider>
    </SafeAreaProvider>
  );
}
