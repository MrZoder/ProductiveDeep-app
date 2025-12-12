import React from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Surface, Text, useTheme, Button, Card, IconButton, ProgressBar } from 'react-native-paper';
import { useTask } from '../../../contexts/TaskContext';
import { router } from 'expo-router';
import { Task } from '../../../types/task';

export default function DashboardScreen() {
  const theme = useTheme();
  const { tasks, loading, refreshTasks } = useTask();
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refreshTasks();
    setRefreshing(false);
  }, [refreshTasks]);

  const priorityTasks = tasks
    .filter(task => !task.completed_at)
    .sort((a, b) => b.ai_priority_score - a.ai_priority_score)
    .slice(0, 3);

  const tasksByCategory = tasks.reduce((acc, task) => {
    if (!task.completed_at) {
      acc[task.category] = (acc[task.category] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  const renderPriorityTask = (task: Task) => (
    <Card key={task.id} style={styles.taskCard} mode="outlined">
      <Card.Title
        title={task.title}
        subtitle={`Priority: ${task.priority}`}
        right={(props) => (
          <IconButton
            {...props}
            icon="arrow-right"
            onPress={() => router.push('/tasks')}
          />
        )}
      />
      {task.description && (
        <Card.Content>
          <Text variant="bodyMedium" numberOfLines={2}>
            {task.description}
          </Text>
        </Card.Content>
      )}
    </Card>
  );

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text variant="headlineMedium">Dashboard</Text>
      </View>

      <Surface style={styles.section} elevation={1}>
        <View style={styles.sectionHeader}>
          <Text variant="titleMedium">Priority Tasks</Text>
          <Button
            mode="text"
            onPress={() => router.push('/tasks')}
          >
            View All
          </Button>
        </View>
        <View style={styles.taskList}>
          {priorityTasks.length > 0 ? (
            priorityTasks.map(renderPriorityTask)
          ) : (
            <Text variant="bodyMedium">No priority tasks</Text>
          )}
        </View>
      </Surface>

      <Surface style={styles.section} elevation={1}>
        <Text variant="titleMedium">Task Categories</Text>
        {Object.entries(tasksByCategory).map(([category, count]) => (
          <View key={category} style={styles.categoryItem}>
            <View style={styles.categoryHeader}>
              <Text variant="bodyMedium" style={styles.categoryName}>
                {category}
              </Text>
              <Text variant="bodyMedium">{count} tasks</Text>
            </View>
            <ProgressBar
              progress={count / tasks.length}
              color={theme.colors.primary}
              style={styles.progressBar}
            />
          </View>
        ))}
      </Surface>

      <Surface style={styles.section} elevation={1}>
        <View style={styles.sectionHeader}>
          <Text variant="titleMedium">Daily Habits</Text>
          <Button
            mode="text"
            onPress={() => router.push('/habits')}
          >
            View All
          </Button>
        </View>
        <Card style={styles.habitCard} mode="outlined">
          <Card.Content>
            <Text variant="titleLarge" style={styles.habitMessage}>
              Coming Soon!
            </Text>
            <Text variant="bodyMedium">
              Track your daily habits and build streaks
            </Text>
          </Card.Content>
        </Card>
      </Surface>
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
    paddingTop: 24,
  },
  section: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  taskList: {
    gap: 12,
  },
  taskCard: {
    marginBottom: 8,
  },
  categoryItem: {
    marginVertical: 8,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  categoryName: {
    textTransform: 'capitalize',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
  },
  habitCard: {
    backgroundColor: '#fff',
  },
  habitMessage: {
    marginBottom: 8,
  },
}); 