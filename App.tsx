import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import FlashMessage from 'react-native-flash-message';
import AppleToast from './src/components/AppleToast';

import { AuthProvider } from './src/contexts/AuthContext';
import { ThemeProvider } from './src/contexts/ThemeContext';
import AppNavigator from './src/navigation/AppNavigator';
import ErrorBoundary from './src/components/ErrorBoundary';

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <ErrorBoundary>
            <PaperProvider>
            <NavigationContainer>
              <AppNavigator />
              {/* Global toast - iOS-style: floating, rounded, subtle shadow */}
              <FlashMessage
                position="top"
                floating
                statusBarHeight={0}
                animated
                MessageComponent={AppleToast}
                duration={3500}
                icon={null}
              />
            </NavigationContainer>
            </PaperProvider>
          </ErrorBoundary>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}