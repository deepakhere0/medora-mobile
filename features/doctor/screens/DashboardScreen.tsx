import React, { useCallback, useRef, useState } from 'react';
import {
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
import { appointmentsApi } from '@/shared/api/appointments.api';
import type { Appointment } from '@/shared/api/appointments.api';
import AppointmentStatusBadge from '../../../src/components/AppointmentStatusBadge';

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
  appt: Appointment;
  onConfirm: () => void;
  onReject: () => void;
  colors: any;
}

function PendingAppointmentCard({ appt, onConfirm, onReject, colors }: PendingCardProps) {
  const patientName = (appt.patient_name as string) ?? 'Patient';
  const date = appt.appointment_date ?? '—';
  const time = appt.start_time ?? '—';
  const typeLabel = getTypeLabel((appt.appointment_type as string) ?? 'in_person');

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
          style={({ pressed }) => [pendingStyles.btn, pendingStyles.rejectBtn, { opacity: pressed ? 0.7 : 1 }]}
          onPress={onReject}
        >
          <Text style={pendingStyles.rejectText}>Reject</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [pendingStyles.btn, pendingStyles.confirmBtn, { opacity: pressed ? 0.7 : 1 }]}
          onPress={onConfirm}
        >
          <Text style={pendingStyles.confirmText}>Confirm</Text>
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

  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useDoctorStats();

  const [pendingAppointments, setPendingAppointments] = useState<Appointment[]>([]);
  const [todayAppointments, setTodayAppointments] = useState<Appointment[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const scrollRef = useRef<ScrollView>(null);
  const [scheduleY, setScheduleY] = useState(0);

  const fetchData = useCallback(async () => {
    try {
      const [pending, today, notif] = await Promise.all([
        appointmentsApi.getPendingAppointments(),
        appointmentsApi.getTodayAppointments(),
        appointmentsApi.getUnreadNotificationCount(),
      ]);
      setPendingAppointments(Array.isArray(pending) ? pending : []);
      setTodayAppointments(Array.isArray(today) ? today : []);
      setUnreadCount(notif.count ?? 0);
    } catch (e) {
      console.error('[Dashboard] fetchData error:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { fetchData(); }, [fetchData]));

  const onRefresh = useCallback(() => {
    refetchStats();
    fetchData();
  }, [refetchStats, fetchData]);

  const handleConfirm = async (id: string) => {
    try {
      await appointmentsApi.confirmAppointment(id);
      setPendingAppointments((prev) => prev.filter((a) => a.id !== id));
      const today = await appointmentsApi.getTodayAppointments();
      setTodayAppointments(Array.isArray(today) ? today : []);
    } catch (e) {
      console.error('[Dashboard] confirmAppointment error:', e);
      Alert.alert('Error', 'Failed to confirm appointment. Please try again.');
    }
  };

  const handleReject = (id: string) => {
    Alert.alert(
      'Reject Appointment',
      'Are you sure? The patient will be notified.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            try {
              await appointmentsApi.rejectAppointment(id);
              setPendingAppointments((prev) => prev.filter((a) => a.id !== id));
            } catch (e) {
              console.error('[Dashboard] rejectAppointment error:', e);
              Alert.alert('Error', 'Failed to reject appointment. Please try again.');
            }
          },
        },
      ]
    );
  };

  // Exclude pending from Today's Schedule — they live in New Bookings
  const scheduledToday = todayAppointments.filter(
    (a) => (a.status as string)?.toLowerCase() !== 'pending'
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading && !statsLoading}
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
                    value={loading ? (stats?.today_appointments ?? 0) : todayAppointments.length}
                    icon="calendar-outline"
                    color={colors.primary}
                    trend={todayAppointments.length > 0 ? 'up' : 'neutral'}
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
                onConfirm={() => handleConfirm(appt.id)}
                onReject={() => handleReject(appt.id)}
              />
            ))}
          </FadeIn>
        )}

        {/* Today's Schedule */}
        <FadeIn
          delay={250}
          style={[styles.sectionHeader, styles.scheduleHeader]}
          onLayout={(e: any) => setScheduleY(e.nativeEvent.layout.y)}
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
