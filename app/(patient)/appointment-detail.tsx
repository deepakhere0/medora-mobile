import { useRouter, useLocalSearchParams } from 'expo-router';
import AppointmentDetailScreen from '../../src/screens/appointments/AppointmentDetailScreen';

export default function AppointmentDetailRoute() {
  const router = useRouter();
  const { appointment: appointmentJson } = useLocalSearchParams<{ appointment: string }>();

  const navigation = {
    goBack: () => router.back(),
    navigate: (name: string, params?: Record<string, unknown>) => {
      if (name === 'DoctorChat') {
        router.push({ pathname: '/(patient)/doctor-chat', params: params as any });
      } else if (name === 'ProblemDetail') {
        // placeholder — wire up when ProblemDetail screen exists
      }
    },
  };

  const route = {
    params: {
      appointment: appointmentJson ? JSON.parse(appointmentJson) : undefined,
    },
  };

  return <AppointmentDetailScreen navigation={navigation} route={route} />;
}
