import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { PremiumTabBar } from '@/shared/ui/navigation/PremiumTabBar';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';

function DoctorTabBar(props: any) {
  const { colors } = useTheme();
  return <PremiumTabBar {...props} activeColor={colors.doctor} />;
}

export default function DoctorTabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <DoctorTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons name={focused ? 'grid' : 'grid-outline'} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="patients"
        options={{
          title: 'Patients',
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons name={focused ? 'people' : 'people-outline'} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="schedule"
        options={{
          title: 'Schedule',
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons name={focused ? 'time' : 'time-outline'} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons name={focused ? 'person' : 'person-outline'} size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
