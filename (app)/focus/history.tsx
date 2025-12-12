import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, Surface, SegmentedButtons, List, useTheme } from 'react-native-paper';
import { useFocus } from '../../../contexts/FocusContext';
import { useTask } from '../../../contexts/TaskContext';
import { format, isSameDay, isThisWeek, isThisMonth } from 'date-fns';
import type { FocusSession } from '../../../contexts/FocusContext';
import type { Task } from '../../../types/task';

type TimeRange = 'day' | 'week' | 'month';

export default function FocusHistoryScreen() {
  const theme = useTheme();
  const { sessions } = useFocus();
  const { tasks } = useTask();
  const [timeRange, setTimeRange] = useState<TimeRange>('day');

  const getFilteredSessions = () => {
    const now = new Date();
    return sessions.filter((session: FocusSession) => {
      const sessionDate = new Date(session.started_at);
      switch (timeRange) {
        case 'day':
          return isSameDay(sessionDate, now);
        case 'week':
          return isThisWeek(sessionDate);
        case 'month':
          return isThisMonth(sessionDate);
        default:
          return true;
      }
    });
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
    <View style={styles.container}>
      <Surface style={styles.statsCard} elevation={1}>
        <Text variant="titleMedium">Focus Statistics</Text>
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text variant="displaySmall">{stats.totalMinutes}</Text>
            <Text variant="bodyMedium">Total Minutes</Text>
          </View>
          <View style={styles.stat}>
            <Text variant="displaySmall">{stats.totalSessions}</Text>
            <Text variant="bodyMedium">Sessions</Text>
          </View>
          <View style={styles.stat}>
            <Text variant="displaySmall">{stats.averageMinutes}</Text>
            <Text variant="bodyMedium">Avg. Minutes</Text>
          </View>
        </View>
      </Surface>

      <SegmentedButtons
        value={timeRange}
        onValueChange={(value) => setTimeRange(value as TimeRange)}
        buttons={[
          { value: 'day', label: 'Day' },
          { value: 'week', label: 'Week' },
          { value: 'month', label: 'Month' },
        ]}
        style={styles.segmentedButtons}
      />

      <ScrollView style={styles.sessionList}>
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  statsCard: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
  },
  stat: {
    alignItems: 'center',
  },
  segmentedButtons: {
    marginBottom: 16,
  },
  sessionList: {
    flex: 1,
  },
  sessionCard: {
    marginBottom: 8,
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
}); 