import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Button,
  TouchableOpacity,
  Pressable,
  Platform,
  Alert,
  SafeAreaView,
} from 'react-native';

export default function TestScreen() {
  const [textInput1, setTextInput1] = useState('');
  const [textInput2, setTextInput2] = useState('');
  const [pressCount, setPressCount] = useState(0);

  const handleNativeButtonPress = () => {
    Alert.alert('Native Button', 'Native Button Pressed!');
  };

  const handleTouchableOpacityPress = () => {
    Alert.alert('TouchableOpacity', 'TouchableOpacity Pressed!');
  };

  const handlePressablePress = () => {
    setPressCount(prev => prev + 1);
    Alert.alert('Pressable', `Pressable Pressed! Count: ${pressCount + 1}`);
  };

  const handleTextInputFocus = (inputName: string) => {
    Alert.alert('Input Focus', `${inputName} focused!`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Touch Debug Screen</Text>
      <Text style={styles.subheader}>Platform: {Platform.OS}</Text>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Native TextInput Tests:</Text>
        <TextInput
          style={styles.input}
          value={textInput1}
          onChangeText={setTextInput1}
          placeholder="Basic TextInput"
          placeholderTextColor="#666"
          onFocus={() => handleTextInputFocus('Basic Input')}
        />

        <TextInput
          style={[styles.input, styles.spacedInput]}
          value={textInput2}
          onChangeText={setTextInput2}
          placeholder="TextInput with more spacing"
          placeholderTextColor="#666"
          onFocus={() => handleTextInputFocus('Spaced Input')}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Button Tests:</Text>
        
        <Button
          title="Native Button Test"
          onPress={handleNativeButtonPress}
        />

        <View style={styles.spacing} />

        <TouchableOpacity 
          style={styles.touchableButton}
          onPress={handleTouchableOpacityPress}
        >
          <Text style={styles.buttonText}>TouchableOpacity Test</Text>
        </TouchableOpacity>

        <View style={styles.spacing} />

        <Pressable
          style={({pressed}) => [
            styles.pressableButton,
            pressed && styles.buttonPressed
          ]}
          onPress={handlePressablePress}
        >
          <Text style={styles.buttonText}>
            Pressable Test (Count: {pressCount})
          </Text>
        </Pressable>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Touch Area Test:</Text>
        <Pressable
          style={({pressed}) => [
            styles.touchArea,
            pressed && styles.touchAreaPressed
          ]}
          onPress={() => Alert.alert('Touch Area', 'Large touch area pressed!')}
        >
          <Text style={styles.touchAreaText}>
            Large Touch Area{'\n'}Tap Anywhere Here
          </Text>
        </Pressable>
      </View>

      <Text style={styles.debugText}>
        All interactions should show an alert when pressed
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#000',
  },
  subheader: {
    fontSize: 16,
    marginBottom: 20,
    color: '#666',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#000',
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    color: '#000',
    marginBottom: 12,
  },
  spacedInput: {
    marginVertical: 12,
    padding: 12,
  },
  touchableButton: {
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  pressableButton: {
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonPressed: {
    opacity: 0.7,
    backgroundColor: '#1976D2',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  spacing: {
    height: 12,
  },
  touchArea: {
    backgroundColor: '#E1BEE7',
    padding: 20,
    borderRadius: 12,
    minHeight: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  touchAreaPressed: {
    backgroundColor: '#CE93D8',
  },
  touchAreaText: {
    fontSize: 18,
    color: '#000',
    textAlign: 'center',
  },
  debugText: {
    marginTop: 20,
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
    fontStyle: 'italic',
  },
}); 