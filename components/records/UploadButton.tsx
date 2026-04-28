import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, GRADIENTS } from '@/constants/theme';

interface Props {
  onPress: () => void;
  variant: 'fab' | 'empty-cta';
  label?: string;
}

export default function UploadButton({ onPress, variant, label }: Props) {
  if (variant === 'fab') {
    return (
      <Pressable style={styles.fabWrapper} onPress={onPress}>
        <LinearGradient
          colors={GRADIENTS.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fab}
        >
          <Ionicons name="add" size={16} color="#FFFFFF" />
          <Text style={styles.fabLabel}>Upload Record</Text>
        </LinearGradient>
      </Pressable>
    );
  }

  return (
    <Pressable
      style={styles.ctaBtn}
      hitSlop={{ top: 12, bottom: 12, left: 20, right: 20 }}
      onPress={onPress}
    >
      <Text style={styles.ctaLabel}>{label ?? 'Upload'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fabWrapper: {
    position: 'absolute',
    bottom: 96,
    right: 20,
    zIndex: 50,
  },
  fab: {
    height: 46,
    borderRadius: 23,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    shadowColor: COLORS.blue,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 8,
  },
  fabLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  ctaBtn: {
    height: 46,
    borderRadius: 23,
    paddingHorizontal: 26,
    backgroundColor: COLORS.blue,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.blue,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 6,
  },
  ctaLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
