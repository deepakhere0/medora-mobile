import React from 'react';
import { View, Text, StyleSheet, type ViewStyle } from 'react-native';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';

export type DividerProps = {
  text?: string;
  /** Horizontal margin on each side of the line */
  marginH?: number;
  style?: ViewStyle;
};

export function Divider({ text, marginH = 0, style }: DividerProps) {
  const { colors } = useTheme();

  if (text) {
    return (
      <View style={[styles.row, { marginHorizontal: marginH }, style]}>
        <View style={[styles.line, { backgroundColor: colors.border }]} />
        <Text style={[Typography.caption, styles.label, { color: colors.textTertiary }]}>
          {text}
        </Text>
        <View style={[styles.line, { backgroundColor: colors.border }]} />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.solo,
        { backgroundColor: colors.borderLight, marginHorizontal: marginH },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  solo: {
    height: 1,
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  line: {
    flex: 1,
    height: 1,
  },
  label: {
    paddingHorizontal: Spacing.xs,
  },
});
