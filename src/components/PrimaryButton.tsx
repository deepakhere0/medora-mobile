import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import { colors, radii, typography } from '../theme/colors';

type Variant = 'primary' | 'secondary' | 'ghost';

interface PrimaryButtonProps {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle | ViewStyle[];
  fullWidth?: boolean;
}

export default function PrimaryButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  fullWidth = true,
}: PrimaryButtonProps) {
  const isInert = disabled || loading;

  const containerStyle = [
    styles.base,
    styles[variant],
    fullWidth && styles.fullWidth,
    isInert && styles.inert,
    style,
  ];

  const textColor =
    variant === 'primary' ? colors.textOnPrimary
    : variant === 'secondary' ? colors.primary
    : colors.textPrimary;

  return (
    <Pressable
      onPress={isInert ? undefined : onPress}
      style={({ pressed }) => [
        ...containerStyle,
        pressed && !isInert && styles.pressed,
      ]}
      android_ripple={
        isInert ? null : { color: 'rgba(255,255,255,0.15)', borderless: false }
      }
      accessibilityRole="button"
      accessibilityState={{ disabled: isInert }}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={textColor}
        />
      ) : (
        <Text style={[styles.label, { color: textColor }]}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: radii.pill,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  primary: {
    backgroundColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.primaryLight,
  },
  ghost: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: {
    opacity: 0.85,
  },
  inert: {
    opacity: 0.6,
  },
  label: {
    ...typography.button,
  },
});
