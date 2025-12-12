import React, { useState, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Portal, Modal, Text, FAB, ActivityIndicator, Surface } from 'react-native-paper';
import { Task } from '../../../types/task';
import { useTask } from '../../../contexts/TaskContext';
import TaskList from '../../../components/tasks/TaskList';
import TaskForm from '../../../components/tasks/TaskForm';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function TasksScreen() {
  const { tasks, loading, error, addTask, updateTask, deleteTask, completeTask } = useTask();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  
  // Sort tasks: incomplete first, then by priority (high to low), then by due date, then by created date
  const sortedTasks = useMemo(() => {
    if (!tasks) return [];
    
    return [...tasks].sort((a, b) => {
      // First, sort by completion status (incomplete first)
      if ((a.status === 'completed') !== (b.status === 'completed')) {
        return a.status === 'completed' ? 1 : -1;
      }
      
      // Then by priority (higher priority first)
      if (a.priority !== b.priority) {
        return b.priority - a.priority;
      }
      
      // Then by due date if available (earliest first)
      if (a.due_date && b.due_date) {
        return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
      } else if (a.due_date) {
        return -1;
      } else if (b.due_date) {
        return 1;
      }
      
      // Finally by created date (newest first)
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [tasks]);
  
  const activeTasks = useMemo(() => {
    return sortedTasks.filter(task => task.status !== 'completed');
  }, [sortedTasks]);

  const showModal = (task: Task | null = null) => {
    setEditingTask(task);
    setIsModalVisible(true);
  };

  const hideModal = () => {
    setIsModalVisible(false);
    setEditingTask(null);
  };

  const handleSubmit = async (formData: any) => {
    try {
      if (editingTask) {
        await updateTask(editingTask.id, formData);
      } else {
        await addTask(formData);
      }
      hideModal();
    } catch (error) {
      console.error('Error saving task:', error);
    }
  };

  const handleEditTask = (task: Task) => {
    showModal(task);
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await deleteTask(taskId);
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };
  
  const handleCompleteTask = async (taskId: string) => {
    try {
      await completeTask(taskId);
    } catch (error) {
      console.error('Error updating task completion:', error);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text>Error loading tasks: {error}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <Surface style={styles.header} elevation={1}>
        <Text variant="headlineMedium">Tasks</Text>
        <Text variant="titleMedium">
          {activeTasks.length} active {activeTasks.length === 1 ? 'task' : 'tasks'}
        </Text>
      </Surface>

      <TaskList
        tasks={sortedTasks}
        onEditTask={handleEditTask}
        onDeleteTask={handleDeleteTask}
        onCompleteTask={handleCompleteTask}
      />

      <Portal>
        <Modal
          visible={isModalVisible}
          onDismiss={hideModal}
          contentContainerStyle={styles.modalContent}
        >
          <Text variant="titleLarge" style={styles.modalTitle}>
            {editingTask ? 'Edit Task' : 'Create New Task'}
          </Text>
          <TaskForm
            initialValues={editingTask}
            onSubmit={handleSubmit}
            onCancel={hideModal}
          />
        </Modal>
      </Portal>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => showModal()}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
    paddingBottom: 12,
    marginBottom: 8,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 16,
    margin: 16,
    borderRadius: 8,
    maxHeight: '90%',
  },
  modalTitle: {
    marginBottom: 16,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
}); 