import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';
import { useAIChat } from '../hooks/useAIChat';
import type { ChatMessage, AIResponseData } from '../types/ai.types';

const SEVERITY_COLOR: Record<string, string> = {
  mild: '#059669',
  moderate: '#D97706',
  severe: '#DC2626',
};

function SeverityBadge({ severity, colors }: { severity: string; colors: any }) {
  const color = SEVERITY_COLOR[severity.toLowerCase()] ?? colors.textSecondary;
  return (
    <View style={[badge.wrap, { backgroundColor: `${color}18`, borderColor: color }]}>
      <View style={[badge.dot, { backgroundColor: color }]} />
      <Text style={[badge.text, { color }]}>{severity.charAt(0).toUpperCase() + severity.slice(1)}</Text>
    </View>
  );
}
const badge = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1, alignSelf: 'flex-start' },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: { fontSize: 12, fontWeight: '600' },
});

function BulletList({ title, items, icon, colors }: { title: string; items: string[]; icon: React.ComponentProps<typeof Ionicons>['name']; colors: any }) {
  if (!items || items.length === 0) return null;
  return (
    <View style={listStyles.section}>
      <View style={listStyles.titleRow}>
        <Ionicons name={icon} size={13} color={colors.primary} />
        <Text style={[listStyles.title, { color: colors.text }]}>{title}</Text>
      </View>
      {items.map((item, i) => (
        <View key={i} style={listStyles.item}>
          <View style={[listStyles.bullet, { backgroundColor: colors.primary }]} />
          <Text style={[listStyles.itemText, { color: colors.textSecondary }]}>{item}</Text>
        </View>
      ))}
    </View>
  );
}
const listStyles = StyleSheet.create({
  section: { marginTop: 8, paddingHorizontal: 12 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 6 },
  title: { fontSize: 13, fontWeight: '600' },
  item: { flexDirection: 'row', gap: 8, marginBottom: 4, paddingLeft: 4 },
  bullet: { width: 5, height: 5, borderRadius: 2.5, marginTop: 7, flexShrink: 0 },
  itemText: { flex: 1, fontSize: 13, lineHeight: 19 },
});

// ─── REPORT ANALYSIS ─────────────────────────────────────────────────────────
const STATUS_COLOR: Record<string, string> = {
  NORMAL: '#059669',
  HIGH: '#DC2626',
  LOW: '#D97706',
  ABNORMAL: '#DC2626',
};

function FindingRow({ parameter, value, status, explanation, colors }: any) {
  const color = STATUS_COLOR[status?.toUpperCase()] ?? colors.textSecondary;
  return (
    <View style={finding.row}>
      <View style={finding.header}>
        <Text style={[finding.param, { color: colors.text }]}>{parameter}</Text>
        {value ? <Text style={[finding.value, { color: colors.textSecondary }]}>{value}</Text> : null}
        <View style={[finding.badge, { backgroundColor: `${color}18`, borderColor: color }]}>
          <Text style={[finding.badgeText, { color }]}>{status}</Text>
        </View>
      </View>
      {explanation ? <Text style={[finding.explanation, { color: colors.textSecondary }]}>{explanation}</Text> : null}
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
  explanation: { fontSize: 12, marginTop: 5, lineHeight: 17 },
});

