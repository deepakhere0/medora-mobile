import React, { useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';
import { Badge } from '@/shared/ui';
import type { HealthRecord, HealthRecordType } from '@/features/patient/types/patient.types';

type Props = { record: HealthRecord };

type RecordMeta = {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  color: string;
  bgColor: string;
};

const TYPE_META: Record<HealthRecordType, RecordMeta> = {
  prescription: { icon: 'medical-outline',       label: 'Prescription', color: '#059669', bgColor: '#D1FAE5' },
  lab_report:   { icon: 'flask-outline',          label: 'Lab Report',   color: '#0066FF', bgColor: '#EBF4FF' },
  diagnosis:    { icon: 'clipboard-outline',       label: 'Diagnosis',    color: '#7C3AED', bgColor: '#EDE9FE' },
  imaging:      { icon: 'scan-outline',           label: 'Imaging',      color: '#0891B2', bgColor: '#E0F2FE' },
  other:        { icon: 'document-outline',       label: 'Other',        color: '#64748B', bgColor: '#F1F5F9' },
};

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function RecordCard({ record }: Props) {
  const { colors } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const meta = TYPE_META[record.type];

  const handlePressIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    Animated.spring(scaleAnim, { toValue: 0.97, speed: 30, bounciness: 4, useNativeDriver: true }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, speed: 28, bounciness: 6, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        onPress={() => router.push(`/(patient)/record/${record.id}` as any)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
      >
        <View style={[styles.card, {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          shadowColor: colors.shadowMd.shadowColor,
          shadowOffset: colors.shadowMd.shadowOffset,
          shadowOpacity: colors.shadowMd.shadowOpacity,
          shadowRadius: colors.shadowMd.shadowRadius,
          elevation: colors.shadowMd.elevation,
        }]}>
          <View style={styles.row}>
            {/* Icon bubble */}
            <View style={[styles.iconBubble, { backgroundColor: meta.bgColor }]}>
              <Ionicons name={meta.icon} size={22} color={meta.color} />
            </View>

            {/* Content */}
            <View style={styles.content}>
              <Text style={[Typography.subtitle, { color: colors.text }]} numberOfLines={2}>
                {record.title}
              </Text>
              <View style={styles.metaRow}>
                <Ionicons name="person-outline" size={12} color={colors.textTertiary} />
                <Text style={[Typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>
                  Dr. {record.doctor_name}
                </Text>
              </View>
              <View style={styles.metaRow}>
                <Ionicons name="calendar-outline" size={12} color={colors.textTertiary} />
                <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                  {formatDate(record.date)}
                </Text>
              </View>
              {record.summary && (
                <Text style={[Typography.caption, { color: colors.textSecondary, marginTop: 3 }]} numberOfLines={2}>
                  {record.summary}
                </Text>
              )}
            </View>

            {/* Right side */}
            <View style={styles.right}>
              <Badge
                text={meta.label}
                variant="default"
                size="sm"
                style={{ borderColor: meta.color, backgroundColor: meta.bgColor }}
              />
              <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} style={{ marginTop: 8 }} />
            </View>
          </View>

          {record.file_url && (
            <View style={[styles.attachmentRow, { borderTopColor: colors.borderLight }]}>
              <Ionicons name="attach-outline" size={14} color={colors.textTertiary} />
              <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                Attachment available
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: Spacing.lg,
    gap: Spacing.md,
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
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  right: {
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  attachmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
});
