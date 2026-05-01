import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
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
  Animated,
  Pressable,
  Modal,
  Alert,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';
import { useAIChat } from '../hooks/useAIChat';
import { useVoiceRecording } from '../hooks/useVoiceRecording';
import { uploadReport } from '../api/reports.api';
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

interface SectionCardProps {
  title: string;
  items: string[];
  icon: React.ComponentProps<typeof Ionicons>['name'];
  bg: string;
  iconColor: string;
  bulletColor: string;
}
function SectionCard({ title, items, icon, bg, iconColor, bulletColor }: SectionCardProps) {
  if (!items || items.length === 0) return null;
  return (
    <View style={[sc.card, { backgroundColor: bg }]}>
      <View style={sc.header}>
        <Ionicons name={icon} size={13} color={iconColor} />
        <Text style={[sc.title, { color: iconColor }]}>{title}</Text>
      </View>
      {items.map((item, i) => (
        <View key={i} style={sc.row}>
          <View style={[sc.bullet, { backgroundColor: bulletColor }]} />
          <Text style={sc.text}>{item}</Text>
        </View>
      ))}
    </View>
  );
}
const sc = StyleSheet.create({
  card: { borderRadius: 10, padding: 10, marginBottom: 6 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 6 },
  title: { fontSize: 12, fontWeight: '700' },
  row: { flexDirection: 'row', gap: 7, marginBottom: 3 },
  bullet: { width: 5, height: 5, borderRadius: 2.5, marginTop: 7, flexShrink: 0 },
  text: { flex: 1, fontSize: 13, lineHeight: 19, color: '#374151' },
});

// ─── REPORT ANALYSIS ─────────────────────────────────────────────────────────
import { ReportAnalysisCard } from '../components/ReportAnalysisCard';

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
          <SectionCard
            title="Home Remedies"
            items={cure.home_remedies ?? []}
            icon="leaf-outline"
            bg="#E6F7EC"
            iconColor="#059669"
            bulletColor="#059669"
          />

          {/* Medicines — backend key: medicines (NOT medications) */}
          <SectionCard
            title="Medicines (OTC)"
            items={cure.medicines ?? []}
            icon="medkit-outline"
            bg="#E6F0FF"
            iconColor="#4F46E5"
            bulletColor="#4F46E5"
          />

          {/* Lifestyle tips — backend key: lifestyle */}
          <SectionCard
            title="Lifestyle Tips"
            items={cure.lifestyle ?? []}
            icon="fitness-outline"
            bg="#F3E8FF"
            iconColor="#7C3AED"
            bulletColor="#7C3AED"
          />

          {/* Warning signs — backend key: warning_signs */}
          {cure.warning_signs && cure.warning_signs.length > 0 && (
            <SectionCard
              title="⚠ See Doctor If…"
              items={cure.warning_signs}
              icon="warning-outline"
              bg="#FFEAEA"
              iconColor="#DC2626"
              bulletColor="#DC2626"
            />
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
  container: { marginTop: 4 },
  conditionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, flexWrap: 'wrap', gap: 6 },
  condition: { fontSize: 15, fontWeight: '700', flex: 1 },
  cureCard: { borderRadius: 12, borderWidth: 1, overflow: 'hidden', marginBottom: 8 },
  cureHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 7 },
  cureTitle: { fontSize: 13, fontWeight: '700' },
  specialistCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, borderWidth: 1, borderRadius: 12, padding: 10, marginBottom: 6 },
  specialistBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  specialistBadgeText: { fontSize: 10, fontWeight: '700', color: '#059669' },
  specialistName: { fontSize: 14, fontWeight: '700' },
  specialistReason: { fontSize: 12, marginTop: 2, lineHeight: 17 },
  followUpBox: { borderRadius: 10, borderWidth: 1, padding: 10, marginTop: 4, marginBottom: 4 },
  followUpText: { fontSize: 13, color: '#92400E', lineHeight: 19 },
  disclaimer: { fontSize: 11, marginTop: 8, lineHeight: 16, fontStyle: 'italic' },
});

function AIAvatar({ colors }: { colors: any }) {
  return (
    <View style={[bubbleStyles.avatar, { backgroundColor: colors.primary }]}>
      <Ionicons name="sparkles" size={12} color="#fff" />
    </View>
  );
}

