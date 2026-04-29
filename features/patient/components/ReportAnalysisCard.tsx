import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { AIResponseData } from '../types/ai.types';

const STATUS_COLOR: Record<string, string> = {
  NORMAL: '#059669',
  HIGH: '#DC2626',
  LOW: '#D97706',
  ABNORMAL: '#DC2626',
};

export function FindingRow({ name, value, status, colors }: any) {
  const color = STATUS_COLOR[status?.toUpperCase()] ?? colors.textSecondary;
  return (
    <View style={finding.row}>
      <View style={finding.header}>
        <Text style={[finding.param, { color: colors.text }]}>{name}</Text>
        {value ? <Text style={[finding.value, { color: colors.textSecondary }]}>{value}</Text> : null}
        <View style={[finding.badge, { backgroundColor: `${color}18`, borderColor: color }]}>
          <Text style={[finding.badgeText, { color }]}>{status?.toUpperCase()}</Text>
        </View>
      </View>
    </View>
  );
}
const finding = StyleSheet.create({
  row: { borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0', padding: 10, marginBottom: 6 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  param: { fontWeight: '600', fontSize: 13, flex: 1 },
  value: { fontSize: 12 },
  badge: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  badgeText: { fontSize: 10, fontWeight: '700' },
});

export function ReportAnalysisCard({ data, colors }: { data: AIResponseData; colors: any }) {
  return (
    <View style={report.container}>
      <View style={[report.typeRow, { backgroundColor: colors.primaryLight }]}>
        <Ionicons name="document-text-outline" size={13} color={colors.primary} />
        <Text style={[report.typeText, { color: colors.primary }]}>Medical Report Analysis</Text>
      </View>
      {data.summary ? (
        <View style={report.summaryBox}>
          <Text style={report.summaryLabel}>Summary</Text>
          <Text style={[report.summaryText, { color: colors.text }]}>{data.summary}</Text>
        </View>
      ) : null}
      
      {data.important_points && data.important_points.length > 0 ? (
        <View style={report.concernsBox}>
          <Text style={report.concernsTitle}>📌 Important Points</Text>
          {data.important_points.map((p, i) => (
            <Text key={i} style={report.concernItem}>• {p}</Text>
          ))}
        </View>
      ) : null}

      {data.values && data.values.length > 0 ? (
        <View style={{ marginTop: 8 }}>
          <Text style={[report.sectionTitle, { color: colors.text }]}>Values</Text>
          {data.values.map((v, i) => (
            <FindingRow key={i} {...v} colors={colors} />
          ))}
        </View>
      ) : null}

      {data.explanation ? (
        <View style={{ marginTop: 8 }}>
          <Text style={[report.sectionTitle, { color: colors.text }]}>Explanation</Text>
          <View style={report.recommendBox}>
            <Text style={report.recommendText}>{data.explanation}</Text>
          </View>
        </View>
      ) : null}

      <Text style={[report.disclaimer, { color: colors.textTertiary }]}>
        {data.disclaimer ?? '⚕️ AI-generated analysis. Consult a doctor for official diagnosis.'}
      </Text>
    </View>
  );
}

const report = StyleSheet.create({
  container: { marginTop: 6 },
  typeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, alignSelf: 'flex-start', marginBottom: 8 },
  typeText: { fontSize: 12, fontWeight: '700' },
  summaryBox: { backgroundColor: '#EFF6FF', borderRadius: 10, padding: 10, marginBottom: 4 },
  summaryLabel: { fontSize: 11, fontWeight: '700', color: '#1D4ED8', marginBottom: 3 },
  summaryText: { fontSize: 13, lineHeight: 19 },
  sectionTitle: { fontSize: 13, fontWeight: '700', marginBottom: 6 },
  concernsBox: { backgroundColor: '#FFFBEB', borderRadius: 10, padding: 10, borderWidth: 1, borderColor: '#FCD34D', marginTop: 8 },
  concernsTitle: { fontSize: 12, fontWeight: '700', color: '#92400E', marginBottom: 4 },
  concernItem: { fontSize: 13, color: '#78350F', lineHeight: 20 },
  recommendBox: { backgroundColor: '#ECFDF5', borderRadius: 10, padding: 10, borderWidth: 1, borderColor: '#A7F3D0' },
  recommendText: { fontSize: 13, color: '#065F46', lineHeight: 19 },
  disclaimer: { fontSize: 11, marginTop: 10, lineHeight: 16, fontStyle: 'italic' },
});
