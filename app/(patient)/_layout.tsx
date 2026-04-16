import { Redirect, Stack } from 'expo-router';
import { useAuth } from '@/shared/auth/useAuth';

export default function PatientLayout() {
  const role = useAuth((s) => s.role);

  if (role !== 'patient') {
    return <Redirect href="/" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
