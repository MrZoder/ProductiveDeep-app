import React from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import { Surface, Text, Card, Button, useTheme, ProgressBar } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTask } from '../../contexts/TaskContext';
import { useFocus } from '../../contexts/FocusContext';
import { router } from 'expo-router';

export default function Dashboard() {
  const theme = useTheme();
  const { tasks } = useTask();
  const { todaysFocusTime } = useFocus();

  // Calculate task statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const highPriorityTasks = tasks.filter(t => t.ai_priority_score >= 80).length;
  const taskProgress = totalTasks > 0 ? completedTasks / totalTasks : 0;

  const renderTaskOverview = () => (
    <Card style={styles.card} mode="outlined">
      <Card.Title
        title="Tasks"
        subtitle={`${completedTasks} of ${totalTasks} completed`}
        left={(props) => <MaterialCommunityIcons name="checkbox-marked-outline" {...props} size={24} />}
      />
      <Card.Content>
        <ProgressBar progress={taskProgress} style={styles.progressBar} />
        <View style={styles.statsRow}>
          <Text variant="bodyMedium">High Priority: {highPriorityTasks}</Text>
          <Text variant="bodyMedium">Pending: {totalTasks - completedTasks}</Text>
        </View>
      </Card.Content>
      <Card.Actions>
        <Button onPress={() => router.push('/tasks')}>View Tasks</Button>
      </Card.Actions>
    </Card>
  );

  const renderFocusOverview = () => (
    <Card style={styles.card} mode="outlined">
      <Card.Title
        title="Focus"
        subtitle={`${todaysFocusTime} minutes focused today`}
        left={(props) => <MaterialCommunityIcons name="timer" {...props} size={24} />}
      />
      <Card.Content>
        <Text variant="bodyMedium">Stay focused and productive</Text>
      </Card.Content>
      <Card.Actions>
        <Button onPress={() => router.push('/focus')}>Start a Focus Session</Button>
      </Card.Actions>
    </Card>
  );

  const renderHabitOverview = () => (
    <Card style={styles.card} mode="outlined">
      <Card.Title
        title="Habits"
        subtitle="Build better habits"
        left={(props) => <MaterialCommunityIcons name="repeat" {...props} size={24} />}
      />
      <Card.Content>
        <Text variant="bodyMedium">Track your daily habits</Text>
      </Card.Content>
      <Card.Actions>
        <Button onPress={() => router.push('/habits')}>View Habits</Button>
      </Card.Actions>
    </Card>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineMedium">Dashboard</Text>
        <Text variant="bodyLarge" style={styles.subtitle}>Your Productivity Overview</Text>
      </View>
      {renderTaskOverview()}
      {renderFocusOverview()}
      {renderHabitOverview()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 16,
  },
  subtitle: {
    opacity: 0.7,
  },
  card: {
    margin: 16,
    marginTop: 8,
  },
  progressBar: {
    marginVertical: 8,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
}); 