import React, { useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/shared/auth/useAuth';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';
import { EmptyState } from '@/shared/ui';
import { FadeIn } from '@/shared/ui/animations';
import { useAppointments } from '@/features/patient/hooks/useAppointments';
import { AppointmentCard } from '@/features/patient/components/AppointmentCard';
import { AppointmentCardSkeleton } from '@/features/patient/components/AppointmentCardSkeleton';
import { QuickActionGrid } from '@/features/patient/components/QuickActionGrid';
import { HomeHeader } from '@/features/patient/components/HomeHeader';
import type { Appointment } from '@/features/patient/types/patient.types';

function getNextAppointment(appointments: Appointment[]): Appointment | undefined {
  const today = new Date().toISOString().split('T')[0];
  return appointments
    .filter((a) => (a.status === 'confirmed' || a.status === 'pending') && a.date >= today)
    .sort((a, b) => {
      const dd = a.date.localeCompare(b.date);
      return dd !== 0 ? dd : a.time_slot.localeCompare(b.time_slot);
    })[0];
}

function NextAppointmentCard({ appointment, colors }: { appointment: Appointment; colors: any }) {
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => router.push(`/(patient)/appointment/${appointment.id}` as any)}
      style={styles.bannerWrapper}
    >
      <LinearGradient
        colors={[colors.primary, colors.primaryDark]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.banner}
      >
        {/* Label */}
        <View style={styles.bannerLabelRow}>
          <View style={[styles.bannerLiveDot, { backgroundColor: 'rgba(255,255,255,0.6)' }]} />
          <Text style={[Typography.caption, { color: 'rgba(255,255,255,0.8)', fontFamily: 'Inter_600SemiBold', letterSpacing: 0.8 }]}>
            NEXT APPOINTMENT
          </Text>
        </View>

        <View style={styles.bannerMain}>
          <View style={styles.bannerLeft}>
            <Text style={[Typography.h3, { color: '#fff' }]} numberOfLines={1}>
              Dr. {appointment.doctor_name}
            </Text>
            <Text style={[Typography.bodySmall, { color: 'rgba(255,255,255,0.85)' }]}>
              {appointment.doctor_specialty}
            </Text>
            <View style={styles.bannerTypeRow}>
              <Ionicons
                name={appointment.type === 'video_call' ? 'videocam-outline' : 'medical-outline'}
                size={13}
                color="rgba(255,255,255,0.8)"
              />
              <Text style={[Typography.caption, { color: 'rgba(255,255,255,0.8)' }]}>
                {appointment.type === 'video_call' ? 'Video Call' : 'In Person'}
              </Text>
            </View>
          </View>

          <View style={styles.bannerRight}>
            <Text style={[Typography.h2, { color: '#fff' }]}>
              {new Date(appointment.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </Text>
            <Text style={[Typography.bodySmall, { color: 'rgba(255,255,255,0.85)' }]}>
              {appointment.time_slot}
            </Text>
            <View style={styles.statusChip}>
              <Ionicons
                name={appointment.status === 'confirmed' ? 'checkmark-circle' : 'time'}
                size={11}
                color="#fff"
              />
              <Text style={[Typography.caption, { color: '#fff', fontFamily: 'Inter_600SemiBold' }]}>
                {appointment.status === 'confirmed' ? 'Confirmed' : 'Pending'}
              </Text>
            </View>
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const { colors } = useTheme();
  const user = useAuth((s) => s.user);
  const { data: appointments, isLoading, isError, refetch, isFetching } = useAppointments();

  const onRefresh = useCallback(() => { refetch(); }, [refetch]);

  const nextAppointment = appointments ? getNextAppointment(appointments) : undefined;
  const recent = appointments ? appointments.slice(0, 3) : [];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {/* Header */}
        <FadeIn style={styles.headerPad}>
          <HomeHeader name={user?.full_name ?? 'there'} avatarUrl={user?.avatar_url} />
        </FadeIn>

        {/* Next Appointment Banner */}
        {!isLoading && !isError && nextAppointment && (
          <FadeIn delay={200} direction="up">
            <NextAppointmentCard appointment={nextAppointment} colors={colors} />
          </FadeIn>
        )}

        {/* Quick Actions */}
        <FadeIn delay={100} style={styles.section}>
          <Text style={[Typography.h3, styles.sectionTitle, { color: colors.text }]}>
            Quick Actions
          </Text>
          <QuickActionGrid />
        </FadeIn>

        {/* Recent Appointments */}
        <View style={styles.section}>
          <FadeIn delay={300}>
            <View style={styles.sectionHeader}>
              <Text style={[Typography.h3, { color: colors.text }]}>Recent Appointments</Text>
              <TouchableOpacity onPress={() => router.push('/(patient)/(tabs)/appointments' as any)}>
                <Text style={[Typography.label, { color: colors.primary }]}>See All →</Text>
              </TouchableOpacity>
            </View>
          </FadeIn>

          {isLoading ? (
            <>
              <AppointmentCardSkeleton />
              <AppointmentCardSkeleton />
            </>
          ) : isError ? (
            <View style={[styles.errorRow, { backgroundColor: colors.errorLight, borderColor: colors.error }]}>
              <Ionicons name="alert-circle-outline" size={16} color={colors.error} />
              <Text style={[Typography.bodySmall, { color: colors.error, flex: 1 }]}>
                Couldn't load appointments
              </Text>
              <TouchableOpacity onPress={() => refetch()}>
                <Text style={[Typography.caption, { color: colors.error, fontFamily: 'Inter_600SemiBold' }]}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : recent.length > 0 ? (
            recent.map((appt, i) => (
              <FadeIn key={appt.id} delay={360 + i * 60} direction="up">
                <AppointmentCard appointment={appt} />
              </FadeIn>
            ))
          ) : (
            <EmptyState
              icon="📅"
              title="No appointments yet"
              message="Book your first appointment with a doctor."
              actionLabel="Book Now"
              onAction={() => router.push('/(patient)/find-doctor' as any)}
              style={styles.emptyState}
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flex: 1 },
  content: { paddingHorizontal: Spacing['2xl'], paddingBottom: Spacing['4xl'] },
  headerPad: { paddingTop: Spacing['2xl'] },
  bannerWrapper: { marginBottom: Spacing['2xl'] },
  banner: {
    borderRadius: 20,
    padding: Spacing['2xl'],
    shadowColor: '#0066FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
    gap: Spacing.md,
  },
  bannerLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  bannerLiveDot: { width: 6, height: 6, borderRadius: 3 },
  bannerMain: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  bannerLeft: { flex: 1, gap: 4, marginRight: Spacing.lg },
  bannerTypeRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  bannerRight: { alignItems: 'flex-end', gap: 4 },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginTop: 4,
  },
  section: { marginBottom: Spacing['2xl'] },
  sectionTitle: { marginBottom: Spacing.lg },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: 12,
    borderWidth: 1,
  },
  emptyState: { paddingVertical: Spacing['3xl'], flex: 0 },
});
