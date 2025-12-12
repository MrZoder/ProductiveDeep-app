import React from 'react';
import { Stack } from 'expo-router';

export default function TasksLayout() {
  return (
    <Stack
      screenOptions={{
        headerLargeTitle: true,
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: 'Tasks',
          headerLargeTitle: true,
        }}
      />
    </Stack>
  );
} 