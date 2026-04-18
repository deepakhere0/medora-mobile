import { useRouter, useLocalSearchParams } from 'expo-router';
import CancelAppointmentReasonScreen from '../../src/screens/appointments/CancelAppointmentReasonScreen';

export default function CancelAppointmentReasonRoute() {
  const router = useRouter();
  const { appointmentId } = useLocalSearchParams<{ appointmentId: string }>();

  const navigation = {
    goBack: () => router.back(),
    popToTop: () => router.dismissAll(),
    navigate: (name: string, params?: Record<string, unknown>) => {
      if (name === 'Appointments') {
        router.replace('/(patient)/(tabs)/appointments');
      }
    },
  };

  const route = {
    params: { appointmentId: appointmentId ?? '' },
  };

  return <CancelAppointmentReasonScreen navigation={navigation} route={route} />;
}
