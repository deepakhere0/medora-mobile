import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useAuth } from '@/shared/auth/useAuth';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';
import { EmptyState, Skeleton } from '@/shared/ui';
import { FadeIn } from '@/shared/ui/animations';
import { useDoctorStats } from '@/features/doctor/hooks/useDoctorStats';
import { StatCard } from '@/features/doctor/components/StatCard';
import { DoctorAppointmentCard } from '@/features/doctor/components/DoctorAppointmentCard';
import { DoctorAppointmentSkeleton } from '@/features/doctor/components/DoctorAppointmentSkeleton';
import { DoctorHomeHeader } from '@/features/doctor/components/DoctorHomeHeader';
import {
  useDoctorAppointments,
  useUpdateAppointmentStatus,
} from '@/features/doctor/hooks/useDoctorAppointments';
import type { DoctorAppointment } from '@/features/doctor/types/doctor.types';
import AppointmentStatusBadge from '../../../src/components/AppointmentStatusBadge';
import { appointmentsApi } from '@/shared/api/appointments.api';
import { logError, logWarn } from '@/features/doctor/utils/logger';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

function todayFormatted(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'short', day: 'numeric', month: 'short',
  });
}

function getTypeLabel(type: string): string {
  if (type === 'video_call') return 'Video Call';
  if (type === 'messaging') return 'Messaging';
  return 'In Person';
}

// ─── Skeletons ────────────────────────────────────────────────────────────────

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

// ─── PendingAppointmentCard ───────────────────────────────────────────────────

interface PendingCardProps {
  appt: DoctorAppointment;
  onConfirm: () => void;
  onReject: () => void;
  actionLoading: 'confirm' | 'reject' | null;
  colors: any;
}

