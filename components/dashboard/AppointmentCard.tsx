import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { COLORS, GRADIENTS, SHADOWS } from '@/constants/theme';

interface Props {
  doctorName: string;
  specialty: string;
  date: string;
  onPress: () => void;
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map(w => w[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();
}

export default function AppointmentCard({ doctorName, specialty, date, onPress }: Props) {
  return (
    <Pressable style={[styles.card, SHADOWS.card]} onPress={onPress}>
      <View style={styles.top}>
        <LinearGradient colors={GRADIENTS.primary} style={styles.avatar}>
          <Text style={styles.avatarText}>{getInitials(doctorName)}</Text>
        </LinearGradient>
        <View style={styles.info}>
          <Text style={styles.docName}>{doctorName}</Text>
          <Text style={styles.specialty}>{specialty}</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Video Consult</Text>
        </View>
      </View>
      <View style={styles.divider} />
      <View style={styles.bottom}>
        <View style={styles.chipRow}>
          <Feather name="calendar" size={14} color={COLORS.textMuted} />
          <Text style={styles.chipText}>{date}</Text>
        </View>
        <View style={styles.activeDot} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 14,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  avatarText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  info: {
    flex: 1,
  },
  docName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 2,
  },
  specialty: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  badge: {
    backgroundColor: COLORS.blue + '15',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.blue,
  },
  divider: {
    height: 1,
    backgroundColor: '#E8EDF5',
    marginBottom: 12,
  },
  bottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.success,
  },
});
