import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { COLORS } from '@/constants/theme';

const SPECIALITIES = [
  { name: 'General',   color: '#2A7EFF', icon: '🩺' },
  { name: 'Dentist',   color: '#7C5CFC', icon: '🦷' },
  { name: 'Ophthal',   color: '#FF6B6B', icon: '👁️' },
  { name: 'Nutrition', color: '#34C759', icon: '🥗' },
  { name: 'Neuro',     color: '#FF9F0A', icon: '🧠' },
  { name: 'Cardio',    color: '#FF6B6B', icon: '❤️' },
  { name: 'Ortho',     color: '#5AC8FA', icon: '🦴' },
  { name: 'Derma',     color: '#7C5CFC', icon: '🔬' },
] as const;

interface Props {
  onSeeAll: () => void;
  onSelect: (name: string) => void;
}

export default function SpecialityGrid({ onSeeAll, onSelect }: Props) {
  return (
    <View>
      <View style={styles.header}>
        <Text style={styles.title}>Doctor Speciality</Text>
        <Pressable onPress={onSeeAll}>
          <Text style={styles.seeAll}>See All</Text>
        </Pressable>
      </View>
      <View style={styles.grid}>
        {SPECIALITIES.map(s => (
          <Pressable key={s.name} style={styles.item} onPress={() => onSelect(s.name)}>
            <View style={[styles.iconBox, { backgroundColor: s.color + '18' }]}>
              <Text style={styles.emoji}>{s.icon}</Text>
            </View>
            <Text style={styles.label}>{s.name}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.blue,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  item: {
    width: '21%',
    alignItems: 'center',
    gap: 7,
  },
  iconBox: {
    width: 56,
    height: 56,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 22,
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textMid,
    textAlign: 'center',
    lineHeight: 14,
  },
});
