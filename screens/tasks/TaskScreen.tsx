import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Button, Portal, Modal, Text, useTheme } from 'react-native-paper';
import { useTask } from '../../contexts/TaskContext';
import TaskList from '../../components/tasks/TaskList';
import TaskForm from '../../components/tasks/TaskForm';
import { Task, TaskCategory, TaskPriority } from '../../types/task';

interface TaskFormData {
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  due_date: string | null;
}

const initialFormData: TaskFormData = {
  title: '',
  description: '',
  category: 'work',
  priority: 3,
  due_date: null,
};

export default function TaskScreen() {
  const theme = useTheme();
  const { tasks, loading, error, createTask, updateTask, deleteTask, completeTask } = useTask();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const handleSubmit = async (data: TaskFormData) => {
    try {
      if (editingTask) {
        await updateTask(editingTask.id, {
          ...data,
          description: data.description || null,
        });
      } else {
        await createTask({
          ...data,
          description: data.description || null,
          status: 'todo',
        });
      }
      setModalVisible(false);
      setEditingTask(null);
    } catch (err) {
      // Error is handled by the context
      console.error('Failed to save task:', err);
    }
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setModalVisible(true);
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await deleteTask(taskId);
    } catch (err) {
      // Error is handled by the context
      console.error('Failed to delete task:', err);
    }
  };

  const handleCompleteTask = async (taskId: string) => {
    try {
      await completeTask(taskId);
    } catch (err) {
      // Error is handled by the context
      console.error('Failed to complete task:', err);
    }
  };

  const handleAddTask = () => {
    setEditingTask(null);
    setModalVisible(true);
  };

  const sortedTasks = [...tasks].sort((a, b) => {
    // Sort by status (incomplete first)
    if (a.status === 'completed' && b.status !== 'completed') return 1;
    if (a.status !== 'completed' && b.status === 'completed') return -1;
    
    // Then by priority (high to low)
    if (a.priority !== b.priority) return b.priority - a.priority;
    
    // Then by due date (if exists)
    if (a.due_date && b.due_date) {
      return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
    }
    if (a.due_date) return -1;
    if (b.due_date) return 1;
    
    return 0;
  });

  return (
    <View style={styles.container}>
      {error && (
        <Text style={[styles.error, { color: theme.colors.error }]}>
          {error}
        </Text>
      )}
      
      <TaskList
        tasks={sortedTasks}
        onEditTask={handleEditTask}
        onDeleteTask={handleDeleteTask}
        onCompleteTask={handleCompleteTask}
      />

      <Button
        mode="contained"
        onPress={handleAddTask}
        style={styles.addButton}
        loading={loading}
        disabled={loading}
      >
        Add Task
      </Button>

      <Portal>
        <Modal
          visible={modalVisible}
          onDismiss={() => setModalVisible(false)}
          contentContainerStyle={[
            styles.modal,
            { backgroundColor: theme.colors.surface }
          ]}
        >
          <TaskForm
            initialValues={editingTask}
            onSubmit={handleSubmit}
            onCancel={() => setModalVisible(false)}
          />
        </Modal>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  error: {
    padding: 16,
    textAlign: 'center',
  },
  addButton: {
    margin: 16,
  },
  modal: {
    padding: 20,
    margin: 20,
    borderRadius: 8,
  },
}); 