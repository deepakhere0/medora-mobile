import React, { useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';
import { Avatar, Badge, Button } from '@/shared/ui';
import { Toast } from '@/shared/ui';
import { useUpdateAppointmentStatus } from '@/features/doctor/hooks/useDoctorAppointments';
import type { DoctorAppointment, AppointmentStatus } from '@/features/doctor/types/doctor.types';

type Props = {
  appointment: DoctorAppointment;
  index?: number;
};

type StatusConfig = { label: string; variant: 'success' | 'warning' | 'error' | 'info' | 'default' };
const STATUS_CONFIG: Record<AppointmentStatus, StatusConfig> = {
  confirmed: { label: 'Confirmed', variant: 'success'  },
  pending:   { label: 'Pending',   variant: 'warning'  },
  cancelled: { label: 'Cancelled', variant: 'error'    },
  completed: { label: 'Completed', variant: 'info'     },
};

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  const today = new Date();
  const isToday = d.toDateString() === today.toDateString();
  if (isToday) return 'Today';
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function DoctorAppointmentCard({ appointment, index = 0 }: Props) {
  const { colors } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const { mutate, isPending } = useUpdateAppointmentStatus();

  const isToday = formatDate(appointment.date) === 'Today';
  const isOnline = appointment.type === 'video_call';
  const statusCfg = STATUS_CONFIG[appointment.status];

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.97, speed: 30, bounciness: 4, useNativeDriver: true }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, speed: 28, bounciness: 6, useNativeDriver: true }).start();
  };

  const handleAction = (
    label: string,
    status: 'confirmed' | 'completed' | 'cancelled',
    destructive = false
  ) => {
    Alert.alert(
      label,
      `Are you sure you want to ${label.toLowerCase()} this appointment?`,
      [
        { text: 'No', style: 'cancel' },
        {
          text: label,
          style: destructive ? 'destructive' : 'default',
          onPress: () => {
            Haptics.notificationAsync(
              destructive
                ? Haptics.NotificationFeedbackType.Warning
                : Haptics.NotificationFeedbackType.Success
            ).catch(() => {});
            mutate(
              { id: appointment.id, payload: { status } },
              {
                onSuccess: () => {
                  if (status === 'confirmed')
                    Toast.success('Confirmed', `Appointment with ${appointment.patient_name} confirmed.`);
                  else if (status === 'completed')
                    Toast.success('Completed', `Appointment marked as complete.`);
                },
              }
            );
          },
        },
      ]
    );
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <View style={[styles.card, {
        backgroundColor: colors.surface,
        borderColor: isToday ? colors.doctor : colors.border,
        borderWidth: isToday ? 1.5 : 1,
        shadowColor: colors.shadowMd.shadowColor,
        shadowOffset: colors.shadowMd.shadowOffset,
        shadowOpacity: colors.shadowMd.shadowOpacity,
        shadowRadius: colors.shadowMd.shadowRadius,
        elevation: colors.shadowMd.elevation,
      }]}>
        {/* Today indicator */}
        {isToday && (
          <View style={[styles.todayStrip, { backgroundColor: colors.doctorLight }]}>
            <View style={[styles.liveDot, { backgroundColor: colors.doctor }]} />
            <Text style={[Typography.caption, { color: colors.doctor, fontFamily: 'Inter_600SemiBold' }]}>
              Today
            </Text>
          </View>
        )}

        {/* Main row — tappable */}
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            router.push(`/(doctor)/appointment/${appointment.id}` as any);
          }}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={1}
          style={styles.mainRow}
        >
          {/* Avatar with online dot */}
          <View style={styles.avatarWrap}>
            <Avatar name={appointment.patient_name} uri={appointment.patient_avatar} size="md" />
            {isOnline && (
              <View style={[styles.onlineDot, { backgroundColor: colors.success, borderColor: colors.surface }]} />
            )}
          </View>

          <View style={styles.content}>
            <Text style={[Typography.subtitle, { color: colors.text }]} numberOfLines={1}>
              {appointment.patient_name}
            </Text>
            <View style={styles.metaRow}>
              <Ionicons name="calendar-outline" size={12} color={colors.textTertiary} />
              <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                {formatDate(appointment.date)}
              </Text>
              <View style={styles.bullet} />
              <Ionicons name="time-outline" size={12} color={colors.textTertiary} />
              <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                {appointment.time_slot}
              </Text>
            </View>
            <View style={styles.typeRow}>
              <Ionicons
                name={isOnline ? 'videocam-outline' : 'business-outline'}
                size={12}
                color={colors.doctor}
              />
              <Text style={[Typography.caption, { color: colors.doctor, fontFamily: 'Inter_500Medium' }]}>
                {isOnline ? 'Video Call' : 'In Person'}
              </Text>
            </View>
            {appointment.patient_symptoms && (
              <Text style={[Typography.caption, { color: colors.textSecondary, fontStyle: 'italic' }]} numberOfLines={1}>
                {appointment.patient_symptoms}
              </Text>
            )}
          </View>

          <View style={styles.right}>
            <Badge text={statusCfg.label} variant={statusCfg.variant} size="sm" />
            <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} style={{ marginTop: 8 }} />
          </View>
        </TouchableOpacity>

        {/* Action buttons */}
        {(appointment.status === 'pending' || appointment.status === 'confirmed') && (
          <View style={[styles.actions, { borderTopColor: colors.borderLight }]}>
            {appointment.status === 'pending' && (
              <>
                <Button
                  title="Confirm"
                  variant="secondary"
                  size="sm"
                  loading={isPending}
                  onPress={() => handleAction('Confirm', 'confirmed')}
                  style={styles.actionBtn}
                />
                <Button
                  title="Decline"
                  variant="danger"
                  size="sm"
                  loading={isPending}
                  onPress={() => handleAction('Decline', 'cancelled', true)}
                  style={styles.actionBtn}
                />
              </>
            )}
            {appointment.status === 'confirmed' && (
              <Button
                title="Mark Complete"
                variant="primary"
                size="sm"
                loading={isPending}
                onPress={() => handleAction('Mark Complete', 'completed')}
                fullWidth
              />
            )}
          </View>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  todayStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: Spacing.lg,
    paddingTop: 10,
    paddingBottom: 4,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3 },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  avatarWrap: { position: 'relative', flexShrink: 0 },
  onlineDot: {
    position: 'absolute',
    bottom: 1,
    right: 1,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
  },
  content: { flex: 1, gap: 4 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  bullet: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: '#CBD5E1', marginHorizontal: 2 },
  typeRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  right: { alignItems: 'flex-end', flexShrink: 0 },
  actions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
  },
  actionBtn: { flex: 1 },
});
