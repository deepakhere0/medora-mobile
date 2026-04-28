import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { COLORS, GRADIENTS, SHADOWS } from '@/constants/theme';

interface Props {
  name: string;
  onAvatarPress: () => void;
  onBellPress: () => void;
  onHeartPress: () => void;
}

export default function DashboardHeader({ name, onAvatarPress, onBellPress, onHeartPress }: Props) {
  const initials = name
    .split(' ')
    .map(w => w[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  const firstName = name.split(' ')[0];
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good Morning 👋' : hour < 18 ? 'Good Afternoon 👋' : 'Good Evening 👋';

  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <Pressable onPress={onAvatarPress}>
          <LinearGradient colors={GRADIENTS.primary} style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </LinearGradient>
        </Pressable>
        <View>
          <Text style={styles.greeting}>{greeting}</Text>
          <Text style={styles.name}>{firstName}</Text>
        </View>
      </View>
      <View style={styles.actions}>
        <Pressable style={styles.iconBtn} onPress={onBellPress}>
          <Feather name="bell" size={20} color={COLORS.textDark} />
        </Pressable>
        <Pressable style={styles.iconBtn} onPress={onHeartPress}>
          <Feather name="heart" size={20} color={COLORS.textDark} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  greeting: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  name: {
    fontSize: 15,
    color: COLORS.textDark,
    fontWeight: '700',
    marginTop: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.card,
  },
});
