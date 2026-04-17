import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  SafeAreaView,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { useDoctor } from '@/features/patient/hooks/useDoctors';
import { apiClient } from '@/shared/api/client';

type Params = {
  doctorId: string; date: string; time: string;
  fullName: string; gender: string; age: string; problem: string;
};

function formatDate(dateStr: string): string {
  try {
    return new Date(`${dateStr}T00:00:00`).toLocaleDateString('en-IN', {
      weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export default function ReviewSummaryScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<Params>();

  const { data: doctorData } = useDoctor(params.doctorId ?? '');
  const doc: any  = (doctorData as any)?.data ?? doctorData ?? {};
  const doctorName = doc.full_name ?? doc.name ?? 'Doctor';
  const specialty  = doc.specialization ?? doc.specialty ?? 'General';
  const hospital   = doc.hospital_name  ?? doc.hospital  ?? '';
  const fee        = Number(doc.consultation_fee ?? doc.fee ?? 0);

  const [isBooking,  setIsBooking]  = useState(false);
  const [showOk,     setShowOk]     = useState(false);
  const [showErr,    setShowErr]    = useState(false);
  const [errMsg,     setErrMsg]     = useState('');

  const doBook = async () => {
    setIsBooking(true);
    try {
      const payload = {
        doctor_id:        params.doctorId,
        appointment_date: params.date,
        start_time:       params.time,
        notes:            params.problem,
        appointment_type: 'in_person',
      };

      console.log('[Booking] Request body:', JSON.stringify(payload, null, 2));

      const res = await apiClient.post('/booking/book', payload);
      console.log('[Booking] Success:', JSON.stringify(res.data));
      setShowOk(true);
    } catch (err: any) {
      console.error('[Booking] Failed');
      console.error('[Booking] Status:', err?.response?.status);
      console.error('[Booking] Error:', JSON.stringify(err?.response?.data));

      const detail = err?.response?.data?.detail;
      let msg = 'Booking failed. Please try again.';

      if (!err.response) {
        msg = 'No internet connection. Please check your network.';
      } else if (err.response.status === 422) {
        if (Array.isArray(detail)) {
          msg = 'Missing/invalid fields:\n' + detail.map((d: any) => `• ${d.loc?.slice(-1)[0] ?? ''}: ${d.msg}`).join('\n');
        } else if (typeof detail === 'string') {
          msg = detail;
        }
      } else if (err.response.status === 401 || err.response.status === 403) {
        msg = 'Session expired. Please log in again.';
      } else if (typeof detail === 'string') {
        msg = detail;
      }

      setErrMsg(msg);
      setShowErr(true);
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Review Summary</Text>
          <View style={{ width: 32 }} />
        </View>

        {/* Step indicator */}
        <View style={styles.steps}>
          {[1, 2, 3].map((n) => (
            <View key={n} style={styles.stepItem}>
              <View style={[styles.stepDot, { backgroundColor: colors.primary }]} />
              {n < 3 && <View style={[styles.stepLine, { backgroundColor: n < 3 ? colors.primary : colors.border }]} />}
            </View>
          ))}
        </View>

        {/* Doctor card */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.docAvatar, { backgroundColor: isDark ? colors.primaryLight : '#EBF3FF' }]}>
            <Ionicons name="person" size={26} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.docName, { color: colors.text }]}>Dr. {doctorName}</Text>
            <Text style={[styles.docSpecialty, { color: colors.textSecondary }]}>{specialty}</Text>
            {!!hospital && <Text style={[styles.docHospital, { color: colors.textTertiary }]}>{hospital}</Text>}
          </View>
        </View>

        {/* Appointment details */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, padding: 0, overflow: 'hidden' }]}>
          <DetailRow label="Date" value={formatDate(params.date ?? '')} colors={colors} />
          <Div colors={colors} />
          <DetailRow label="Time" value={params.time ?? ''} colors={colors} />
          <Div colors={colors} />
          <DetailRow label="Patient" value={params.fullName ?? ''} colors={colors} />
          <Div colors={colors} />
          <DetailRow label="Gender / Age" value={[params.gender, params.age ? `${params.age} yrs` : ''].filter(Boolean).join(', ')} colors={colors} />
          <Div colors={colors} />
          <DetailRow label="Type" value="In-Person Visit" colors={colors} last />
        </View>

        {/* Health concern */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardLabel, { color: colors.textSecondary }]}>Health Concern</Text>
          <Text style={[styles.cardBody, { color: colors.text }]}>{params.problem}</Text>
        </View>

        {/* Fee */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, padding: 0, overflow: 'hidden' }]}>
          <DetailRow label="Consultation Fee" value={fee > 0 ? `₹${fee}` : 'Free'} colors={colors} />
          <Div colors={colors} />
          <View style={[styles.detailRow, { paddingHorizontal: 16, paddingVertical: 14 }]}>
            <Text style={[styles.totalLabel, { color: colors.text }]}>Total</Text>
            <Text style={[styles.totalValue, { color: colors.primary }]}>{fee > 0 ? `₹${fee}` : 'Free'}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Confirm button */}
      <View style={[styles.bottomBar, { backgroundColor: colors.background }]}>
        <Pressable
          style={[styles.confirmBtn, { backgroundColor: colors.primary }]}
          onPress={doBook}
          disabled={isBooking}
        >
          {isBooking
            ? <ActivityIndicator color="#FFF" />
            : <Text style={styles.confirmBtnText}>Confirm Booking</Text>
          }
        </Pressable>
      </View>

      {/* ── Success modal ── */}
      <Modal visible={showOk} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface }]}>
            <View style={[styles.modalIcon, { backgroundColor: '#EBF3FF' }]}>
              <Ionicons name="checkmark-circle" size={40} color={colors.primary} />
            </View>
            <Text style={[styles.modalTitle, { color: colors.primary }]}>Booked!</Text>
            <Text style={[styles.modalMsg, { color: colors.textSecondary }]}>
              Your appointment has been confirmed. The doctor will contact you before the visit.
            </Text>
            <Pressable
              style={[styles.modalBtn, { backgroundColor: colors.primary }]}
              onPress={() => { setShowOk(false); router.replace('/(patient)/(tabs)/appointments' as any); }}
            >
              <Text style={styles.modalBtnText}>View Appointments</Text>
            </Pressable>
            <Pressable
              style={styles.modalSecondary}
              onPress={() => { setShowOk(false); router.replace('/(patient)/(tabs)/home' as any); }}
            >
              <Text style={[styles.modalSecondaryText, { color: colors.textSecondary }]}>Back to Home</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* ── Error modal ── */}
      <Modal visible={showErr} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface }]}>
            <View style={[styles.modalIcon, { backgroundColor: '#FFF1F0' }]}>
              <Ionicons name="close-circle" size={40} color="#FF4D4F" />
            </View>
            <Text style={[styles.modalTitle, { color: '#FF4D4F' }]}>Booking Failed</Text>
            <Text style={[styles.modalMsg, { color: colors.textSecondary }]}>{errMsg}</Text>
            <Pressable
              style={[styles.modalBtn, { backgroundColor: colors.primary }]}
              onPress={() => { setShowErr(false); doBook(); }}
            >
              <Text style={styles.modalBtnText}>Try Again</Text>
            </Pressable>
            <Pressable
              style={styles.modalSecondary}
              onPress={() => setShowErr(false)}
            >
              <Text style={[styles.modalSecondaryText, { color: colors.textSecondary }]}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

