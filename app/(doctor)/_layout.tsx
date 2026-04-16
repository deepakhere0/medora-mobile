import { Redirect, Stack } from 'expo-router';
import { useAuth } from '@/shared/auth/useAuth';

export default function DoctorLayout() {
  const role = useAuth((s) => s.role);

  if (role !== 'doctor') {
    return <Redirect href="/" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
