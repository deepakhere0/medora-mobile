import React from 'react';
import { View, TextInput, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '@/constants/theme';

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  onClear: () => void;
}

export default function RecordSearchBar({ value, onChangeText, onClear }: Props) {
  return (
    <View style={[styles.bar, SHADOWS.card]}>
      <Ionicons name="search-outline" size={16} color={COLORS.textXLight} />
      <TextInput
        style={styles.input}
        placeholder="Search records…"
        placeholderTextColor={COLORS.textXLight}
        value={value}
        onChangeText={onChangeText}
        autoFocus
      />
      {!!value && (
        <Pressable onPress={onClear} hitSlop={8}>
          <Ionicons name="close-circle" size={16} color={COLORS.textXLight} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
    gap: 10,
    marginTop: 12,
    marginBottom: 4,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textDark,
    fontWeight: '500',
  },
});
