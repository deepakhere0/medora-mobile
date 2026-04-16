import React, { useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Animated,
} from 'react-native';
// useRef / Animated still used by RoleCard's press scale animation below
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';
import { FadeIn, SlideIn } from '@/shared/ui/animations';

export default function RoleSelect() {
  const { colors } = useTheme();

  const handleSelectRole = (role: 'patient' | 'doctor') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    router.push({ pathname: '/(auth)/login', params: { role } });
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={styles.container}>
        {/* ── Logo + tagline ── */}
        <View style={styles.header}>
          <FadeIn delay={300}>
            <LinearGradient
              colors={[colors.primary, colors.doctor]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.logoCircle}
            >
              <Ionicons name="add" size={38} color="#fff" />
            </LinearGradient>
          </FadeIn>
          <FadeIn delay={300}>
            <Text style={[Typography.h1, styles.appName, { color: colors.text }]}>
              Medora
            </Text>
          </FadeIn>
          <FadeIn delay={500}>
            <Text style={[Typography.body, { color: colors.textSecondary, marginTop: 6 }]}>
              Your Health, Simplified
            </Text>
          </FadeIn>
        </View>

        {/* ── Prompt ── */}
        <FadeIn delay={600}>
          <Text style={[Typography.subtitle, styles.prompt, { color: colors.textSecondary }]}>
            How are you joining?
          </Text>
        </FadeIn>

        {/* ── Patient card ── */}
        <SlideIn direction="up" delay={700}>
          <RoleCard
            role="patient"
            title="I'm a Patient"
            subtitle="Book appointments, manage records & more"
            icon="fitness-outline"
            gradientColors={[colors.primaryLight, colors.background]}
            borderColor={colors.primary}
            iconBg={colors.primaryLight}
            iconColor={colors.primary}
            onPress={() => handleSelectRole('patient')}
          />
        </SlideIn>

        {/* ── Doctor card ── */}
        <SlideIn direction="up" delay={900}>
          <RoleCard
            role="doctor"
            title="I'm a Doctor"
            subtitle="Manage your practice efficiently"
            icon="briefcase-outline"
            gradientColors={[colors.doctorLight, colors.background]}
            borderColor={colors.doctor}
            iconBg={colors.doctorLight}
            iconColor={colors.doctor}
            onPress={() => handleSelectRole('doctor')}
          />
        </SlideIn>

        {/* ── Footer ── */}
        <FadeIn delay={1100} style={styles.footer}>
          <Text style={[Typography.caption, { color: colors.textTertiary, textAlign: 'center' }]}>
            By continuing, you agree to our{' '}
            <Text style={{ color: colors.textLink }}>Terms of Service</Text>
            {' '}and{' '}
            <Text style={{ color: colors.textLink }}>Privacy Policy</Text>
          </Text>
        </FadeIn>
      </View>
    </SafeAreaView>
  );
}

type RoleCardProps = {
  role: string;
  title: string;
  subtitle: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  gradientColors: [string, string];
  borderColor: string;
  iconBg: string;
  iconColor: string;
  onPress: () => void;
};

function RoleCard({
  title,
  subtitle,
  icon,
  gradientColors,
  borderColor,
  iconBg,
  iconColor,
  onPress,
}: RoleCardProps) {
  const { colors } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.975, speed: 30, bounciness: 4, useNativeDriver: true }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, speed: 28, bounciness: 6, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }], marginBottom: Spacing.md }}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
      >
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.card, { borderColor }]}
        >
          {/* Icon bubble */}
          <View style={[styles.iconBubble, { backgroundColor: iconBg }]}>
            <Ionicons name={icon} size={26} color={iconColor} />
          </View>

          {/* Text */}
          <View style={styles.cardText}>
            <Text style={[Typography.subtitle, { color: colors.text }]}>{title}</Text>
            <Text style={[Typography.bodySmall, { color: colors.textSecondary, marginTop: 3 }]}>
              {subtitle}
            </Text>
          </View>

          {/* Arrow */}
          <View style={[styles.arrowCircle, { backgroundColor: iconBg }]}>
            <Ionicons name="chevron-forward" size={18} color={iconColor} />
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#0066FF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  appName: {
    letterSpacing: -0.5,
  },
  prompt: {
    marginBottom: 16,
    textAlign: 'center',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1.5,
    gap: 16,
  },
  iconBubble: {
    width: 52,
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  cardText: {
    flex: 1,
  },
  arrowCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  footer: {
    marginTop: 32,
    paddingHorizontal: 16,
  },
});
