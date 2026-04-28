import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { COLORS, GRADIENTS, SHADOWS } from '@/constants/theme';

interface Props {
  onPress: () => void;
}

export default function PromoBanner({ onPress }: Props) {
  const [dot, setDot] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setDot(d => (d + 1) % 3), 3000);
    return () => clearInterval(t);
  }, []);

  return (
    <LinearGradient colors={GRADIENTS.primary} style={[styles.banner, SHADOWS.banner]}>
      {/* Decorative orbs */}
      <View style={styles.orb1} />
      <View style={styles.orb2} />

      {/* Doctor icon illustration */}
      <View style={styles.illustration}>
        <View style={styles.illHead} />
        <View style={styles.illBody}>
          <Feather name="plus" size={20} color="rgba(255,255,255,0.7)" />
        </View>
      </View>

      <View style={styles.content}>
        <Text style={styles.tag}>LIMITED TIME</Text>
        <Text style={styles.heading}>Medical{'\n'}Checks!</Text>
        <Text style={styles.sub}>Book a full health screening with top specialists.</Text>
        <Pressable style={styles.btn} onPress={onPress}>
          <Text style={styles.btnText}>Check Now →</Text>
        </Pressable>
      </View>

      <View style={styles.dots}>
        {[0, 1, 2].map(i => (
          <Pressable key={i} onPress={() => setDot(i)}>
            <View style={[styles.dot, i === dot && styles.dotActive]} />
          </Pressable>
        ))}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: 26,
    padding: 22,
    paddingBottom: 18,
    overflow: 'hidden',
  },
  orb1: {
    position: 'absolute',
    right: -20,
    top: -30,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  orb2: {
    position: 'absolute',
    right: 20,
    bottom: -40,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  illustration: {
    position: 'absolute',
    right: 24,
    bottom: 28,
    alignItems: 'center',
    gap: 4,
  },
  illHead: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.25)',
    marginBottom: 4,
  },
  illBody: {
    width: 48,
    height: 56,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    maxWidth: '62%',
  },
  tag: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '600',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 5,
  },
  heading: {
    fontSize: 21,
    color: '#fff',
    fontWeight: '800',
    lineHeight: 25,
    marginBottom: 6,
  },
  sub: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '500',
    marginBottom: 14,
  },
  btn: {
    height: 34,
    borderRadius: 17,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  btnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.blue,
  },
  dots: {
    flexDirection: 'row',
    gap: 5,
    marginTop: 16,
    justifyContent: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  dotActive: {
    width: 20,
    backgroundColor: '#fff',
  },
});