function MessageBubble({ item, colors }: { item: ChatMessage; colors: any }) {
  const isUser = item.role === 'user';
  const d = item.structured;

  // ── User message ────────────────────────────────────────────────────────────
  if (isUser) {
    return (
      <View style={bubbleStyles.userRow}>
        <View style={[bubbleStyles.userBubble, { backgroundColor: colors.primary }]}>
          {/* File/image preview */}
          {item.fileUri && item.fileMime?.startsWith('image/') && (
            <Image
              source={{ uri: item.fileUri }}
              style={bubbleStyles.filePreview}
              resizeMode="cover"
            />
          )}
          {item.fileUri && !item.fileMime?.startsWith('image/') && (
            <View style={bubbleStyles.docPreview}>
              <Ionicons name="document-attach-outline" size={18} color="#fff" />
              <Text style={bubbleStyles.docPreviewText} numberOfLines={1}>
                {item.content}
              </Text>
            </View>
          )}
          {/* Text content (skip if it's only the file-name label for non-pdf) */}
          {(!item.fileUri || item.fileMime?.startsWith('image/')) && (
            <Text style={bubbleStyles.userText}>{item.content}</Text>
          )}
          <Text style={[bubbleStyles.time, { color: 'rgba(255,255,255,0.55)' }]}>
            {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </View>
    );
  }

  // ── AI — plain text (is_general or no structured data) ──────────────────────
  if (!d || d.is_general) {
    return (
      <View style={bubbleStyles.aiRow}>
        <AIAvatar colors={colors} />
        <View style={[bubbleStyles.aiBubble, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[bubbleStyles.aiLabelText, { color: colors.primary }]}>Medora AI</Text>
          <Text style={[bubbleStyles.aiText, { color: colors.text }]}>{item.content}</Text>
          <Text style={[bubbleStyles.time, { color: colors.textTertiary }]}>
            {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </View>
    );
  }

  // ── AI — structured (diagnosis or report analysis) ───────────────────────────
  // Full-width: avatar pinned left, content fills remaining width.
  return (
    <View style={bubbleStyles.aiRow}>
      <AIAvatar colors={colors} />
      <View style={bubbleStyles.aiStructuredContent}>
        {/* Header label */}
        <View style={bubbleStyles.aiLabelRow}>
          <Text style={[bubbleStyles.aiLabelText, { color: colors.primary }]}>Medora AI</Text>
        </View>
        {/* Greeting text — always shown above the cards */}
        {item.content ? (
          <View style={[bubbleStyles.greetingBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[bubbleStyles.aiText, { color: colors.text }]}>{item.content}</Text>
          </View>
        ) : null}
        {/* Structured cards */}
        {d.is_report_analysis
          ? <ReportAnalysisCard data={d} colors={colors} />
          : <StructuredResponse data={d} colors={colors} />
        }
        <Text style={[bubbleStyles.time, { color: colors.textTertiary, alignSelf: 'flex-end', marginTop: 4 }]}>
          {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    </View>
  );
}
const bubbleStyles = StyleSheet.create({
  // User
  userRow: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 8 },
  userBubble: { maxWidth: '80%', paddingHorizontal: 13, paddingVertical: 10, borderRadius: 16, borderBottomRightRadius: 4 },
  userText: { fontSize: 14, lineHeight: 21, color: '#fff' },
  filePreview: { width: 200, height: 160, borderRadius: 10, marginBottom: 6 },
  docPreview: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6 },
  docPreviewText: { color: '#fff', fontSize: 13, flex: 1 },
  // AI shared
  aiRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginBottom: 10 },
  avatar: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginTop: 1, flexShrink: 0 },
  aiLabelRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 3 },
  aiLabelText: { fontSize: 11, fontWeight: '700' },
  time: { fontSize: 10, marginTop: 4 },
  aiText: { fontSize: 14, lineHeight: 21 },
  // AI plain bubble
  aiBubble: { flex: 1, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 16, borderBottomLeftRadius: 4, borderWidth: 1 },
  // AI structured — full width minus avatar
  aiStructuredContent: { flex: 1, minWidth: 0 },
  greetingBox: { paddingHorizontal: 12, paddingVertical: 9, borderRadius: 12, borderWidth: 1, marginBottom: 8 },
});

