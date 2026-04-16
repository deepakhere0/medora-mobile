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

export function DoctorHomeHeader({ name, avatarUrl, hasNotifications = false }: Props) {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {/* Left: greeting + name + purple accent line */}
      <View style={styles.textBlock}>
        <Text style={[Typography.bodySmall, { color: colors.textSecondary }]}>
          {getGreeting()} 👋
        </Text>
        <View style={styles.nameRow}>
          <Text style={[Typography.h2, { color: colors.text }]} numberOfLines={1}>
            Dr. {name.split(' ')[0]}
          </Text>
          {/* PRO badge */}
          <View style={[styles.proBadge, { backgroundColor: colors.doctorLight }]}>
            <Text style={[Typography.caption, { color: colors.doctor, fontFamily: 'Inter_700Bold', fontSize: 9, letterSpacing: 0.5 }]}>
              PRO
            </Text>
          </View>
        </View>
        {/* Purple accent underline */}
        <View style={[styles.accentLine, { backgroundColor: colors.doctor }]} />
      </View>

      {/* Right: notification + avatar */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.bellBtn, { backgroundColor: colors.backgroundSecondary }]}
          onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})}
          activeOpacity={0.7}
        >
          <Ionicons name="notifications-outline" size={20} color={colors.text} />
          {hasNotifications && (
            <View style={[styles.notifDot, { backgroundColor: colors.error, borderColor: colors.background }]} />
          )}
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            router.push('/(doctor)/(tabs)/profile' as any);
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
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  proBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  accentLine: {
    height: 3,
    width: 32,
    borderRadius: 2,
    marginTop: 4,
  },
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
  },
});
