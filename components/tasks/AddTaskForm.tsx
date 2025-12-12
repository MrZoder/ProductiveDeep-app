import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { TextInput, Button, SegmentedButtons, Text, Snackbar } from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import { CreateTaskInput } from '../../services/supabase/tasks';
import { useTask } from '../../../contexts/TaskContext';

type TaskCategory = 'work' | 'personal' | 'fitness' | 'learning';
type TaskPriority = 1 | 2 | 3;

export default function AddTaskForm() {
  const { addTask } = useTask();
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<{
    title: string;
    description: string;
    category: TaskCategory;
    priority: TaskPriority;
    due_date?: string;
    status: 'pending' | 'in_progress' | 'completed';
  }>({
    title: '',
    description: '',
    category: 'personal',
    priority: 1,
    due_date: undefined,
    status: 'pending',
  });

  const handleSubmit = async () => {
    if (!formData.title) {
      setError('Title is required');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await addTask({
        title: formData.title,
        category: formData.category,
        priority: formData.priority,
        description: formData.description || null,
        due_date: formData.due_date || null,
      });
      setFormData({
        title: '',
        description: '',
        category: 'personal',
        priority: 1,
        due_date: undefined,
        status: 'pending',
      });
    } catch (err) {
      console.error('Failed to create task:', err);
      setError(err instanceof Error ? err.message : 'Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        label="Task Title"
        value={formData.title}
        onChangeText={(text) => setFormData({ ...formData, title: text })}
        style={styles.input}
      />
      
      <TextInput
        label="Description (optional)"
        value={formData.description || ''}
        onChangeText={(text) => setFormData({ ...formData, description: text })}
        multiline
        style={styles.input}
      />

      <Text variant="bodyMedium" style={styles.label}>Category</Text>
      <SegmentedButtons
        value={formData.category || 'personal'}
        onValueChange={(value) => 
          setFormData({ ...formData, category: value as TaskCategory })
        }
        buttons={[
          { value: 'work', label: 'Work' },
          { value: 'personal', label: 'Personal' },
          { value: 'fitness', label: 'Fitness' },
          { value: 'learning', label: 'Learning' },
        ]}
        style={styles.segmentedButtons}
      />

      <Text variant="bodyMedium" style={styles.label}>Priority</Text>
      <SegmentedButtons
        value={String(formData.priority || 1)}
        onValueChange={(value) => 
          setFormData({ ...formData, priority: Number(value) as TaskPriority })
        }
        buttons={[
          { value: '1', label: 'Low' },
          { value: '2', label: 'Medium' },
          { value: '3', label: 'High' },
        ]}
        style={styles.segmentedButtons}
      />

      <Button
        mode="outlined"
        onPress={() => setShowDatePicker(true)}
        style={styles.dateButton}
      >
        {formData.due_date ? new Date(formData.due_date).toLocaleDateString() : 'Set Due Date'}
      </Button>

      {showDatePicker && (
        <DateTimePicker
          value={formData.due_date ? new Date(formData.due_date) : new Date()}
          mode="date"
          onChange={(event, date) => {
            setShowDatePicker(false);
            if (date) {
              setFormData({ ...formData, due_date: date.toISOString() });
            }
          }}
        />
      )}

      <Button
        mode="contained"
        onPress={handleSubmit}
        loading={loading}
        disabled={!formData.title || loading}
        style={styles.submitButton}
      >
        Add Task
      </Button>

      <Snackbar
        visible={!!error}
        onDismiss={() => setError(null)}
        action={{
          label: 'Dismiss',
          onPress: () => setError(null),
        }}
      >
        {error}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  input: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 8,
  },
  segmentedButtons: {
    marginBottom: 16,
  },
  dateButton: {
    marginBottom: 16,
  },
  submitButton: {
    marginTop: 8,
  },
}); 