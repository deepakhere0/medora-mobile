import React, { memo, useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  RefreshControl,
  ListRenderItemInfo,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';
import { EmptyState, Skeleton, Avatar } from '@/shared/ui';
import { useDoctorAppointments } from '@/features/doctor/hooks/useDoctorAppointments';
import {
  toLocalISO,
  formatTime,
  isAppointmentPast,
  toLocalDate,
  SCHEDULE_ACTIVE_STATUSES,
  STATUS_LABEL,
} from '@/features/doctor/utils/appointmentUtils';
import type { DoctorAppointment } from '@/features/doctor/types/doctor.types';

// ─── Week strip helpers ───────────────────────────────────────────────────────

function getWeekDays(): Date[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });
}

// Compute once at module load — stable across renders
const WEEK_DAYS = getWeekDays();

// ─── Skeleton ──────────────────────────────────────────────────────────────────

function SlotSkeleton({ colors }: { colors: any }) {
  return (
    <View style={[skelStyles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Skeleton width={4} height={52} borderRadius={2} />
      <View style={skelStyles.body}>
        <Skeleton width="35%" height={13} borderRadius={5} />
        <Skeleton width="60%" height={16} borderRadius={5} style={{ marginTop: 5 }} />
        <Skeleton width="40%" height={11} borderRadius={4} style={{ marginTop: 4 }} />
      </View>
    </View>
  );
}
const skelStyles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    padding: Spacing.lg, borderRadius: 14, borderWidth: 1, marginBottom: Spacing.sm,
  },
  body: { flex: 1, gap: 0 },
});

// ─── Appointment row — memo'd to prevent FlatList re-renders ─────────────────

interface ApptRowProps {
  appt: DoctorAppointment;
  colors: any;
  selectedISO: string;
}

const AppointmentRow = memo(function AppointmentRow({ appt, colors, selectedISO }: ApptRowProps) {
  const dateISO = (appt.date || appt.appointment_date || selectedISO) as string;
  const past = isAppointmentPast(dateISO, appt.time_slot);
  const isInProgress = appt.status === 'in_progress';

  // Color semantics: in_progress = warning, confirmed = primary, past = muted
  const accentColor = past
    ? colors.textTertiary
    : isInProgress
    ? colors.warning ?? '#F59E0B'
    : colors.primary;

  const typeIcon: React.ComponentProps<typeof Ionicons>['name'] =
    appt.type === 'video_call' ? 'videocam-outline' : 'business-outline';

  const handlePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    // Navigate to appointment detail first; doctor can then go to patient
    router.push(`/(doctor)/appointment/${appt.id}` as any);
  }, [appt.id]);

  const handlePatientPress = useCallback(() => {
    if (!appt.patient_id) return;
    Haptics.selectionAsync().catch(() => {});
    router.push(`/(doctor)/patient/${appt.patient_id}` as any);
  }, [appt.patient_id]);

  return (
    <TouchableOpacity
      style={[
        styles.apptRow,
        {
          backgroundColor: past ? colors.backgroundSecondary : `${accentColor}0D`,
          borderColor: past ? colors.borderLight : accentColor,
          opacity: past ? 0.65 : 1,
        },
      ]}
      onPress={handlePress}
      activeOpacity={0.8}
    >
      {/* Left accent bar */}
      <View style={[styles.accentBar, { backgroundColor: accentColor }]} />

      {/* Time */}
      <Text style={[Typography.label, { color: colors.text, width: 72 }]}>
        {formatTime(appt.time_slot)}
      </Text>

      {/* Patient info */}
      <View style={styles.apptBody}>
        <View style={styles.apptNameRow}>
          <TouchableOpacity onPress={handlePatientPress} activeOpacity={0.75}>
            <Avatar name={appt.patient_name} uri={appt.patient_avatar} size="xs" />
          </TouchableOpacity>
          <View style={{ flex: 1, minWidth: 0 }}>
            <TouchableOpacity onPress={handlePatientPress} activeOpacity={0.75}>
              <Text style={[Typography.label, { color: accentColor }]} numberOfLines={1}>
                {appt.patient_name}
              </Text>
            </TouchableOpacity>
            <View style={styles.apptMeta}>
              <Ionicons name={typeIcon} size={11} color={colors.textTertiary} />
              <Text style={[Typography.caption, { color: colors.textTertiary }]}>
                {appt.type === 'video_call' ? 'Video' : 'In Person'}
              </Text>
              <View style={[styles.statusDot, { backgroundColor: accentColor }]} />
              <Text style={[Typography.caption, { color: accentColor, fontFamily: 'Inter_600SemiBold' }]}>
                {past ? 'Past' : STATUS_LABEL[appt.status] ?? appt.status}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <Ionicons name="chevron-forward" size={15} color={accentColor} />
    </TouchableOpacity>
  );
});

