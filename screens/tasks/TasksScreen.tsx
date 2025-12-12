import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { FAB, Portal, Modal } from 'react-native-paper';
import TaskList from '../../components/tasks/TaskList';
import AddTaskForm from '../../components/tasks/AddTaskForm';

export default function TasksScreen() {
  const [showAddTask, setShowAddTask] = useState(false);

  return (
    <View style={styles.container}>
      <TaskList />
      
      <Portal>
        <Modal
          visible={showAddTask}
          onDismiss={() => setShowAddTask(false)}
          contentContainerStyle={styles.modalContent}
        >
          <AddTaskForm />
        </Modal>
      </Portal>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => setShowAddTask(true)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    margin: 20,
    borderRadius: 8,
  },
}); 