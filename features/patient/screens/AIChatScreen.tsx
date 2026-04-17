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
  section: { marginTop: 8 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 6 },
  title: { fontSize: 13, fontWeight: '600' },
  item: { flexDirection: 'row', gap: 8, marginBottom: 4, paddingLeft: 4 },
  bullet: { width: 5, height: 5, borderRadius: 2.5, marginTop: 7, flexShrink: 0 },
  itemText: { flex: 1, fontSize: 13, lineHeight: 19 },
});

function StructuredResponse({ data, colors }: { data: AIResponseData; colors: any }) {
  return (
    <View style={structured.container}>
      {/* Condition + severity */}
      {data.condition && (
        <View style={structured.conditionRow}>
          <Text style={[structured.condition, { color: colors.text }]}>{data.condition}</Text>
          {data.severity && <SeverityBadge severity={data.severity} colors={colors} />}
        </View>
      )}

      {/* Specialist */}
      {data.specialist_type && (
        <View style={[structured.specialistRow, { backgroundColor: colors.primaryLight }]}>
          <Ionicons name="medical-outline" size={13} color={colors.primary} />
          <Text style={[structured.specialistText, { color: colors.primary }]}>
            See a {data.specialist_type}
          </Text>
        </View>
      )}

      {/* Immediate steps */}
      <BulletList
        title="Immediate Steps"
        items={data.detailed_cure?.immediate_steps ?? []}
        icon="flash-outline"
        colors={colors}
      />

      {/* Home remedies */}
      <BulletList
        title="Home Remedies"
        items={data.detailed_cure?.home_remedies ?? []}
        icon="leaf-outline"
        colors={colors}
      />

      {/* Medications */}
      <BulletList
        title="Medications"
        items={data.detailed_cure?.medications ?? []}
        icon="medkit-outline"
        colors={colors}
      />

      {/* When to see doctor */}
      {data.detailed_cure?.when_to_see_doctor && (
        <View style={[structured.whenBox, { backgroundColor: '#FEF3C7', borderColor: '#D97706' }]}>
          <Ionicons name="time-outline" size={13} color="#D97706" />
          <Text style={[structured.whenText, { color: '#92400E' }]}>
            {data.detailed_cure.when_to_see_doctor}
          </Text>
        </View>
      )}

      {/* Disclaimer */}
      {data.disclaimer && (
        <Text style={[structured.disclaimer, { color: colors.textTertiary }]}>{data.disclaimer}</Text>
      )}
    </View>
  );
}
const structured = StyleSheet.create({
  container: { marginTop: 6 },
  conditionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, flexWrap: 'wrap', gap: 6 },
  condition: { fontSize: 15, fontWeight: '700', flex: 1 },
  specialistRow: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, marginBottom: 6, alignSelf: 'flex-start' },
  specialistText: { fontSize: 12, fontWeight: '600' },
  whenBox: { flexDirection: 'row', gap: 6, padding: 10, borderRadius: 10, borderWidth: 1, marginTop: 8, alignItems: 'flex-start' },
  whenText: { flex: 1, fontSize: 12, lineHeight: 18 },
  disclaimer: { fontSize: 11, marginTop: 10, lineHeight: 16, fontStyle: 'italic' },
});

function MessageBubble({ item, colors }: { item: ChatMessage; colors: any }) {
  const isUser = item.role === 'user';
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
      {!isUser && item.structured && (
        <StructuredResponse data={item.structured} colors={colors} />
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
