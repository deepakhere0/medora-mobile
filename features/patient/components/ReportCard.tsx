import React, { useRef } from 'react';
import { View, Text, Pressable, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import type { Report, ReportType, AIAnalysisStatus } from '@/features/patient/types/report';
import { COLORS, SHADOWS } from '@/constants/theme';

type Props = { report: Report };

const TYPE_META: Record<ReportType, {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  color: string;
  bg: string;
}> = {
  prescription: { icon: 'medical-outline',          label: 'Prescription', color: '#059669', bg: '#D1FAE5' },
  lab_test:     { icon: 'flask-outline',             label: 'Lab Test',     color: COLORS.blue,    bg: COLORS.blue    + '18' },
  scan:         { icon: 'scan-outline',              label: 'Scan',         color: COLORS.teal,    bg: COLORS.teal    + '20' },
  report:       { icon: 'document-text-outline',     label: 'Report',       color: COLORS.textMid, bg: '#F1F5F9' },
  vaccination:  { icon: 'shield-checkmark-outline',  label: 'Vaccination',  color: '#7C3AED',      bg: '#EDE9FE' },
};

const FALLBACK_META = { icon: 'document-outline' as const, label: 'Record', color: COLORS.textMid, bg: '#F1F5F9' };

const AI_BADGE: Partial<Record<AIAnalysisStatus, { label: string; color: string }>> = {
  pending:   { label: 'Analyzing…', color: COLORS.warning },
  completed: { label: 'AI Ready',   color: COLORS.success },
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function ReportCard({ report }: Props) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // upload_type is the patient-chosen type; fall back to a generic icon if null (legacy uploads)
  const meta = report.upload_type ? (TYPE_META[report.upload_type] ?? FALLBACK_META) : FALLBACK_META;
  const aiBadge = report.ai_analysis_status ? AI_BADGE[report.ai_analysis_status] : undefined;
  const displayTitle = report.title || report.file_name || 'Medical Record';

  const handlePressIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    Animated.spring(scaleAnim, { toValue: 0.97, speed: 30, bounciness: 4, useNativeDriver: true }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, speed: 28, bounciness: 6, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        style={[styles.card, SHADOWS.card]}
        onPress={() => router.push(`/(patient)/record/${report.id}` as any)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <View style={styles.row}>
          <View style={[styles.iconBubble, { backgroundColor: meta.bg }]}>
            <Ionicons name={meta.icon} size={22} color={meta.color} />
          </View>

          <View style={styles.content}>
            <Text style={styles.title} numberOfLines={2}>{displayTitle}</Text>
            {report.doctor_name ? (
              <View style={styles.metaRow}>
                <Ionicons name="person-outline" size={12} color={COLORS.textMuted} />
                <Text style={styles.metaText} numberOfLines={1}>Dr. {report.doctor_name}</Text>
              </View>
            ) : null}
            <View style={styles.metaRow}>
              <Ionicons name="calendar-outline" size={12} color={COLORS.textMuted} />
              <Text style={styles.metaText}>{formatDate(report.created_at)}</Text>
            </View>
          </View>

          <View style={styles.right}>
            <View style={[styles.typeBadge, { backgroundColor: meta.bg }]}>
              <Text style={[styles.typeBadgeText, { color: meta.color }]}>{meta.label}</Text>
            </View>
            {aiBadge ? (
              <View style={[styles.aiBadge, { backgroundColor: aiBadge.color + '18' }]}>
                <Text style={[styles.aiBadgeText, { color: aiBadge.color }]}>{aiBadge.label}</Text>
              </View>
            ) : null}
            <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} style={{ marginTop: 4 }} />
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    marginBottom: 11,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 14,
    gap: 12,
  },
  iconBubble: {
    width: 48,
    height: 48,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  content: { flex: 1, gap: 4 },
  title:   { fontSize: 14, fontWeight: '700', color: COLORS.textDark },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 11, color: COLORS.textMuted, fontWeight: '500' },
  right: { alignItems: 'flex-end', gap: 5, flexShrink: 0 },
  typeBadge: { borderRadius: 10, paddingHorizontal: 9, paddingVertical: 3 },
  typeBadgeText: { fontSize: 10, fontWeight: '700' },
  aiBadge: { borderRadius: 10, paddingHorizontal: 9, paddingVertical: 3 },
  aiBadgeText: { fontSize: 10, fontWeight: '600' },
});
