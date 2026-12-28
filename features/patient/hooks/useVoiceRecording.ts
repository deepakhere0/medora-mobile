import { useState, useRef, useCallback } from 'react';
import { Alert, Platform } from 'react-native';
import { Audio } from 'expo-av';
import { getAccessToken } from '@/shared/auth/token-storage';
import { API_URL } from '@/shared/constants/config';

export type VoiceState = 'idle' | 'recording' | 'transcribing' | 'error';

interface UseVoiceRecordingOptions {
  onTranscribed: (text: string) => void;
}

const TRANSCRIPTION_TIMEOUT_MS = 30_000;

export function useVoiceRecording({ onTranscribed }: UseVoiceRecordingOptions) {
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const recordingRef = useRef<Audio.Recording | null>(null);

  // ── Permission helper ───────────────────────────────────────────────────────
  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (Platform.OS === 'web') {
      Alert.alert('Voice Input', 'Voice recording is not supported on web.');
      return false;
    }
    const { status } = await Audio.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Microphone Permission Required',
        'Medora AI needs microphone access to record your symptoms. Please enable it in your device Settings → Medora → Microphone.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  }, []);

  // ── Start recording ─────────────────────────────────────────────────────────
  const startRecording = useCallback(async () => {
    const allowed = await requestPermission();
    if (!allowed) return;

    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      recordingRef.current = recording;
      setVoiceState('recording');
    } catch (err: any) {
      console.error('[Voice] Start error:', err);
      setVoiceState('error');
      Alert.alert('Recording Error', `Could not start recording: ${err?.message || 'unknown error'}. Please try again.`);
      setTimeout(() => setVoiceState('idle'), 2000);
    }
  }, [requestPermission]);

  // ── Stop + transcribe ───────────────────────────────────────────────────────
  const stopAndTranscribe = useCallback(async () => {
    const recording = recordingRef.current;
    if (!recording) return;

    try {
      setVoiceState('transcribing');
      await recording.stopAndUnloadAsync();
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false });

      const uri = recording.getURI();
      recordingRef.current = null;

      if (!uri) throw new Error('Recording file not found. Please try again.');

      // ── Upload to backend Whisper endpoint ──────────────────────────────────
      const token = await getAccessToken();
      if (!token) throw new Error('Session expired. Please log in again.');

      const formData = new FormData();
      formData.append('file', {
        uri,
        name: 'audio.m4a',
        type: 'audio/m4a',
      } as any);

      // 30-second timeout — Whisper can be slow on long recordings
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), TRANSCRIPTION_TIMEOUT_MS);

      let res: Response;
      try {
        res = await fetch(`${API_URL}/patient/ai/transcribe`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            // Do NOT set Content-Type — fetch sets multipart boundary automatically
          },
          body: formData,
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timer);
      }

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || `Server error ${res.status}`);
      }

      const { text } = await res.json();
      setVoiceState('idle');

      if (text?.trim() && text.trim() !== '.') {
        onTranscribed(text.trim());
      } else {
        Alert.alert('No Speech Detected', 'Could not detect any speech. Please speak clearly and try again.');
      }
    } catch (err: any) {
      console.error('[Voice] Transcribe error:', err);
      setVoiceState('error');
      const msg = err?.name === 'AbortError'
        ? 'Transcription timed out. Please try a shorter recording.'
        : err.message || 'Transcription failed. Please try again.';
      Alert.alert('Voice Error', msg);
      setTimeout(() => setVoiceState('idle'), 2000);
    }
  }, [onTranscribed]);

  // ── Toggle (single button handler) ─────────────────────────────────────────
  const toggleRecording = useCallback(async () => {
    if (voiceState === 'recording') {
      await stopAndTranscribe();
    } else if (voiceState === 'idle' || voiceState === 'error') {
      await startRecording();
    }
    // 'transcribing' state: ignore taps
  }, [voiceState, startRecording, stopAndTranscribe]);

  // ── Cancel (discard recording without transcribing) ─────────────────────────
  const cancelRecording = useCallback(async () => {
    const recording = recordingRef.current;
    if (!recording) return;
    try {
      await recording.stopAndUnloadAsync();
    } catch { /* ignore */ }
    recordingRef.current = null;
    await Audio.setAudioModeAsync({ allowsRecordingIOS: false });
    setVoiceState('idle');
  }, []);

  return {
    voiceState,
    isRecording: voiceState === 'recording',
    isTranscribing: voiceState === 'transcribing',
    toggleRecording,
    cancelRecording,
  };
}
