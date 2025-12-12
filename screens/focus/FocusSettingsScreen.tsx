import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Surface, TextInput, Button, Divider, Snackbar } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

export default function FocusSettingsScreen() {
  const [settings, setSettings] = useState<TimerSettings>(DEFAULT_SETTINGS);
  const [isSaving, setIsSaving] = useState(false);
  const [showSnackbar, setShowSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [inputValues, setInputValues] = useState({
    focus: settings.focus.toString(),
    shortBreak: settings.shortBreak.toString(),
    longBreak: settings.longBreak.toString(),
  });

  const loadSettings = async () => {
    try {
      const savedSettings = await AsyncStorage.getItem('focusSettings');
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        setSettings(parsed);
        setInputValues({
          focus: parsed.focus.toString(),
          shortBreak: parsed.shortBreak.toString(),
          longBreak: parsed.longBreak.toString(),
        });
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      showMessage('Error loading settings');
    }
  };

  React.useEffect(() => {
    loadSettings();
  }, []);

  const showMessage = (message: string) => {
    setSnackbarMessage(message);
    setShowSnackbar(true);
  };

  const validateSettings = (newSettings: TimerSettings): boolean => {
    if (newSettings.focus <= 0 || newSettings.shortBreak <= 0 || newSettings.longBreak <= 0) {
      showMessage('Duration must be greater than 0');
      return false;
    }
    if (newSettings.focus > 120) {
      showMessage('Focus duration cannot exceed 120 minutes');
      return false;
    }
    if (newSettings.shortBreak > 30) {
      showMessage('Short break cannot exceed 30 minutes');
      return false;
    }
    if (newSettings.longBreak > 60) {
      showMessage('Long break cannot exceed 60 minutes');
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    const newSettings = {
      focus: parseInt(inputValues.focus) || DEFAULT_SETTINGS.focus,
      shortBreak: parseInt(inputValues.shortBreak) || DEFAULT_SETTINGS.shortBreak,
      longBreak: parseInt(inputValues.longBreak) || DEFAULT_SETTINGS.longBreak,
    };

    if (!validateSettings(newSettings)) {
      return;
    }

    try {
      setIsSaving(true);
      await AsyncStorage.setItem('focusSettings', JSON.stringify(newSettings));
      setSettings(newSettings);
      showMessage('Settings saved successfully');
    } catch (error) {
      console.error('Error saving settings:', error);
      showMessage('Error saving settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setSettings(DEFAULT_SETTINGS);
    setInputValues({
      focus: DEFAULT_SETTINGS.focus.toString(),
      shortBreak: DEFAULT_SETTINGS.shortBreak.toString(),
      longBreak: DEFAULT_SETTINGS.longBreak.toString(),
    });
    showMessage('Settings reset to default');
  };

  const handleInputChange = (field: keyof TimerSettings, value: string) => {
    // Only allow numbers
    const numericValue = value.replace(/[^0-9]/g, '');
    setInputValues(prev => ({
      ...prev,
      [field]: numericValue,
    }));
  };

  return (
    <ScrollView style={styles.container}>
      <Surface style={styles.section} elevation={1}>
        <Text variant="titleLarge" style={styles.sectionTitle}>Timer Durations</Text>
        <Text variant="bodyMedium" style={styles.description}>
          Customize the duration (in minutes) for each timer mode.
        </Text>

        <View style={styles.inputGroup}>
          <Text variant="titleMedium">Focus Session</Text>
          <TextInput
            mode="outlined"
            label="Duration (minutes)"
            keyboardType="number-pad"
            value={inputValues.focus}
            onChangeText={(text) => handleInputChange('focus', text)}
            maxLength={3}
            style={styles.input}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text variant="titleMedium">Short Break</Text>
          <TextInput
            mode="outlined"
            label="Duration (minutes)"
            keyboardType="number-pad"
            value={inputValues.shortBreak}
            onChangeText={(text) => handleInputChange('shortBreak', text)}
            maxLength={2}
            style={styles.input}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text variant="titleMedium">Long Break</Text>
          <TextInput
            mode="outlined"
            label="Duration (minutes)"
            keyboardType="number-pad"
            value={inputValues.longBreak}
            onChangeText={(text) => handleInputChange('longBreak', text)}
            maxLength={2}
            style={styles.input}
          />
        </View>

        <Divider style={styles.divider} />

        <View style={styles.buttonGroup}>
          <Button
            mode="outlined"
            onPress={handleReset}
            style={styles.button}
          >
            Reset to Default
          </Button>
          <Button
            mode="contained"
            onPress={handleSave}
            loading={isSaving}
            style={styles.button}
          >
            Save Changes
          </Button>
        </View>
      </Surface>

      <Snackbar
        visible={showSnackbar}
        onDismiss={() => setShowSnackbar(false)}
        duration={3000}
        action={{
          label: 'Dismiss',
          onPress: () => setShowSnackbar(false),
        }}
      >
        {snackbarMessage}
      </Snackbar>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  section: {
    padding: 16,
    borderRadius: 8,
  },
  sectionTitle: {
    marginBottom: 8,
  },
  description: {
    marginBottom: 24,
    opacity: 0.7,
  },
  inputGroup: {
    marginBottom: 16,
  },
  input: {
    marginTop: 8,
  },
  divider: {
    marginVertical: 24,
  },
  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  button: {
    minWidth: 120,
  },
}); 