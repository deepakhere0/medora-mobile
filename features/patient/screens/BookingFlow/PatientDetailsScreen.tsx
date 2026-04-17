import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  SafeAreaView,
  TextInput,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { useAuth } from '@/shared/auth/useAuth';

const GENDERS = ['Male', 'Female', 'Other'] as const;

export default function PatientDetailsScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const { doctorId, date, time } = useLocalSearchParams<{ doctorId: string; date: string; time: string }>();

  const [fullName, setFullName]   = useState(user?.name ?? '');
  const [gender,   setGender]     = useState('');
  const [age,      setAge]        = useState('');
  const [problem,  setProblem]    = useState('');

  const canNext = fullName.trim() && gender && problem.trim();

  const handleNext = () => {
    if (!canNext) return;
    const q = new URLSearchParams({
      doctorId: doctorId ?? '',
      date:     date    ?? '',
      time:     time    ?? '',
      fullName: fullName.trim(),
      gender,
      age:     age.trim(),
      problem: problem.trim(),
    }).toString();
    router.push(`/(patient)/booking-review?${q}` as any);
  };

  const inputBg = isDark ? colors.surface : '#F5F5F5';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Patient Details</Text>
          <View style={{ width: 32 }} />
        </View>

        {/* Step indicator */}
        <View style={styles.steps}>
          {[1, 2, 3].map((n) => (
            <View key={n} style={styles.stepItem}>
              <View style={[styles.stepDot, n === 2 ? { backgroundColor: colors.primary } : { backgroundColor: colors.border }]} />
              {n < 3 && <View style={[styles.stepLine, { backgroundColor: colors.border }]} />}
            </View>
          ))}
        </View>

        {/* Full Name */}
        <Text style={[styles.label, { color: colors.text }]}>Full Name</Text>
        <View style={[styles.inputWrap, { backgroundColor: inputBg, borderColor: colors.border }]}>
          <TextInput
            style={[styles.input, { color: colors.text }]}
            value={fullName}
            onChangeText={setFullName}
            placeholder="Enter your full name"
            placeholderTextColor={colors.textTertiary}
            returnKeyType="next"
          />
        </View>

        {/* Gender */}
        <Text style={[styles.label, { color: colors.text }]}>Gender</Text>
        <View style={styles.genderRow}>
          {GENDERS.map((g) => {
            const active = gender === g;
            return (
              <Pressable
                key={g}
                style={[
                  styles.genderPill,
                  { borderColor: colors.primary },
                  active && { backgroundColor: colors.primary },
                ]}
                onPress={() => setGender(g)}
              >
                <Text style={[styles.genderText, { color: active ? '#FFF' : colors.primary }]}>{g}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* Age */}
        <Text style={[styles.label, { color: colors.text }]}>Your Age <Text style={{ fontWeight: '400', fontSize: 13 }}>(optional)</Text></Text>
        <View style={[styles.inputWrap, { backgroundColor: inputBg, borderColor: colors.border }]}>
          <TextInput
            style={[styles.input, { color: colors.text }]}
            value={age}
            onChangeText={(v) => setAge(v.replace(/[^0-9]/g, ''))}
            placeholder="e.g. 28"
            placeholderTextColor={colors.textTertiary}
            keyboardType="number-pad"
            maxLength={3}
          />
        </View>

        {/* Problem */}
        <Text style={[styles.label, { color: colors.text }]}>Describe Your Problem</Text>
        <View style={[styles.textAreaWrap, { backgroundColor: inputBg, borderColor: colors.border }]}>
          <TextInput
            style={[styles.textArea, { color: colors.text }]}
            value={problem}
            onChangeText={setProblem}
            placeholder="Describe your symptoms or health concern…"
            placeholderTextColor={colors.textTertiary}
            multiline
            numberOfLines={5}
            textAlignVertical="top"
          />
        </View>
      </ScrollView>

      {/* Next button */}
      <View style={[styles.bottomBar, { backgroundColor: colors.background }]}>
        <Pressable
          style={[
            styles.nextBtn,
            { backgroundColor: canNext ? colors.primary : isDark ? colors.surface : '#E0E0E0' },
          ]}
          onPress={handleNext}
          disabled={!canNext}
        >
          <Text style={[styles.nextBtnText, { color: canNext ? '#FFF' : colors.textTertiary }]}>
            Next
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 110 },

  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 20, fontWeight: '700' },

  steps: { flexDirection: 'row', alignItems: 'center', marginBottom: 28 },
  stepItem: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  stepDot: { width: 10, height: 10, borderRadius: 5 },
  stepLine: { flex: 1, height: 2, marginHorizontal: 4 },

  label: { fontSize: 15, fontWeight: '700', marginBottom: 8 },

  inputWrap: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 16, marginBottom: 20 },
  input: { height: 50, fontSize: 15 },

  textAreaWrap: { borderRadius: 12, borderWidth: 1, padding: 16, marginBottom: 20 },
  textArea: { minHeight: 120, fontSize: 15, lineHeight: 22 },

  genderRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  genderPill: { flex: 1, paddingVertical: 12, borderRadius: 24, borderWidth: 1.5, alignItems: 'center' },
  genderText: { fontSize: 14, fontWeight: '600' },

  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, paddingBottom: 30 },
  nextBtn: { height: 52, borderRadius: 26, justifyContent: 'center', alignItems: 'center' },
  nextBtnText: { fontSize: 16, fontWeight: '700' },
});
