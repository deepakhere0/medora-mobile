import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '@/shared/auth/useAuth';

export default function Index() {
  const { isAuthenticated, isLoading, role, initialize } = useAuth();

  useEffect(() => {
    initialize();
  }, []);

  console.log('[Root Guard]', { isAuthenticated, isLoading, role });

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/role-select" />;
  }

  if (role === 'patient') {
    return <Redirect href="/(patient)/(tabs)/home" />;
  }

  if (role === 'doctor') {
    return <Redirect href="/(doctor)/(tabs)/dashboard" />;
  }

  return <Redirect href="/(auth)/role-select" />;
}
