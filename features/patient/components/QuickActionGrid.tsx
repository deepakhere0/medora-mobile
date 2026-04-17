import React, { useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, Alert, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';

type Action = {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  color: string;
  bgColor: string;
  onPress: () => void;
};

function handleEmergency() {
  Alert.alert('Emergency', 'Call emergency services?', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Call 112', style: 'destructive', onPress: () => Linking.openURL('tel:112') },
  ]);
}

function ActionTile({ icon, label, color, bgColor, onPress }: Action) {
  const { colors } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    Animated.spring(scaleAnim, { toValue: 0.94, speed: 30, bounciness: 4, useNativeDriver: true }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, speed: 28, bounciness: 6, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={[styles.tile, { transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
        activeOpacity={1}
        style={[styles.tilePressable, {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          shadowColor: colors.shadowSm.shadowColor,
          shadowOffset: colors.shadowSm.shadowOffset,
          shadowOpacity: colors.shadowSm.shadowOpacity,
          shadowRadius: colors.shadowSm.shadowRadius,
          elevation: colors.shadowSm.elevation,
        }]}
        accessibilityRole="button"
        accessibilityLabel={label}
      >
        <View style={[styles.iconBubble, { backgroundColor: bgColor }]}>
          <Ionicons name={icon} size={22} color={color} />
        </View>
        <Text style={[Typography.label, { color: colors.text, textAlign: 'center' }]} numberOfLines={2}>
          {label}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

export function QuickActionGrid() {
  const { colors } = useTheme();

  const ACTIONS: Action[] = [
    {
      icon: 'search-outline',
      label: 'Find Doctor',
      color: colors.primary,
      bgColor: colors.primaryLight,
      onPress: () => router.push('/(patient)/find-doctor' as any),
    },
    {
      icon: 'calendar-outline',
      label: 'My Records',
      color: colors.doctor,
      bgColor: colors.doctorLight,
      onPress: () => router.push('/(patient)/(tabs)/records' as any),
    },
    {
      icon: 'sparkles-outline',
      label: 'AI Health Chat',
      color: '#7C3AED',
      bgColor: '#EDE9FE',
      onPress: () => router.push('/(patient)/ai-chat' as any),
    },
    {
      icon: 'warning-outline',
      label: 'Emergency',
      color: colors.error,
      bgColor: colors.errorLight,
      onPress: handleEmergency,
    },
  ];

  return (
    <View style={styles.grid}>
      {ACTIONS.map((action) => (
        <ActionTile key={action.label} {...action} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { width: '47%', height: 100 },
  tilePressable: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  iconBubble: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
