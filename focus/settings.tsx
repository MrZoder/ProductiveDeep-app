import React from 'react';
import { Stack } from 'expo-router';
import FocusSettingsScreen from '../screens/focus/FocusSettingsScreen';

export default function SettingsRoute() {
  return (
    <>
      <Stack.Screen
        options={{
          title: 'Focus Settings',
          headerLargeTitle: true,
        }}
      />
      <FocusSettingsScreen />
    </>
  );
} 