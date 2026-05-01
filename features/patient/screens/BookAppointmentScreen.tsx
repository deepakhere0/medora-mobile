import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';
import { Avatar, Input, Button } from '@/shared/ui';
import { Skeleton } from '@/shared/ui';
import { useDoctor } from '@/features/patient/hooks/useDoctors';
import { useBookAppointment } from '@/features/patient/hooks/useAppointments';
import type { AppointmentType } from '@/features/patient/types/patient.types';

function getNext7Days(): { date: Date; label: string; dayName: string }[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return { date: d, label: d.getDate().toString(), dayName: d.toLocaleDateString('en-US', { weekday: 'short' }) };
  });
}

function toISODate(date: Date): string {
  return date.toISOString().split('T')[0];
}

const DAYS = getNext7Days();

export default function BookAppointmentScreen() {
  const { colors } = useTheme();
  const { doctorId } = useLocalSearchParams<{ doctorId: string }>();

  const { data: doctor, isLoading: doctorLoading, isError: doctorError } = useDoctor(doctorId ?? '');
  const { mutateAsync: bookAppointment, isPending: isBooking } = useBookAppointment();

  const [selectedDate, setSelectedDate] = useState<Date>(DAYS[0].date);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [apptType, setApptType] = useState<AppointmentType>('in_person');
  const [notes, setNotes] = useState('');

  const handleBook = useCallback(async () => {
    if (!selectedSlot) {
      Alert.alert('Select a time', 'Please choose an available time slot.');
      return;
    }
    if (!doctor) return;
    try {
      await bookAppointment({
        doctor_id: doctor.id,
        date: toISODate(selectedDate),
        time_slot: selectedSlot,
        type: apptType,
        notes: notes.trim() || undefined,
      });
      Alert.alert(
        'Appointment Booked!',
        `Your appointment with Dr. ${doctor.name} on ${toISODate(selectedDate)} at ${selectedSlot} is confirmed.`,
        [{ text: 'View Appointments', onPress: () => router.replace('/(patient)/(tabs)/appointments' as any) }]
      );
    } catch (e: any) {
      Alert.alert('Booking Failed', e?.response?.data?.detail ?? 'Could not book appointment. Please try again.');
    }
  }, [selectedSlot, selectedDate, apptType, notes, doctor, bookAppointment]);

  // Loading state
  if (doctorLoading) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.backRow}>
            <TouchableOpacity
              style={[styles.backBtn, { backgroundColor: colors.backgroundSecondary }]}
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={20} color={colors.text} />
            </TouchableOpacity>
          </View>
          <Skeleton width="50%" height={32} borderRadius={8} style={{ marginBottom: Spacing.lg }} />
          <View style={[styles.skeletonCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={{ flexDirection: 'row', gap: Spacing.md }}>
              <Skeleton.Circle size={56} />
              <View style={{ flex: 1, gap: 8 }}>
                <Skeleton width="60%" height={16} borderRadius={6} />
                <Skeleton width="40%" height={13} borderRadius={5} />
                <Skeleton width="55%" height={12} borderRadius={4} />
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Error state
  if (doctorError || !doctor) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.centerState}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
          <Text style={[Typography.h3, { color: colors.text, textAlign: 'center' }]}>
            Couldn't load doctor information
          </Text>
          <Button title="Go Back" variant="outline" size="md" onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Back + Title */}
        <View style={styles.backRow}>
          <TouchableOpacity
            style={[styles.backBtn, { backgroundColor: colors.backgroundSecondary }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
              router.back();
            }}
          >
            <Ionicons name="arrow-back" size={20} color={colors.text} />
          </TouchableOpacity>
          <Text style={[Typography.h2, { color: colors.text, flex: 1 }]}>Book Appointment</Text>
        </View>

        {/* Doctor summary card */}
        <View style={[styles.doctorCard, {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          shadowColor: colors.shadowMd.shadowColor,
          shadowOffset: colors.shadowMd.shadowOffset,
          shadowOpacity: colors.shadowMd.shadowOpacity,
          shadowRadius: colors.shadowMd.shadowRadius,
          elevation: colors.shadowMd.elevation,
        }]}>
          <View style={styles.doctorRow}>
            <Avatar name={doctor.name || 'Doctor'} uri={doctor.avatar_url || ''} size="lg" />
            <View style={styles.doctorInfo}>
              <Text style={[Typography.subtitle, { color: colors.text }]}>Dr. {doctor.name || 'Unknown'}</Text>
              <Text style={[Typography.bodySmall, { color: colors.primary, fontFamily: 'Inter_600SemiBold' }]}>
                {doctor.specialty}
              </Text>
              <View style={styles.hospitalRow}>
                <Ionicons name="business-outline" size={12} color={colors.textTertiary} />
                <Text style={[Typography.caption, { color: colors.textSecondary }]}>{doctor.hospital}</Text>
              </View>
            </View>
          </View>
          <View style={[styles.feeRow, { borderTopColor: colors.borderLight }]}>
            <Text style={[Typography.bodySmall, { color: colors.textSecondary }]}>Consultation Fee</Text>
            <Text style={[Typography.h3, { color: colors.secondary }]}>₹{doctor.consultation_fee}</Text>
          </View>
        </View>

        {/* Date picker */}
        <Text style={[Typography.h3, styles.sectionLabel, { color: colors.text }]}>Select Date</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.datePicker}
        >
          {DAYS.map(({ date, label, dayName }) => {
            const isSelected = toISODate(date) === toISODate(selectedDate);
            const isToday = toISODate(date) === toISODate(new Date());
            return (
              <TouchableOpacity
                key={label + dayName}
                style={[
                  styles.dateChip,
                  {
                    backgroundColor: isSelected ? colors.primary : colors.surface,
                    borderColor: isSelected ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setSelectedDate(date);
                  setSelectedSlot(null);
                }}
                activeOpacity={0.8}
              >
                <Text style={[Typography.caption, { color: isSelected ? 'rgba(255,255,255,0.85)' : colors.textTertiary, fontFamily: 'Inter_600SemiBold' }]}>
                  {dayName}
                </Text>
                <Text style={[Typography.h3, { color: isSelected ? '#fff' : colors.text }]}>{label}</Text>
                {isToday && (
                  <View style={[styles.todayDot, { backgroundColor: isSelected ? 'rgba(255,255,255,0.6)' : colors.primary }]} />
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Time slots */}
        <Text style={[Typography.h3, styles.sectionLabel, { color: colors.text }]}>Available Slots</Text>
        {!doctor.available_slots || doctor.available_slots.length === 0 ? (
          <Text style={[Typography.bodySmall, { color: colors.textSecondary, marginBottom: Spacing.lg }]}>
            No slots available.
          </Text>
        ) : (
          <View style={styles.slotGrid}>
            {doctor.available_slots.map((slot) => {
              const isSelected = selectedSlot === slot;
              return (
                <TouchableOpacity
                  key={slot}
                  style={[
                    styles.slotChip,
                    {
                      backgroundColor: isSelected ? colors.primaryLight : colors.surface,
                      borderColor: isSelected ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setSelectedSlot(isSelected ? null : slot);
                  }}
                  activeOpacity={0.8}
                >
                  <Ionicons name="time-outline" size={13} color={isSelected ? colors.primary : colors.textTertiary} />
                  <Text style={[
                    Typography.label,
                    { color: isSelected ? colors.primary : colors.textSecondary },
                    isSelected && { fontFamily: 'Inter_600SemiBold' },
                  ]}>
                    {slot}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Appointment type */}
        <Text style={[Typography.h3, styles.sectionLabel, { color: colors.text }]}>Appointment Type</Text>
        <View style={styles.typeToggle}>
          {(['in_person', 'video_call'] as AppointmentType[]).map((t) => {
            const isActive = apptType === t;
            return (
              <TouchableOpacity
                key={t}
                style={[
                  styles.typeOption,
                  {
                    backgroundColor: isActive ? colors.primaryLight : colors.surface,
                    borderColor: isActive ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setApptType(t);
                }}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={t === 'in_person' ? 'business-outline' : 'videocam-outline'}
                  size={22}
                  color={isActive ? colors.primary : colors.textTertiary}
                />
                <Text style={[
                  Typography.label,
                  { color: isActive ? colors.primary : colors.textSecondary },
                  isActive && { fontFamily: 'Inter_600SemiBold' },
                ]}>
                  {t === 'in_person' ? 'In Person' : 'Video Call'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Notes */}
        <Text style={[Typography.h3, styles.sectionLabel, { color: colors.text }]}>Notes (optional)</Text>
        <Input
          label="Describe your symptoms..."
          value={notes}
          onChangeText={setNotes}
          multiline
        />

        {/* Summary strip */}
        <View style={[styles.summaryStrip, { backgroundColor: colors.backgroundSecondary, borderColor: colors.borderLight }]}>
          <View style={styles.summaryCol}>
            <Text style={[Typography.caption, { color: colors.textTertiary, fontFamily: 'Inter_600SemiBold', textTransform: 'uppercase', letterSpacing: 0.5 }]}>
              Date & Time
            </Text>
            <Text style={[Typography.bodySmall, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
              {toISODate(selectedDate)}{selectedSlot ? ` · ${selectedSlot}` : ' · Select a slot'}
            </Text>
          </View>
          <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryCol}>
            <Text style={[Typography.caption, { color: colors.textTertiary, fontFamily: 'Inter_600SemiBold', textTransform: 'uppercase', letterSpacing: 0.5 }]}>
              Total Fee
            </Text>
            <Text style={[Typography.subtitle, { color: colors.secondary }]}>₹{doctor.consultation_fee}</Text>
          </View>
        </View>

        {/* Confirm button */}
        <LinearGradient
          colors={selectedSlot ? [colors.primary, colors.primaryDark] : [colors.border, colors.border]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.confirmGradient}
        >
          <TouchableOpacity
            style={styles.confirmBtn}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
              handleBook();
            }}
            disabled={!selectedSlot || isBooking}
            activeOpacity={0.9}
          >
            {isBooking ? (
              <Text style={[Typography.button, { color: '#fff' }]}>Booking...</Text>
            ) : (
              <>
                <Ionicons name="checkmark-circle-outline" size={20} color={selectedSlot ? '#fff' : colors.textTertiary} />
                <Text style={[Typography.button, { color: selectedSlot ? '#fff' : colors.textTertiary }]}>
                  Confirm Booking
                </Text>
              </>
            )}
          </TouchableOpacity>
        </LinearGradient>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { paddingHorizontal: Spacing['2xl'], paddingBottom: Spacing['5xl'] },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingTop: Spacing.lg, paddingBottom: Spacing.lg },
  backBtn: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  centerState: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.lg, padding: Spacing['2xl'] },
  skeletonCard: { borderRadius: 16, borderWidth: 1, padding: Spacing.lg },

  // Doctor card
  doctorCard: { borderRadius: 16, borderWidth: 1, marginBottom: Spacing['2xl'], overflow: 'hidden' },
  doctorRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg, gap: Spacing.md },
  doctorInfo: { flex: 1, gap: 4 },
  hospitalRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  feeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, borderTopWidth: 1 },

  sectionLabel: { marginTop: Spacing.lg, marginBottom: Spacing.md },

  // Date picker
  datePicker: { gap: Spacing.sm, paddingBottom: Spacing.md },
  dateChip: {
    width: 64,
    paddingVertical: Spacing.md,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    gap: 4,
  },
  todayDot: { width: 5, height: 5, borderRadius: 3 },

  // Slot grid
  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.md },
  slotChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 11,
    borderWidth: 1.5,
  },

  // Type toggle
  typeToggle: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.lg },
  typeOption: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: Spacing.lg,
    borderRadius: 14,
    borderWidth: 1.5,
  },

  // Summary + confirm
  summaryStrip: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1,
    padding: Spacing.lg,
    marginTop: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  summaryCol: { flex: 1, gap: 4 },
  summaryDivider: { width: 1, marginHorizontal: Spacing.lg },
  confirmGradient: { borderRadius: 16, marginBottom: Spacing.lg },
  confirmBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: 18,
  },
});