/* ── helpers ── */
function Div({ colors }: { colors: any }) {
  return <View style={[styles.divider, { backgroundColor: colors.border }]} />;
}

function DetailRow({ label, value, colors, last = false }: { label: string; value: string; colors: any; last?: boolean }) {
  return (
    <View style={[styles.detailRow, { paddingHorizontal: 16, paddingVertical: 13 }]}>
      <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[styles.detailValue, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 110 },

  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 20, fontWeight: '700' },

  steps: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  stepItem: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  stepDot: { width: 10, height: 10, borderRadius: 5 },
  stepLine: { flex: 1, height: 2, marginHorizontal: 4 },

  card: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 12, flexDirection: 'row', gap: 14, alignItems: 'center' },
  docAvatar: { width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  docName: { fontSize: 16, fontWeight: '700', marginBottom: 2 },
  docSpecialty: { fontSize: 13, marginBottom: 1 },
  docHospital: { fontSize: 12 },

  cardLabel: { fontSize: 13, marginBottom: 6 },
  cardBody: { fontSize: 14, lineHeight: 22 },

  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  detailLabel: { fontSize: 14 },
  detailValue: { fontSize: 14, fontWeight: '600', textAlign: 'right', flex: 1, marginLeft: 12 },
  divider: { height: 1 },

  totalLabel: { fontSize: 16, fontWeight: '700' },
  totalValue: { fontSize: 18, fontWeight: '700' },

  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, paddingBottom: 30 },
  confirmBtn: { height: 52, borderRadius: 26, justifyContent: 'center', alignItems: 'center' },
  confirmBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', alignItems: 'center', padding: 28 },
  modalCard: { width: '100%', borderRadius: 24, padding: 28, alignItems: 'center' },
  modalIcon: { width: 72, height: 72, borderRadius: 36, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 22, fontWeight: '700', marginBottom: 10 },
  modalMsg: { fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  modalBtn: { width: '100%', height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  modalBtnText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  modalSecondary: { padding: 8 },
  modalSecondaryText: { fontSize: 15, fontWeight: '500' },
});
