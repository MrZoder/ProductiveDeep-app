import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Vibration } from 'react-native';
import { Text, Button, Card, IconButton, ProgressBar, Portal, Modal, List, Surface } from 'react-native-paper';
import { useTask } from '../../../contexts/TaskContext';
import { useFocus } from '../../../contexts/FocusContext';
import { Task } from '../../../types/task';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

type TimerSettings = {
  focus: number;
  shortBreak: number;
  longBreak: number;
};

const DEFAULT_SETTINGS: TimerSettings = {
  focus: 25,
  shortBreak: 5,
  longBreak: 15,
};

export default function FocusScreen() {
  const { tasks } = useTask();
  const { currentSession, todaysFocusTime, startSession, completeSession, interruptSession } = useFocus();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [timerMode, setTimerMode] = useState<TimerMode>('focus');
  const [settings, setSettings] = useState<TimerSettings>(DEFAULT_SETTINGS);
  const [timeRemaining, setTimeRemaining] = useState(settings[timerMode] * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);

  // Notification pattern: 500ms on, 200ms off, 500ms on
  const VIBRATION_PATTERN = [0, 500, 200, 500];

  const loadSettings = async () => {
    try {
      const savedSettings = await AsyncStorage.getItem('focusSettings');
      if (savedSettings) {
        const newSettings = JSON.parse(savedSettings);
        setSettings(newSettings);
        // Update timeRemaining when settings change
        if (!isRunning) {
          setTimeRemaining(newSettings[timerMode] * 60);
        }
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  // Load settings on initial mount
  useEffect(() => {
    loadSettings();
  }, []);

  // Reload settings when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadSettings();
    }, [])
  );

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isRunning && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => prev - 1);
      }, 1000);
    } else if (timeRemaining === 0) {
      setIsRunning(false);
      Vibration.vibrate(VIBRATION_PATTERN);
      if (timerMode === 'focus') {
        completeSession();
      }
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isRunning, timeRemaining]);

  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleStartStop = async () => {
    if (!isRunning) {
      if (timerMode === 'focus' && !currentSession) {
        await startSession({
          task_id: selectedTask?.id,
          duration: settings.focus, // Use settings duration
        });
      }
    } else {
      if (currentSession) {
        await interruptSession();
      }
    }
    setIsRunning(!isRunning);
  };

  const handleReset = async () => {
    if (currentSession) {
      await interruptSession();
    }
    setTimeRemaining(settings[timerMode] * 60);
    setIsRunning(false);
  };

  const handleModeChange = async (mode: TimerMode) => {
    if (currentSession) {
      await interruptSession();
    }
    setTimerMode(mode);
    setTimeRemaining(settings[mode] * 60);
    setIsRunning(false);
  };

  const progress = timeRemaining / (settings[timerMode] * 60);

  return (
    <View style={styles.container}>
      <Surface style={styles.statsCard} elevation={1}>
        <Text variant="titleMedium">Today's Focus Time</Text>
        <Text variant="displaySmall">{Math.round(todaysFocusTime)} minutes</Text>
      </Surface>

      <Card style={styles.timerCard}>
        <Card.Content>
          <View style={styles.taskSection}>
            <Text variant="titleMedium">Current Task:</Text>
            <Button
              mode="outlined"
              onPress={() => setShowTaskModal(true)}
              style={styles.taskButton}
            >
              {selectedTask ? selectedTask.title : 'Select a task'}
            </Button>
          </View>

          <View style={styles.modeButtons}>
            <Button
              mode={timerMode === 'focus' ? 'contained' : 'outlined'}
              onPress={() => handleModeChange('focus')}
            >
              Focus ({settings.focus}m)
            </Button>
            <Button
              mode={timerMode === 'shortBreak' ? 'contained' : 'outlined'}
              onPress={() => handleModeChange('shortBreak')}
            >
              Short ({settings.shortBreak}m)
            </Button>
            <Button
              mode={timerMode === 'longBreak' ? 'contained' : 'outlined'}
              onPress={() => handleModeChange('longBreak')}
            >
              Long ({settings.longBreak}m)
            </Button>
          </View>

          <View style={styles.timerDisplay}>
            <Text variant="displayLarge" style={styles.timerText}>
              {formatTime(timeRemaining)}
            </Text>
            <ProgressBar progress={progress} style={styles.progressBar} />
          </View>

          <View style={styles.controls}>
            <IconButton
              icon={isRunning ? 'pause' : 'play'}
              size={40}
              onPress={handleStartStop}
            />
            <IconButton
              icon="refresh"
              size={40}
              onPress={handleReset}
            />
          </View>
        </Card.Content>
      </Card>

      <Portal>
        <Modal
          visible={showTaskModal}
          onDismiss={() => setShowTaskModal(false)}
          contentContainerStyle={styles.modal}
        >
          <Text variant="titleLarge" style={styles.modalTitle}>Select a Task</Text>
          {tasks.filter(task => task.status !== 'completed').map((task) => (
            <List.Item
              key={task.id}
              title={task.title}
              description={task.description}
              onPress={() => {
                setSelectedTask(task);
                setShowTaskModal(false);
              }}
              right={props => selectedTask?.id === task.id && (
                <List.Icon {...props} icon="check" />
              )}
            />
          ))}
        </Modal>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 16,
  },
  statsCard: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  timerCard: {
    elevation: 4,
  },
  taskSection: {
    marginBottom: 16,
  },
  taskButton: {
    marginTop: 8,
  },
  modeButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  timerDisplay: {
    alignItems: 'center',
    marginBottom: 24,
  },
  timerText: {
    marginBottom: 16,
  },
  progressBar: {
    height: 8,
    width: '100%',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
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
});