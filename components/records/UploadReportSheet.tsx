import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { BottomSheet } from '@/shared/ui';
import { useUploadReport } from '@/features/patient/hooks/useReports';
import { getErrorMessage } from '@/shared/api/client';
import { getAccessToken } from '@/shared/auth/token-storage';
import type { ReportType } from '@/features/patient/types/report';
import { COLORS, SHADOWS } from '@/constants/theme';

interface Props {
  visible: boolean;
  onClose: () => void;
}

const REPORT_TYPES: { key: ReportType; label: string }[] = [
  { key: 'prescription', label: 'Prescription' },
  { key: 'lab_test',     label: 'Lab Test' },
  { key: 'scan',         label: 'Scan' },
  { key: 'report',       label: 'Report' },
  { key: 'vaccination',  label: 'Vaccination' },
];

// Must match backend MAX_BYTES — 5 MB uniform limit
const MAX_BYTES = 5 * 1024 * 1024;

interface SelectedFile {
  uri: string;
  name: string;
  mimeType: string;
  size?: number;
  isImage: boolean;
}

function fmtBytes(b?: number) {
  if (!b) return '';
  if (b < 1024)        return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(1)} MB`;
}

export default function UploadReportSheet({ visible, onClose }: Props) {
  const [file,        setFile]        = useState<SelectedFile | null>(null);
  const [title,       setTitle]       = useState('');
  const [reportType,  setReportType]  = useState<ReportType | null>(null);
  const [doctorName,  setDoctorName]  = useState('');
  const [uploadError, setUploadError] = useState('');

  const { mutateAsync: upload, isPending } = useUploadReport();

  const reset = useCallback(() => {
    setFile(null);
    setTitle('');
    setReportType(null);
    setDoctorName('');
    setUploadError('');
  }, []);

  const handleClose = useCallback(() => {
    if (isPending) return;   // block accidental dismiss during upload
    reset();
    onClose();
  }, [reset, onClose, isPending]);

  // ── File size guard ────────────────────────────────────────────────────────

  const validateAndSetFile = (candidate: SelectedFile) => {
    if (candidate.size !== undefined && candidate.size > MAX_BYTES) {
      setUploadError('File is too large. Maximum allowed size is 5 MB.');
      return;
    }
    if (candidate.size === 0) {
      setUploadError('The selected file appears to be empty.');
      return;
    }
    setUploadError('');
    setFile(candidate);
  };

  // ── Source pickers ─────────────────────────────────────────────────────────

  const handleCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Allow camera access in Settings to take a photo.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      validateAndSetFile({
        uri: asset.uri,
        name: asset.fileName ?? `photo_${Date.now()}.jpg`,
        mimeType: asset.mimeType ?? 'image/jpeg',
        size: asset.fileSize ?? undefined,
        isImage: true,
      });
    }
  };

  const handleGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Allow photo library access in Settings to pick an image.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      validateAndSetFile({
        uri: asset.uri,
        name: asset.fileName ?? `image_${Date.now()}.jpg`,
        mimeType: asset.mimeType || asset.type || 'image/jpeg',
        size: asset.fileSize ?? undefined,
        isImage: true,
      });
    }
  };

  const handlePDF = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/pdf',
      copyToCacheDirectory: true,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      validateAndSetFile({
        uri: asset.uri,
        name: asset.name,
        mimeType: 'application/pdf',
        size: asset.size ?? undefined,
        isImage: false,
      });
    }
  };

  // ── Upload ─────────────────────────────────────────────────────────────────

  const canUpload = !!file && title.trim().length > 0 && !!reportType;

  const handleUpload = async () => {
    if (!canUpload || !file || !reportType) return;
    setUploadError('');

    // Read token from SecureStore (where the auth system actually persists it)
    const token = await getAccessToken();
    console.log('TOKEN DEBUG:', token ? `${token.slice(0, 20)}…` : 'null — not logged in');

    if (!token) {
      setUploadError('You are not logged in. Please log in and try again.');
      return;
    }

    const formData = new FormData();
    // React Native requires the { uri, name, type } object — native bridge calls
    // FormData.getParts() and sets multipart/form-data; boundary=… automatically.
    formData.append('file', {
      uri: file.uri,
      name: file.name || 'upload.jpg',
      type: file.mimeType || (file.isImage ? 'image/jpeg' : 'application/pdf'),
    } as any);
    formData.append('type', reportType);
    if (doctorName.trim()) formData.append('doctor_name', doctorName.trim());

    console.log('[UploadReportSheet] uploading:', file.name, file.mimeType, file.size ?? '?', 'bytes');

    try {
      await upload(formData);
      reset();
      onClose();
    } catch (err: any) {
      setUploadError(getErrorMessage(err));
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <BottomSheet visible={visible} onClose={handleClose} title="Upload Report" snapPoints={[0.88]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Inline error banner */}
        {!!uploadError && (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle-outline" size={16} color={COLORS.danger} />
            <Text style={styles.errorBannerText}>{uploadError}</Text>
          </View>
        )}

        {/* File source buttons — shown until a file is selected */}
        {!file && (
          <View style={styles.sourceRow}>
            <Pressable style={styles.sourceBtn} onPress={handleCamera} disabled={isPending}>
              <View style={[styles.sourceIcon, { backgroundColor: COLORS.blue + '15' }]}>
                <Ionicons name="camera-outline" size={22} color={COLORS.blue} />
              </View>
              <Text style={styles.sourceBtnLabel}>Take Photo</Text>
            </Pressable>
            <Pressable style={styles.sourceBtn} onPress={handleGallery} disabled={isPending}>
              <View style={[styles.sourceIcon, { backgroundColor: COLORS.purple + '15' }]}>
                <Ionicons name="images-outline" size={22} color={COLORS.purple} />
              </View>
              <Text style={styles.sourceBtnLabel}>Gallery</Text>
            </Pressable>
            <Pressable style={styles.sourceBtn} onPress={handlePDF} disabled={isPending}>
              <View style={[styles.sourceIcon, { backgroundColor: COLORS.teal + '20' }]}>
                <Ionicons name="document-outline" size={22} color={COLORS.teal} />
              </View>
              <Text style={styles.sourceBtnLabel}>Pick PDF</Text>
            </Pressable>
          </View>
        )}

        {/* Allowed-format reminder */}
        {!file && (
          <Text style={styles.formatHint}>PDF, JPG, PNG · max 5 MB</Text>
        )}

        {/* File preview */}
        {file && (
          <View style={styles.previewBox}>
            {file.isImage ? (
              <Image source={{ uri: file.uri }} style={styles.previewImage} resizeMode="cover" />
            ) : (
              <View style={styles.pdfPreview}>
                <Ionicons name="document-text-outline" size={40} color={COLORS.blue} />
                <Text style={styles.pdfName} numberOfLines={2}>{file.name}</Text>
              </View>
            )}
            {/* Size badge */}
            {file.size !== undefined && (
              <View style={styles.sizeBadge}>
                <Text style={styles.sizeBadgeText}>{fmtBytes(file.size)}</Text>
              </View>
            )}
            <Pressable
              style={styles.removeFile}
              onPress={() => { setFile(null); setUploadError(''); }}
              disabled={isPending}
              hitSlop={8}
            >
              <Ionicons name="close-circle" size={24} color={COLORS.danger} />
            </Pressable>
          </View>
        )}

        {/* Title */}
        <Text style={styles.fieldLabel}>
          Title <Text style={styles.required}>*</Text>
        </Text>
        <TextInput
          style={[styles.input, isPending && styles.inputDisabled]}
          placeholder="e.g. Blood Test Results"
          placeholderTextColor={COLORS.textXLight}
          value={title}
          onChangeText={(t) => setTitle(t.slice(0, 100))}
          returnKeyType="next"
          editable={!isPending}
        />

        {/* Type chips */}
        <Text style={styles.fieldLabel}>
          Type <Text style={styles.required}>*</Text>
        </Text>
        <View style={styles.chipsRow}>
          {REPORT_TYPES.map((rt) => {
            const active = reportType === rt.key;
            return (
              <Pressable
                key={rt.key}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => !isPending && setReportType(rt.key)}
              >
                <Text style={[styles.chipLabel, active && styles.chipLabelActive]}>
                  {rt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Doctor name */}
        <Text style={styles.fieldLabel}>
          Doctor Name{' '}
          <Text style={styles.optional}>(optional)</Text>
        </Text>
        <TextInput
          style={[styles.input, isPending && styles.inputDisabled]}
          placeholder="e.g. Dr. Smith"
          placeholderTextColor={COLORS.textXLight}
          value={doctorName}
          onChangeText={setDoctorName}
          returnKeyType="done"
          editable={!isPending}
        />

        <View style={{ height: 16 }} />
      </ScrollView>

      {/* Footer actions */}
      <View style={styles.footer}>
        <Pressable style={styles.cancelBtn} onPress={handleClose} disabled={isPending}>
          <Text style={[styles.cancelLabel, isPending && { opacity: 0.5 }]}>Cancel</Text>
        </Pressable>
        <Pressable
          style={[styles.uploadBtn, (!canUpload || isPending) && styles.uploadBtnDisabled]}
          onPress={handleUpload}
          disabled={!canUpload || isPending}
        >
          {isPending ? (
            <View style={styles.uploadingRow}>
              <ActivityIndicator size="small" color="#FFFFFF" />
              <Text style={styles.uploadLabel}>Uploading…</Text>
            </View>
          ) : (
            <Text style={styles.uploadLabel}>Upload</Text>
          )}
        </Pressable>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },

  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 12,
    backgroundColor: '#FFF0F0',
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorBannerText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.danger,
    fontWeight: '500',
    lineHeight: 18,
  },

  formatHint: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: -12,
    marginBottom: 20,
  },

  sourceRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  sourceBtn: { flex: 1, alignItems: 'center', gap: 8 },
  sourceIcon: {
    width: 60,
    height: 60,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sourceBtnLabel: { fontSize: 11, fontWeight: '600', color: COLORS.textMid, textAlign: 'center' },

  previewBox: { position: 'relative', marginBottom: 20 },
  previewImage: { width: '100%', height: 160, borderRadius: 16 },
  pdfPreview: {
    height: 100,
    borderRadius: 16,
    backgroundColor: COLORS.blue + '0E',
    borderWidth: 1,
    borderColor: COLORS.blue + '30',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  pdfName: {
    fontSize: 12,
    color: COLORS.textMid,
    fontWeight: '500',
    textAlign: 'center',
    paddingHorizontal: 12,
  },
  sizeBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  sizeBadgeText: { fontSize: 10, color: '#fff', fontWeight: '600' },
  removeFile: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: COLORS.card,
    borderRadius: 12,
  },

  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 8,
  },
  required: { color: COLORS.danger },
  optional: { fontSize: 11, fontWeight: '400', color: COLORS.textMuted },

  input: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.textXLight + '60',
    backgroundColor: COLORS.card,
    paddingHorizontal: 14,
    fontSize: 14,
    color: COLORS.textDark,
    marginBottom: 20,
    ...SHADOWS.card,
  },
  inputDisabled: { opacity: 0.5 },

  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  chip: {
    height: 34,
    borderRadius: 17,
    paddingHorizontal: 14,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.textXLight + '60',
    justifyContent: 'center',
  },
  chipActive: { backgroundColor: COLORS.blue, borderColor: COLORS.blue },
  chipLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textMuted },
  chipLabelActive: { color: '#FFFFFF' },

  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: COLORS.textXLight + '30',
  },
  cancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.textXLight + '20',
  },
  cancelLabel: { fontSize: 14, fontWeight: '700', color: COLORS.textMid },
  uploadBtn: {
    flex: 2,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.blue,
  },
  uploadBtnDisabled: { opacity: 0.45 },
  uploadingRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  uploadLabel: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
});
