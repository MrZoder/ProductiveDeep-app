import { Slot, Stack } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { ActivityIndicator } from 'react-native-paper';
import { View } from 'react-native';

export default function AppNavigator() {
  const { loading, session } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return session ? <Slot /> : <Stack />;
} 