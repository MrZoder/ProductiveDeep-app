import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, ScrollView, TouchableWithoutFeedback, Keyboard, KeyboardAvoidingView, Platform } from 'react-native';
import { Text, Card, TextInput, Button, useTheme, Switch, Divider, Snackbar } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

// Use a consistent storage key
const TIMER_SETTINGS_KEY = 'productiveDeep_timerSettings';

export default function FocusSettingsScreen() {
  const theme = useTheme();
  const [settings, setSettings] = useState<TimerSettings>(DEFAULT_SETTINGS);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    try {
      console.log('Loading timer settings...');
      const savedSettings = await AsyncStorage.getItem(TIMER_SETTINGS_KEY);
      console.log('Saved settings from storage:', savedSettings);
      
      if (savedSettings) {
        const parsedSettings = JSON.parse(savedSettings);
        setSettings(parsedSettings);
        console.log('Settings loaded:', parsedSettings);
      } else {
        console.log('No saved settings found, using defaults');
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      setError('Failed to load settings');
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const saveSettings = async () => {
    try {
      // Validate settings before saving
      if (settings.focus <= 0 || settings.shortBreak <= 0 || settings.longBreak <= 0) {
        setError('Timer durations must be greater than 0');
        return;
      }
      
      setIsSaving(true);
      setError(null);
      
      const settingsToSave = {
        ...settings,
        // Ensure values are reasonable
        focus: Math.max(1, settings.focus),
        shortBreak: Math.max(1, settings.shortBreak),
        longBreak: Math.max(1, settings.longBreak)
      };
      
      const jsonValue = JSON.stringify(settingsToSave);
      console.log('Saving settings:', jsonValue);
      
      await AsyncStorage.setItem(TIMER_SETTINGS_KEY, jsonValue);
      console.log('Settings saved successfully');
      
      // Set success message and clear it after a delay
      setSuccessMsg('Settings saved successfully');
      setTimeout(() => setSuccessMsg(null), 3000);
      
      // Reload settings to confirm they're saved correctly
      await loadSettings();
    } catch (error) {
      console.error('Error saving settings:', error);
      setError('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const resetToDefault = async () => {
    try {
      setIsSaving(true);
      setError(null);
      
      setSettings(DEFAULT_SETTINGS);
      const jsonValue = JSON.stringify(DEFAULT_SETTINGS);
      
      await AsyncStorage.setItem(TIMER_SETTINGS_KEY, jsonValue);
      console.log('Settings reset to defaults');
      
      setSuccessMsg('Settings reset to defaults');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (error) {
      console.error('Error resetting settings:', error);
      setError('Failed to reset settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleChange = (key: keyof TimerSettings, value: string) => {
    const numValue = parseInt(value) || 0;
    setSettings(prev => ({
      ...prev,
      [key]: numValue,
    }));
  };

  const toggleSetting = (key: 'soundEnabled' | 'vibrationEnabled') => {
    setSettings(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView style={styles.container}>
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleLarge" style={styles.title}>Timer Settings</Text>
              <Text variant="bodyMedium" style={styles.description}>
                Customize the duration (in minutes) for each timer mode.
              </Text>

              <View style={styles.inputContainer}>
                <TextInput
                  label="Focus Duration"
                  value={settings.focus.toString()}
                  onChangeText={(value) => handleChange('focus', value)}
                  keyboardType="numeric"
                  style={styles.input}
                  blurOnSubmit={true}
                  returnKeyType="done"
                  onSubmitEditing={Keyboard.dismiss}
                />
                <TextInput
                  label="Short Break Duration"
                  value={settings.shortBreak.toString()}
                  onChangeText={(value) => handleChange('shortBreak', value)}
                  keyboardType="numeric"
                  style={styles.input}
                  blurOnSubmit={true}
                  returnKeyType="done"
                  onSubmitEditing={Keyboard.dismiss}
                />
                <TextInput
                  label="Long Break Duration"
                  value={settings.longBreak.toString()}
                  onChangeText={(value) => handleChange('longBreak', value)}
                  keyboardType="numeric"
                  style={styles.input}
                  blurOnSubmit={true}
                  returnKeyType="done"
                  onSubmitEditing={Keyboard.dismiss}
                />
              </View>

              <Divider style={styles.divider} />
              
              <Text variant="titleMedium" style={styles.sectionTitle}>Notifications</Text>
              
              <View style={styles.toggleContainer}>
                <View style={styles.toggleItem}>
                  <Text>Sound</Text>
                  <Switch
                    value={settings.soundEnabled}
                    onValueChange={() => toggleSetting('soundEnabled')}
                  />
                </View>
                
                <View style={styles.toggleItem}>
                  <Text>Vibration</Text>
                  <Switch
                    value={settings.vibrationEnabled}
                    onValueChange={() => toggleSetting('vibrationEnabled')}
                  />
                </View>
              </View>

              {error && (
                <Text style={[styles.error, { color: theme.colors.error }]}>
                  {error}
                </Text>
              )}

              <View style={styles.buttonContainer}>
                <Button
                  mode="contained"
                  onPress={saveSettings}
                  loading={isSaving}
                  style={styles.button}
                >
                  Save Settings
                </Button>

                <Button
                  mode="outlined"
                  onPress={resetToDefault}
                  style={styles.button}
                  disabled={isSaving}
                >
                  Reset to Default
                </Button>
              </View>
            </Card.Content>
          </Card>
        </ScrollView>
      </TouchableWithoutFeedback>
      
      <Snackbar
        visible={!!successMsg}
        onDismiss={() => setSuccessMsg(null)}
        action={{
          label: 'OK',
          onPress: () => setSuccessMsg(null),
        }}
      >
        {successMsg}
      </Snackbar>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  card: {
    elevation: 2,
    marginBottom: 24,
  },
  title: {
    marginBottom: 8,
  },
  description: {
    marginBottom: 24,
    opacity: 0.7,
  },
  inputContainer: {
    gap: 16,
    marginBottom: 24,
  },
  input: {
    backgroundColor: 'transparent',
  },
  error: {
    marginBottom: 16,
  },
  buttonContainer: {
    marginTop: 16,
    marginBottom: 24,
  },
  button: {
    marginTop: 12,
  },
  divider: {
    marginVertical: 16,
  },
  sectionTitle: {
    marginBottom: 16,
  },
  toggleContainer: {
    marginBottom: 24,
  },
  toggleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
}); 