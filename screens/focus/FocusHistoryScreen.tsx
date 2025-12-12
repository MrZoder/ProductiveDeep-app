import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, Surface, SegmentedButtons, List, useTheme } from 'react-native-paper';
import { useFocus } from '../../../contexts/FocusContext';
import { useTask } from '../../../contexts/TaskContext';
import { format } from 'date-fns';
import type { FocusSession } from '../../../contexts/FocusContext';

type TimeRange = 'day' | 'week' | 'month';

export default function FocusHistoryScreen() {
  const theme = useTheme();
  const { sessions, todaysFocusTime } = useFocus();
  const { tasks } = useTask();
  const [timeRange, setTimeRange] = useState<TimeRange>('day');

  const getFilteredSessions = () => {
    const now = new Date();
    const startDate = new Date();

    switch (timeRange) {
      case 'day':
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'week':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
    }

    return sessions.filter((session: FocusSession) => 
      new Date(session.started_at) >= startDate && 
      session.status === 'completed'
    );
  };

  const calculateStats = () => {
    const filteredSessions = getFilteredSessions();
    const totalMinutes = filteredSessions.reduce((acc: number, session: FocusSession) => acc + session.duration, 0);
    const totalSessions = filteredSessions.length;
    const averageMinutes = totalSessions > 0 ? Math.round(totalMinutes / totalSessions) : 0;

    return {
      totalMinutes,
      totalSessions,
      averageMinutes,
    };
  };

  const stats = calculateStats();

  return (
    <ScrollView style={styles.container}>
      <Surface style={styles.statsContainer} elevation={1}>
        <SegmentedButtons
          value={timeRange}
          onValueChange={value => setTimeRange(value as TimeRange)}
          buttons={[
            { value: 'day', label: 'Day' },
            { value: 'week', label: 'Week' },
            { value: 'month', label: 'Month' },
          ]}
          style={styles.segmentedButtons}
        />

        <View style={styles.statsGrid}>
          <Card style={styles.statCard}>
            <Card.Content>
              <Text variant="titleMedium">Total Focus Time</Text>
              <Text variant="displaySmall">{stats.totalMinutes} min</Text>
            </Card.Content>
          </Card>

          <Card style={styles.statCard}>
            <Card.Content>
              <Text variant="titleMedium">Sessions Completed</Text>
              <Text variant="displaySmall">{stats.totalSessions}</Text>
            </Card.Content>
          </Card>

          <Card style={styles.statCard}>
            <Card.Content>
              <Text variant="titleMedium">Average Session</Text>
              <Text variant="displaySmall">{stats.averageMinutes} min</Text>
            </Card.Content>
          </Card>
        </View>
      </Surface>

      <Text variant="titleLarge" style={styles.sectionTitle}>Session History</Text>
      
      {getFilteredSessions().map((session: FocusSession) => {
        const task = tasks.find(t => t.id === session.task_id);
        return (
          <Card key={session.id} style={styles.sessionCard} mode="outlined">
            <Card.Content>
              <View style={styles.sessionHeader}>
                <View>
                  <Text variant="titleMedium">
                    {task ? task.title : 'No task selected'}
                  </Text>
                  <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                    {format(new Date(session.started_at), 'MMM d, yyyy h:mm a')}
                  </Text>
                </View>
                <Text variant="titleMedium">{session.duration} min</Text>
              </View>
            </Card.Content>
          </Card>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  statsContainer: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 24,
  },
  segmentedButtons: {
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  statCard: {
    flex: 1,
    minWidth: 150,
  },
  sectionTitle: {
    marginBottom: 16,
  },
  sessionCard: {
    marginBottom: 12,
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
}); 