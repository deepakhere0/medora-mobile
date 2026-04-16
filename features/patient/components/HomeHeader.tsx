import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';
import { Avatar } from '@/shared/ui';

type Props = {
  name: string;
  avatarUrl?: string;
  hasNotifications?: boolean;
};

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function HomeHeader({ name, avatarUrl, hasNotifications = false }: Props) {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {/* Left: greeting + name */}
      <View style={styles.textBlock}>
        <Text style={[Typography.bodySmall, { color: colors.textSecondary }]}>
          {getGreeting()} 👋
        </Text>
        <Text style={[Typography.h2, { color: colors.text }]} numberOfLines={1}>
          {name.split(' ')[0]}
        </Text>
      </View>

      {/* Right: notification bell + avatar */}
      <View style={styles.actions}>
        {/* Notification bell */}
        <TouchableOpacity
          style={[styles.bellBtn, { backgroundColor: colors.backgroundSecondary }]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          }}
          activeOpacity={0.7}
        >
          <Ionicons name="notifications-outline" size={20} color={colors.text} />
          {hasNotifications && (
            <View style={[styles.notifDot, { backgroundColor: colors.error }]} />
          )}
        </TouchableOpacity>

        {/* Avatar → profile */}
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            router.push('/(patient)/(tabs)/profile' as any);
          }}
          activeOpacity={0.85}
        >
          <Avatar name={name} uri={avatarUrl} size="md" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: Spacing.lg,
  },
  textBlock: { flex: 1, gap: 2 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  bellBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notifDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#fff',
  },
});
