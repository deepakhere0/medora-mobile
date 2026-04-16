import React, { useRef, useCallback } from 'react';
import {
  Pressable,
  Animated,
  StyleSheet,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';

export type IconButtonVariant = 'filled' | 'outline' | 'ghost';
export type IconButtonSize = 'sm' | 'md' | 'lg';

export type IconButtonProps = {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  onPress: () => void;
  size?: IconButtonSize;
  variant?: IconButtonVariant;
  /** Override icon/border color */
  color?: string;
  disabled?: boolean;
  hapticFeedback?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
};

const SIZE_MAP: Record<IconButtonSize, { container: number; icon: number; radius: number }> = {
  sm: { container: 32, icon: 16, radius: 10 },
  md: { container: 44, icon: 22, radius: 12 },
  lg: { container: 56, icon: 28, radius: 16 },
};

export function IconButton({
  icon,
  onPress,
  size = 'md',
  variant = 'ghost',
  color,
  disabled = false,
  hapticFeedback = true,
  style,
  accessibilityLabel,
}: IconButtonProps) {
  const { colors } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const conf = SIZE_MAP[size];

  const resolvedColor = color ?? colors.primary;

  const handlePressIn = useCallback(() => {
    if (disabled) return;
    if (hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    Animated.spring(scaleAnim, {
      toValue: 0.92,
      speed: 30,
      bounciness: 4,
      useNativeDriver: true,
    }).start();
  }, [disabled, hapticFeedback, scaleAnim]);

  const handlePressOut = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      speed: 28,
      bounciness: 6,
      useNativeDriver: true,
    }).start();
  }, [scaleAnim]);

  const bgColor =
    variant === 'filled'
      ? resolvedColor
      : variant === 'outline'
      ? 'transparent'
      : 'transparent';

  return (
    <Animated.View
      style={[
        { transform: [{ scale: scaleAnim }], opacity: disabled ? 0.4 : 1 },
        style,
      ]}
    >
      <Pressable
        onPress={disabled ? undefined : onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={[
          styles.container,
          {
            width: conf.container,
            height: conf.container,
            borderRadius: conf.radius,
            backgroundColor: bgColor,
            borderWidth: variant === 'outline' ? 1.5 : 0,
            borderColor: variant === 'outline' ? resolvedColor : 'transparent',
          },
        ]}
      >
        <Ionicons
          name={icon}
          size={conf.icon}
          color={variant === 'filled' ? '#fff' : resolvedColor}
        />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
