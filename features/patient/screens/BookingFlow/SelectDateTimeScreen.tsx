import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { useDoctor } from '@/features/patient/hooks/useDoctors';
import { apiClient } from '@/shared/api/client';

const DAYS   = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function toDateStr(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export default function SelectDateTimeScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const rawParams = useLocalSearchParams();
  // Read from path segment OR query-string fallback
  const doctorId: string = (rawParams.doctorId as string) || (rawParams.id as string) || '';

  useEffect(() => {
    console.log('[BookingDate] All params:', JSON.stringify(rawParams));
    console.log('[BookingDate] Resolved doctorId:', doctorId);
    if (!doctorId || doctorId === 'undefined') {
      Alert.alert('Navigation Error', 'Doctor ID missing — please go back and try again.');
    }
  }, []);

  const { data: doctorData } = useDoctor(doctorId);
  const doc: any = (doctorData as any)?.data ?? doctorData ?? {};
  const doctorName = doc.full_name ?? doc.name ?? 'Doctor';

  const [currentMonth, setCurrentMonth] = useState(() => {
    const d = new Date(); d.setDate(1); return d;
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const year  = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const today = useMemo(() => {
    const d = new Date(); d.setHours(0, 0, 0, 0); return d;
  }, []);

  const calendarDays = useMemo(() => {
    const firstDow  = new Date(year, month, 1).getDay();          // 0=Sun
    const offset    = firstDow === 0 ? 6 : firstDow - 1;         // Mo-based
    const daysInMo  = new Date(year, month + 1, 0).getDate();
    const cells: (number | null)[] = Array(offset).fill(null);
    for (let d = 1; d <= daysInMo; d++) cells.push(d);
    return cells;
  }, [year, month]);

  // Fetch slots when a date is selected — tries multiple endpoint patterns
  const { data: slotsData, isLoading: slotsLoading, error: slotsError } = useQuery({
    queryKey: ['doctor-slots', doctorId, selectedDate],
    queryFn: async () => {
      console.log('[Slots] Fetching — doctorId:', doctorId, 'date:', selectedDate);
      const patterns = [
        () => apiClient.get(`/booking/doctors/${doctorId}/slots`,    { params: { date: selectedDate } }),
        () => apiClient.get(`/doctors/${doctorId}/available-slots`,  { params: { date: selectedDate } }),
        () => apiClient.get(`/doctors/${doctorId}/available-slots`),
      ];
      let lastErr: any;
      for (const [i, attempt] of patterns.entries()) {
        try {
          const res = await attempt();
          console.log(`[Slots] Pattern ${i + 1} OK:`, JSON.stringify(res.data));
          return res.data;
        } catch (e: any) {
          console.log(`[Slots] Pattern ${i + 1} failed — ${e?.response?.status}:`, JSON.stringify(e?.response?.data ?? e?.message));
          lastErr = e;
        }
      }
      throw lastErr;
    },
    enabled: !!selectedDate && !!doctorId && doctorId !== 'undefined',
    retry: false,
  });

  // Log parsed state whenever it changes
  React.useEffect(() => {
    if (slotsData !== undefined) console.log('[Slots] Raw slotsData:', JSON.stringify(slotsData));
    if (slotsError)              console.log('[Slots] Error:', JSON.stringify((slotsError as any)?.message));
  }, [slotsData, slotsError]);

  const timeSlots = useMemo<string[]>(() => {
    if (!slotsData) return [];
    console.log('[Slots] Parsing — type:', typeof slotsData, 'isArray:', Array.isArray(slotsData));

    const extract = (s: any): string =>
      typeof s === 'string' ? s : (s.time ?? s.slot ?? s.time_slot ?? s.start_time ?? s.label ?? '');

    // 1. Direct array
    if (Array.isArray(slotsData)) return slotsData.map(extract).filter(Boolean);

    // 2. Keyed flat array
    for (const key of ['slots', 'available_slots', 'time_slots', 'data']) {
      const v = (slotsData as any)[key];
      if (Array.isArray(v)) {
        const flat = v.map(extract).filter(Boolean);
        if (flat.length) return flat;
      }
    }

    // 3. Nested { data: { slots: [...] } }
    const nested = (slotsData as any).data;
    if (nested && typeof nested === 'object') {
      for (const key of ['slots', 'available_slots', 'time_slots']) {
        const v = nested[key];
        if (Array.isArray(v)) {
          const flat = v.map(extract).filter(Boolean);
          if (flat.length) return flat;
        }
      }
    }

    // 4. Segmented periods { morning: [], afternoon: [], evening: [] }  (at top or under .data)
    const periodSources = [slotsData, nested].filter(Boolean);
    for (const src of periodSources) {
      const out: string[] = [];
      for (const period of ['morning', 'afternoon', 'evening']) {
        const seg = (src as any)[period];
        if (Array.isArray(seg)) out.push(...seg.map(extract).filter(Boolean));
      }
      if (out.length) return out;
    }

    // 5. Date-keyed map  { "2024-01-15": ["09:00", ...] }
    if (selectedDate) {
      const byDate = (slotsData as any)[selectedDate];
      if (Array.isArray(byDate)) return byDate.map(extract).filter(Boolean);
    }

    // 6. schedule_exists pattern { schedule_exists: true, days: [{ date, morning: [], … }] }
    const days: any[] = (slotsData as any).days ?? [];
    const matchDay = days.find((d: any) => d.date === selectedDate);
    if (matchDay) {
      const out: string[] = [];
      for (const period of ['morning', 'afternoon', 'evening']) {
        const seg = matchDay[period];
        if (Array.isArray(seg)) {
          out.push(...seg.filter((s: any) => s.is_available !== false).map(extract).filter(Boolean));
        }
      }
      if (out.length) return out;
    }

    console.log('[Slots] Could not parse — raw (first 500 chars):', JSON.stringify(slotsData).slice(0, 500));
    return [];
  }, [slotsData, selectedDate]);

  const isPast = (day: number) => new Date(year, month, day) < today;
  const isSelected = (day: number) => selectedDate === toDateStr(year, month, day);

  const handleDatePress = (day: number) => {
    if (isPast(day)) return;
    setSelectedDate(toDateStr(year, month, day));
    setSelectedTime(null);
  };

  const handleNext = () => {
    if (!selectedDate || !selectedTime) return;
    router.push(`/(patient)/booking-details?doctorId=${doctorId}&date=${selectedDate}&time=${encodeURIComponent(selectedTime)}` as any);
  };

  const canNext = !!selectedDate && !!selectedTime;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Book Appointment</Text>
          <View style={{ width: 32 }} />
        </View>

        {/* Doctor strip */}
        {!!doctorName && (
          <View style={[styles.doctorStrip, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.docAvatarSm, { backgroundColor: isDark ? colors.primaryLight : '#EBF3FF' }]}>
              <Ionicons name="person" size={18} color={colors.primary} />
            </View>
            <Text style={[styles.docNameSm, { color: colors.text }]}>Dr. {doctorName}</Text>
          </View>
        )}

        {/* Calendar */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Select Date</Text>
        <View style={[styles.calendarCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {/* Month navigation */}
          <View style={styles.monthNav}>
            <Text style={[styles.monthText, { color: colors.text }]}>{MONTHS[month]} {year}</Text>
            <View style={styles.monthArrows}>
              <Pressable
                style={styles.arrowBtn}
                onPress={() => setCurrentMonth(new Date(year, month - 1, 1))}
              >
                <Ionicons name="chevron-back" size={20} color={colors.primary} />
              </Pressable>
              <Pressable
                style={styles.arrowBtn}
                onPress={() => setCurrentMonth(new Date(year, month + 1, 1))}
              >
                <Ionicons name="chevron-forward" size={20} color={colors.primary} />
              </Pressable>
            </View>
          </View>

          {/* Day-of-week headers */}
          <View style={styles.dayHeaders}>
            {DAYS.map((d) => (
              <Text key={d} style={[styles.dayHeader, { color: colors.textSecondary }]}>{d}</Text>
            ))}
          </View>

          {/* Grid */}
          <View style={styles.calendarGrid}>
            {calendarDays.map((day, i) => {
              if (!day) return <View key={i} style={styles.dayCell} />;
              const past = isPast(day);
              const sel  = isSelected(day);
              return (
                <Pressable
                  key={i}
                  style={[styles.dayCell, sel && { backgroundColor: colors.primary, borderRadius: 20 }]}
                  onPress={() => handleDatePress(day)}
                  disabled={past}
                >
                  <Text style={[
                    styles.dayText,
                    { color: past ? colors.textTertiary : colors.text },
                    sel && { color: '#FFF', fontWeight: '700' },
                  ]}>
                    {day}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Time slots */}
        {selectedDate && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Select Time</Text>
            {slotsLoading ? (
              <ActivityIndicator size="small" color={colors.primary} style={{ marginVertical: 24 }} />
            ) : timeSlots.length > 0 ? (
              <View style={styles.slotsGrid}>
                {timeSlots.map((slot, i) => {
                  const active = selectedTime === slot;
                  return (
                    <Pressable
                      key={i}
                      style={[
                        styles.slotPill,
                        { borderColor: colors.primary },
                        active && { backgroundColor: colors.primary },
                      ]}
                      onPress={() => setSelectedTime(slot)}
                    >
                      <Text style={[styles.slotText, { color: active ? '#FFF' : colors.primary }]}>
                        {slot}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <View style={[styles.noSlots, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Ionicons name="calendar-outline" size={32} color={colors.textTertiary} />
                <Text style={[styles.noSlotsText, { color: colors.textSecondary }]}>
                  No slots available for this date
                </Text>
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* Next button */}
      <View style={[styles.bottomBar, { backgroundColor: colors.background }]}>
        <Pressable
          style={[
            styles.nextBtn,
            { backgroundColor: canNext ? colors.primary : isDark ? colors.surface : '#E0E0E0' },
          ]}
          onPress={handleNext}
          disabled={!canNext}
        >
          <Text style={[styles.nextBtnText, { color: canNext ? '#FFF' : colors.textTertiary }]}>
            Next
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 110 },

  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 20, fontWeight: '700' },

  doctorStrip: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 14, borderWidth: 1, marginBottom: 20 },
  docAvatarSm: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  docNameSm: { fontSize: 15, fontWeight: '600' },

  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: 12 },

  calendarCard: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 24 },
  monthNav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  monthText: { fontSize: 16, fontWeight: '600' },
  monthArrows: { flexDirection: 'row', gap: 4 },
  arrowBtn: { padding: 6 },
  dayHeaders: { flexDirection: 'row', marginBottom: 6 },
  dayHeader: { flex: 1, textAlign: 'center', fontSize: 12, fontWeight: '600' },
  calendarGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: '14.28%', height: 40, justifyContent: 'center', alignItems: 'center' },
  dayText: { fontSize: 14 },

  slotsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  slotPill: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 20, borderWidth: 1.5 },
  slotText: { fontSize: 13, fontWeight: '600' },

  noSlots: { padding: 28, borderRadius: 16, borderWidth: 1, alignItems: 'center', gap: 8 },
  noSlotsText: { fontSize: 14 },

  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, paddingBottom: 30 },
  nextBtn: { height: 52, borderRadius: 26, justifyContent: 'center', alignItems: 'center' },
  nextBtnText: { fontSize: 16, fontWeight: '700' },
});
