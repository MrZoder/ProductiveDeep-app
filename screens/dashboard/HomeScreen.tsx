import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Button } from 'react-native-paper';
import { supabase } from '../../services/supabase/client';
import { useAuth } from '../../../contexts/AuthContext';

export default function HomeScreen() {
  const { session, signOut } = useAuth();

  return (
    <View style={styles.container}>
      <Text variant="headlineMedium" style={styles.welcome}>
        Welcome to ProductiveDeep
      </Text>
      <Text variant="bodyLarge" style={styles.email}>
        {session?.user?.email}
      </Text>
      <Button mode="outlined" onPress={signOut} style={styles.button}>
        Log Out
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  welcome: {
    marginBottom: 16,
  },
  email: {
    marginBottom: 32,
  },
  button: {
    width: '100%',
    maxWidth: 300,
  },
}); 