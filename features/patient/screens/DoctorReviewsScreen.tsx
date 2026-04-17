import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  SafeAreaView,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { useDoctor } from '@/features/patient/hooks/useDoctors';

const STAR_FILTERS = [5, 4, 3, 2, 1] as const;

function getTimeAgo(dateString: string): string {
  try {
    const diff = Math.floor((Date.now() - new Date(dateString).getTime()) / 86_400_000);
    if (diff === 0) return 'today';
    if (diff === 1) return 'yesterday';
    if (diff < 7)   return `${diff} days ago`;
    if (diff < 30)  return `${Math.floor(diff / 7)} weeks ago`;
    if (diff < 365) return `${Math.floor(diff / 30)} months ago`;
    return `${Math.floor(diff / 365)} years ago`;
  } catch {
    return 'recently';
  }
}

export default function DoctorReviewsScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const { doctorId } = useLocalSearchParams<{ doctorId: string }>();
  const { data: doctor } = useDoctor(doctorId ?? '');
  const [selectedStar, setSelectedStar] = useState<number | null>(null);

  const doc: any = (doctor as any)?.data ?? doctor ?? {};
  const rating       = Number(doc.rating ?? doc.avg_rating ?? 0);
  const totalReviews = Number(doc.total_reviews ?? doc.review_count ?? 0);
  const allReviews: any[] = doc.reviews ?? [];

  const filtered = selectedStar
    ? allReviews.filter((r) => Math.floor(Number(r.rating ?? 5)) === selectedStar)
    : allReviews;

  const renderReview = ({ item }: { item: any }) => {
    const r       = Number(item.rating ?? 5);
    const name    = item.patient_name ?? item.name ?? 'Patient';
    const text    = item.comment ?? item.text ?? item.review ?? '';
    const likes   = Number(item.likes ?? item.helpful_count ?? 0);
    const timeAgo = item.created_at ? getTimeAgo(item.created_at) : 'recently';

    return (
      <View style={[styles.reviewItem, { borderBottomColor: colors.border }]}>
        {/* Reviewer header */}
        <View style={styles.reviewTop}>
          <View style={[styles.reviewAvatar, { backgroundColor: isDark ? '#3a2a1a' : '#FFE0B2' }]}>
            <Ionicons name="person" size={18} color="#FF9800" />
          </View>
          <View style={styles.reviewerInfo}>
            <Text style={[styles.reviewerName, { color: colors.text }]}>{name}</Text>
          </View>
          <View style={[styles.ratingBadge, { backgroundColor: isDark ? '#1a2744' : '#EBF3FF', borderColor: colors.primary }]}>
            <Ionicons name="star" size={12} color="#FFB020" />
            <Text style={[styles.ratingBadgeText, { color: colors.primary }]}>{r}</Text>
          </View>
        </View>

        {/* Review text */}
        {!!text && (
          <Text style={[styles.reviewText, { color: colors.textSecondary }]}>{text}</Text>
        )}

        {/* Footer */}
        <View style={styles.reviewFooter}>
          <View style={styles.likeRow}>
            <Ionicons name="heart-outline" size={16} color={colors.textTertiary} />
            <Text style={[styles.likeCount, { color: colors.textTertiary }]}>{likes}</Text>
          </View>
          <Text style={[styles.timeAgo, { color: colors.textTertiary }]}>{timeAgo}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          {rating > 0 ? rating.toFixed(1) : '0.0'}
          {'  '}
          <Text style={{ fontStyle: 'italic', fontWeight: '400' }}>
            ({totalReviews.toLocaleString()} reviews)
          </Text>
        </Text>
      </View>

      {/* Star filter pills */}
      <View style={styles.filterRow}>
        {/* "All" pill */}
        <Pressable
          style={[
            styles.filterPill,
            { borderColor: colors.primary },
            !selectedStar && { backgroundColor: colors.primary },
            !!selectedStar && { backgroundColor: 'transparent' },
          ]}
          onPress={() => setSelectedStar(null)}
        >
          <Ionicons name="star" size={13} color={!selectedStar ? '#FFF' : '#FFB020'} />
          <Text style={[styles.filterText, { color: !selectedStar ? '#FFF' : colors.text }]}>All</Text>
        </Pressable>

        {STAR_FILTERS.map((star) => {
          const active = selectedStar === star;
          return (
            <Pressable
              key={star}
              style={[
                styles.filterPill,
                { borderColor: colors.primary },
                active ? { backgroundColor: colors.primary } : { backgroundColor: 'transparent' },
              ]}
              onPress={() => setSelectedStar(active ? null : star)}
            >
              <Ionicons name="star" size={13} color={active ? '#FFF' : '#FFB020'} />
              <Text style={[styles.filterText, { color: active ? '#FFF' : colors.text }]}>{star}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* Review list */}
      <FlatList
        data={filtered}
        keyExtractor={(item, i) => item.id ?? String(i)}
        renderItem={renderReview}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="chatbubble-outline" size={52} color={colors.textTertiary} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No reviews yet</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              Be the first to review this doctor
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  // Header
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 14,
    gap: 12, borderBottomWidth: 1,
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700' },

  // Filter pills
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 8,
  },
  filterPill: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1.5,
  },
  filterText: { fontSize: 13, fontWeight: '600' },

  // List
  listContent: { paddingHorizontal: 20, paddingBottom: 40 },

  // Review item
  reviewItem: { paddingVertical: 16, borderBottomWidth: 1 },
  reviewTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  reviewAvatar: { width: 42, height: 42, borderRadius: 21, justifyContent: 'center', alignItems: 'center' },
  reviewerInfo: { flex: 1 },
  reviewerName: { fontSize: 15, fontWeight: '600' },
  ratingBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 14, borderWidth: 1.5,
  },
  ratingBadgeText: { fontSize: 14, fontWeight: '700' },
  reviewText: { fontSize: 14, lineHeight: 22, marginBottom: 10 },
  reviewFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  likeRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  likeCount: { fontSize: 13 },
  timeAgo: { fontSize: 13 },

  // Empty
  emptyState: { alignItems: 'center', paddingVertical: 64, gap: 10 },
  emptyTitle: { fontSize: 18, fontWeight: '600' },
  emptySubtitle: { fontSize: 14, textAlign: 'center' },
});
