import React from 'react';
import { Stack } from 'expo-router';
import FocusScreen from '../screens/focus/FocusScreen';

export default function FocusRoute() {
  return (
    <>
      <Stack.Screen
        options={{
          title: 'Focus Mode',
          headerLargeTitle: true,
        }}
      />
      <FocusScreen />
    </>
  );
}