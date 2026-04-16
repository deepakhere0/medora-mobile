import React, { useEffect, useRef } from 'react';
import {
  View,
  Animated,
  Easing,
  StyleSheet,
  type ViewStyle,
  type DimensionValue,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';

export type SkeletonProps = {
  width?: DimensionValue;
  height: number;
  borderRadius?: number;
  style?: ViewStyle;
};

function SkeletonBase({
  width = '100%',
  height,
  borderRadius = 8,
  style,
}: SkeletonProps) {
  const { colors, isDark } = useTheme();
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 1200,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    anim.start();
    return () => anim.stop();
  }, [shimmerAnim]);

  // Shimmer translates across the container (fixed large range covers any mobile width)
  const translateX = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-220, 520],
  });

  const shimmerHighlight = isDark
    ? 'rgba(255,255,255,0.07)'
    : 'rgba(255,255,255,0.85)';

  return (
    <View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: colors.backgroundTertiary,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { transform: [{ translateX }] },
        ]}
      >
        <LinearGradient
          colors={['transparent', shimmerHighlight, 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{ width: 220, height: '100%' }}
        />
      </Animated.View>
    </View>
  );
}

// ─── Static variant helpers ───────────────────────────────────────────────────

function Circle({ size }: { size: number }) {
  return <SkeletonBase width={size} height={size} borderRadius={size / 2} />;
}

function Rect({
  width,
  height,
  borderRadius = 8,
}: {
  width: DimensionValue;
  height: number;
  borderRadius?: number;
}) {
  return <SkeletonBase width={width} height={height} borderRadius={borderRadius} />;
}

function TextLines({ lines = 3 }: { lines?: number }) {
  return (
    <View style={{ gap: 8 }}>
      {Array.from({ length: lines }).map((_, i) => (
        <SkeletonBase
          key={i}
          width={i === lines - 1 ? '65%' : '100%'}
          height={14}
          borderRadius={4}
        />
      ))}
    </View>
  );
}

// Attach statics
export const Skeleton = Object.assign(SkeletonBase, {
  Circle,
  Rect,
  Text: TextLines,
});
