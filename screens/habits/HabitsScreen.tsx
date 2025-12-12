import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Surface, Text, FAB, Portal, Modal, TextInput, Button, Card, IconButton, Menu, SegmentedButtons } from 'react-native-paper';
import { useHabit } from '../../contexts/HabitContext';
import { Habit, CreateHabitInput } from '../../services/supabase/habits';

export default function HabitsScreen() {
  const { habits, loading, error, createHabit, deleteHabit, trackHabit, refreshHabits } = useHabit();
  const [refreshing, setRefreshing] = useState(false);
  const [visible, setVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'daily' | 'weekly' | 'monthly'>('all');
  const [newHabit, setNewHabit] = useState<CreateHabitInput>({
    name: '',
    description: '',
    frequency: 'daily',
    target_count: 1,
  });

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refreshHabits();
    setRefreshing(false);
  }, [refreshHabits]);

  const showModal = () => setVisible(true);
  const hideModal = () => setVisible(false);

  const handleCreateHabit = async () => {
    if (!newHabit.name.trim()) return;
    try {
      await createHabit(newHabit);
      setNewHabit({
        name: '',
        description: '',
        frequency: 'daily',
        target_count: 1,
      });
      hideModal();
    } catch (err) {
      console.error('Failed to create habit:', err);
    }
  };

  const handleTrackHabit = async (habitId: string) => {
    try {
      await trackHabit(habitId);
      setMenuVisible(null);
    } catch (err) {
      console.error('Failed to track habit:', err);
    }
  };

  const handleDeleteHabit = async (habitId: string) => {
    try {
      await deleteHabit(habitId);
      setMenuVisible(null);
    } catch (err) {
      console.error('Failed to delete habit:', err);
    }
  };

  const filteredHabits = habits.filter(habit => 
    filter === 'all' ? true : habit.frequency === filter
  );

  const renderHabit = (habit: Habit) => (
    <Card key={habit.id} style={styles.habitCard} mode="outlined">
      <Card.Content>
        <View style={styles.habitHeader}>
          <View style={styles.habitInfo}>
            <Text variant="titleMedium">{habit.name}</Text>
            {habit.description && (
              <Text variant="bodyMedium" style={styles.description}>
                {habit.description}
              </Text>
            )}
          </View>
          <Menu
            visible={menuVisible === habit.id}
            onDismiss={() => setMenuVisible(null)}
            anchor={
              <IconButton
                icon="dots-vertical"
                onPress={() => setMenuVisible(habit.id)}
              />
            }
          >
            <Menu.Item
              onPress={() => handleTrackHabit(habit.id)}
              title="Complete"
              leadingIcon="check"
            />
            <Menu.Item
              onPress={() => handleDeleteHabit(habit.id)}
              title="Delete"
              leadingIcon="delete"
            />
          </Menu>
        </View>
        <View style={styles.habitStats}>
          <Text variant="bodySmall">
            Frequency: {habit.frequency}
          </Text>
          <Text variant="bodySmall">
            Current Streak: {habit.current_streak} days
          </Text>
          <Text variant="bodySmall">
            Best Streak: {habit.longest_streak} days
          </Text>
        </View>
      </Card.Content>
    </Card>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.container}>
        <Text>Loading habits...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Surface style={styles.header} elevation={1}>
        <Text variant="headlineMedium">Habits</Text>
        <SegmentedButtons
          value={filter}
          onValueChange={(value) => setFilter(value as typeof filter)}
          buttons={[
            { value: 'all', label: 'All' },
            { value: 'daily', label: 'Daily' },
            { value: 'weekly', label: 'Weekly' },
            { value: 'monthly', label: 'Monthly' },
          ]}
          style={styles.filterButtons}
        />
      </Surface>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {error && (
          <Text style={styles.error}>Error: {error}</Text>
        )}
        {filteredHabits.map(renderHabit)}
      </ScrollView>

      <Portal>
        <Modal
          visible={visible}
          onDismiss={hideModal}
          contentContainerStyle={styles.modal}
        >
          <Text variant="headlineSmall" style={styles.modalTitle}>New Habit</Text>
          <TextInput
            label="Name"
            value={newHabit.name}
            onChangeText={(text) => setNewHabit({ ...newHabit, name: text })}
            style={styles.input}
          />
          <TextInput
            label="Description"
            value={newHabit.description || ''}
            onChangeText={(text) => setNewHabit({ ...newHabit, description: text })}
            multiline
            style={styles.input}
          />
          <SegmentedButtons
            value={newHabit.frequency}
            onValueChange={(value) => setNewHabit({ ...newHabit, frequency: value as Habit['frequency'] })}
            buttons={[
              { value: 'daily', label: 'Daily' },
              { value: 'weekly', label: 'Weekly' },
              { value: 'monthly', label: 'Monthly' },
            ]}
            style={styles.frequencyButtons}
          />
          <Button
            mode="contained"
            onPress={handleCreateHabit}
            style={styles.button}
          >
            Create Habit
          </Button>
        </Modal>
      </Portal>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={showModal}
      />
    </View>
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
  filterButtons: {
    marginTop: 16,
  },
  content: {
    flex: 1,
  },
  habitCard: {
    margin: 16,
    marginTop: 0,
  },
  habitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  habitInfo: {
    flex: 1,
  },
  description: {
    marginTop: 4,
    color: '#666',
  },
  habitStats: {
    marginTop: 12,
    gap: 4,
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
    marginBottom: 12,
  },
  frequencyButtons: {
    marginBottom: 16,
  },
  button: {
    marginTop: 8,
  },
  error: {
    color: 'red',
    textAlign: 'center',
    margin: 16,
  },
}); 