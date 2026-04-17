import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { useDoctor } from '@/features/patient/hooks/useDoctors';

export default function DoctorProfileScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const { doctorId } = useLocalSearchParams<{ doctorId: string }>();
  const { data: doctor, isLoading } = useDoctor(doctorId ?? '');

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const doc: any = (doctor as any)?.data ?? doctor ?? {};
  const name         = doc.full_name         ?? doc.name              ?? 'Doctor';
  const specialty    = doc.specialization    ?? doc.specialty         ?? 'General';
  const hospital     = doc.hospital_name     ?? doc.hospital          ?? doc.organization_name ?? '';
  const experience   = Number(doc.experience_years ?? doc.experience  ?? 0);
  const rating       = Number(doc.rating      ?? doc.avg_rating       ?? 0);
  const totalReviews = Number(doc.total_reviews ?? doc.review_count   ?? 0);
  const totalPatients= Number(doc.total_patients ?? doc.patients_count?? 0);
  const fee          = Number(doc.consultation_fee ?? doc.fee         ?? 0);
  const bio          = doc.bio ?? doc.about ?? '';
  const reviews: any[] = doc.reviews ?? [];

  const workingDaysRaw = doc.available_days ?? doc.working_days ?? 'Monday – Saturday';
  const workingDays = Array.isArray(workingDaysRaw) ? workingDaysRaw.join(', ') : String(workingDaysRaw);
  const workingHours = doc.working_hours ?? doc.slot_timing ?? '09:00 AM – 05:00 PM';

  const statIconBg = isDark ? '#1a2744' : '#EBF3FF';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ── Header ─────────────────────────────────────── */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
            {name}
          </Text>
          <View style={styles.headerRight}>
            <Pressable style={[styles.headerIcon, { backgroundColor: colors.surface }]}>
              <Ionicons name="heart-outline" size={20} color={colors.text} />
            </Pressable>
            <Pressable style={[styles.headerIcon, { backgroundColor: colors.surface }]}>
              <Ionicons name="ellipsis-horizontal" size={20} color={colors.text} />
            </Pressable>
          </View>
        </View>

        {/* ── Doctor info card ────────────────────────────── */}
        <View style={[styles.doctorCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.doctorCardContent}>
            <View style={[styles.doctorAvatar, { backgroundColor: isDark ? colors.primaryLight : '#EBF3FF' }]}>
              <Ionicons name="person" size={36} color={colors.primary} />
            </View>
            <View style={styles.doctorInfo}>
              <Text style={[styles.doctorName, { color: colors.text }]}>Dr. {name}</Text>
              <Text style={[styles.doctorSpecialty, { color: colors.primary }]}>{specialty}</Text>
              <View style={styles.hospitalRow}>
                <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
                <Text
                  style={[styles.hospitalText, { color: colors.textSecondary }]}
                  numberOfLines={2}
                >
                  {hospital || 'Independent Practice'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* ── Stats row ───────────────────────────────────── */}
        <View style={styles.statsRow}>
          <StatItem bg={statIconBg} icon="people"      iconColor={colors.primary}  value={totalPatients > 0 ? `${totalPatients}+` : 'New'} label="patients"  colors={colors} />
          <StatItem bg={statIconBg} icon="time"        iconColor={colors.primary}  value={`${experience}+`}                                 label="yrs exp."  colors={colors} />
          <StatItem bg="#FFF8E6"    icon="star"        iconColor="#FFB020"          value={rating > 0 ? rating.toFixed(1) : 'N/A'}           label="rating"    colors={colors} />
          <StatItem bg={statIconBg} icon="chatbubbles" iconColor={colors.primary}  value={totalReviews > 0 ? totalReviews.toLocaleString() : '0'} label="reviews" colors={colors} />
        </View>

        {/* ── About ───────────────────────────────────────── */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>About me</Text>
          <Text style={[styles.aboutText, { color: colors.textSecondary }]}>
            {bio || `Dr. ${name} is a ${specialty} specialist${hospital ? ` at ${hospital}` : ''} with ${experience} years of experience.`}
          </Text>
        </View>

        {/* ── Consultation fee ────────────────────────────── */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Consultation Fee</Text>
          <View style={styles.feeRow}>
            <View style={[styles.feeIconWrap, { backgroundColor: isDark ? '#1a2744' : '#EBF3FF' }]}>
              <Ionicons name="cash-outline" size={20} color={colors.primary} />
            </View>
            <Text style={[styles.feeAmount, { color: colors.text }]}>
              {fee > 0 ? `₹${fee}` : 'Free'}
            </Text>
            <Text style={[styles.feeLabel, { color: colors.textSecondary }]}>per consultation</Text>
          </View>
        </View>

        {/* ── Working time ────────────────────────────────── */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Working Time</Text>
          <View style={styles.workingRow}>
            <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
            <Text style={[styles.workingText, { color: colors.textSecondary }]}>{workingDays}</Text>
          </View>
          <View style={[styles.workingRow, { marginBottom: 0 }]}>
            <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
            <Text style={[styles.workingText, { color: colors.textSecondary }]}>{workingHours}</Text>
          </View>
        </View>

        {/* ── Reviews preview ─────────────────────────────── */}
        <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.reviewHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}>Reviews</Text>
            <Pressable
              onPress={() =>
                router.push(`/(patient)/doctor-reviews?doctorId=${doctorId ?? ''}` as any)
              }
            >
              <Text style={[styles.seeAll, { color: colors.primary }]}>See All</Text>
            </Pressable>
          </View>

          {reviews.length > 0 ? (
            reviews.slice(0, 2).map((review, i) => (
              <ReviewCard key={review.id ?? i} review={review} colors={colors} isDark={isDark} isLast={i === Math.min(1, reviews.length - 1)} />
            ))
          ) : (
            <View style={styles.noReviews}>
              <Ionicons name="chatbubble-outline" size={32} color={colors.textTertiary} />
              <Text style={[styles.noReviewsText, { color: colors.textSecondary }]}>No reviews yet</Text>
            </View>
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* ── Book appointment button ─────────────────────── */}
      <View style={[styles.bottomBar, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
        <Pressable
          style={[styles.bookButton, { backgroundColor: colors.primary }]}
          onPress={() =>
            router.push(`/(patient)/booking-date/${doctorId ?? ''}` as any)
          }
        >
          <Ionicons name="calendar" size={20} color="#FFF" />
          <Text style={styles.bookButtonText}>Book Appointment</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

/* ── Sub-components ──────────────────────────────────── */

function StatItem({
  bg, icon, iconColor, value, label, colors,
}: { bg: string; icon: any; iconColor: string; value: string; label: string; colors: any }) {
  return (
    <View style={[styles.statItem, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={[styles.statIcon, { backgroundColor: bg }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{label}</Text>
    </View>
  );
}

function ReviewCard({
  review, colors, isDark, isLast,
}: { review: any; colors: any; isDark: boolean; isLast: boolean }) {
  const name = review.patient_name ?? review.name ?? 'Patient';
  const text = review.comment ?? review.text ?? review.review ?? '';
  const r    = Number(review.rating ?? 5);
  return (
    <View style={[styles.reviewCard, !isLast && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
      <View style={styles.reviewTop}>
        <View style={[styles.reviewAvatar, { backgroundColor: isDark ? '#3a2a1a' : '#FFE0B2' }]}>
          <Ionicons name="person" size={16} color="#FF9800" />
        </View>
        <Text style={[styles.reviewerName, { color: colors.text }]}>{name}</Text>
        <View style={[styles.ratingPill, { backgroundColor: isDark ? '#1a2744' : '#EBF3FF', borderColor: colors.primary }]}>
          <Ionicons name="star" size={12} color="#FFB020" />
          <Text style={[styles.ratingPillText, { color: colors.primary }]}>{r}</Text>
        </View>
      </View>
      {!!text && (
        <Text style={[styles.reviewText, { color: colors.textSecondary }]} numberOfLines={3}>
          {text}
        </Text>
      )}
    </View>
  );
}

/* ── Styles ──────────────────────────────────────────── */
const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingBottom: 20 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  // Header
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, gap: 12 },
  backBtn: { padding: 4 },
  headerTitle: { flex: 1, fontSize: 18, fontWeight: '700' },
  headerRight: { flexDirection: 'row', gap: 8 },
  headerIcon: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },

  // Doctor Card
  doctorCard: { marginHorizontal: 20, borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 16 },
  doctorCardContent: { flexDirection: 'row', gap: 16, alignItems: 'center' },
  doctorAvatar: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  doctorInfo: { flex: 1 },
  doctorName: { fontSize: 20, fontWeight: '700', marginBottom: 4 },
  doctorSpecialty: { fontSize: 14, fontWeight: '600', marginBottom: 6 },
  hospitalRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 4 },
  hospitalText: { fontSize: 13, flex: 1, lineHeight: 18 },

  // Stats
  statsRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 8, marginBottom: 16 },
  statItem: { flex: 1, alignItems: 'center', padding: 10, borderRadius: 14, borderWidth: 1, gap: 4 },
  statIcon: { width: 34, height: 34, borderRadius: 17, justifyContent: 'center', alignItems: 'center', marginBottom: 2 },
  statValue: { fontSize: 15, fontWeight: '700' },
  statLabel: { fontSize: 10, textAlign: 'center' },

  // Section card
  section: { marginHorizontal: 20, borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 12 },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: 12 },

  // About
  aboutText: { fontSize: 14, lineHeight: 22 },

  // Fee
  feeRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  feeIconWrap: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  feeAmount: { fontSize: 22, fontWeight: '700' },
  feeLabel: { fontSize: 14 },

  // Working time
  workingRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  workingText: { fontSize: 14 },

  // Reviews section header
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  seeAll: { fontSize: 14, fontWeight: '600' },

  // Review cards
  reviewCard: { paddingVertical: 12 },
  reviewTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  reviewAvatar: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  reviewerName: { flex: 1, fontSize: 15, fontWeight: '600' },
  ratingPill: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, borderWidth: 1,
  },
  ratingPillText: { fontSize: 13, fontWeight: '600' },
  reviewText: { fontSize: 14, lineHeight: 20 },
  noReviews: { alignItems: 'center', paddingVertical: 20, gap: 8 },
  noReviewsText: { fontSize: 14 },

  // Bottom book bar
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    padding: 16, paddingBottom: 28, borderTopWidth: 1,
  },
  bookButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, height: 54, borderRadius: 27,
  },
  bookButtonText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});
