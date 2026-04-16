import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Skeleton } from '@/shared/ui';
import { Spacing } from '@/shared/ui/tokens/spacing';

export function AppointmentCardSkeleton() {
  const { colors } = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.row}>
        <Skeleton.Circle size={44} />
        <View style={styles.content}>
          <Skeleton width="60%" height={16} borderRadius={6} />
          <Skeleton width="40%" height={13} borderRadius={5} style={{ marginTop: 6 }} />
          <View style={styles.metaRow}>
            <Skeleton width={90} height={12} borderRadius={4} />
            <Skeleton width={60} height={12} borderRadius={4} />
          </View>
        </View>
        <Skeleton width={70} height={24} borderRadius={20} />
      </View>
      <View style={[styles.footer, { borderTopColor: colors.borderLight }]}>
        <Skeleton width="35%" height={12} borderRadius={4} />
        <Skeleton width="25%" height={12} borderRadius={4} />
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
  metaRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
});
