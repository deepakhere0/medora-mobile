import React, { useRef, useState, useCallback } from 'react';
import { View, Text, Animated, StyleSheet, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export type AvatarProps = {
  uri?: string;
  name: string;
  size?: AvatarSize;
  /** Override gradient with a flat color */
  color?: string;
  /** Show green online dot */
  online?: boolean;
  style?: ViewStyle;
};

const SIZE_MAP: Record<AvatarSize, number> = {
  xs: 28,
  sm: 36,
  md: 44,
  lg: 56,
  xl: 80,
};

const FONT_SIZE_MAP: Record<AvatarSize, number> = {
  xs: 11,
  sm: 13,
  md: 16,
  lg: 20,
  xl: 30,
};

const DOT_SIZE_MAP: Record<AvatarSize, number> = {
  xs: 7,
  sm: 9,
  md: 11,
  lg: 13,
  xl: 16,
};

// Deterministic gradient pairs from name hash
const GRADIENTS: [string, string][] = [
  ['#667EEA', '#764BA2'],
  ['#06B6D4', '#0EA5E9'],
  ['#10B981', '#059669'],
  ['#F59E0B', '#D97706'],
  ['#EF4444', '#DC2626'],
  ['#8B5CF6', '#7C3AED'],
  ['#EC4899', '#DB2777'],
  ['#F97316', '#EA580C'],
];

function hashName(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i++) {
    h = ((h << 5) - h + name.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function getGradient(name: string): [string, string] {
  return GRADIENTS[hashName(name) % GRADIENTS.length];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Avatar({
  uri,
  name,
  size = 'md',
  color,
  online = false,
  style,
}: AvatarProps) {
  const { colors } = useTheme();
  const dim = SIZE_MAP[size];
  const fontSize = FONT_SIZE_MAP[size];
  const dotSize = DOT_SIZE_MAP[size];
  const initials = getInitials(name);
  const gradient = getGradient(name);

  // Image load animation
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [imageError, setImageError] = useState(false);

  const handleImageLoad = useCallback(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  const circleStyle: ViewStyle = {
    width: dim,
    height: dim,
    borderRadius: dim / 2,
    overflow: 'hidden',
  };

  const showImage = !!uri && !imageError;

  return (
    <View style={[{ position: 'relative' }, style]}>
      {/* Initials / gradient fallback — always rendered as base layer */}
      <View style={circleStyle}>
        {color ? (
          <View style={[styles.fill, { backgroundColor: color }]}>
            <Text style={[styles.initials, { fontSize }]}>{initials}</Text>
          </View>
        ) : (
          <LinearGradient
            colors={gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.fill}
          >
            <Text style={[styles.initials, { fontSize }]}>{initials}</Text>
          </LinearGradient>
        )}
      </View>

      {/* Image overlay with fade-in */}
      {showImage && (
        <Animated.View
          style={[
            StyleSheet.absoluteFillObject,
            circleStyle,
            { opacity: fadeAnim },
          ]}
        >
          <Image
            source={{ uri }}
            style={styles.fill}
            contentFit="cover"
            onLoad={handleImageLoad}
            onError={() => setImageError(true)}
          />
        </Animated.View>
      )}

      {/* Skeleton shimmer while image is loading */}
      {showImage && (
        <Animated.View
          style={[
            StyleSheet.absoluteFillObject,
            circleStyle,
            {
              backgroundColor: colors.backgroundTertiary,
              opacity: fadeAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 0],
              }),
            },
          ]}
          pointerEvents="none"
        />
      )}

      {/* Online indicator */}
      {online && (
        <View
          style={[
            styles.onlineDot,
            {
              width: dotSize,
              height: dotSize,
              borderRadius: dotSize / 2,
              backgroundColor: colors.success,
              borderColor: colors.background,
              bottom: size === 'xs' ? 0 : 1,
              right: size === 'xs' ? 0 : 1,
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  initials: {
    color: '#ffffff',
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.5,
  },
  onlineDot: {
    position: 'absolute',
    borderWidth: 2,
  },
});
