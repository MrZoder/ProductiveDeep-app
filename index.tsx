import React from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import { Surface, Text, Card, Button, useTheme, ProgressBar } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTask } from '../contexts/TaskContext';
import { useFocus } from '../contexts/FocusContext';
import { Redirect, router } from 'expo-router';

export default function Root() {
  return <Redirect href="/(app)" />;
}

export function Dashboard() {
  const theme = useTheme();
  const { tasks } = useTask();
  const { todaysFocusTime } = useFocus();

  // Calculate task statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const highPriorityTasks = tasks.filter(t => t.ai_priority_score >= 0.8).length;
  const taskProgress = totalTasks > 0 ? completedTasks / totalTasks : 0;

  const renderTaskOverview = () => (
    <Card style={styles.card}>
      <Card.Title
        title="Tasks Overview"
        left={props => <MaterialCommunityIcons {...props} name="checkbox-marked-outline" size={24} color={theme.colors.primary} />}
      />
      <Card.Content>
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text variant="titleLarge">{totalTasks}</Text>
            <Text variant="bodySmall">Total Tasks</Text>
          </View>
          <View style={styles.stat}>
            <Text variant="titleLarge">{completedTasks}</Text>
            <Text variant="bodySmall">Completed</Text>
          </View>
          <View style={styles.stat}>
            <Text variant="titleLarge">{highPriorityTasks}</Text>
            <Text variant="bodySmall">High Priority</Text>
          </View>
        </View>
        <ProgressBar
          progress={taskProgress}
          color={theme.colors.primary}
          style={styles.progressBar}
        />
        <Button
          mode="outlined"
          onPress={() => router.push('/tasks')}
          style={styles.button}
        >
          View All Tasks
        </Button>
      </Card.Content>
    </Card>
  );

  const renderFocusOverview = () => (
    <Card style={styles.card}>
      <Card.Title
        title="Focus Overview"
        left={props => <MaterialCommunityIcons {...props} name="timer" size={24} color={theme.colors.primary} />}
      />
      <Card.Content>
        <View style={styles.focusStats}>
          <Text variant="displaySmall">{Math.round(todaysFocusTime)}</Text>
          <Text variant="titleMedium">minutes focused today</Text>
        </View>
        <Button
          mode="outlined"
          onPress={() => router.push('/focus')}
          style={styles.button}
        >
          Start Focus Session
        </Button>
      </Card.Content>
    </Card>
  );

  const renderHabitOverview = () => (
    <Card style={styles.card}>
      <Card.Title
        title="Habits Overview"
        left={props => <MaterialCommunityIcons {...props} name="repeat" size={24} color={theme.colors.primary} />}
      />
      <Card.Content>
        <Text variant="bodyMedium" style={styles.placeholder}>
          Track your daily habits and build consistency
        </Text>
        <Button
          mode="outlined"
          onPress={() => router.push('/habits')}
          style={styles.button}
        >
          View Habits
        </Button>
      </Card.Content>
    </Card>
  );

  return (
    <ScrollView style={styles.container}>
      <Surface style={styles.header} elevation={1}>
        <Text variant="headlineMedium">Dashboard</Text>
        <Text variant="bodyLarge" style={styles.subtitle}>
          Your Productivity Overview
        </Text>
      </Surface>

      {renderTaskOverview()}
      {renderFocusOverview()}
      {renderHabitOverview()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
    paddingTop: 24,
    paddingBottom: 24,
    backgroundColor: 'transparent',
  },
  subtitle: {
    opacity: 0.7,
    marginTop: 4,
  },
  card: {
    margin: 16,
    marginTop: 8,
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  stat: {
    alignItems: 'center',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: 16,
  },
  button: {
    marginTop: 8,
  },
  focusStats: {
    alignItems: 'center',
    marginBottom: 16,
  },
  placeholder: {
    textAlign: 'center',
    marginBottom: 16,
    opacity: 0.7,
  },
}); 