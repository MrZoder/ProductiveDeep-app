import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Vibration } from 'react-native';
import { Text, Button, Card, IconButton, ProgressBar, Portal, Modal, List, Surface, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTask } from '../../../contexts/TaskContext';
import { useFocus } from '../../../contexts/FocusContext';
import { Task } from '../../../types/task';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { Audio } from 'expo-av';

// Use a consistent storage key
const TIMER_SETTINGS_KEY = 'productiveDeep_timerSettings';

type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

type TimerSettings = {
  focus: number;
  shortBreak: number;
  longBreak: number;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
};

const DEFAULT_SETTINGS: TimerSettings = {
  focus: 25,
  shortBreak: 5,
  longBreak: 15,
  soundEnabled: true,
  vibrationEnabled: true,
};

export default function FocusScreen() {
  const theme = useTheme();
  const { tasks } = useTask();
  const { startSession, completeSession, interruptSession } = useFocus();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [timerMode, setTimerMode] = useState<TimerMode>('focus');
  const [timerSettings, setTimerSettings] = useState<TimerSettings>(DEFAULT_SETTINGS);
  const [timeRemaining, setTimeRemaining] = useState(timerSettings.focus * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [sound, setSound] = useState<Audio.Sound | null>(null);

  // Load saved timer settings
  useEffect(() => {
    loadSettings();
    
    // Load the notification sound
    return () => {
      // Unload sound when component unmounts
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, []);

  // Reset timer when mode changes
  useEffect(() => {
    const duration = timerSettings[timerMode] * 60;
    setTimeRemaining(duration);
  }, [timerMode, timerSettings]);

  // Timer countdown
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isRunning && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => prev - 1);
      }, 1000);
    } else if (timeRemaining === 0) {
      handleTimerComplete();
    }

    return () => clearInterval(interval);
  }, [isRunning, timeRemaining]);

  const loadSettings = async () => {
    try {
      console.log('Loading timer settings in focus screen...');
      const savedSettings = await AsyncStorage.getItem(TIMER_SETTINGS_KEY);
      console.log('Saved settings from storage:', savedSettings);
      
      if (savedSettings) {
        const parsedSettings = JSON.parse(savedSettings);
        setTimerSettings(parsedSettings);
        console.log('Settings loaded:', parsedSettings);
      } else {
        console.log('No saved settings found, using defaults');
      }
    } catch (error) {
      console.error('Error loading timer settings:', error);
    }
  };

  const playNotificationSound = async () => {
    try {
      if (!timerSettings.soundEnabled) return;
      
      // Unload previous sound if it exists
      if (sound) {
        await sound.unloadAsync();
      }
      
      console.log("Loading notification sound...");
      try {
        // Try to load the bundled notification sound
        const { sound: newSound } = await Audio.Sound.createAsync(
          require('../../../assets/sounds/notification.wav'),
          { shouldPlay: true }
        );
        setSound(newSound);
        
        // Play the sound
        await newSound.playAsync();
        
        // Set a timeout to unload the sound after it plays
        setTimeout(() => {
          newSound.unloadAsync();
        }, 3000);
      } catch (soundError) {
        // Fallback to a system sound if the file is missing
        console.log("Notification sound file not found, using fallback sound");
        const { sound: fallbackSound } = await Audio.Sound.createAsync(
          { uri: 'https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3' },
          { shouldPlay: true }
        );
        setSound(fallbackSound);
        
        // Set a timeout to unload the fallback sound
        setTimeout(() => {
          fallbackSound.unloadAsync();
        }, 3000);
      }
    } catch (error) {
      console.error('Error playing notification sound:', error);
    }
  };

  const handleTimerComplete = async () => {
    setIsRunning(false);
    
    // Play notification sound
    await playNotificationSound();
    
    // Vibrate if enabled
    if (timerSettings.vibrationEnabled) {
      Vibration.vibrate([0, 500, 200, 500]);
    }

    if (timerMode === 'focus') {
      try {
        await completeSession();
      } catch (error) {
        console.error('Error completing focus session:', error);
      }
    }
  };

  const handleStart = async () => {
    if (!isRunning) {
      if (timerMode === 'focus') {
        try {
          await startSession({
            task_id: selectedTask?.id,
            duration: timerSettings.focus,
          });
        } catch (error) {
          console.error('Error starting focus session:', error);
          return;
        }
      }
      setIsRunning(true);
    }
  };

  const handleStop = async () => {
    setIsRunning(false);
    if (timerMode === 'focus') {
      try {
        await interruptSession();
      } catch (error) {
        console.error('Error interrupting focus session:', error);
      }
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeRemaining(timerSettings[timerMode] * 60);
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getProgress = () => {
    const totalSeconds = timerSettings[timerMode] * 60;
    return 1 - timeRemaining / totalSeconds;
  };

  return (
    <View style={styles.container}>
      <Card style={styles.timerCard}>
        <Card.Content>
          <View style={styles.modeButtons}>
            <Button
              mode={timerMode === 'focus' ? 'contained' : 'outlined'}
              onPress={() => setTimerMode('focus')}
              style={styles.modeButton}
            >
              Focus ({timerSettings.focus}m)
            </Button>
            <Button
              mode={timerMode === 'shortBreak' ? 'contained' : 'outlined'}
              onPress={() => setTimerMode('shortBreak')}
              style={styles.modeButton}
            >
              Short Break ({timerSettings.shortBreak}m)
            </Button>
            <Button
              mode={timerMode === 'longBreak' ? 'contained' : 'outlined'}
              onPress={() => setTimerMode('longBreak')}
              style={styles.modeButton}
            >
              Long Break ({timerSettings.longBreak}m)
            </Button>
          </View>

          <Text variant="displayLarge" style={styles.timer}>
            {formatTime(timeRemaining)}
          </Text>

          <ProgressBar progress={getProgress()} style={styles.progress} />

          <View style={styles.controls}>
            {!isRunning ? (
              <IconButton
                icon="play"
                mode="contained"
                size={32}
                onPress={handleStart}
              />
            ) : (
              <IconButton
                icon="stop"
                mode="contained"
                size={32}
                onPress={handleStop}
              />
            )}
            <IconButton
              icon="refresh"
              mode="contained"
              size={32}
              onPress={handleReset}
            />
          </View>

          {timerMode === 'focus' && (
            <Button
              mode="outlined"
              onPress={() => setShowTaskModal(true)}
              style={styles.taskButton}
            >
              {selectedTask ? selectedTask.title : 'Select Task'}
            </Button>
          )}
        </Card.Content>
      </Card>

      <Portal>
        <Modal
          visible={showTaskModal}
          onDismiss={() => setShowTaskModal(false)}
          contentContainerStyle={styles.modal}
        >
          <Surface style={styles.modalContent}>
            <Text variant="titleLarge" style={styles.modalTitle}>
              Select Task
            </Text>
            {tasks
              .filter((task: Task) => task.status !== 'completed')
              .map((task: Task) => (
                <List.Item
                  key={task.id}
                  title={task.title}
                  description={task.description}
                  onPress={() => {
                    setSelectedTask(task);
                    setShowTaskModal(false);
                  }}
                  right={(props) => (
                    <MaterialCommunityIcons
                      {...props}
                      name="chevron-right"
                      size={24}
                    />
                  )}
                />
              ))}
          </Surface>
        </Modal>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  timerCard: {
    elevation: 2,
  },
  modeButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  modeButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  timer: {
    textAlign: 'center',
    marginVertical: 24,
  },
  progress: {
    height: 8,
    borderRadius: 4,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    gap: 16,
  },
  taskButton: {
    marginTop: 24,
  },
  modal: {
    padding: 16,
  },
  modalContent: {
    padding: 16,
    borderRadius: 8,
  },
  modalTitle: {
    marginBottom: 16,
  },
}); 