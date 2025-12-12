import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { TextInput, Button, SegmentedButtons, useTheme } from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Task, TaskCategory, TaskPriority } from '../../types/task';

interface TaskFormData {
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  due_date: string | null;
}

interface TaskFormProps {
  initialValues?: Task | null;
  onSubmit: (data: TaskFormData) => void;
  onCancel: () => void;
}

export default function TaskForm({ initialValues, onSubmit, onCancel }: TaskFormProps) {
  const theme = useTheme();
  const [formData, setFormData] = useState<TaskFormData>({
    title: initialValues?.title || '',
    description: initialValues?.description || '',
    category: initialValues?.category || 'personal',
    priority: initialValues?.priority || 3,
    due_date: initialValues?.due_date || null,
  });

  const [showDatePicker, setShowDatePicker] = useState(false);

  const handleSubmit = () => {
    onSubmit(formData);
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
      <TextInput
        label="Title"
        value={formData.title}
        onChangeText={(text) => setFormData(prev => ({ ...prev, title: text }))}
        style={styles.input}
        mode="outlined"
      />

      <TextInput
        label="Description"
        value={formData.description}
        onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
        style={styles.input}
        mode="outlined"
        multiline
        numberOfLines={3}
      />

      <SegmentedButtons
        value={formData.category}
        onValueChange={(value) => setFormData(prev => ({ ...prev, category: value as TaskCategory }))}
        buttons={[
          { value: 'work', label: 'Work' },
          { value: 'personal', label: 'Personal' },
          { value: 'fitness', label: 'Fitness' },
          { value: 'learning', label: 'Learning' },
        ]}
        style={styles.categoryButtons}
      />

      <SegmentedButtons
        value={String(formData.priority)}
        onValueChange={(value) => setFormData(prev => ({ ...prev, priority: Number(value) as TaskPriority }))}
        buttons={[
          { value: '1', label: 'Low' },
          { value: '2', label: 'Med-Low' },
          { value: '3', label: 'Med' },
          { value: '4', label: 'Med-High' },
          { value: '5', label: 'High' },
        ]}
        style={styles.priorityButtons}
      />

      <Button
        mode="outlined"
        onPress={() => setShowDatePicker(true)}
        style={styles.dateButton}
      >
        {formData.due_date
          ? new Date(formData.due_date).toLocaleDateString()
          : 'Set Due Date'}
      </Button>

      {showDatePicker && (
        <DateTimePicker
          value={formData.due_date ? new Date(formData.due_date) : new Date()}
          mode="date"
          onChange={handleDateChange}
        />
      )}

      <View style={styles.actions}>
        <Button onPress={onCancel} style={styles.button}>Cancel</Button>
        <Button mode="contained" onPress={handleSubmit} style={styles.button}>
          {initialValues ? 'Update' : 'Add'} Task
        </Button>
      </View>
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
  categoryButtons: {
    marginBottom: 16,
  },
  priorityButtons: {
    marginBottom: 16,
  },
  dateButton: {
    marginBottom: 16,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  button: {
    minWidth: 100,
  },
}); 