const QUICK_PROMPTS = [
  'I have a headache',
  'Fever and body aches',
  'Stomach pain after eating',
  'Feeling dizzy and tired',
];

export default function AIChatScreen() {
  const { colors } = useTheme();
  const { contextPayload } = useLocalSearchParams<{ contextPayload?: string }>();
  
  const initialContext = useMemo(() => {
    if (!contextPayload) return null;
    try {
      return JSON.parse(contextPayload);
    } catch {
      return null;
    }
  }, [contextPayload]);

  const {
    messages, isLoading, isUploading, setIsUploading,
    remainingCalls, lastReportContext, sendMessage, handleFollowUpQuestion, clearChat,
    addFileMessage, addAIMessage,
  } = useAIChat(initialContext);
  const [input, setInput] = useState('');
  const flatListRef = useRef<FlatList>(null);

  // ── Voice recording ────────────────────────────────────────────────────────
  const { voiceState, isRecording, isTranscribing, toggleRecording, cancelRecording } =
    useVoiceRecording({
      onTranscribed: useCallback((text: string) => setInput(text), []),
    });

  // ── Mic pulse animation ────────────────────────────────────────────────────
  const micPulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (isRecording) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(micPulse, { toValue: 1.25, duration: 600, useNativeDriver: true }),
          Animated.timing(micPulse, { toValue: 1, duration: 600, useNativeDriver: true }),
        ])
      ).start();
    } else {
      micPulse.stopAnimation();
      micPulse.setValue(1);
    }
  }, [isRecording]);

  // ── '+' Action sheet ───────────────────────────────────────────────────────
  const [actionSheetOpen, setActionSheetOpen] = useState(false);
  const sheetAnim = useRef(new Animated.Value(0)).current;
  const openSheet = () => {
    setActionSheetOpen(true);
    Animated.spring(sheetAnim, { toValue: 1, useNativeDriver: true, tension: 70, friction: 12 }).start();
  };
  // Dismiss the sheet, THEN launch — native UIs cannot open while a Modal is mounted.
  const closeSheetThen = (action: () => void) => {
    Animated.timing(sheetAnim, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => {
      setActionSheetOpen(false);
      // Give RN one frame to unmount the Modal before launching native UI
      setTimeout(action, 50);
    });
  };

  // ── handleUpload ─────────────────────────────────────────────────────────────
  const handleUpload = useCallback(async (file: {
    uri: string;
    name?: string;
    mimeType?: string;
    type?: string;        // expo-document-picker uses `mimeType`, image-picker uses `type`
    size?: number;
  }) => {
    // 1. Validate file size (e.g. max 10MB)
    const MAX_FILE_SIZE = 10 * 1024 * 1024;
    if (file.size && file.size > MAX_FILE_SIZE) {
      Alert.alert('File too large', 'Please select a file smaller than 10MB.');
      return;
    }

    const mime = file.mimeType ?? file.type ?? 'image/jpeg';
    const fileName = file.name ?? (mime.startsWith('image/') ? 'upload.jpg' : 'upload.pdf');

    console.log('[Upload] File selected:', { uri: file.uri, mime, fileName });

    // 2. Immediately show a preview bubble in chat
    addFileMessage(file.uri, mime, fileName);

    // 3. Build FormData and upload
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', {
        uri: file.uri,
        name: fileName,
        type: mime,
      } as any);
      formData.append('type', 'report'); // Required by backend API

      console.log('[Upload] Starting upload…');
      const data = await uploadReport(formData);
      console.log('[Upload] Response:', JSON.stringify(data));

      let aiAnalysisStr = (data as any)?.ai_analysis;
      let analysisStatus = (data as any)?.ai_analysis_status;

      // 4. Poll backend if the analysis was queued as a background task
      if (analysisStatus === 'pending' && (data as any)?.id) {
        console.log('[Upload] Polling for AI analysis completion...');
        let delay = 2000;
        const maxAttempts = 15;
        
        for (let i = 0; i < maxAttempts; i++) {
          await new Promise(resolve => setTimeout(resolve, delay));
          try {
            const token = await import('@/shared/auth/token-storage').then(m => m.getAccessToken());
            const API_URL = await import('@/shared/constants/config').then(m => m.API_URL);
            const res = await fetch(`${API_URL}/patient/reports/${(data as any).id}`, {
              headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) }
            });
            
            if (res.ok) {
              const latest = await res.json();
              if (latest.ai_analysis_status === 'completed' || latest.ai_analysis_status === 'failed') {
                aiAnalysisStr = latest.ai_analysis;
                analysisStatus = latest.ai_analysis_status;
                break;
              }
            } else if (res.status >= 500) {
              // Retry on server error during polling
              console.warn('[Upload] Server error during polling, retrying...');
            } else {
              break; // Stop on 4xx errors
            }
          } catch (pollErr) {
            console.error('[Upload] Polling error:', pollErr);
          }
          // Exponential backoff up to 8s
          delay = Math.min(delay * 1.5, 8000);
        }
      }

      if (analysisStatus === 'failed') {
        // Backend may return a graceful fallback JSON with a user-friendly summary
        let failMsg = 'AI analysis failed to process this document. Please try a clearer image.';
        if (aiAnalysisStr) {
          try {
            const failParsed = typeof aiAnalysisStr === 'string' ? JSON.parse(aiAnalysisStr) : aiAnalysisStr;
            if (failParsed?.summary) failMsg = failParsed.summary;
          } catch (_) {
            // keep default message
          }
        }
        addAIMessage(failMsg);
        return;
      }
      if (analysisStatus === 'pending') {
        addAIMessage('⏳ Analysis is taking longer than expected. Please check your Records tab later.');
        return;
      }

      // 5. Extract and parse structured data into chat messages
      let structured: AIResponseData | undefined = undefined;
      let aiText = 'Your report has been uploaded and analyzed. Open the Records tab to see the full details.';

      if (aiAnalysisStr) {
        try {
          const parsed = typeof aiAnalysisStr === 'string' ? JSON.parse(aiAnalysisStr) : aiAnalysisStr;
          
          // Validate structure minimally
          if (!parsed.summary && !parsed.explanation && !parsed.important_points) {
             throw new Error('AI returned an empty or invalid structure.');
          }

          structured = {
            is_report_analysis: true,
            summary: parsed.summary,
            important_points: parsed.important_points,
            values: parsed.values,
            explanation: parsed.explanation
          };
          aiText = parsed.summary || 'Report analysis complete.';
        } catch (e) {
          console.error('[Upload] Failed to parse ai_analysis JSON:', e);
          aiText = 'We analyzed your report, but the result format was unexpected. Please check the Records tab.';
        }
      } else if ((data as any)?.summary || (data as any)?.important_points) {
        // Fallback in case the backend returns it directly in the response object
        structured = {
          is_report_analysis: true,
          summary: (data as any).summary,
          important_points: (data as any).important_points,
          values: (data as any).values,
          explanation: (data as any).explanation
        };
        aiText = (data as any).summary || 'Report analysis complete.';
      }

      addAIMessage(aiText, structured);
    } catch (err: any) {
      console.error('[Upload] Error:', err);
      const msg =
        err.userMessage ??
        err.message ??
        err.response?.data?.detail ??
        'Upload failed. Please check your connection and try again.';
      addAIMessage(msg);
    } finally {
      setIsUploading(false);
    }
  }, [addFileMessage, addAIMessage, setIsUploading]);

  const pickFromCamera = () => {
    console.log('Camera clicked');
    closeSheetThen(async () => {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (perm.status !== 'granted') {
        Alert.alert('Permission needed', 'Camera access is required. Please enable it in Settings.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({ quality: 0.85 });
      if (!result.canceled && result.assets.length > 0) {
        const asset = result.assets[0];
        console.log('Camera image captured:', asset.uri);
        handleUpload({ uri: asset.uri, mimeType: asset.type ?? 'image/jpeg', name: asset.fileName ?? 'photo.jpg' });
      }
    });
  };

  const pickFromGallery = () => {
    console.log('Gallery clicked');
    closeSheetThen(async () => {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (perm.status !== 'granted') {
        Alert.alert('Permission needed', 'Photos access is required. Please enable it in Settings.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.85 });
      if (!result.canceled && result.assets.length > 0) {
        const asset = result.assets[0];
        console.log('Gallery image selected:', asset.uri);
        handleUpload({ uri: asset.uri, mimeType: asset.type ?? 'image/jpeg', name: asset.fileName ?? 'photo.jpg' });
      }
    });
  };

  const pickDocument = () => {
    console.log('Files clicked');
    closeSheetThen(async () => {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        console.log('File selected:', asset.uri);
        handleUpload({ uri: asset.uri, mimeType: asset.mimeType ?? 'application/pdf', name: asset.name ?? 'document.pdf' });
      }
    });
  };

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 120);
    }
  }, [messages, isLoading]);

  const handleSend = () => {
    if (!input.trim() || isLoading || isRecording || isTranscribing) return;
    if (lastReportContext) {
      handleFollowUpQuestion(input.trim());
    } else {
      sendMessage(input.trim());
    }
    setInput('');
  };

  const handleClear = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Clear the conversation?')) clearChat();
      return;
    }
    Alert.alert('Clear Chat', 'Are you sure you want to clear this conversation?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clearChat },
    ]);
  };

  const showingQuickPrompts = messages.length <= 1;

  // Sheet close helper also used by backdrop tap
  const closeSheet = () => {
    Animated.timing(sheetAnim, { toValue: 0, duration: 180, useNativeDriver: true }).start(() =>
      setActionSheetOpen(false)
    );
  };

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
            isLoading || isUploading ? (
              <View style={bubbleStyles.aiRow}>
                <View style={[bubbleStyles.avatar, { backgroundColor: colors.primary }]}>
                  <Ionicons name="sparkles" size={12} color="#fff" />
                </View>
                <View style={[bubbleStyles.aiBubble, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <Text style={[bubbleStyles.aiLabelText, { color: colors.primary, marginBottom: 6 }]}>Medora AI</Text>
                  <View style={styles.typingRow}>
                    <ActivityIndicator size="small" color={colors.primary} />
                    <Text style={[styles.typingText, { color: colors.textSecondary }]}>
                      {isUploading ? 'Uploading & analysing report…' : 'Analysing symptoms…'}
                    </Text>
                  </View>
                </View>
              </View>
            ) : null
          }
        />

        {/* ── Input bar: [+] [TextInput] [🎤] [➤] ── */}
        <View style={[styles.inputBar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>

          {/* + button / Cancel recording button */}
          {isRecording ? (
            <TouchableOpacity
              style={[styles.iconBtn, { backgroundColor: '#FEE2E2' }]}
              onPress={cancelRecording}
              activeOpacity={0.75}
            >
              <Ionicons name="trash" size={20} color="#DC2626" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.iconBtn, { backgroundColor: colors.backgroundSecondary }]}
              onPress={openSheet}
              activeOpacity={0.75}
              disabled={isTranscribing}
            >
              <Ionicons name="add" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          )}

          {/* Text input */}
          <View style={[styles.inputWrap, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
            {isRecording && (
              <View style={styles.recordingBanner}>
                <View style={styles.recordingDot} />
                <Text style={styles.recordingText}>Recording… Tap mic to send</Text>
              </View>
            )}
            {isTranscribing && (
              <View style={styles.recordingBanner}>
                <ActivityIndicator size="small" color="#4F46E5" style={{ marginRight: 6 }} />
                <Text style={[styles.recordingText, { color: '#4F46E5' }]}>Transcribing…</Text>
              </View>
            )}
            {!isRecording && !isTranscribing && (
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="Describe your symptoms…"
                placeholderTextColor={colors.textTertiary}
                value={input}
                onChangeText={setInput}
                multiline
                maxLength={500}
                editable={!isLoading && !isRecording && !isTranscribing}
                returnKeyType="send"
                onSubmitEditing={Platform.OS !== 'web' ? handleSend : undefined}
              />
            )}
          </View>

          {/* Mic button */}
          <Animated.View style={{ transform: [{ scale: micPulse }] }}>
            <TouchableOpacity
              style={[
                styles.iconBtn,
                isRecording
                  ? styles.micRecording
                  : { backgroundColor: colors.backgroundSecondary },
              ]}
              onPress={isTranscribing ? undefined : toggleRecording}
              activeOpacity={0.75}
              disabled={isTranscribing || isLoading || !!input.trim()}
            >
              {isTranscribing
                ? <ActivityIndicator size="small" color="#DC2626" />
                : <Ionicons
                    name={isRecording ? 'arrow-up' : 'mic'}
                    size={20}
                    color={isRecording ? '#fff' : (input.trim() || isLoading ? colors.textTertiary : colors.textSecondary)}
                  />
              }
            </TouchableOpacity>
          </Animated.View>

          {/* Send button (only show when there is text input or loading) */}
          {(!isRecording && !isTranscribing && (!!input.trim() || isLoading)) && (
            <TouchableOpacity
              style={[styles.sendBtn, {
                backgroundColor: input.trim() && !isLoading
                  ? colors.primary
                  : colors.backgroundSecondary,
              }]}
              onPress={handleSend}
              disabled={!input.trim() || isLoading}
              activeOpacity={0.8}
            >
              <Ionicons
                name="send"
                size={18}
                color={input.trim() && !isLoading ? '#fff' : colors.textTertiary}
              />
            </TouchableOpacity>
          )}
        </View>

        {/* ── '+' Action Sheet ── */}
        <Modal transparent visible={actionSheetOpen} animationType="none" onRequestClose={closeSheet}>
          <Pressable style={sheet.backdrop} onPress={closeSheet} />
          <Animated.View
            style={[
              sheet.panel,
              { backgroundColor: colors.surface },
              {
                transform: [{
                  translateY: sheetAnim.interpolate({ inputRange: [0, 1], outputRange: [300, 0] }),
                }],
              },
            ]}
          >
            <View style={[sheet.handle, { backgroundColor: colors.border }]} />
            <Text style={[sheet.title, { color: colors.text }]}>Add to message</Text>
            <View style={sheet.grid}>
              {[
                { icon: 'camera-outline' as const, label: 'Camera', onPress: pickFromCamera, color: '#059669' },
                { icon: 'images-outline' as const, label: 'Gallery', onPress: pickFromGallery, color: '#4F46E5' },
                { icon: 'document-attach-outline' as const, label: 'Files', onPress: pickDocument, color: '#D97706' },
              ].map((item) => (
                <TouchableOpacity key={item.label} style={sheet.item} onPress={item.onPress} activeOpacity={0.75}>
                  <View style={[sheet.itemIcon, { backgroundColor: `${item.color}18` }]}>
                    <Ionicons name={item.icon} size={26} color={item.color} />
                  </View>
                  <Text style={[sheet.itemLabel, { color: colors.text }]}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        </Modal>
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
  list: { paddingHorizontal: 12, paddingVertical: 12, paddingBottom: 8 },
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
    paddingHorizontal: 10,
    paddingVertical: 8,
    paddingBottom: Platform.OS === 'ios' ? 24 : 8,
    borderTopWidth: 1,
    gap: 6,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  micRecording: {
    backgroundColor: '#DC2626',
    elevation: 3,
    shadowColor: '#DC2626',
    shadowOpacity: 0.4,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  inputWrap: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 9 : 5,
    minHeight: 38,
    maxHeight: 100,
    justifyContent: 'center',
  },
  input: { fontSize: 14, lineHeight: 20, maxHeight: 80, paddingTop: 0, paddingBottom: 0 },
  recordingBanner: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  recordingDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#DC2626', marginRight: 6 },
  recordingText: { fontSize: 13, fontWeight: '600', color: '#DC2626' },
  sendBtn: { width: 38, height: 38, borderRadius: 19, justifyContent: 'center', alignItems: 'center' },
});




const sheet = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  panel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: Platform.OS === 'ios' ? 36 : 20,
    paddingHorizontal: 20,
    paddingTop: 12,
    elevation: 16,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -4 },
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 16,
    opacity: 0.6,
  },
  grid: {
    flexDirection: 'row',
    gap: 16,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  itemIcon: {
    width: 60,
    height: 60,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
});

