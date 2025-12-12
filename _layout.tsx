import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { PaperProvider, MD3DarkTheme } from 'react-native-paper';
import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ActivityIndicator, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { supabase } from '../services/supabase';

// Custom dark theme based on mockups
const theme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#4169FF', // Primary blue from mockups
    background: '#121212', // Dark background
    surface: '#1E1E1E', // Slightly lighter dark for cards
    surfaceVariant: '#252525', // For secondary surfaces
    onSurface: '#FFFFFF',
    onSurfaceVariant: '#BBBBBB', // Secondary text
    outline: '#333333', // Borders
    elevation: {
      level0: 'transparent',
      level1: '#1E1E1E',
      level2: '#222222',
      level3: '#272727',
      level4: '#2C2C2C',
      level5: '#313131',
    },
  },
};

const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: theme.colors.primary,
    background: theme.colors.background,
    card: theme.colors.surface,
    text: theme.colors.onSurface,
    border: theme.colors.outline,
    notification: theme.colors.error,
  },
};

function AppLayout() {
  const { session, loading } = useAuth();

  useEffect(() => {
    // Log auth state for debugging
    console.log('AppLayout auth state:', session ? 'authenticated' : 'not authenticated');
  }, [session]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ 
      headerShown: false,
      contentStyle: { backgroundColor: theme.colors.background }
    }}>
      {!session ? (
        <Stack.Screen name="auth" />
      ) : (
        <Stack.Screen name="(app)" />
      )}
    </Stack>
  );
}

export default function RootLayout() {
  // Force sign out on app start during development (remove in production)
  useEffect(() => {
    // Clear stored session on app load (for development/testing)
    const clearSession = async () => {
      try {
        // Force sign out on each app load for development
        await supabase.auth.signOut();
        console.log('App started, forced sign out for development');
      } catch (error) {
        console.error('Error clearing session:', error);
      }
    };
    
    clearSession();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <PaperProvider theme={theme}>
          <ThemeProvider value={navigationTheme}>
            <SafeAreaProvider>
              <AppLayout />
            </SafeAreaProvider>
          </ThemeProvider>
        </PaperProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
} 