function ReportAnalysisCard({ data, colors }: { data: AIResponseData; colors: any }) {
  return (
    <View style={report.container}>
      <View style={[report.typeRow, { backgroundColor: colors.primaryLight }]}>
        <Ionicons name="document-text-outline" size={13} color={colors.primary} />
        <Text style={[report.typeText, { color: colors.primary }]}>{data.report_type || 'Medical Report Analysis'}</Text>
      </View>
      {data.summary ? (
        <View style={report.summaryBox}>
          <Text style={report.summaryLabel}>Summary</Text>
          <Text style={[report.summaryText, { color: colors.text }]}>{data.summary}</Text>
        </View>
      ) : null}
      {data.findings && data.findings.length > 0 ? (
        <View style={{ marginTop: 8 }}>
          <Text style={[report.sectionTitle, { color: colors.text }]}>Findings</Text>
          {data.findings.map((f, i) => (
            <FindingRow key={i} {...f} colors={colors} />
          ))}
        </View>
      ) : null}
      {data.concerns && data.concerns.length > 0 ? (
        <View style={report.concernsBox}>
          <Text style={report.concernsTitle}>⚠️ Concerns</Text>
          {data.concerns.map((c, i) => (
            <Text key={i} style={report.concernItem}>• {c}</Text>
          ))}
        </View>
      ) : null}
      {data.recommendations ? (
        <View style={{ marginTop: 8 }}>
          <Text style={[report.sectionTitle, { color: colors.text }]}>Recommendations</Text>
          <View style={report.recommendBox}>
            <Text style={report.recommendText}>
              {typeof data.recommendations === 'string' ? data.recommendations : data.recommendations.join('\n')}
            </Text>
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

// ─── SYMPTOM DIAGNOSIS ────────────────────────────────────────────────────────
function StructuredResponse({ data, colors }: { data: AIResponseData; colors: any }) {
  const cure = data.detailed_cure;
  return (
    <View style={structured.container}>
      {/* Condition name + severity — backend key: condition_name */}
      {data.condition_name && (
        <View style={structured.conditionRow}>
          <Text style={[structured.condition, { color: colors.text }]}>{data.condition_name}</Text>
          {data.severity && <SeverityBadge severity={data.severity} colors={colors} />}
        </View>
      )}

      {/* Treatment card */}
      {cure && (
        <View style={[structured.cureCard, { borderColor: colors.border }]}>
          <View style={[structured.cureHeader, { backgroundColor: colors.primaryLight }]}>
            <Ionicons name="pulse-outline" size={13} color={colors.primary} />
            <Text style={[structured.cureTitle, { color: colors.primary }]}>{cure.title || 'Treatment Guide'}</Text>
          </View>

          {/* Home remedies */}
          <BulletList
            title="Home Remedies"
            items={cure.home_remedies ?? []}
            icon="leaf-outline"
            colors={colors}
          />

          {/* Medicines — backend key: medicines (NOT medications) */}
          <BulletList
            title="Medicines (OTC)"
            items={cure.medicines ?? []}
            icon="medkit-outline"
            colors={colors}
          />

          {/* Lifestyle tips — backend key: lifestyle */}
          <BulletList
            title="Lifestyle Tips"
            items={cure.lifestyle ?? []}
            icon="fitness-outline"
            colors={colors}
          />

          {/* Warning signs — backend key: warning_signs */}
          {cure.warning_signs && cure.warning_signs.length > 0 && (
            <View style={structured.warningBox}>
              <View style={structured.warningHeader}>
                <Ionicons name="warning-outline" size={13} color="#DC2626" />
                <Text style={structured.warningTitle}>Warning Signs — See Doctor Immediately</Text>
              </View>
              {cure.warning_signs.map((item, i) => (
                <View key={i} style={listStyles.item}>
                  <View style={[listStyles.bullet, { backgroundColor: '#DC2626' }]} />
                  <Text style={[listStyles.itemText, { color: '#7F1D1D' }]}>{item}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      )}

      {/* Specialist recommendation */}
      {data.specialist_type && (
        <View style={[structured.specialistCard, { borderColor: '#BBF7D0' }]}>
          <View style={[structured.specialistBadge, { backgroundColor: '#DCFCE7' }]}>
            <Text style={structured.specialistBadgeText}>Recommended</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[structured.specialistName, { color: colors.text }]}>{data.specialist_type}</Text>
            {data.specialist_reason ? (
              <Text style={[structured.specialistReason, { color: colors.textSecondary }]}>{data.specialist_reason}</Text>
            ) : null}
          </View>
        </View>
      )}

      {/* Alternative specialist */}
      {data.alt_specialist_type && (
        <View style={[structured.specialistCard, { borderColor: colors.border }]}>
          <View style={[structured.specialistBadge, { backgroundColor: colors.primaryLight }]}>
            <Text style={[structured.specialistBadgeText, { color: colors.primary }]}>Alternative</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[structured.specialistName, { color: colors.text }]}>{data.alt_specialist_type}</Text>
            {data.alt_specialist_reason ? (
              <Text style={[structured.specialistReason, { color: colors.textSecondary }]}>{data.alt_specialist_reason}</Text>
            ) : null}
          </View>
        </View>
      )}

      {/* Follow-up question */}
      {data.follow_up_question && (
        <View style={[structured.followUpBox, { backgroundColor: '#FFFBEB', borderColor: '#FCD34D' }]}>
          <Text style={structured.followUpText}>💬 {data.follow_up_question}</Text>
        </View>
      )}

      {/* Disclaimer */}
      <Text style={[structured.disclaimer, { color: colors.textTertiary }]}>
        {data.disclaimer ?? '⚕️ This is not a medical diagnosis. Please consult a doctor.'}
      </Text>
    </View>
  );
}
const structured = StyleSheet.create({
  container: { marginTop: 6 },
  conditionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, flexWrap: 'wrap', gap: 6 },
  condition: { fontSize: 15, fontWeight: '700', flex: 1 },
  cureCard: { borderRadius: 12, borderWidth: 1, overflow: 'hidden', marginBottom: 8 },
  cureHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8 },
  cureTitle: { fontSize: 13, fontWeight: '700' },
  warningBox: { backgroundColor: '#FEF2F2', borderRadius: 10, padding: 10, borderWidth: 1, borderColor: '#FECACA', marginTop: 8, marginHorizontal: 12, marginBottom: 4 },
  warningHeader: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 6 },
  warningTitle: { fontSize: 12, fontWeight: '700', color: '#DC2626' },
  specialistCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, borderWidth: 1, borderRadius: 12, padding: 10, marginBottom: 6 },
  specialistBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  specialistBadgeText: { fontSize: 10, fontWeight: '700', color: '#059669' },
  specialistName: { fontSize: 14, fontWeight: '700' },
  specialistReason: { fontSize: 12, marginTop: 2, lineHeight: 17 },
  followUpBox: { borderRadius: 10, borderWidth: 1, padding: 10, marginTop: 4, marginBottom: 4 },
  followUpText: { fontSize: 13, color: '#92400E', lineHeight: 19 },
  disclaimer: { fontSize: 11, marginTop: 10, lineHeight: 16, fontStyle: 'italic' },
});

function MessageBubble({ item, colors }: { item: ChatMessage; colors: any }) {
  const isUser = item.role === 'user';
  const d = item.structured;
  return (
    <View style={[
      bubbleStyles.bubble,
      isUser
        ? { alignSelf: 'flex-end', backgroundColor: colors.primary, borderBottomRightRadius: 4 }
        : { alignSelf: 'flex-start', backgroundColor: colors.surface, borderBottomLeftRadius: 4, borderWidth: 1, borderColor: colors.border },
    ]}>
      {!isUser && (
        <View style={bubbleStyles.aiLabel}>
          <Ionicons name="sparkles" size={11} color={colors.primary} />
          <Text style={[bubbleStyles.aiLabelText, { color: colors.primary }]}>Medora AI</Text>
        </View>
      )}
      <Text style={[bubbleStyles.text, { color: isUser ? '#fff' : colors.text }]}>
        {item.content}
      </Text>
      {!isUser && d && (
        d.is_report_analysis
          ? <ReportAnalysisCard data={d} colors={colors} />
          : !d.is_general
            ? <StructuredResponse data={d} colors={colors} />
            : null
      )}
      <Text style={[bubbleStyles.time, { color: isUser ? 'rgba(255,255,255,0.55)' : colors.textTertiary }]}>
        {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </Text>
    </View>
  );
}
const bubbleStyles = StyleSheet.create({
  bubble: { maxWidth: '85%', padding: 12, borderRadius: 16, marginBottom: 10 },
  aiLabel: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 },
  aiLabelText: { fontSize: 11, fontWeight: '600' },
  text: { fontSize: 14, lineHeight: 21 },
  time: { fontSize: 10, marginTop: 6, alignSelf: 'flex-end' },
});

const QUICK_PROMPTS = [
  'I have a headache',
  'Fever and body aches',
  'Stomach pain after eating',
  'Feeling dizzy and tired',
];

export default function AIChatScreen() {
  const { colors } = useTheme();
  const { messages, isLoading, remainingCalls, sendMessage, clearChat } = useAIChat();
  const [input, setInput] = useState('');
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 120);
    }
  }, [messages, isLoading]);

  const handleSend = () => {
    if (!input.trim() || isLoading) return;
    sendMessage(input.trim());
    setInput('');
  };

  const handleClear = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Clear the conversation?')) clearChat();
      return;
    }
    const { Alert } = require('react-native');
    Alert.alert('Clear Chat', 'Are you sure you want to clear this conversation?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clearChat },
    ]);
  };

  const showingQuickPrompts = messages.length <= 1;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <View style={[styles.aiIconWrap, { backgroundColor: colors.primaryLight }]}>
            <Ionicons name="sparkles" size={17} color={colors.primary} />
          </View>
          <View>
            <Text style={[Typography.subtitle, { color: colors.text }]}>Medora AI</Text>
            <Text style={[styles.headerSub, { color: colors.textSecondary }]}>Health Assistant</Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          {remainingCalls !== null && (
            <View style={[styles.usagePill, { backgroundColor: colors.backgroundSecondary }]}>
              <Text style={[styles.usageText, { color: colors.textSecondary }]}>{remainingCalls} left</Text>
            </View>
          )}
          <TouchableOpacity onPress={handleClear} style={styles.headerBtn} activeOpacity={0.7}>
            <Ionicons name="trash-outline" size={19} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <MessageBubble item={item} colors={colors} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            showingQuickPrompts ? (
              <View style={styles.quickSection}>
                <Text style={[styles.quickTitle, { color: colors.textTertiary }]}>Try asking about:</Text>
                <View style={styles.quickRow}>
                  {QUICK_PROMPTS.map((p) => (
                    <TouchableOpacity
                      key={p}
                      style={[styles.quickChip, { backgroundColor: colors.surface, borderColor: colors.border }]}
                      onPress={() => sendMessage(p)}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.quickChipText, { color: colors.text }]}>{p}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ) : null
          }
          ListFooterComponent={
            isLoading ? (
              <View style={[bubbleStyles.bubble, {
                alignSelf: 'flex-start',
                backgroundColor: colors.surface,
                borderBottomLeftRadius: 4,
                borderWidth: 1,
                borderColor: colors.border,
              }]}>
                <View style={bubbleStyles.aiLabel}>
                  <Ionicons name="sparkles" size={11} color={colors.primary} />
                  <Text style={[bubbleStyles.aiLabelText, { color: colors.primary }]}>Medora AI</Text>
                </View>
                <View style={styles.typingRow}>
                  <ActivityIndicator size="small" color={colors.primary} />
                  <Text style={[styles.typingText, { color: colors.textSecondary }]}>Analyzing symptoms…</Text>
                </View>
              </View>
            ) : null
          }
        />

        {/* Input */}
        <View style={[styles.inputBar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
          <View style={[styles.inputWrap, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="Describe your symptoms…"
              placeholderTextColor={colors.textTertiary}
              value={input}
              onChangeText={setInput}
              multiline
              maxLength={500}
              editable={!isLoading}
              returnKeyType="send"
              onSubmitEditing={Platform.OS !== 'web' ? handleSend : undefined}
            />
          </View>
          <TouchableOpacity
            style={[styles.sendBtn, {
              backgroundColor: input.trim() && !isLoading ? colors.primary : colors.backgroundSecondary,
            }]}
            onPress={handleSend}
            disabled={!input.trim() || isLoading}
            activeOpacity={0.8}
          >
            <Ionicons name="send" size={18} color={input.trim() && !isLoading ? '#fff' : colors.textTertiary} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: Spacing.sm,
  },
  headerBtn: { padding: 4 },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  aiIconWrap: { width: 34, height: 34, borderRadius: 17, justifyContent: 'center', alignItems: 'center' },
  headerSub: { fontSize: 11, marginTop: 1 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  usagePill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  usageText: { fontSize: 11, fontWeight: '600' },
  list: { padding: Spacing.lg, paddingBottom: 8 },
  quickSection: { marginBottom: Spacing.lg },
  quickTitle: { fontSize: 12, textAlign: 'center', marginBottom: 10 },
  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  quickChip: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  quickChipText: { fontSize: 13 },
  typingRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  typingText: { fontSize: 13 },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: Spacing.md,
    paddingBottom: Platform.OS === 'ios' ? 26 : Spacing.md,
    borderTopWidth: 1,
    gap: 8,
  },
  inputWrap: {
    flex: 1,
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 10 : 6,
    maxHeight: 100,
  },
  input: { fontSize: 14, lineHeight: 20, maxHeight: 80 },
  sendBtn: { width: 42, height: 42, borderRadius: 21, justifyContent: 'center', alignItems: 'center' },
});
