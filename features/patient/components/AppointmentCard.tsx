import React, { useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';
import { Avatar, Badge } from '@/shared/ui';
import type { Appointment, AppointmentStatus } from '@/features/patient/types/patient.types';

type Props = { appointment: Appointment };

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  const today = new Date();
  const isToday =
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear();
  if (isToday) return 'Today';
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

type StatusConfig = { label: string; variant: 'success' | 'warning' | 'error' | 'info' | 'default' };
const STATUS_CONFIG: Record<AppointmentStatus, StatusConfig> = {
  pending:   { label: 'Pending',   variant: 'warning' },
  confirmed: { label: 'Confirmed', variant: 'success' },
  completed: { label: 'Completed', variant: 'info'    },
  cancelled: { label: 'Cancelled', variant: 'error'   },
};

export function AppointmentCard({ appointment }: Props) {
  const { colors } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const dateLabel = formatDate(appointment.date);
  const isToday = dateLabel === 'Today';
  const isOnline = appointment.type === 'video_call';
  const statusCfg = STATUS_CONFIG[appointment.status];

  const handlePressIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    Animated.spring(scaleAnim, { toValue: 0.97, speed: 30, bounciness: 4, useNativeDriver: true }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, speed: 28, bounciness: 6, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        onPress={() => router.push(`/(patient)/appointment/${appointment.id}` as any)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
      >
        <View style={[styles.card, {
          backgroundColor: colors.surface,
          borderColor: isToday ? colors.primary : colors.border,
          borderWidth: isToday ? 1.5 : 1,
          shadowColor: colors.shadowMd.shadowColor,
          shadowOffset: colors.shadowMd.shadowOffset,
          shadowOpacity: colors.shadowMd.shadowOpacity,
          shadowRadius: colors.shadowMd.shadowRadius,
          elevation: colors.shadowMd.elevation,
        }]}>
          {/* Today / Online indicator strip */}
          {(isToday || isOnline) && (
            <View style={styles.indicators}>
              {isToday && (
                <View style={[styles.pill, { backgroundColor: colors.primaryLight }]}>
                  <View style={[styles.liveDot, { backgroundColor: colors.primary }]} />
                  <Text style={[Typography.caption, { color: colors.primary, fontFamily: 'Inter_600SemiBold' }]}>
                    Today
                  </Text>
                </View>
              )}
              {isOnline && (
                <View style={[styles.pill, { backgroundColor: colors.successLight }]}>
                  <Ionicons name="videocam" size={11} color={colors.success} />
                  <Text style={[Typography.caption, { color: colors.success, fontFamily: 'Inter_600SemiBold' }]}>
                    Online
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* Main row */}
          <View style={styles.row}>
            <Avatar name={appointment.doctor_name} uri={appointment.doctor_avatar} size="md" style={styles.avatar} />

            <View style={styles.content}>
              <Text style={[Typography.subtitle, { color: colors.text }]} numberOfLines={1}>
                Dr. {appointment.doctor_name}
              </Text>
              <Text style={[Typography.bodySmall, { color: colors.textSecondary }]} numberOfLines={1}>
                {appointment.doctor_specialty}
              </Text>
              <View style={styles.meta}>
                <Ionicons name="calendar-outline" size={13} color={colors.textTertiary} />
                <Text style={[Typography.caption, { color: colors.textSecondary }]}>{dateLabel}</Text>
                <View style={styles.bullet} />
                <Ionicons name="time-outline" size={13} color={colors.textTertiary} />
                <Text style={[Typography.caption, { color: colors.textSecondary }]}>{appointment.time_slot}</Text>
              </View>
            </View>

            <View style={styles.right}>
              <Badge text={statusCfg.label} variant={statusCfg.variant} size="sm" />
              <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} style={{ marginTop: 8 }} />
            </View>
          </View>

          {/* Footer */}
          <View style={[styles.footer, { borderTopColor: colors.borderLight }]}>
            <Ionicons
              name={isOnline ? 'videocam-outline' : 'medical-outline'}
              size={14}
              color={colors.textTertiary}
            />
            <Text style={[Typography.caption, { color: colors.textSecondary }]}>
              {isOnline ? 'Video Consultation' : 'In-Person Visit'}
            </Text>
            <View style={{ flex: 1 }} />
            <Text style={[Typography.caption, { color: colors.primary, fontFamily: 'Inter_600SemiBold' }]}>
              View Details →
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, marginBottom: Spacing.md, overflow: 'hidden' },
  indicators: {
    flexDirection: 'row',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: 4,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  liveDot: { width: 5, height: 5, borderRadius: 3 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  avatar: { flexShrink: 0 },
  content: { flex: 1, gap: 4 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  bullet: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: '#CBD5E1', marginHorizontal: 2 },
  right: { alignItems: 'flex-end', flexShrink: 0 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
});
