import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';
import { EmptyState, Skeleton, Avatar } from '@/shared/ui';
import { useDoctorSchedule } from '@/features/doctor/hooks/useSchedule';
import { useDoctorAppointments } from '@/features/doctor/hooks/useDoctorAppointments';
import type { ScheduleSlot } from '@/features/doctor/types/doctor.types';

function toISO(date: Date): string {
  return date.toISOString().split('T')[0];
}

function getWeekDays(): Date[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });
}

function isSlotPast(date: string, timeSlot: string): boolean {
  const [timePart, period] = timeSlot.split(' ');
  const [hStr, mStr] = timePart.split(':');
  let hours = parseInt(hStr, 10);
  const minutes = parseInt(mStr ?? '0', 10);
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  const slotDate = new Date(`${date}T${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00`);
  return slotDate < new Date();
}

const WEEK_DAYS = getWeekDays();
const WEEK_START = toISO(WEEK_DAYS[0]);
const WEEK_END   = toISO(WEEK_DAYS[WEEK_DAYS.length - 1]);

function SlotSkeleton({ colors }: { colors: any }) {
  return (
    <View style={[slotSkelStyles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Skeleton width={4} height={40} borderRadius={2} />
      <Skeleton width={64} height={16} borderRadius={5} />
      <View style={slotSkelStyles.mid}>
        <Skeleton width="60%" height={16} borderRadius={5} />
      </View>
    </View>
  );
}

const slotSkelStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: Spacing.sm,
  },
  mid: { flex: 1 },
});