function PendingAppointmentCard({ appt, onConfirm, onReject, actionLoading, colors }: PendingCardProps) {
  const patientName = appt.patient_name ?? 'Patient';
  const date = appt.date || appt.appointment_date || '—';
  const time = appt.time_slot ?? '—';
  const typeLabel = getTypeLabel(appt.type ?? 'in_person');
  const isDisabled = actionLoading !== null;

  return (
    <View style={[pendingStyles.card, { backgroundColor: colors.surface, borderColor: '#FDE68A' }]}>
      {/* Top row */}
      <View style={pendingStyles.topRow}>
        <View style={[pendingStyles.avatar, { backgroundColor: '#FEF3C7' }]}>
          <Ionicons name="person" size={20} color="#B45309" />
        </View>
        <View style={pendingStyles.nameCol}>
          <Text style={[pendingStyles.patientName, { color: colors.text }]}>{patientName}</Text>
          <Text style={[pendingStyles.requested, { color: colors.textSecondary }]}>
            requested appointment
          </Text>
        </View>
        <AppointmentStatusBadge status="pending" size="sm" />
      </View>

      {/* Info row */}
      <View style={[pendingStyles.infoRow, { borderTopColor: colors.border }]}>
        <View style={pendingStyles.infoItem}>
          <Ionicons name="calendar-outline" size={13} color={colors.textSecondary} />
          <Text style={[pendingStyles.infoText, { color: colors.textSecondary }]}>{date}</Text>
        </View>
        <View style={pendingStyles.infoItem}>
          <Ionicons name="time-outline" size={13} color={colors.textSecondary} />
          <Text style={[pendingStyles.infoText, { color: colors.textSecondary }]}>{time}</Text>
        </View>
        <View style={pendingStyles.infoItem}>
          <Ionicons name="location-outline" size={13} color={colors.textSecondary} />
          <Text style={[pendingStyles.infoText, { color: colors.textSecondary }]}>{typeLabel}</Text>
        </View>
      </View>

      {/* Actions */}
      <View style={[pendingStyles.actions, { borderTopColor: colors.border }]}>
        <Pressable
          style={({ pressed }) => [
            pendingStyles.btn,
            pendingStyles.rejectBtn,
            { opacity: isDisabled || pressed ? 0.6 : 1 },
          ]}
          onPress={onReject}
          disabled={isDisabled}
        >
          {actionLoading === 'reject' ? (
            <ActivityIndicator size="small" color="#B91C1C" />
          ) : (
            <Text style={pendingStyles.rejectText}>Reject</Text>
          )}
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            pendingStyles.btn,
            pendingStyles.confirmBtn,
            { opacity: isDisabled || pressed ? 0.6 : 1 },
          ]}
          onPress={onConfirm}
          disabled={isDisabled}
        >
          {actionLoading === 'confirm' ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={pendingStyles.confirmText}>Confirm</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const pendingStyles = StyleSheet.create({
  card: {
    borderRadius: 16, borderWidth: 1.5, marginBottom: 12, overflow: 'hidden',
    shadowColor: '#B45309', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08,
    shadowRadius: 8, elevation: 2,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  nameCol: { flex: 1, gap: 2 },
  patientName: { fontSize: 14, fontWeight: '600' },
  requested: { fontSize: 12 },
  infoRow: { flexDirection: 'row', gap: 12, paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: 1 },
  infoItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  infoText: { fontSize: 12 },
  actions: { flexDirection: 'row', gap: 10, padding: 14, borderTopWidth: 1 },
  btn: {
    flex: 1, height: 40, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
  },
  rejectBtn: { borderWidth: 1.5, borderColor: '#FEE2E2', backgroundColor: 'transparent' },
  confirmBtn: { backgroundColor: '#2B7FFF' },
  rejectText: { fontSize: 14, fontWeight: '600', color: '#B91C1C' },
  confirmText: { fontSize: 14, fontWeight: '600', color: '#fff' },
});

// ─── Dashboard ────────────────────────────────────────────────────────────────

export default function DashboardScreen() {
  const { colors } = useTheme();
  const user = useAuth((s) => s.user);
  const firstName = user?.name?.split(' ')[0] ?? 'Doctor';
  const queryClient = useQueryClient();

  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useDoctorStats();

  // Single source of truth: all of today's appointments via the doctor dashboard API.
  // This uses React Query so cache is shared with ScheduleScreen.
  const today = todayISO();
  const {
    data: allTodayAppts = [],
    isLoading: apptLoading,
    refetch: refetchAppts,
    isFetching: apptFetching,
  } = useDoctorAppointments(undefined, today);

  // Per-appointment action lock: prevents double taps and concurrent mutations.
  const [actionLoadingMap, setActionLoadingMap] = useState<Record<string, 'confirm' | 'reject'>>({});

  const [unreadCount, setUnreadCount] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const [scheduleY, setScheduleY] = useState(0);

  // Fetch unread notification count (lightweight — not part of appointment cache)
  const fetchNotifCount = useCallback(async () => {
    try {
      const notif = await appointmentsApi.getUnreadNotificationCount();
      setUnreadCount(notif.count ?? 0);
    } catch {
      // Non-critical — silently ignore
    }
  }, []);

  useFocusEffect(useCallback(() => {
    fetchNotifCount();
  }, [fetchNotifCount]));

  const onRefresh = useCallback(() => {
    refetchStats();
    refetchAppts();
    fetchNotifCount();
  }, [refetchStats, refetchAppts, fetchNotifCount]);

  // ─── Mutation ────────────────────────────────────────────────────────────────

  const { mutate: updateStatus } = useUpdateAppointmentStatus();

  const handleConfirm = useCallback((appt: DoctorAppointment) => {
    const id = appt.id;

    if (appt.status === 'confirmed') return;
    if (actionLoadingMap[id]) return;

    setActionLoadingMap((prev) => ({ ...prev, [id]: 'confirm' }));

    updateStatus(
      { appointmentId: id, status: 'confirmed' },
      {
        onSuccess: () => {
          // Cache is already patched by onMutate (optimistic).
          // onSettled will invalidate to pull fresh data.
          // Show success only — no error here means the request succeeded.
          Alert.alert('✅ Confirmed', 'Appointment has been confirmed successfully.');
        },
        onError: (error: any) => {
          if (error?.response?.status >= 400) {
            logError('DashboardScreen:Confirm', error, { appointmentId: id });
            const detail =
              error?.response?.data?.detail ??
              error?.response?.data?.message ??
              error?.message ??
              'Failed to confirm appointment.';
            Alert.alert('Error', `${detail}\n\nAction failed. Retry?`, [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Retry', onPress: () => { setActionLoadingMap(prev => ({...prev, [id]: undefined as any})); handleConfirm(appt); } },
            ]);
          } else {
            logWarn('DashboardScreen:Confirm', 'Parsing error or non-400 failure', { msg: error?.message, appointmentId: id });
          }
        },
        onSettled: () => {
          setActionLoadingMap((prev) => {
            const next = { ...prev };
            delete next[id];
            return next;
          });
        },
      }
    );
  }, [actionLoadingMap, updateStatus]);

  const handleReject = useCallback((appt: DoctorAppointment) => {
    const id = appt.id;

    if (appt.status === 'rejected' || appt.status === 'cancelled') return;
    if (actionLoadingMap[id]) return;

    Alert.alert(
      'Reject Appointment',
      'Are you sure? The patient will be notified.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: () => {
            setActionLoadingMap((prev) => ({ ...prev, [id]: 'reject' }));

            updateStatus(
              { appointmentId: id, status: 'cancelled' },
              {
                onSuccess: () => {
                  Alert.alert('Rejected', 'Appointment has been rejected.');
                },
                onError: (error: any) => {
                  if (error?.response?.status >= 400) {
                    logError('DashboardScreen:Reject', error, { appointmentId: id });
                    const detail =
                      error?.response?.data?.detail ??
                      error?.response?.data?.message ??
                      error?.message ??
                      'Failed to reject appointment.';
                    Alert.alert('Error', `${detail}\n\nAction failed. Retry?`, [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Retry', onPress: () => { setActionLoadingMap(prev => ({...prev, [id]: undefined as any})); handleReject(appt); } },
                    ]);
                  } else {
                    logWarn('DashboardScreen:Reject', 'Parsing error or non-400 failure', { msg: error?.message, appointmentId: id });
                  }
                },
                onSettled: () => {
                  setActionLoadingMap((prev) => {
                    const next = { ...prev };
                    delete next[id];
                    return next;
                  });
                },
              }
            );
          },
        },
      ]
    );
  }, [actionLoadingMap, updateStatus]);

  // ─── Derived data ─────────────────────────────────────────────────────────

  // Pending: patient-booked appointments awaiting doctor confirmation
  const pendingAppointments = useMemo(() => {
    return (allTodayAppts ?? [])
      .filter((a) => {
        if (!a) return false;
        const normalizedStatus = a.status?.toLowerCase?.().trim();
        return normalizedStatus === 'pending';
      })
      .sort((a, b) => {
        // Sort by earliest date & time first
        const dateA = new Date(`${a.date || a.appointment_date}T${a.time_slot}`).getTime();
        const dateB = new Date(`${b.date || b.appointment_date}T${b.time_slot}`).getTime();
        return (isNaN(dateA) ? 0 : dateA) - (isNaN(dateB) ? 0 : dateB);
      });
  }, [allTodayAppts]);

  // Today's schedule: only confirmed or actively in-progress
  const scheduledToday = allTodayAppts.filter(
    (a) => {
      if (!a) return false;
      const status = a.status?.toLowerCase?.().trim();
      return status === 'confirmed' || status === 'in_progress';
    }
  );

  const loading = apptLoading;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={apptFetching && !loading}
            onRefresh={onRefresh}
            tintColor={colors.doctor}
            colors={[colors.doctor]}
          />
        }
      >
        {/* Header */}
        <FadeIn style={styles.headerPad}>
          <DoctorHomeHeader
            name={firstName}
            avatarUrl={user?.avatar_url}
            unreadCount={unreadCount}
            onBellPress={() => router.push('/(doctor)/notifications' as any)}
          />
        </FadeIn>

        {/* Overview */}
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
                {/* Today's Appointments — pressable, real count */}
                <Pressable
                  style={styles.statFlex}
                  onPress={() => scrollRef.current?.scrollTo({ y: scheduleY, animated: true })}
                >
                  <StatCard
                    title="Today's Appointments"
                    value={loading ? (stats?.today_appointments ?? 0) : allTodayAppts.length}
                    icon="calendar-outline"
                    color={colors.primary}
                    trend={allTodayAppts.length > 0 ? 'up' : 'neutral'}
                  />
                </Pressable>
                <StatCard
                  title="Online Consults"
                  value={stats?.today_online_consults ?? 0}
                  icon="videocam-outline"
                  color="#F59E0B"
                  bgColor="#FEF3C7"
                  trend="neutral"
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
                  title="Rating"
                  value={stats?.rating ? Number(stats.rating).toFixed(1) : '—'}
                  icon="star-outline"
                  color={colors.success}
                  bgColor={colors.successLight}
                />
                <StatCard
                  title="Reviews"
                  value={stats?.total_reviews ?? 0}
                  icon="chatbubble-outline"
                  color={colors.doctor}
                  bgColor={colors.doctorLight}
                />
              </>
            )}
          </View>
        </FadeIn>

        {/* New Bookings */}
        {pendingAppointments.length > 0 && (
          <FadeIn delay={200}>
            <View style={styles.sectionHeader}>
              <Text style={[Typography.h3, { color: colors.text }]}>New Bookings</Text>
              <View style={[styles.countPill, { backgroundColor: colors.primaryLight ?? '#E8F1FF' }]}>
                <Text style={[styles.countPillText, { color: colors.primary }]}>
                  {pendingAppointments.length} new
                </Text>
              </View>
            </View>
            {pendingAppointments.map((appt) => (
              <PendingAppointmentCard
                key={appt.id}
                appt={appt}
                colors={colors}
                actionLoading={actionLoadingMap[appt.id] ?? null}
                onConfirm={() => handleConfirm(appt)}
                onReject={() => handleReject(appt)}
              />
            ))}
          </FadeIn>
        )}

        {/* Today's Schedule */}
        <View onLayout={(e: any) => setScheduleY(e.nativeEvent.layout.y)}>
          <FadeIn
            delay={250}
            style={[styles.sectionHeader, styles.scheduleHeader]}
          >
            <View>
              <Text style={[Typography.h3, { color: colors.text }]}>Today's Schedule</Text>
              <Text style={[Typography.caption, { color: colors.textTertiary }]}>{todayFormatted()}</Text>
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
        </View>

        {loading ? (
          <>
            <DoctorAppointmentSkeleton />
            <DoctorAppointmentSkeleton />
          </>
        ) : scheduledToday.length > 0 ? (
          scheduledToday.map((appt, i) => (
            <FadeIn key={appt.id} delay={300 + i * 60} direction="up">
              <DoctorAppointmentCard appointment={appt as any} index={i} />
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
  statFlex: { flex: 1, minWidth: 0 },
  viewAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  countPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  countPillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: { paddingVertical: Spacing['3xl'], flex: 0 },
});
