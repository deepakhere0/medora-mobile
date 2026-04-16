import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Skeleton } from '@/shared/ui';
import { Spacing } from '@/shared/ui/tokens/spacing';

export function DoctorAppointmentSkeleton() {
  const { colors } = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.row}>
        <Skeleton.Circle size={44} />
        <View style={styles.content}>
          <Skeleton width="55%" height={16} borderRadius={6} />
          <Skeleton width="70%" height={12} borderRadius={4} style={{ marginTop: 6 }} />
          <Skeleton width="40%" height={12} borderRadius={4} style={{ marginTop: 4 }} />
        </View>
        <Skeleton width={72} height={24} borderRadius={20} />
      </View>
      <View style={[styles.footer, { borderTopColor: colors.borderLight }]}>
        <Skeleton width="42%" height={32} borderRadius={10} />
        <Skeleton width="42%" height={32} borderRadius={10} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  content: { flex: 1, gap: 6 },
  footer: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
  },
});