export default function ScheduleScreen() {
  const { colors } = useTheme();
  const [selectedDate, setSelectedDate] = useState<Date>(WEEK_DAYS[0]);
  const selectedISO = toISO(selectedDate);

  const { data: slots, isLoading, isError, refetch, isFetching } = useDoctorSchedule(WEEK_START, WEEK_END);
  const { data: appts } = useDoctorAppointments(undefined, selectedISO);

  const apptBySlot = useMemo(() => {
    const map = new Map<string, { patientName: string; patientAvatar?: string; id: string; type: string }>();
    appts?.forEach((a) => {
      map.set(a.time_slot, { patientName: a.patient_name, patientAvatar: a.patient_avatar, id: a.id, type: a.type });
    });
    return map;
  }, [appts]);

  const daySlots = useMemo(
    () =>
      (slots ?? [])
        .filter((s) => s.date === selectedISO)
        .sort((a, b) => a.time_slot.localeCompare(b.time_slot)),
    [slots, selectedISO]
  );

  const getSlotConfig = useCallback((slot: ScheduleSlot) => {
    const past = isSlotPast(slot.date, slot.time_slot);
    if (past) return {
      bg: colors.backgroundSecondary,
      border: colors.borderLight,
      accentColor: colors.textTertiary,
      label: 'Past',
      dashed: false,
    };
    if (!slot.is_available) return {
      bg: `${colors.primary}0D`,
      border: colors.primary,
      accentColor: colors.primary,
      label: 'Booked',
      dashed: false,
    };
    return {
      bg: `${colors.success}0D`,
      border: colors.success,
      accentColor: colors.success,
      label: 'Available',
      dashed: true,
    };
  }, [colors]);

  const onRefresh = useCallback(() => { refetch(); }, [refetch]);

  const bookedCount = daySlots.filter((s) => !s.is_available).length;
  const availableCount = daySlots.filter((s) => s.is_available && !isSlotPast(s.date, s.time_slot)).length;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isFetching && !isLoading} onRefresh={onRefresh} tintColor={colors.doctor} colors={[colors.doctor]} />
        }
      >
        {/* Title */}
        <View style={styles.titleRow}>
          <Text style={[Typography.h1, { color: colors.text }]}>Schedule</Text>
          <Text style={[Typography.bodySmall, { color: colors.textSecondary }]}>
            {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </Text>
        </View>

        {/* Week date selector */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.weekRow}
        >
          {WEEK_DAYS.map((day) => {
            const iso = toISO(day);
            const isSelected = iso === selectedISO;
            const isToday = iso === toISO(new Date());
            return (
              <TouchableOpacity
                key={iso}
                style={[
                  styles.dayChip,
                  { backgroundColor: isSelected ? colors.doctor : colors.surface, borderColor: isSelected ? colors.doctor : colors.border },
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
              { color: colors.success, label: 'Available' },
              { color: colors.primary, label: 'Booked'    },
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
              {bookedCount} booked · {availableCount} free
            </Text>
          )}
        </View>

        {/* Date label */}
        <Text style={[Typography.subtitle, { color: colors.text, marginBottom: Spacing.lg }]}>
          {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </Text>

        {/* Loading */}
        {isLoading && (
          <>
            <SlotSkeleton colors={colors} />
            <SlotSkeleton colors={colors} />
            <SlotSkeleton colors={colors} />
            <SlotSkeleton colors={colors} />
          </>
        )}

        {/* Error */}
        {isError && !isLoading && (
          <View style={[styles.errorBox, { backgroundColor: colors.errorLight, borderColor: colors.error }]}>
            <Ionicons name="alert-circle-outline" size={16} color={colors.error} />
            <Text style={[Typography.bodySmall, { color: colors.error, flex: 1 }]}>
              Couldn't load schedule
            </Text>
            <TouchableOpacity onPress={() => refetch()}>
              <Text style={[Typography.caption, { color: colors.error, fontFamily: 'Inter_600SemiBold' }]}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Empty */}
        {!isLoading && !isError && daySlots.length === 0 && (
          <EmptyState
            icon="🗓️"
            title="No slots configured"
            message="No schedule slots are set for this day."
            style={styles.emptyState}
          />
        )}

        {/* Slot rows */}
        {!isLoading && !isError && daySlots.map((slot) => {
          const cfg = getSlotConfig(slot);
          const bookedAppt = !slot.is_available ? apptBySlot.get(slot.time_slot) : null;
          const past = isSlotPast(slot.date, slot.time_slot);

          return (
            <TouchableOpacity
              key={slot.id}
              style={[
                styles.slotRow,
                {
                  backgroundColor: cfg.bg,
                  borderColor: cfg.border,
                  borderStyle: cfg.dashed ? 'dashed' : 'solid',
                  opacity: past ? 0.6 : 1,
                },
              ]}
              onPress={
                bookedAppt
                  ? () => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                      router.push(`/(doctor)/appointment/${bookedAppt.id}` as any);
                    }
                  : undefined
              }
              activeOpacity={bookedAppt ? 0.8 : 1}
            >
              {/* Left accent */}
              <View style={[styles.slotAccent, { backgroundColor: cfg.accentColor }]} />

              {/* Time */}
              <Text style={[Typography.label, { color: colors.text, width: 72 }]}>
                {slot.time_slot}
              </Text>

              {/* Content */}
              <View style={styles.slotContent}>
                {bookedAppt ? (
                  <View style={styles.bookedRow}>
                    <Avatar name={bookedAppt.patientName} uri={bookedAppt.patientAvatar} size="xs" />
                    <View>
                      <Text style={[Typography.label, { color: cfg.accentColor }]} numberOfLines={1}>
                        {bookedAppt.patientName}
                      </Text>
                      <View style={styles.typeRow}>
                        <Ionicons
                          name={bookedAppt.type === 'video_call' ? 'videocam-outline' : 'business-outline'}
                          size={11}
                          color={colors.textTertiary}
                        />
                        <Text style={[Typography.caption, { color: colors.textTertiary }]}>
                          {bookedAppt.type === 'video_call' ? 'Video' : 'In Person'}
                        </Text>
                      </View>
                    </View>
                  </View>
                ) : (
                  <Text style={[Typography.bodySmall, { color: cfg.accentColor, fontFamily: 'Inter_500Medium' }]}>
                    {cfg.label}
                  </Text>
                )}
              </View>

              {bookedAppt && (
                <Ionicons name="chevron-forward" size={16} color={cfg.accentColor} />
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { paddingHorizontal: Spacing['2xl'], paddingBottom: Spacing['4xl'] },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing['2xl'],
    paddingBottom: Spacing.lg,
  },
  weekRow: { gap: Spacing.sm, paddingBottom: Spacing.lg },
  dayChip: {
    width: 56,
    paddingVertical: Spacing.md,
    borderRadius: 14,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1.5,
  },
  todayDot: { width: 5, height: 5, borderRadius: 3 },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  legend: { flexDirection: 'row', gap: Spacing.lg },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: Spacing.lg,
  },
  slotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    borderRadius: 12,
    borderWidth: 1.5,
    marginBottom: Spacing.sm,
    overflow: 'hidden',
  },
  slotAccent: {
    width: 4,
    alignSelf: 'stretch',
  },
  slotContent: { flex: 1, paddingVertical: Spacing.md },
  bookedRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  typeRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 },
  emptyState: { paddingVertical: Spacing['3xl'], flex: 0 },
});
