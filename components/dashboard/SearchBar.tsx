import React from 'react';
import { View, TextInput, Pressable, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '@/constants/theme';

interface Props {
  value: string;
  onChangeText: (t: string) => void;
  onAskAI: () => void;
}

export default function SearchBar({ value, onChangeText, onAskAI }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.inputWrap}>
        <Feather name="search" size={18} color={COLORS.textXLight} />
        <TextInput
          style={styles.input}
          placeholder="Search doctors, symptoms…"
          placeholderTextColor={COLORS.textXLight}
          value={value}
          onChangeText={onChangeText}
        />
      </View>
      <Pressable style={styles.aiBtn} onPress={onAskAI}>
        <Feather name="zap" size={15} color={COLORS.purple} />
        <Text style={styles.aiLabel}>Ask AI</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  inputWrap: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.card,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 10,
    ...SHADOWS.card,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textDark,
    fontWeight: '500',
  },
  aiBtn: {
    height: 48,
    borderRadius: 24,
    paddingHorizontal: 14,
    backgroundColor: COLORS.card,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: COLORS.purple + '40',
    ...SHADOWS.card,
  },
  aiLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.purple,
  },
});
