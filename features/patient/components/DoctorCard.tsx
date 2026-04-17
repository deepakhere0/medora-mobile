import React, { useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';
import { Avatar } from '@/shared/ui';
import type { DoctorListing } from '@/features/patient/types/patient.types';

type Props = { doctor: DoctorListing };

function StarRow({ rating, activeColor, emptyColor }: { rating: number; activeColor: string; emptyColor: string }) {
  return (
    <View style={starStyles.row}>
      {Array.from({ length: 5 }, (_, i) => (
        <Ionicons
          key={i}
          name={i < Math.round(rating) ? 'star' : 'star-outline'}
          size={12}
          color={i < Math.round(rating) ? activeColor : emptyColor}
        />
      ))}
    </View>
  );
}

const starStyles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 2 },
});

export function DoctorCard({ doctor }: Props) {
  const { colors } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const doctorName = doctor.full_name || doctor.name || 'Doctor';
  const specialty = doctor.specialty || doctor.specialization || 'General';
  const hospital = doctor.hospital || doctor.hospital_name || '';
  const rating = Number(doctor.rating ?? doctor.avg_rating ?? 0);
  const fee = Number(doctor.consultation_fee ?? doctor.fee ?? 0);
  const experience = Number(doctor.experience_years ?? doctor.experience ?? 0);
  const avatarUrl = doctor.avatar_url || doctor.photo_url || doctor.profile_photo || undefined;
  // Resolve ID across all possible field names the backend may use
  const resolvedId: string = doctor.id || (doctor as any).doctor_id || (doctor as any)._id || (doctor as any).user_id || '';
  console.log('[DoctorCard] id fields — id:', doctor.id, 'doctor_id:', (doctor as any).doctor_id, '_id:', (doctor as any)._id, '→ using:', resolvedId);

  const handlePressIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    Animated.spring(scaleAnim, { toValue: 0.97, speed: 30, bounciness: 4, useNativeDriver: true }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, speed: 28, bounciness: 6, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <View style={[styles.card, {
        backgroundColor: colors.surface,
        borderColor: colors.border,
        shadowColor: colors.shadowMd.shadowColor,
        shadowOffset: colors.shadowMd.shadowOffset,
        shadowOpacity: colors.shadowMd.shadowOpacity,
        shadowRadius: colors.shadowMd.shadowRadius,
        elevation: colors.shadowMd.elevation,
      }]}>
        <TouchableOpacity
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={() => router.push(`/(patient)/doctor-profile/${resolvedId}` as any)}
          activeOpacity={1}
          style={styles.pressable}
        >
          <Avatar name={doctorName} uri={avatarUrl} size="lg" style={styles.avatar} />

          <View style={styles.content}>
            <Text style={[Typography.subtitle, { color: colors.text }]} numberOfLines={1}>
              Dr. {doctorName}
            </Text>
            <Text style={[Typography.bodySmall, { color: colors.primary, fontFamily: 'Inter_600SemiBold' }]} numberOfLines={1}>
              {specialty}
            </Text>
            {!!hospital && (
              <View style={styles.hospitalRow}>
                <Ionicons name="business-outline" size={12} color={colors.textTertiary} />
                <Text style={[Typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>
                  {hospital}
                </Text>
              </View>
            )}
            <View style={styles.metaRow}>
              <StarRow rating={rating} activeColor="#F59E0B" emptyColor={colors.borderLight} />
              <Text style={[Typography.caption, { color: colors.textSecondary }]}>{rating.toFixed(1)}</Text>
              {experience > 0 && (
                <>
                  <View style={styles.bullet} />
                  <View style={[styles.expBadge, { backgroundColor: colors.doctorLight }]}>
                    <Text style={[Typography.caption, { color: colors.doctor, fontFamily: 'Inter_600SemiBold' }]}>
                      {experience}yr exp
                    </Text>
                  </View>
                </>
              )}
            </View>
          </View>
        </TouchableOpacity>

        {/* Footer: fee + book */}
        <View style={[styles.footer, { borderTopColor: colors.borderLight }]}>
          <View>
            <Text style={[Typography.caption, { color: colors.textTertiary }]}>Consultation</Text>
            <Text style={[Typography.h3, { color: colors.secondary }]}>
              {fee > 0 ? `₹${fee}` : 'Free'}
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.bookBtn, { backgroundColor: colors.primary }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
              router.push(`/(patient)/booking-date/${resolvedId}` as any);
            }}
            activeOpacity={0.85}
          >
            <Ionicons name="calendar-outline" size={14} color="#fff" />
            <Text style={[Typography.buttonSmall, { color: '#fff' }]}>Book</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, borderWidth: 1, marginBottom: Spacing.md, overflow: 'hidden' },
  pressable: { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg, gap: Spacing.md },
  avatar: { flexShrink: 0 },
  content: { flex: 1, gap: 4 },
  hospitalRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  bullet: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: '#CBD5E1' },
  expBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
  },
  bookBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
});
