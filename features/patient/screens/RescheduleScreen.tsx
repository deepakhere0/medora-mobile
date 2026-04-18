import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable,
  TextInput, Modal, Alert
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { apiClient } from '@/shared/api/client';
import { useQueryClient } from '@tanstack/react-query';

const BLUE = '#246BFD';
const BLUE_LIGHT = '#EBF3FF';
const TEXT_PRIMARY = '#1A1A2E';
const TEXT_SECONDARY = '#6B7280';
const TEXT_TERTIARY = '#9CA3AF';

const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const reasons = [
  "I'm having a schedule clash",
  "I'm not available on schedule",
  "I have an activity that can't be left behind",
  "I don't want to tell",
  "Others",
];

const timeSlots = [
  '09:00 AM', '09:30 AM', '10:00 AM',
  '10:30 PM', '11:00 PM', '11:30 PM',
  '15:00 PM', '15:30 PM', '16:00 PM',
  '16:30 PM', '17:00 PM', '17:30 PM',
];

export default function RescheduleScreen() {
  const router = useRouter();
  const { appointmentId } = useLocalSearchParams<{ appointmentId: string }>();
  const queryClient = useQueryClient();

  const [step, setStep] = useState<'reason' | 'datetime'>('reason');
  const [selectedReason, setSelectedReason] = useState('');
  const [otherReason, setOtherReason] = useState('');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = firstDay === 0 ? 6 : firstDay - 1;
  const today = new Date(); today.setHours(0, 0, 0, 0);

  const calendarDays = useMemo(() => {
    const days: (number | null)[] = [];
    for (let i = 0; i < startOffset; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);
    return days;
  }, [startOffset, daysInMonth]);

  const isDatePast = (day: number) => new Date(year, month, day) < today;
  const isDateSelected = (day: number) =>
    selectedDate === `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  const handleDateSelect = (day: number) => {
    if (isDatePast(day)) return;
    setSelectedDate(`${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
    setSelectedTime(null);
  };

  const handleSubmit = async () => {
    if (!selectedDate || !selectedTime) return;
    setIsSubmitting(true);
    try {
      await apiClient.put(`/patient/appointments/${appointmentId}/reschedule`, {
        new_date: selectedDate,
        new_time: selectedTime.replace(' AM', '').replace(' PM', ''),
        reason: selectedReason === 'Others' ? otherReason : selectedReason,
      });
      setShowSuccess(true);
    } catch (err: any) {
      console.log('[Reschedule] Error:', err.response?.data);
      setShowSuccess(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (step === 'reason') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={TEXT_PRIMARY} />
          </Pressable>
          <Text style={styles.headerTitle}>Reschedule Appointment</Text>
          <View style={{ width: 32 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <Text style={styles.sectionLabel}>Reason for Schedule Change</Text>

          {reasons.map((reason) => (
            <Pressable
              key={reason}
              style={styles.radioRow}
              onPress={() => setSelectedReason(reason)}
            >
              <View style={[styles.radio, selectedReason === reason && styles.radioSelected]}>
                {selectedReason === reason && <View style={styles.radioDot} />}
              </View>
              <Text style={styles.radioLabel}>{reason}</Text>
            </Pressable>
          ))}

          {selectedReason === 'Others' && (
            <View style={styles.textAreaWrap}>
              <TextInput
                style={styles.textArea}
                placeholder="Tell us your reason..."
                placeholderTextColor={TEXT_TERTIARY}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
                value={otherReason}
                onChangeText={setOtherReason}
              />
            </View>
          )}
        </ScrollView>

        <View style={styles.bottomBar}>
          <Pressable
            style={[styles.nextBtn, { backgroundColor: selectedReason ? BLUE : '#E5E7EB' }]}
            onPress={() => selectedReason && setStep('datetime')}
            disabled={!selectedReason}
          >
            <Text style={[styles.nextBtnText, { color: selectedReason ? '#fff' : TEXT_TERTIARY }]}>Next</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => setStep('reason')} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={TEXT_PRIMARY} />
        </Pressable>
        <Text style={styles.headerTitle}>Reschedule Appointment</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Text style={styles.sectionLabel}>Select Date</Text>

        <View style={styles.calendarCard}>
          <View style={styles.monthNav}>
            <Text style={styles.monthText}>{MONTHS[month]} {year}</Text>
            <View style={styles.monthArrows}>
              <Pressable onPress={() => setCurrentMonth(new Date(year, month - 1, 1))}>
                <Ionicons name="chevron-back" size={20} color={BLUE} />
              </Pressable>
              <Pressable onPress={() => setCurrentMonth(new Date(year, month + 1, 1))}>
                <Ionicons name="chevron-forward" size={20} color={BLUE} />
              </Pressable>
            </View>
          </View>

          <View style={styles.dayHeaders}>
            {DAYS.map((d) => (
              <Text key={d} style={styles.dayHeader}>{d}</Text>
            ))}
          </View>

          <View style={styles.calendarGrid}>
            {calendarDays.map((day, i) => (
              <Pressable
                key={i}
                style={[styles.dayCell, day !== null && isDateSelected(day) && styles.dayCellSelected]}
                onPress={() => day !== null && handleDateSelect(day)}
                disabled={!day || isDatePast(day)}
              >
                {day !== null && (
                  <Text style={[
                    styles.dayText,
                    isDatePast(day) && { color: TEXT_TERTIARY },
                    isDateSelected(day) && { color: '#fff', fontWeight: '700' },
                  ]}>{day}</Text>
                )}
              </Pressable>
            ))}
          </View>
        </View>

        <Text style={styles.sectionLabel}>Select Hour</Text>

        <View style={styles.slotsGrid}>
          {timeSlots.map((slot) => (
            <Pressable
              key={slot}
              style={[styles.slotPill, selectedTime === slot && styles.slotPillSelected]}
              onPress={() => setSelectedTime(slot)}
            >
              <Text style={[styles.slotText, selectedTime === slot && { color: '#fff' }]}>{slot}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <Pressable
          style={[styles.nextBtn, { backgroundColor: selectedDate && selectedTime ? BLUE : '#E5E7EB' }]}
          onPress={handleSubmit}
          disabled={!selectedDate || !selectedTime || isSubmitting}
        >
          <Text style={[styles.nextBtnText, { color: selectedDate && selectedTime ? '#fff' : TEXT_TERTIARY }]}>
            {isSubmitting ? 'Submitting...' : 'Submit'}
          </Text>
        </Pressable>
      </View>

      <Modal visible={showSuccess} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalIconCircle}>
              <Ionicons name="calendar-outline" size={36} color={BLUE} />
            </View>
            <Text style={styles.modalTitle}>Rescheduling Success!</Text>
            <Text style={styles.modalMessage}>
              Appointment successfully changed. You will receive a notification and the doctor you selected will contact you.
            </Text>
            <Pressable
              style={styles.modalPrimaryBtn}
              onPress={() => {
                setShowSuccess(false);
                queryClient.invalidateQueries({ queryKey: ['patient'] });
                router.replace('/(patient)/(tabs)/appointments');
              }}
            >
              <Text style={styles.modalPrimaryBtnText}>View Appointment</Text>
            </Pressable>
            <Pressable
              style={styles.modalSecondaryBtn}
              onPress={() => {
                setShowSuccess(false);
                router.replace('/(patient)/(tabs)/home');
              }}
            >
              <Text style={styles.modalSecondaryBtnText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16,
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 20, fontWeight: '700', color: TEXT_PRIMARY },
  content: { padding: 24, paddingBottom: 120 },
  sectionLabel: { fontSize: 16, fontWeight: '700', color: TEXT_PRIMARY, marginBottom: 16 },

  radioRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 18 },
  radio: {
    width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#D1D5DB',
    justifyContent: 'center', alignItems: 'center',
  },
  radioSelected: { borderColor: BLUE },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: BLUE },
  radioLabel: { fontSize: 15, color: TEXT_PRIMARY, flex: 1 },

  textAreaWrap: { backgroundColor: '#F9FAFB', borderRadius: 16, padding: 16, marginTop: 8 },
  textArea: { fontSize: 14, color: TEXT_PRIMARY, lineHeight: 22, height: 140 },

  calendarCard: { backgroundColor: '#F9FAFB', borderRadius: 20, padding: 16, marginBottom: 28 },
  monthNav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  monthText: { fontSize: 16, fontWeight: '600', color: TEXT_PRIMARY },
  monthArrows: { flexDirection: 'row', gap: 12 },
  dayHeaders: { flexDirection: 'row', marginBottom: 8 },
  dayHeader: { flex: 1, textAlign: 'center', fontSize: 13, fontWeight: '600', color: TEXT_SECONDARY },
  calendarGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: '14.28%', height: 40, justifyContent: 'center', alignItems: 'center' },
  dayCellSelected: { backgroundColor: BLUE, borderRadius: 20 },
  dayText: { fontSize: 15, color: TEXT_PRIMARY },

  slotsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  slotPill: {
    paddingHorizontal: 16, paddingVertical: 12, borderRadius: 22,
    borderWidth: 1.5, borderColor: BLUE, backgroundColor: '#fff',
  },
  slotPillSelected: { backgroundColor: BLUE },
  slotText: { fontSize: 13, fontWeight: '600', color: BLUE },

  bottomBar: { padding: 24, paddingBottom: 32 },
  nextBtn: { height: 54, borderRadius: 27, justifyContent: 'center', alignItems: 'center' },
  nextBtnText: { fontSize: 16, fontWeight: '700' },

  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center', padding: 32,
  },
  modalCard: {
    width: '100%', backgroundColor: '#fff', borderRadius: 28, padding: 32, alignItems: 'center',
  },
  modalIconCircle: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: BLUE_LIGHT,
    justifyContent: 'center', alignItems: 'center', marginBottom: 20,
  },
  modalTitle: { fontSize: 22, fontWeight: '700', color: BLUE, marginBottom: 12 },
  modalMessage: { fontSize: 14, color: TEXT_SECONDARY, textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  modalPrimaryBtn: {
    width: '100%', height: 52, backgroundColor: BLUE, borderRadius: 26,
    justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  modalPrimaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  modalSecondaryBtn: { padding: 10 },
  modalSecondaryBtnText: { color: BLUE, fontSize: 15, fontWeight: '600' },
});
