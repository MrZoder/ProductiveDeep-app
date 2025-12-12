import { View, Text, TextInput, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Stack } from 'expo-router';

export default function TestScreen() {
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Touch Test' }} />
      
      <Text style={styles.header}>Touch Test Screen</Text>
      <Text style={styles.info}>Platform: {Platform.OS}</Text>
      
      <TextInput
        style={styles.input}
        placeholder="Basic Input Test"
        placeholderTextColor="#666"
      />
      
      <TouchableOpacity 
        style={styles.button}
        onPress={() => alert('Button pressed!')}
      >
        <Text style={styles.buttonText}>Test Button</Text>
      </TouchableOpacity>
      
      <View style={styles.touchArea}>
        <Text style={styles.touchText}>Touch anywhere in this area</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  info: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 20,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#ff6b6b',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  touchArea: {
    height: 200,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  touchText: {
    fontSize: 16,
    color: '#666',
  },
}); 