import { useRouter, useLocalSearchParams } from 'expo-router';
import DoctorChatScreen from '../../src/screens/chat/DoctorChatScreen';

export default function DoctorChatRoute() {
  const router = useRouter();
  const { doctorId, doctorName } = useLocalSearchParams<{ doctorId: string; doctorName: string }>();

  const navigation = {
    goBack: () => router.back(),
  };

  const route = {
    params: { doctorId: doctorId ?? '', doctorName: doctorName ?? '' },
  };

  return <DoctorChatScreen navigation={navigation} route={route} />;
}
