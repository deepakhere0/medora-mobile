import React from 'react';
import { View, Text, StyleSheet, Pressable, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { useUpdateAppointmentStatus } from '@/features/doctor/hooks/useDoctorAppointments';

interface AppointmentData {
  id?: string;
  appointment_id?: string;
  booking_id?: string;
  patient_name?: string;
  guest_name?: string;
  date?: string;
  appointment_date?: string;
  time?: string;
  start_time?: string;
  time_slot?: string;
  status?: any;
  type?: any;
  appointment_type?: string;
  notes?: string;
  patient_symptoms?: string;
  [key: string]: any;
}

type Props = { appointment: AppointmentData; index?: number };

const STATUS_COLOR: Record<string, string> = {
  confirmed: '#00C48C',
  pending:   '#FFB020',
  cancelled: '#FF4D4F',
  completed: '#0066FF',
  scheduled: '#00C48C',
  booked:    '#00C48C',
};
const STATUS_BG: Record<string, string> = {
  confirmed: 'rgba(0,196,140,0.1)',
  pending:   'rgba(255,176,32,0.1)',
  cancelled: 'rgba(255,77,79,0.1)',
  completed: 'rgba(0,102,255,0.1)',
  scheduled: 'rgba(0,196,140,0.1)',
  booked:    'rgba(0,196,140,0.1)',
};

function resolveStr(val: any, fallback: string): string {
  if (!val) return fallback;
  if (typeof val === 'string') return val;
  if (typeof val === 'object') return val.label ?? val.value ?? val.name ?? fallback;
  return String(val);
}

function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    if (d.toDateString() === new Date().toDateString()) return 'Today';
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  } catch {
    return dateStr;
  }
}

