import React from 'react';
import { View, StyleSheet } from 'react-native';
import { List, Button, Surface, Text } from 'react-native-paper';
import { useAuth } from '../../contexts/AuthContext';

export default function SettingsScreen() {
  const { signOut } = useAuth();

  return (
    <View style={styles.container}>
      <Surface style={styles.surface}>
        <Text variant="titleLarge" style={styles.title}>Settings</Text>
        
        <List.Section>
          <List.Item
            title="Account"
            description="Manage your account settings"
            left={props => <List.Icon {...props} icon="account" />}
          />
          <List.Item
            title="Notifications"
            description="Configure notifications"
            left={props => <List.Icon {...props} icon="bell" />}
          />
          <List.Item
            title="Theme"
            description="Change app appearance"
            left={props => <List.Icon {...props} icon="palette" />}
          />
        </List.Section>

        <Button
          mode="contained-tonal"
          icon="logout"
          onPress={signOut}
          style={styles.logoutButton}
        >
          Sign Out
        </Button>
      </Surface>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  surface: {
    padding: 16,
    borderRadius: 12,
  },
  title: {
    marginBottom: 16,
  },
  logoutButton: {
    marginTop: 24,
  },
}); 