import React from 'react';
import { Tabs } from 'expo-router';
import { useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { TaskProvider } from '../../contexts/TaskContext';
import { FocusProvider } from '../../contexts/FocusContext';

export default function AppLayout() {
  const theme = useTheme();

  return (
    <TaskProvider>
      <FocusProvider>
        <Tabs
          screenOptions={{
            headerStyle: {
              backgroundColor: theme.colors.surface,
            },
            headerTintColor: theme.colors.onSurface,
            tabBarActiveTintColor: theme.colors.primary,
            tabBarInactiveTintColor: theme.colors.onSurfaceDisabled,
            tabBarStyle: {
              backgroundColor: theme.colors.surface,
            },
          }}
        >
          <Tabs.Screen
            name="index"
            options={{
              title: 'Dashboard',
              tabBarIcon: ({ color, size }: { color: string; size: number }) => (
                <MaterialCommunityIcons name="view-dashboard" size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="tasks"
            options={{
              title: 'Tasks',
              tabBarIcon: ({ color, size }: { color: string; size: number }) => (
                <MaterialCommunityIcons name="format-list-checks" size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="focus"
            options={{
              title: 'Focus',
              tabBarIcon: ({ color, size }: { color: string; size: number }) => (
                <MaterialCommunityIcons name="timer" size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="habits"
            options={{
              title: 'Habits',
              tabBarIcon: ({ color, size }: { color: string; size: number }) => (
                <MaterialCommunityIcons name="calendar-check" size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="settings"
            options={{
              title: 'Settings',
              tabBarIcon: ({ color, size }: { color: string; size: number }) => (
                <MaterialCommunityIcons name="cog" size={size} color={color} />
              ),
            }}
          />
        </Tabs>
      </FocusProvider>
    </TaskProvider>
  );
} 