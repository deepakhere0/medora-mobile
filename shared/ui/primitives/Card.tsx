import React, { useRef, useCallback } from 'react';
import {
  Pressable,
  View,
  Animated,
  StyleSheet,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { BorderRadius, Spacing, type SpacingKey } from '@/shared/ui/tokens/spacing';

export type CardVariant = 'elevated' | 'outlined' | 'filled';

export type CardProps = {
  children: React.ReactNode;
  variant?: CardVariant;
  padding?: SpacingKey;
  onPress?: () => void;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  style?: ViewStyle;
};

export function Card({
  children,
  variant = 'elevated',
  padding = 'lg',
  onPress,
  header,
  footer,
  style,
}: CardProps) {
  const { colors } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = useCallback(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 0.98,
        speed: 25,
        bounciness: 3,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0.92,
        duration: 80,
        useNativeDriver: true,
      }),
    ]).start();
  }, [scaleAnim, opacityAnim]);

  const handlePressOut = useCallback(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        speed: 25,
        bounciness: 5,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  }, [scaleAnim, opacityAnim]);

  const variantStyle = getVariantStyle(variant, colors);

  const containerStyle: ViewStyle = {
    borderRadius: 16,
    ...variantStyle,
    overflow: 'visible',
  };

  const innerContent = (
    <>
      {header && (
        <View
          style={[
            styles.header,
            { borderBottomColor: colors.border, paddingHorizontal: Spacing[padding], paddingTop: Spacing[padding] },
          ]}
        >
          {header}
        </View>
      )}
      <View style={{ padding: Spacing[padding] }}>{children}</View>
      {footer && (
        <View
          style={[
            styles.footer,
            { borderTopColor: colors.border, paddingHorizontal: Spacing[padding], paddingBottom: Spacing[padding] },
          ]}
        >
          {footer}
        </View>
      )}
    </>
  );

  if (onPress) {
    return (
      <Animated.View
        style={[
          containerStyle,
          style,
          { transform: [{ scale: scaleAnim }], opacity: opacityAnim },
        ]}
      >
        <Pressable
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={{ borderRadius: 16, overflow: 'hidden' }}
          accessibilityRole="button"
        >
          {innerContent}
        </Pressable>
      </Animated.View>
    );
  }

  return (
    <View style={[containerStyle, style]}>
      {innerContent}
    </View>
  );
}

function getVariantStyle(
  variant: CardVariant,
  colors: ReturnType<typeof useTheme>['colors']
): ViewStyle {
  switch (variant) {
    case 'elevated':
      return {
        backgroundColor: colors.surface,
        ...(colors.shadowMd as object),
      };
    case 'outlined':
      return {
        backgroundColor: colors.surface,
        borderWidth: 1.5,
        borderColor: colors.border,
      };
    case 'filled':
      return {
        backgroundColor: colors.backgroundSecondary,
      };
  }
}

const styles = StyleSheet.create({
  header: {
    borderBottomWidth: 1,
    paddingBottom: Spacing.md,
  },
  footer: {
    borderTopWidth: 1,
    paddingTop: Spacing.md,
  },
});
