import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '@/constants/theme';

interface Props {
  subtitle?: string;
  showSearch: boolean;
  onBack: () => void;
  onSearchToggle: () => void;
}

export default function RecordsHeader({ subtitle, showSearch, onBack, onSearchToggle }: Props) {
  return (
    <View style={styles.row}>
      <View>
        <Pressable style={styles.backRow} onPress={onBack} hitSlop={8}>
          <Ionicons name="arrow-back" size={16} color={COLORS.textMuted} />
          <Text style={styles.backLabel}>Dashboard</Text>
        </Pressable>
        <Text style={styles.title}>My Records</Text>
        {subtitle !== undefined && (
          <Text style={styles.subtitle}>{subtitle}</Text>
        )}
      </View>
      <Pressable style={styles.searchBtn} onPress={onSearchToggle}>
        <Ionicons
          name={showSearch ? 'close' : 'search-outline'}
          size={17}
          color={COLORS.textDark}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  backLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  subtitle: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '500',
    marginTop: 1,
  },
  searchBtn: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.card,
  },
});
