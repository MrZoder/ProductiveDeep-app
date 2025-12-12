import React from 'react';
import { Stack } from 'expo-router';
import FocusHistoryScreen from '../screens/focus/FocusHistoryScreen';

export default function HistoryRoute() {
  return (
    <>
      <Stack.Screen
        options={{
          title: 'Focus History',
          headerLargeTitle: true,
        }}
      />
      <FocusHistoryScreen />
    </>
  );
} 