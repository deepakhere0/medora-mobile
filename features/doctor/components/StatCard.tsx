import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';

export type StatCardProps = {
  title: string;
  value: string | number;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  color: string;
  bgColor?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
};

const TREND_ICON: Record<'up' | 'down' | 'neutral', React.ComponentProps<typeof Ionicons>['name']> = {
  up:      'trending-up',
  down:    'trending-down',
  neutral: 'remove-outline',
};

export function StatCard({ title, value, icon, color, bgColor, trend, trendValue }: StatCardProps) {
  const { colors } = useTheme();
  const iconBg = bgColor ?? `${color}18`;

  const trendColor =
    trend === 'up' ? colors.success :
    trend === 'down' ? colors.error :
    colors.textTertiary;

  return (
    <View style={[styles.card, {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      shadowColor: colors.shadowMd.shadowColor,
      shadowOffset: colors.shadowMd.shadowOffset,
      shadowOpacity: colors.shadowMd.shadowOpacity,
      shadowRadius: colors.shadowMd.shadowRadius,
      elevation: colors.shadowMd.elevation,
    }]}>
      {/* Left accent bar */}
      <View style={[styles.accentBar, { backgroundColor: color }]} />

      <View style={styles.body}>
        {/* Icon circle */}
        <View style={[styles.iconCircle, { backgroundColor: iconBg }]}>
          <Ionicons name={icon} size={20} color={color} />
        </View>

        {/* Value row */}
        <View style={styles.valueRow}>
          <Text style={[Typography.h2, { color, lineHeight: 36 }]} numberOfLines={1} adjustsFontSizeToFit>
            {value}
          </Text>
          {trend && (
            <View style={styles.trendBadge}>
              <Ionicons name={TREND_ICON[trend]} size={12} color={trendColor} />
              {trendValue && (
                <Text style={[Typography.caption, { color: trendColor, fontFamily: 'Inter_600SemiBold' }]}>
                  {trendValue}
                </Text>
              )}
            </View>
          )}
        </View>

        <Text style={[Typography.caption, { color: colors.textSecondary }]} numberOfLines={2}>
          {title}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    flexDirection: 'row',
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    minWidth: 0,
  },
  accentBar: {
    width: 4,
    borderRadius: 0,
  },
  body: {
    flex: 1,
    padding: Spacing.lg,
    gap: Spacing.xs,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.xs,
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginBottom: 4,
  },
});
