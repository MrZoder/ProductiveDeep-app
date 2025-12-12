import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { List, IconButton, Text, Surface, useTheme } from 'react-native-paper';
import { Task } from '../../../types/task';

interface TaskListProps {
  tasks: Task[];
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onCompleteTask: (taskId: string) => void;
}

export default function TaskList({ tasks, onEditTask, onDeleteTask, onCompleteTask }: TaskListProps) {
  const theme = useTheme();

  const renderTaskPriority = (priority: number) => {
    const priorityLabels = {
      1: 'Low',
      2: 'Medium-Low',
      3: 'Medium',
      4: 'Medium-High',
      5: 'High'
    };
    return priorityLabels[priority as keyof typeof priorityLabels] || 'Unknown';
  };

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return 'No due date';
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <ScrollView style={styles.container}>
      {tasks.length === 0 ? (
        <Surface style={styles.emptyState} elevation={0}>
          <Text variant="titleMedium">No tasks yet</Text>
          <Text variant="bodyMedium">Add a task to get started!</Text>
        </Surface>
      ) : (
        tasks.map((task) => (
          <List.Item
            key={task.id}
            title={task.title}
            description={task.description}
            left={props => (
              <View style={styles.taskInfo}>
                <Text variant="labelSmall" style={{ color: theme.colors.primary }}>
                  {task.category}
                </Text>
                <Text variant="labelSmall">
                  Priority: {renderTaskPriority(task.priority)}
                </Text>
                <Text variant="labelSmall">
                  Due: {formatDate(task.due_date)}
                </Text>
              </View>
            )}
            right={props => (
              <View style={styles.actions}>
                <IconButton
                  icon="check"
                  size={20}
                  onPress={() => onCompleteTask(task.id)}
                  disabled={task.status === 'completed'}
                />
                <IconButton
                  icon="pencil"
                  size={20}
                  onPress={() => onEditTask(task)}
                  disabled={task.status === 'completed'}
                />
                <IconButton
                  icon="delete"
                  size={20}
                  onPress={() => onDeleteTask(task.id)}
                />
              </View>
            )}
            style={[
              styles.taskItem,
              { backgroundColor: theme.colors.surface },
              task.status === 'completed' && styles.completedTask,
            ]}
          />
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  taskItem: {
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 8,
  },
  completedTask: {
    opacity: 0.7,
  },
  taskInfo: {
    justifyContent: 'center',
    paddingLeft: 16,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emptyState: {
    margin: 16,
    padding: 32,
    alignItems: 'center',
    borderRadius: 8,
  },
}); 