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
import { FadeIn } from '@/shared/ui/animations';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuth } from '@/shared/auth/useAuth';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';
import { EmptyState, Skeleton } from '@/shared/ui';
import { useDoctorStats } from '@/features/doctor/hooks/useDoctorStats';
import { useDoctorAppointments } from '@/features/doctor/hooks/useDoctorAppointments';
import { StatCard } from '@/features/doctor/components/StatCard';
import { DoctorAppointmentCard } from '@/features/doctor/components/DoctorAppointmentCard';
import { DoctorAppointmentSkeleton } from '@/features/doctor/components/DoctorAppointmentSkeleton';
import { DoctorHomeHeader } from '@/features/doctor/components/DoctorHomeHeader';

function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

function StatSkeleton({ colors }: { colors: any }) {
  return (
    <View style={[skelStyles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={[skelStyles.bar, { backgroundColor: colors.doctor }]} />
      <View style={skelStyles.body}>
        <Skeleton width={40} height={40} borderRadius={12} />
        <Skeleton width="60%" height={28} borderRadius={6} style={{ marginTop: 6 }} />
        <Skeleton width="80%" height={12} borderRadius={4} style={{ marginTop: 4 }} />
      </View>
    </View>
  );
}

const skelStyles = StyleSheet.create({
  card: { flex: 1, flexDirection: 'row', borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  bar: { width: 4 },
  body: { flex: 1, padding: Spacing.lg, gap: 6 },
});

export default function DashboardScreen() {
  const { colors } = useTheme();
  const user = useAuth((s) => s.user);
  const firstName = user?.full_name?.split(' ')[0] ?? 'Doctor';

  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useDoctorStats();
  const {
    data: todayAppts,
    isLoading: apptLoading,
    isFetching,
    refetch: refetchAppts,
  } = useDoctorAppointments(undefined, todayISO());

  const onRefresh = useCallback(() => {
    refetchStats();
    refetchAppts();
  }, [refetchStats, refetchAppts]);

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !statsLoading && !apptLoading}
            onRefresh={onRefresh}
            tintColor={colors.doctor}
            colors={[colors.doctor]}
          />
        }
      >
        {/* Header */}
        <FadeIn style={styles.headerPad}>
          <DoctorHomeHeader name={firstName} avatarUrl={user?.avatar_url} />
        </FadeIn>

        {/* Stats section */}
        <FadeIn delay={100}>
          <View style={styles.sectionHeader}>
            <Text style={[Typography.h3, { color: colors.text }]}>Overview</Text>
            <Text style={[Typography.caption, { color: colors.textTertiary }]}>
              {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </Text>
          </View>
        </FadeIn>

        <FadeIn delay={150} style={styles.statsGrid}>
          <View style={styles.statsRow}>
            {statsLoading ? (
              <>
                <StatSkeleton colors={colors} />
                <StatSkeleton colors={colors} />
              </>
            ) : (
              <>
                <StatCard
                  title="Today's Appointments"
                  value={stats?.today_appointments ?? 0}
                  icon="calendar-outline"
                  color={colors.primary}
                  trend={stats?.today_appointments ? 'up' : 'neutral'}
                />
                <StatCard
                  title="Pending Review"
                  value={stats?.pending_appointments ?? 0}
                  icon="alert-circle-outline"
                  color="#F59E0B"
                  bgColor="#FEF3C7"
                  trend={stats?.pending_appointments ? 'up' : 'neutral'}
                />
              </>
            )}
          </View>
          <View style={styles.statsRow}>
            {statsLoading ? (
              <>
                <StatSkeleton colors={colors} />
                <StatSkeleton colors={colors} />
              </>
            ) : (
              <>
                <StatCard
                  title="Total Patients"
                  value={stats?.total_patients ?? 0}
                  icon="people-outline"
                  color={colors.success}
                  bgColor={colors.successLight}
                />
                <StatCard
                  title="Done This Week"
                  value={stats?.completed_this_week ?? 0}
                  icon="trending-up-outline"
                  color={colors.doctor}
                  bgColor={colors.doctorLight}
                />
              </>
            )}
          </View>
        </FadeIn>

        {/* Today's schedule section */}
        <FadeIn delay={250} style={[styles.sectionHeader, styles.scheduleHeader]}>
          <View>
            <Text style={[Typography.h3, { color: colors.text }]}>Today's Schedule</Text>
            <Text style={[Typography.caption, { color: colors.textTertiary }]}>{todayFormatted}</Text>
          </View>
          <TouchableOpacity
            style={[styles.viewAllBtn, { backgroundColor: colors.doctorLight }]}
            onPress={() => router.push('/(doctor)/(tabs)/schedule' as any)}
          >
            <Text style={[Typography.caption, { color: colors.doctor, fontFamily: 'Inter_600SemiBold' }]}>
              Full Schedule
            </Text>
            <Ionicons name="chevron-forward" size={12} color={colors.doctor} />
          </TouchableOpacity>
        </FadeIn>

        {apptLoading ? (
          <>
            <DoctorAppointmentSkeleton />
            <DoctorAppointmentSkeleton />
          </>
        ) : (todayAppts?.length ?? 0) > 0 ? (
          todayAppts!.map((appt, i) => (
            <FadeIn key={appt.id} delay={300 + i * 60} direction="up">
              <DoctorAppointmentCard appointment={appt} index={i} />
            </FadeIn>
          ))
        ) : (
          <EmptyState
            icon="😌"
            title="No appointments today"
            message="Your schedule is clear. Enjoy the free time!"
            style={styles.emptyState}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { paddingHorizontal: Spacing['2xl'], paddingBottom: Spacing['4xl'] },
  headerPad: { paddingTop: Spacing['2xl'] },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  scheduleHeader: { marginTop: Spacing.lg },
  statsGrid: { gap: Spacing.md, marginBottom: Spacing.lg },
  statsRow: { flexDirection: 'row', gap: Spacing.md },
  viewAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  emptyState: { paddingVertical: Spacing['3xl'], flex: 0 },
});