export function DoctorAppointmentCard({ appointment }: Props) {
  const { colors, isDark } = useTheme();
  const updateStatus = useUpdateAppointmentStatus();

  const raw = appointment;
  const aptId = raw.id ?? raw.appointment_id ?? raw.booking_id ?? '';
  const patientName = raw.patient_name ?? raw.guest_name ?? 'Patient';
  const date = raw.appointment_date ?? raw.date ?? '';
  const time = raw.start_time ?? raw.time ?? raw.time_slot ?? '';
  const status = resolveStr(raw.status, 'pending').toLowerCase();
  const aptType = resolveStr(raw.type ?? raw.appointment_type, 'in_person');
  const notes = raw.notes ?? raw.patient_symptoms ?? '';

  console.log('[AppointmentCard] id:', aptId, 'status:', status, 'keys:', Object.keys(raw).join(','));

  const sc = STATUS_COLOR[status] ?? '#FFB020';
  const sb = STATUS_BG[status]   ?? 'rgba(255,176,32,0.1)';
  const isOnline = aptType === 'video_call';
  const isPending = updateStatus.isPending;

  const doAction = (newStatus: 'confirmed' | 'cancelled' | 'completed') => {
    console.log('[Doctor] Mutating appointment', aptId, '→', newStatus);
    updateStatus.mutate(
      { appointmentId: aptId, status: newStatus },
      {
        onSuccess: () => {
          console.log('[Doctor] Success:', newStatus);
          Alert.alert(
            'Done',
            newStatus === 'confirmed' ? `Appointment with ${patientName} confirmed!` :
            newStatus === 'completed' ? 'Appointment marked as completed.' :
            'Appointment declined.'
          );
        },
        onError: (err: any) => {
          const detail = err?.response?.data?.detail ?? err?.message ?? 'Something went wrong.';
          console.error('[Doctor] Error:', detail);
          Alert.alert('Error', String(detail));
        },
      }
    );
  };

  const confirmPress = () =>
    Alert.alert('Confirm Appointment', `Confirm appointment with ${patientName}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Confirm', onPress: () => doAction('confirmed') },
    ]);

  const declinePress = () =>
    Alert.alert('Decline Appointment', `Decline appointment with ${patientName}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Decline', style: 'destructive', onPress: () => doAction('cancelled') },
    ]);

  const completePress = () =>
    Alert.alert('Complete Appointment', `Mark appointment with ${patientName} as completed?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Complete', onPress: () => doAction('completed') },
    ]);

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {/* Info section — not tappable (no detail endpoint available) */}
      <View style={styles.topRow}>
        <View style={[styles.avatar, { backgroundColor: isDark ? '#1a2744' : '#EBF3FF' }]}>
          <Ionicons name="person" size={20} color={colors.primary} />
        </View>

        <View style={styles.info}>
          <Text style={[styles.patientName, { color: colors.text }]}>{patientName}</Text>
          <View style={styles.metaRow}>
            <Ionicons name="calendar-outline" size={13} color={colors.textSecondary} />
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
              {date ? formatDate(date) : '—'}
            </Text>
            {!!time && (
              <>
                <Ionicons name="time-outline" size={13} color={colors.textSecondary} />
                <Text style={[styles.metaText, { color: colors.textSecondary }]}>{time}</Text>
              </>
            )}
          </View>
          <View style={styles.metaRow}>
            <Ionicons
              name={isOnline ? 'videocam-outline' : 'location-outline'}
              size={13}
              color={colors.textSecondary}
            />
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
              {isOnline ? 'Video Call' : 'In Person'}
            </Text>
          </View>
        </View>

        <View style={[styles.statusBadge, { backgroundColor: sb }]}>
          <Text style={[styles.statusText, { color: sc }]}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Text>
        </View>
      </View>

      {/* Notes */}
      {!!notes && (
        <View style={[styles.notesRow, { borderTopColor: colors.border }]}>
          <Ionicons name="document-text-outline" size={14} color={colors.textTertiary} />
          <Text style={[styles.notesText, { color: colors.textSecondary }]} numberOfLines={2}>
            {notes}
          </Text>
        </View>
      )}

      {/* Pending actions: Decline + Confirm */}
      {status === 'pending' && (
        <View style={[styles.actionRow, { borderTopColor: colors.border }]}>
          <Pressable
            style={({ pressed }) => [
              styles.actionBtn,
              styles.declineBtn,
              { opacity: pressed || isPending ? 0.6 : 1 },
            ]}
            onPress={declinePress}
            disabled={isPending}
          >
            {isPending
              ? <ActivityIndicator size="small" color="#FF4D4F" />
              : (
                <>
                  <Ionicons name="close" size={16} color="#FF4D4F" />
                  <Text style={[styles.actionBtnText, { color: '#FF4D4F' }]}>Decline</Text>
                </>
              )
            }
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.actionBtn,
              styles.confirmBtn,
              { opacity: pressed || isPending ? 0.6 : 1 },
            ]}
            onPress={confirmPress}
            disabled={isPending}
          >
            {isPending
              ? <ActivityIndicator size="small" color="#FFF" />
              : (
                <>
                  <Ionicons name="checkmark" size={16} color="#FFF" />
                  <Text style={[styles.actionBtnText, { color: '#FFF' }]}>Confirm</Text>
                </>
              )
            }
          </Pressable>
        </View>
      )}

      {/* Confirmed action: Mark Complete */}
      {status === 'confirmed' && (
        <View style={[styles.actionRow, { borderTopColor: colors.border }]}>
          <Pressable
            style={({ pressed }) => [
              styles.actionBtn,
              styles.completeBtn,
              { backgroundColor: colors.primary, opacity: pressed || isPending ? 0.6 : 1 },
            ]}
            onPress={completePress}
            disabled={isPending}
          >
            {isPending
              ? <ActivityIndicator size="small" color="#FFF" />
              : (
                <>
                  <Ionicons name="checkmark-done" size={16} color="#FFF" />
                  <Text style={[styles.actionBtnText, { color: '#FFF' }]}>Mark Complete</Text>
                </>
              )
            }
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, borderWidth: 1, marginBottom: 12, overflow: 'hidden' },
  topRow: { flexDirection: 'row', padding: 14, gap: 12, alignItems: 'flex-start' },
  avatar: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  info: { flex: 1, gap: 4 },
  patientName: { fontSize: 15, fontWeight: '600', marginBottom: 2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12, marginRight: 6 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, alignSelf: 'flex-start', flexShrink: 0 },
  statusText: { fontSize: 11, fontWeight: '600' },
  notesRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  notesText: { flex: 1, fontSize: 13, lineHeight: 18 },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    borderTopWidth: 1,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 12,
  },
  declineBtn: { borderWidth: 1.5, borderColor: '#FF4D4F', backgroundColor: 'transparent' },
  confirmBtn: { backgroundColor: '#00C48C' },
  completeBtn: {},
  actionBtnText: { fontSize: 14, fontWeight: '600' },
});
