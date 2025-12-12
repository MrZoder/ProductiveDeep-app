import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { FAB, Portal, Modal, Text, TextInput, Button, SegmentedButtons } from 'react-native-paper';
import { useTask } from '../contexts/TaskContext';
import TaskList from '../components/tasks/TaskList';
import { Task } from '../services/supabase/tasks';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';

type TaskFormData = {
  title: string;
  description: string;
  category: string;
  priority: number;
  due_date?: string;
};

const INITIAL_FORM_DATA: TaskFormData = {
  title: '',
  description: '',
  category: 'work',
  priority: 3,
};

const CATEGORIES = [
  { value: 'work', label: 'Work' },
  { value: 'personal', label: 'Personal' },
  { value: 'fitness', label: 'Fitness' },
  { value: 'learning', label: 'Learning' },
];

const PRIORITIES = [
  { value: 1, label: 'Low' },
  { value: 2, label: 'Medium-Low' },
  { value: 3, label: 'Medium' },
  { value: 4, label: 'Medium-High' },
  { value: 5, label: 'High' },
];

export default function TasksScreen() {
  const { tasks, createTask, updateTask, deleteTask, completeTask } = useTask();
  const [showModal, setShowModal] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [formData, setFormData] = useState<TaskFormData>(INITIAL_FORM_DATA);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Sort tasks by AI priority score
  const sortedTasks = [...tasks].sort((a, b) => b.ai_priority_score - a.ai_priority_score);

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      return; // Don't submit empty tasks
    }

    if (editingTask) {
      await updateTask(editingTask.id, {
        ...formData,
        status: editingTask.status,
      });
    } else {
      await createTask({
        ...formData,
        status: 'pending',
      });
    }

    setShowModal(false);
    setFormData(INITIAL_FORM_DATA);
    setEditingTask(null);
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description || '',
      category: task.category,
      priority: task.priority,
      due_date: task.due_date,
    });
    setShowModal(true);
  };

  const handleDelete = async (taskId: string) => {
    await deleteTask(taskId);
  };

  const handleComplete = async (taskId: string) => {
    await completeTask(taskId);
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setFormData(prev => ({
        ...prev,
        due_date: selectedDate.toISOString(),
      }));
    }
  };

  return (
    <View style={styles.container}>
      <TaskList
        tasks={sortedTasks}
        onComplete={handleComplete}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => setShowModal(true)}
      />

      <Portal>
        <Modal
          visible={showModal}
          onDismiss={() => {
            setShowModal(false);
            setFormData(INITIAL_FORM_DATA);
            setEditingTask(null);
          }}
          contentContainerStyle={styles.modal}
        >
          <Text variant="titleLarge" style={styles.modalTitle}>
            {editingTask ? 'Edit Task' : 'New Task'}
          </Text>

          <TextInput
            label="Title"
            value={formData.title}
            onChangeText={text => setFormData(prev => ({ ...prev, title: text }))}
            style={styles.input}
          />

          <TextInput
            label="Description"
            value={formData.description}
            onChangeText={text => setFormData(prev => ({ ...prev, description: text }))}
            multiline
            numberOfLines={3}
            style={styles.input}
          />

          <Text variant="titleMedium" style={styles.sectionTitle}>Category</Text>
          <SegmentedButtons
            value={formData.category}
            onValueChange={value => setFormData(prev => ({ ...prev, category: value }))}
            buttons={CATEGORIES}
            style={styles.segmentedButtons}
          />

          <Text variant="titleMedium" style={styles.sectionTitle}>Priority</Text>
          <SegmentedButtons
            value={formData.priority.toString()}
            onValueChange={value => setFormData(prev => ({ ...prev, priority: parseInt(value) }))}
            buttons={PRIORITIES.map(p => ({ ...p, value: p.value.toString() }))}
            style={styles.segmentedButtons}
          />

          <Button
            mode="outlined"
            onPress={() => setShowDatePicker(true)}
            style={styles.input}
          >
            {formData.due_date
              ? `Due: ${format(new Date(formData.due_date), 'MMM d, yyyy')}`
              : 'Set Due Date'}
          </Button>

          {showDatePicker && (
            <DateTimePicker
              value={formData.due_date ? new Date(formData.due_date) : new Date()}
              mode="date"
              onChange={handleDateChange}
            />
          )}

          <View style={styles.modalActions}>
            <Button
              mode="outlined"
              onPress={() => {
                setShowModal(false);
                setFormData(INITIAL_FORM_DATA);
                setEditingTask(null);
              }}
              style={styles.actionButton}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={handleSubmit}
              style={styles.actionButton}
            >
              {editingTask ? 'Update' : 'Create'}
            </Button>
          </View>
        </Modal>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
  modal: {
    backgroundColor: 'white',
    padding: 20,
    margin: 20,
    borderRadius: 8,
  },
  modalTitle: {
    marginBottom: 16,
  },
  input: {
    marginBottom: 16,
  },
  sectionTitle: {
    marginBottom: 8,
  },
  segmentedButtons: {
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 8,
  },
  actionButton: {
    minWidth: 100,
  },
}); 