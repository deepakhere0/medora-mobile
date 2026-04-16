import React, { useRef, useCallback } from 'react';
import {
  Pressable,
  Text,
  ActivityIndicator,
  StyleSheet,
  View,
  Animated,
  type ViewStyle,
  type TextStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { BorderRadius, Spacing } from '@/shared/ui/tokens/spacing';
import { Typography } from '@/shared/ui/tokens/typography';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  hapticFeedback?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
};

const SIZE_CONFIG: Record<ButtonSize, {
  height: number;
  radius: number;
  textStyle: TextStyle;
  paddingH: number;
}> = {
  sm: { height: 40, radius: 10, textStyle: Typography.buttonSmall, paddingH: Spacing.md },
  md: { height: 48, radius: 12, textStyle: Typography.button,      paddingH: Spacing.lg },
  lg: { height: 56, radius: 14, textStyle: Typography.button,      paddingH: Spacing['2xl'] },
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  hapticFeedback = true,
  icon,
  style,
}: ButtonProps) {
  const { colors } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const isDisabled = disabled || loading;
  const sizeConf = SIZE_CONFIG[size];

  const handlePressIn = useCallback(() => {
    if (isDisabled) return;
    if (hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 0.97,
        speed: 30,
        bounciness: 4,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0.9,
        duration: 80,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isDisabled, hapticFeedback, scaleAnim, opacityAnim]);

  const handlePressOut = useCallback(() => {
    if (isDisabled) return;
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        speed: 30,
        bounciness: 6,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isDisabled, scaleAnim, opacityAnim]);

  // Determine background colors per variant
  const variantStyle = getVariantStyle(variant, colors);

  const content = (
    <View style={styles.inner}>
      {loading ? (
        <ActivityIndicator
          color={variant === 'outline' || variant === 'ghost' ? colors.primary : '#fff'}
          size="small"
        />
      ) : (
        <>
          {icon && <View style={styles.iconWrapper}>{icon}</View>}
          <Text
            style={[
              sizeConf.textStyle,
              styles.label,
              { color: variantStyle.textColor },
            ]}
          >
            {title}
          </Text>
        </>
      )}
    </View>
  );

  return (
    <Animated.View
      style={[
        fullWidth && styles.fullWidth,
        { transform: [{ scale: scaleAnim }], opacity: isDisabled ? 0.4 : opacityAnim },
        style,
      ]}
    >
      <Pressable
        onPress={isDisabled ? undefined : onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={{ borderRadius: sizeConf.radius, overflow: 'hidden' }}
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled, busy: loading }}
      >
        {variant === 'primary' ? (
          <LinearGradient
            colors={[colors.primary, colors.primaryDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              styles.base,
              {
                height: sizeConf.height,
                paddingHorizontal: sizeConf.paddingH,
                ...(colors.shadowMd as object),
                shadowColor: colors.primary,
              },
            ]}
          >
            {content}
          </LinearGradient>
        ) : (
          <View
            style={[
              styles.base,
              {
                height: sizeConf.height,
                paddingHorizontal: sizeConf.paddingH,
                backgroundColor: variantStyle.bg,
                borderWidth: variantStyle.borderWidth,
                borderColor: variantStyle.borderColor,
                ...(variant === 'secondary' ? (colors.shadowMd as object) : {}),
                ...(variant === 'secondary' ? { shadowColor: colors.secondary } : {}),
              },
            ]}
          >
            {content}
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

function getVariantStyle(
  variant: ButtonVariant,
  colors: ReturnType<typeof useTheme>['colors']
) {
  switch (variant) {
    case 'primary':
      return { bg: colors.primary, textColor: '#fff', borderWidth: 0, borderColor: 'transparent' };
    case 'secondary':
      return { bg: colors.secondary, textColor: '#fff', borderWidth: 0, borderColor: 'transparent' };
    case 'outline':
      return { bg: 'transparent', textColor: colors.primary, borderWidth: 1.5, borderColor: colors.primary };
    case 'ghost':
      return { bg: 'transparent', textColor: colors.primary, borderWidth: 0, borderColor: 'transparent' };
    case 'danger':
      return { bg: colors.error, textColor: '#fff', borderWidth: 0, borderColor: 'transparent' };
  }
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    letterSpacing: 0.1,
  },
});
