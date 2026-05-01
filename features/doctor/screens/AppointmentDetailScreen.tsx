import React, { useEffect, useState } from 'react';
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
import { useIsMutating, useMutationState } from '@tanstack/react-query';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '@/shared/ui';
import {
  useDoctorAppointment,
  useUpdateAppointmentStatus,
} from '@/features/doctor/hooks/useDoctorAppointments';
import type { AppointmentStatus } from '@/features/doctor/types/doctor.types';
import { logError, logWarn } from '@/features/doctor/utils/logger';

const STATUS_VARIANT = {
  confirmed:   'success',
  pending:     'warning',
  in_progress: 'info',
  cancelled:   'error',
  rejected:    'error',
  completed:   'info',
} as const satisfies Record<AppointmentStatus, 'success' | 'warning' | 'error' | 'info'>;

const STATUS_LABEL: Record<AppointmentStatus, string> = {
  confirmed:   'Confirmed',
  pending:     'Pending',
  in_progress: 'In Progress',
  cancelled:   'Cancelled',
  rejected:    'Rejected',
  completed:   'Completed',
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
  
  const [isEnding, setIsEnding] = useState(false);

  // Track if any note mutation is in progress or errored
  const pendingSaves = useIsMutating({ mutationKey: ['doctor', 'note'] });
  const noteErrors = useMutationState({ filters: { mutationKey: ['doctor', 'note'], status: 'error' } });

  useEffect(() => {
    if (isEnding && pendingSaves === 0) {
      setIsEnding(false);
      if (noteErrors.length > 0) {
        Alert.alert('Save Failed', 'Could not save the final consultation notes. Please check your connection and try again.');
        return;
      }
      if (appt?.status === 'completed') return;
      mutate(
        { appointmentId: id!, status: 'completed' },
        {
          onSuccess: () => Alert.alert('Completed', 'Consultation marked as completed.'),
          onError: (error: any) => {
            if (error?.response?.status >= 400) {
              logError('AppointmentDetailScreen:Complete', error, { appointmentId: id });
              const detail = error?.response?.data?.detail ?? error?.message ?? 'Failed to complete appointment.';
              Alert.alert('Error', `${detail}\n\nAction failed. Retry?`, [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Retry', onPress: () => mutate({ appointmentId: id!, status: 'completed' }) },
              ]);
            } else {
              logWarn('AppointmentDetailScreen:Complete', 'Parsing error or non-400 on complete', { msg: error?.message, appointmentId: id });
            }
          }
        }
      );
    }
  }, [isEnding, pendingSaves, noteErrors.length, id, mutate]);

  const confirmAction = (
    label: string,
    status: 'confirmed' | 'completed' | 'cancelled' | 'in_progress',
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
          onPress: () => {
            if (isPending || appt?.status === status) return;
            mutate(
              { appointmentId: id!, status },
              {
                onSuccess: () => Alert.alert('Success', `Appointment ${label.toLowerCase()} successfully.`),
                onError: (error: any) => {
                  if (error?.response?.status >= 400) {
                    logError('AppointmentDetailScreen:ConfirmAction', error, { appointmentId: id, status });
                    const detail = error?.response?.data?.detail ?? error?.message ?? `Failed to ${label.toLowerCase()} appointment.`;
                    Alert.alert('Error', `${detail}\n\nAction failed. Retry?`, [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Retry', onPress: () => mutate({ appointmentId: id!, status }) },
                    ]);
                  } else {
                    logWarn('AppointmentDetailScreen:ConfirmAction', `Parsing error or non-400 on ${label}`, { msg: error?.message, appointmentId: id });
                  }
                }
              }
            );
          },
        },
      ]
    );
  };

  const handleEndConsultation = () => {
    setIsEnding(true);
  };

  const startConsultation = () => {
    if (isPending) return;

    if (appt?.status !== 'in_progress') {
      mutate(
        { appointmentId: id!, status: 'in_progress' },
        {
          onSuccess: () => {
            router.push({ pathname: '/(doctor)/consultation/[id]', params: { id: appt!.patient_id } });
          },
          onError: (error: any) => {
            if (error?.response?.status >= 400) {
              logError('AppointmentDetailScreen:Start', error, { appointmentId: id });
              const detail = error?.response?.data?.detail ?? error?.message ?? 'Failed to start consultation. Please try again.';
              Alert.alert('Error', `${detail}\n\nAction failed. Retry?`, [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Retry', onPress: () => startConsultation() },
              ]);
            } else {
              logWarn('AppointmentDetailScreen:Start', 'Parsing error or non-400 on start', { msg: error?.message, appointmentId: id });
            }
          }
        }
      );
    } else {
      router.push({ pathname: '/(doctor)/consultation/[id]', params: { id: appt!.patient_id } });
    }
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

  const isStuckSession = normalizedStatus === 'in_progress' &&
    appt.consultation_started_at &&
    (new Date().getTime() - new Date(appt.consultation_started_at).getTime()) > 60 * 60 * 1000;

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
            text={STATUS_LABEL[normalizedStatus as AppointmentStatus]}
            variant={STATUS_VARIANT[normalizedStatus as AppointmentStatus]}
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

        {/* Stuck session warning */}
        {isStuckSession && (
          <View style={styles.warningBox}>
            <Text style={styles.warningText}>
              ⚠️ This consultation has been active for over an hour. Did you forget to mark it as completed?
            </Text>
          </View>
        )}

        {/* Action buttons */}
        {(normalizedStatus === 'pending') && (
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

        {normalizedStatus === 'confirmed' && (
          <View style={styles.actions}>
            <Button
              title="Start Consultation"
              variant="primary"
              size="lg"
              fullWidth
              loading={isPending}
              onPress={startConsultation}
            />
          </View>
        )}

        {normalizedStatus === 'in_progress' && (
          <View style={styles.actions}>
            <Button
              title="Resume Consultation"
              variant="secondary"
              size="lg"
              fullWidth
              loading={isPending}
              onPress={startConsultation}
            />
            <Button
              title={isEnding || pendingSaves > 0 ? '💾 Saving Notes...' : 'End Consultation'}
              variant="primary"
              size="lg"
              fullWidth
              loading={isPending || isEnding || pendingSaves > 0}
              onPress={handleEndConsultation}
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
  warningBox: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FCA5A5',
    borderWidth: 1,
    padding: Spacing.md,
    borderRadius: 8,
    marginBottom: Spacing.lg,
  },
  warningText: {
    color: '#991B1B',
    fontSize: FontSize.sm,
    fontFamily: 'Inter_500Medium',
  },
});
