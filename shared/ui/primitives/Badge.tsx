import React from 'react';
import { View, Text, StyleSheet, type ViewStyle } from 'react-native';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { BorderRadius } from '@/shared/ui/tokens/spacing';
import { Typography } from '@/shared/ui/tokens/typography';

export type BadgeVariant = 'success' | 'warning' | 'error' | 'info' | 'default';
export type BadgeSize = 'sm' | 'md';

export type BadgeProps = {
  text: string;
  variant?: BadgeVariant;
  size?: BadgeSize;
  /** Small colored dot before text */
  dot?: boolean;
  /** Icon element before text */
  icon?: React.ReactNode;
  style?: ViewStyle;
};

const SIZE_CONFIG: Record<BadgeSize, { paddingH: number; paddingV: number }> = {
  sm: { paddingH: 12, paddingV: 4 },
  md: { paddingH: 14, paddingV: 6 },
};

export function Badge({
  text,
  variant = 'default',
  size = 'md',
  dot = false,
  icon,
  style,
}: BadgeProps) {
  const { colors } = useTheme();
  const sizeConf = SIZE_CONFIG[size];
  const variantColors = getVariantColors(variant, colors);

  return (
    <View
      style={[
        styles.base,
        {
          backgroundColor: variantColors.bg,
          paddingHorizontal: sizeConf.paddingH,
          paddingVertical: sizeConf.paddingV,
        },
        style,
      ]}
    >
      {dot && (
        <View
          style={[
            styles.dot,
            { backgroundColor: variantColors.text },
          ]}
        />
      )}
      {icon && <View style={styles.icon}>{icon}</View>}
      <Text
        style={[
          Typography.caption,
          styles.text,
          { color: variantColors.text },
        ]}
        numberOfLines={1}
      >
        {text}
      </Text>
    </View>
  );
}

function getVariantColors(
  variant: BadgeVariant,
  colors: ReturnType<typeof useTheme>['colors']
) {
  switch (variant) {
    case 'success':
      return { bg: colors.successLight, text: colors.success };
    case 'warning':
      return { bg: colors.warningLight, text: colors.warning };
    case 'error':
      return { bg: colors.errorLight, text: colors.error };
    case 'info':
      return { bg: colors.infoLight, text: colors.info };
    case 'default':
    default:
      return { bg: colors.backgroundTertiary, text: colors.textSecondary };
  }
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: BorderRadius.full,
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  icon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontFamily: 'Inter_600SemiBold',
  },
});
