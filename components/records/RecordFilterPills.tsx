import React from 'react';
import { View, Text, Pressable, FlatList, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { COLORS } from '@/constants/theme';

export interface FilterItem {
  key: string;
  label: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  color: string;
}

interface Props {
  filters: FilterItem[];
  activeKey: string;
  onSelect: (key: string) => void;
}

export default function RecordFilterPills({ filters, activeKey, onSelect }: Props) {
  return (
    <FlatList
      horizontal
      data={filters}
      keyExtractor={f => f.key}
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.content}
      renderItem={({ item: f }) => {
        const active = activeKey === f.key;
        return (
          <Pressable
            style={[
              styles.pill,
              active && {
                backgroundColor: f.color,
                shadowColor: f.color,
                shadowOpacity: 0.35,
                shadowRadius: 6,
                elevation: 4,
              },
            ]}
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              onSelect(f.key);
            }}
          >
            <Ionicons name={f.icon} size={12} color={active ? COLORS.card : COLORS.textMuted} />
            <Text style={[styles.label, active && { color: COLORS.card }]}>{f.label}</Text>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  scroll: {
    marginTop: 14,
    marginBottom: 18,
  },
  content: {
    gap: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 32,
    borderRadius: 16,
    paddingHorizontal: 12,
    backgroundColor: COLORS.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
});
