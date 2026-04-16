import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Avatar, Badge, Card, Button } from '@/shared/ui';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '@/shared/ui';
import {
  useDoctorAppointment,
  useUpdateAppointmentStatus,
} from '@/features/doctor/hooks/useDoctorAppointments';
import type { AppointmentStatus } from '@/features/doctor/types/doctor.types';

const STATUS_VARIANT = {
  confirmed: 'success',
  pending:   'warning',
  cancelled: 'error',
  completed: 'info',
} as const satisfies Record<AppointmentStatus, 'success' | 'warning' | 'error' | 'info'>;

const STATUS_LABEL: Record<AppointmentStatus, string> = {
  confirmed: 'Confirmed',
  pending:   'Pending',
  cancelled: 'Cancelled',
  completed: 'Completed',
};

function InfoRow({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

export default function AppointmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: appt, isLoading, isError } = useDoctorAppointment(id ?? '');
  const { mutate, isPending } = useUpdateAppointmentStatus();

  const confirmAction = (
    label: string,
    status: 'confirmed' | 'completed' | 'cancelled',
    destructive = false
  ) => {
    Alert.alert(
      label,
      `Are you sure you want to ${label.toLowerCase()} this appointment?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: label,
          style: destructive ? 'destructive' : 'default',
          onPress: () => mutate({ id: id!, payload: { status } }),
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.centerSafe}>
        <ActivityIndicator color={Colors.doctor} size="large" />
      </SafeAreaView>
    );
  }

  if (isError || !appt) {
    return (
      <SafeAreaView style={styles.centerSafe}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorTitle}>Appointment not found</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const formattedDate = new Date(appt.date).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Back nav */}
        <TouchableOpacity style={styles.topBack} onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        {/* Patient hero */}
        <View style={styles.hero}>
          <Avatar
            name={appt.patient_name}
            uri={appt.patient_avatar}
            size="xl"
            color={Colors.doctor}
          />
          <Text style={styles.patientName}>{appt.patient_name}</Text>
          <Badge
            text={STATUS_LABEL[appt.status]}
            variant={STATUS_VARIANT[appt.status]}
            size="md"
          />
        </View>

        {/* Appointment info */}
        <Card variant="elevated" style={styles.card}>
          <Text style={styles.cardTitle}>Appointment Details</Text>
          <InfoRow label="Date" value={formattedDate} />
          <InfoRow label="Time" value={appt.time_slot} />
          <InfoRow
            label="Type"
            value={appt.type === 'video_call' ? '🎥 Video Call' : '🏥 In Person'}
          />
          <InfoRow
            label="Booked On"
            value={new Date(appt.created_at).toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          />
        </Card>

        {/* Symptoms / notes */}
        {(appt.patient_symptoms || appt.notes) && (
          <Card variant="elevated" style={styles.card}>
            <Text style={styles.cardTitle}>Clinical Notes</Text>
            {appt.patient_symptoms && (
              <View style={styles.notesBlock}>
                <Text style={styles.notesLabel}>Patient Symptoms</Text>
                <Text style={styles.notesText}>{appt.patient_symptoms}</Text>
              </View>
            )}
            {appt.notes && (
              <View style={styles.notesBlock}>
                <Text style={styles.notesLabel}>Doctor Notes</Text>
                <Text style={styles.notesText}>{appt.notes}</Text>
              </View>
            )}
          </Card>
        )}

        {/* View patient profile */}
        <TouchableOpacity
          style={styles.patientLink}
          onPress={() => router.push(`/(doctor)/patient/${appt.patient_id}` as any)}
          activeOpacity={0.75}
        >
          <Text style={styles.patientLinkText}>👤 View Patient Profile →</Text>
        </TouchableOpacity>

        {/* Action buttons */}
        {appt.status === 'pending' && (
          <View style={styles.actions}>
            <Button
              title="Confirm Appointment"
              variant="secondary"
              size="lg"
              fullWidth
              loading={isPending}
              onPress={() => confirmAction('Confirm', 'confirmed')}
            />
            <Button
              title="Cancel Appointment"
              variant="danger"
              size="lg"
              fullWidth
              loading={isPending}
              onPress={() => confirmAction('Cancel', 'cancelled', true)}
            />
          </View>
        )}

        {appt.status === 'confirmed' && (
          <View style={styles.actions}>
            <Button
              title="Mark as Completed"
              variant="primary"
              size="lg"
              fullWidth
              loading={isPending}
              onPress={() => confirmAction('Mark Complete', 'completed')}
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  centerSafe: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.md,
  },
  content: { paddingHorizontal: Spacing['2xl'], paddingBottom: Spacing['4xl'] },
  topBack: { paddingTop: Spacing.lg, marginBottom: Spacing.sm },
  backText: { fontSize: FontSize.base, color: Colors.textSecondary },
  errorIcon: { fontSize: 40 },
  errorTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold as '700',
    color: Colors.text,
  },
  backBtn: {
    marginTop: Spacing.sm,
    backgroundColor: '#EDE9FE',
    paddingHorizontal: Spacing['2xl'],
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  backBtnText: {
    color: Colors.doctor,
    fontWeight: FontWeight.semibold as '600',
    fontSize: FontSize.sm,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: Spacing['2xl'],
    gap: Spacing.sm,
  },
  patientName: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.bold as '700',
    color: Colors.text,
  },
  card: { marginBottom: Spacing.lg, gap: Spacing.md },
  cardTitle: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold as '700',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  infoRow: {
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium as '500',
  },
  infoValue: {
    fontSize: FontSize.sm,
    color: Colors.text,
    fontWeight: FontWeight.semibold as '600',
    textAlign: 'right',
    flex: 1,
    marginLeft: Spacing.md,
  },
  notesBlock: { gap: Spacing.xs },
  notesLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold as '600',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  notesText: {
    fontSize: FontSize.sm,
    color: Colors.text,
    lineHeight: 22,
  },
  patientLink: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  patientLinkText: {
    fontSize: FontSize.base,
    color: Colors.doctor,
    fontWeight: FontWeight.semibold as '600',
  },
  actions: { gap: Spacing.sm },
});