// ─── Main screen ──────────────────────────────────────────────────────────────

export default function ScheduleScreen() {
  const { colors } = useTheme();
  const [selectedDate, setSelectedDate] = useState<Date>(WEEK_DAYS[0]);
  const selectedISO = toLocalISO(selectedDate);

  const {
    data: allAppts,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useDoctorAppointments(undefined, selectedISO);

  /**
   * ISSUE 1 FIX: strict lifecycle filter.
   * Only show confirmed (and in_progress) appointments in the schedule view.
   * "scheduled" is a creation-time status — once the doctor confirms, it becomes "confirmed".
   * Pending stays in the dashboard "New Bookings" section.
   */
  const dayAppointments = useMemo<DoctorAppointment[]>(() => {
    const ACTIVE_STATUSES = ['confirmed', 'in_progress'];
    const selectedDateLocal = toLocalDate(selectedDate);
    
    const filtered = (allAppts ?? [])
      .filter((a) => {
        const d = (a.date || a.appointment_date || '') as string;
        if (!a || !d) return false;

        const normalizedStatus = a.status?.toLowerCase?.().trim();
        const apptLocal = toLocalDate(d);

        console.log("SCHEDULE DEBUG:", {
          rawStatus: a.status,
          normalizedStatus,
          appointmentDate: d,
          selectedDate: selectedDateLocal
        });

        return apptLocal === selectedDateLocal && ACTIVE_STATUSES.includes(normalizedStatus as any);
      })
      .sort((a, b) => (a.time_slot < b.time_slot ? -1 : 1));
      
    return filtered;
  }, [allAppts, selectedDate]);

  const confirmedCount = dayAppointments.filter((a) => a.status === 'confirmed').length;
  const inProgressCount = dayAppointments.filter((a) => a.status === 'in_progress').length;

  const onRefresh = useCallback(() => { refetch(); }, [refetch]);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<DoctorAppointment>) => (
      <AppointmentRow appt={item} colors={colors} selectedISO={selectedISO} />
    ),
    [colors, selectedISO]
  );

  const keyExtractor = useCallback((item: DoctorAppointment) => item.id.toString(), []);

  const ListHeader = useMemo(() => (
    <>
      {/* Title */}
      <View style={styles.titleRow}>
        <Text style={[Typography.h1, { color: colors.text }]}>Schedule</Text>
        <Text style={[Typography.bodySmall, { color: colors.textSecondary }]}>
          {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </Text>
      </View>

      {/* Week strip */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.weekRow}
      >
        {WEEK_DAYS.map((day) => {
          const iso = toLocalISO(day);
          const isSelected = iso === selectedISO;
          const isToday = iso === toLocalISO(new Date());
          return (
            <TouchableOpacity
              key={iso}
              style={[
                styles.dayChip,
                {
                  backgroundColor: isSelected ? colors.doctor : colors.surface,
                  borderColor: isSelected ? colors.doctor : colors.border,
                },
              ]}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setSelectedDate(day);
              }}
              activeOpacity={0.8}
            >
              <Text style={[
                Typography.caption,
                { color: isSelected ? 'rgba(255,255,255,0.85)' : colors.textTertiary, fontFamily: 'Inter_600SemiBold' },
              ]}>
                {day.toLocaleDateString('en-US', { weekday: 'short' })}
              </Text>
              <Text style={[Typography.h3, { color: isSelected ? '#fff' : colors.text }]}>
                {day.getDate()}
              </Text>
              {isToday && (
                <View style={[styles.todayDot, {
                  backgroundColor: isSelected ? 'rgba(255,255,255,0.6)' : colors.doctor,
                }]} />
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Legend + counts */}
      <View style={styles.legendRow}>
        <View style={styles.legend}>
          {[
            { color: colors.primary, label: 'Confirmed' },
            { color: colors.warning ?? '#F59E0B', label: 'In Progress' },
            { color: colors.textTertiary, label: 'Past' },
          ].map(({ color, label }) => (
            <View key={label} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: color }]} />
              <Text style={[Typography.caption, { color: colors.textSecondary }]}>{label}</Text>
            </View>
          ))}
        </View>
        {!isLoading && (
          <Text style={[Typography.caption, { color: colors.textTertiary }]}>
            {confirmedCount} confirmed{inProgressCount > 0 ? ` · ${inProgressCount} active` : ''}
          </Text>
        )}
      </View>

      {/* Date label */}
      <Text style={[Typography.subtitle, { color: colors.text, marginBottom: Spacing.lg }]}>
        {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
      </Text>

      {/* Loading skeletons */}
      {isLoading && (
        <>
          <SlotSkeleton colors={colors} />
          <SlotSkeleton colors={colors} />
          <SlotSkeleton colors={colors} />
        </>
      )}

      {/* Error */}
      {isError && !isLoading && (
        <View style={[styles.errorBox, { backgroundColor: `${colors.error}10`, borderColor: colors.error }]}>
          <Ionicons name="alert-circle-outline" size={16} color={colors.error} />
          <Text style={[Typography.bodySmall, { color: colors.error, flex: 1 }]}>
            Couldn't load schedule
          </Text>
          <TouchableOpacity onPress={() => refetch()}>
            <Text style={[Typography.caption, { color: colors.error, fontFamily: 'Inter_600SemiBold' }]}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}
    </>
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [colors, selectedISO, selectedDate, isLoading, isError, confirmedCount, inProgressCount, refetch]);

  const ListEmpty = useMemo(() => {
    if (isLoading || isError) return null;
    return (
      <EmptyState
        icon="🗓️"
        title="No confirmed appointments"
        message="No confirmed appointments for this day. Pending appointments are shown in the Dashboard."
        style={styles.emptyState}
      />
    );
  }, [isLoading, isError]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <FlatList
        data={!isLoading && !isError ? dayAppointments : []}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={ListEmpty}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={onRefresh}
            tintColor={colors.doctor}
            colors={[colors.doctor]}
          />
        }
        // Performance: fixed-height items avoid measurement
        removeClippedSubviews
        maxToRenderPerBatch={10}
        windowSize={5}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:     { flex: 1 },
  content:  { paddingHorizontal: Spacing['2xl'], paddingBottom: Spacing['4xl'] },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing['2xl'],
    paddingBottom: Spacing.lg,
  },
  weekRow:  { gap: Spacing.sm, paddingBottom: Spacing.lg },
  dayChip:  {
    width: 56,
    paddingVertical: Spacing.md,
    borderRadius: 14,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1.5,
  },
  todayDot:   { width: 5, height: 5, borderRadius: 3 },
  legendRow:  {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  legend:     { flexDirection: 'row', gap: Spacing.lg },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot:  { width: 8, height: 8, borderRadius: 4 },
  errorBox:   {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: Spacing.lg,
  },
  apptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    borderRadius: 14,
    borderWidth: 1.5,
    marginBottom: Spacing.sm,
    overflow: 'hidden',
    paddingRight: Spacing.md,
  },
  accentBar:    { width: 4, alignSelf: 'stretch' },
  apptBody:     { flex: 1, paddingVertical: Spacing.md },
  apptNameRow:  { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  apptMeta:     { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  statusDot:    { width: 4, height: 4, borderRadius: 2, marginHorizontal: 2 },
  emptyState:   { paddingVertical: Spacing['3xl'], flex: 0 },
});
