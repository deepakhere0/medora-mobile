import React, { useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';
import { Avatar } from '@/shared/ui';
import type { PatientInfo } from '@/features/doctor/types/doctor.types';

type Props = { patient: PatientInfo };

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function PatientListItem({ patient }: Props) {
  const { colors } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    Animated.spring(scaleAnim, { toValue: 0.98, speed: 30, bounciness: 4, useNativeDriver: true }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, speed: 28, bounciness: 6, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => router.push(`/(doctor)/patient/${patient.id}` as any)}
        activeOpacity={1}
        style={[styles.row, {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        }]}
        accessibilityRole="button"
      >
        <Avatar name={patient.name} uri={patient.avatar_url} size="md" style={styles.avatar} />

        <View style={styles.info}>
          <Text style={[Typography.subtitle, { color: colors.text }]} numberOfLines={1}>
            {patient.name}
          </Text>
          <View style={styles.metaRow}>
            <Ionicons name="time-outline" size={12} color={colors.textTertiary} />
            <Text style={[Typography.caption, { color: colors.textSecondary }]}>
              {patient.last_visit_date ? `Last visit: ${formatDate(patient.last_visit_date)}` : 'No visits on record'}
            </Text>
          </View>
          {patient.blood_group && (
            <View style={styles.metaRow}>
              <Ionicons name="water-outline" size={12} color={colors.error} />
              <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                {patient.blood_group}
              </Text>
            </View>
          )}
        </View>

        <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} style={styles.chevron} />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: Spacing.sm,
  },
  avatar: { flexShrink: 0 },
  info: { flex: 1, gap: 3 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  chevron: { flexShrink: 0 },
});
