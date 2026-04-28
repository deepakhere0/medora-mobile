import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  StatusBar,
  Platform,
  RefreshControl,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useAuth } from '@/shared/auth/useAuth';
import { useAppointments } from '@/features/patient/hooks/useAppointments';
import {
  DashboardHeader,
  SearchBar,
  PromoBanner,
  SpecialityGrid,
  AppointmentCard,
  FloatingNav,
  FloatingNavTab,
} from '@/components/dashboard';
import { COLORS } from '@/constants/theme';

export default function HomeScreen() {
  const router = useRouter();
  const user = useAuth((s: any) => s.user);
  const { data: raw, isLoading, refetch } = useAppointments();
  const [searchText, setSearchText] = useState('');

  const rawAny = raw as any;
  const appointments: any[] = Array.isArray(raw) ? raw : (rawAny?.appointments ?? rawAny?.data ?? []);
  const upcomingApps = appointments
    .filter((a: any) => a.status !== 'cancelled' && a.status !== 'completed')
    .slice(0, 3);

  const fullName = user?.first_name
    ? `${user.first_name} ${user.last_name ?? ''}`.trim()
    : 'You';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} />}
      >
        {/* Header */}
        <View style={styles.section}>
          <DashboardHeader
            name={fullName}
            onAvatarPress={() => router.push('/(patient)/(tabs)/profile')}
            onBellPress={() => router.push('/(patient)/notifications')}
            // TODO: Replace with Favorite Doctors feature when backend endpoint exists
            onHeartPress={() => Alert.alert(
              'Coming Soon',
              "We're working on something special here — stay tuned!",
              [{ text: 'OK' }],
            )}
          />
        </View>

        {/* Search */}
        <View style={styles.section}>
          <SearchBar
            value={searchText}
            onChangeText={setSearchText}
            onAskAI={() => router.push('/ai-chat')}
          />
        </View>

        {/* Promo Banner */}
        <View style={styles.section}>
          <PromoBanner onPress={() => router.push('/find-doctor')} />
        </View>

        {/* Speciality Grid */}
        <View style={styles.section}>
          <SpecialityGrid
            onSeeAll={() => router.push('/find-doctor')}
            onSelect={(name: string) => router.push(`/find-doctor?spec=${name}`)}
          />
        </View>

        {/* Upcoming Appointments */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Upcoming Appointments</Text>
            <Pressable onPress={() => router.push('/appointments')}>
              <Text style={styles.seeAll}>See All</Text>
            </Pressable>
          </View>

          {upcomingApps.length === 0 ? (
            <View style={styles.emptyCard}>
              <Feather name="calendar" size={40} color={COLORS.textMuted} style={{ marginBottom: 10 }} />
              <Text style={styles.emptyText}>No upcoming appointments yet.</Text>
            </View>
          ) : (
            <View style={styles.cardStack}>
              {upcomingApps.map((app: any, idx: number) => (
                <AppointmentCard
                  key={app.id ?? idx}
                  doctorName={app.doctor_name || 'Dr. Consult'}
                  specialty={app.speciality || 'General Checkup'}
                  date={app.date || 'Today, 10:00 AM'}
                  onPress={() => router.push(`/appointment-detail?id=${app.id}`)}
                />
              ))}
            </View>
          )}
        </View>

        <View style={styles.navSpacer} />
      </ScrollView>

      <FloatingNav
        active="home"
        onTab={(tab: FloatingNavTab) => {
          if (tab === 'appointments') router.push('/appointments');
          else if (tab === 'find-doctor') router.push('/find-doctor');
          else if (tab === 'records') router.push('/records');
          else if (tab === 'profile') router.push('/(patient)/(tabs)/profile');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 20,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.blue,
  },
  cardStack: {
    gap: 10,
  },
  emptyCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 30,
    alignItems: 'center',
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: '#E8EDF5',
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: 14,
  },
  navSpacer: {
    height: 100,
  },
});
