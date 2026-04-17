import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  Switch,
  Platform,
} from 'react-native';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';
import { Avatar, Badge, Input, Button } from '@/shared/ui';
import { Skeleton } from '@/shared/ui';
import { useAuth } from '@/shared/auth/useAuth';
import { usePatientProfile, useUpdateProfile } from '@/features/patient/hooks/usePatientProfile';
import type { PatientProfile } from '@/features/patient/types/patient.types';

type FormData = Partial<PatientProfile> & { allergiesText?: string };

function FieldRow({ icon, label, value, colors }: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  value?: string;
  colors: any;
}) {
  if (!value) return null;
  return (
    <View style={[rowStyles.row, { borderBottomColor: colors.borderLight }]}>
      <View style={[rowStyles.iconWrap, { backgroundColor: colors.backgroundSecondary }]}>
        <Ionicons name={icon} size={16} color={colors.textTertiary} />
      </View>
      <View style={rowStyles.text}>
        <Text style={[Typography.caption, { color: colors.textTertiary, fontFamily: 'Inter_600SemiBold', textTransform: 'uppercase', letterSpacing: 0.5 }]}>
          {label}
        </Text>
        <Text style={[Typography.bodySmall, { color: colors.text, fontFamily: 'Inter_500Medium' }]}>
          {value}
        </Text>
      </View>
    </View>
  );
}

const rowStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.md, borderBottomWidth: 1 },
  iconWrap: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  text: { flex: 1, gap: 2 },
});

function SectionCard({ title, children, colors }: { title: string; children: React.ReactNode; colors: any }) {
  return (
    <View style={[sectionStyles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[Typography.subtitle, { color: colors.text, marginBottom: Spacing.md }]}>{title}</Text>
      {children}
    </View>
  );
}

const sectionStyles = StyleSheet.create({
  card: { borderRadius: 16, borderWidth: 1, padding: Spacing.lg, marginBottom: Spacing.lg },
});

export default function ProfileScreen() {
  const { colors, themePref, setThemePref } = useTheme();
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const { data: profile, isLoading, isError, refetch } = usePatientProfile();
  const { mutateAsync: updateProfile, isPending: isSaving } = useUpdateProfile();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<FormData>({});

  const startEditing = useCallback(() => {
    setFormData({ ...profile, allergiesText: profile?.allergies?.join(', ') ?? '' });
    setIsEditing(true);
  }, [profile]);

  const cancelEditing = useCallback(() => {
    setIsEditing(false);
    setFormData({});
  }, []);

  const handleSave = async () => {
    try {
      const { allergiesText, ...rest } = formData;
      await updateProfile({
        ...rest,
        allergies: allergiesText ? allergiesText.split(',').map((s) => s.trim()).filter(Boolean) : [],
      });
      setIsEditing(false);
      setFormData({});
    } catch {
      Alert.alert('Error', 'Could not save profile. Please try again.');
    }
  };

  const handleLogout = async () => {
    if (Platform.OS === 'web') {
      if (!window.confirm('Are you sure you want to log out?')) return;
      await logout();
      router.replace('/(auth)/role-select');
      return;
    }
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/role-select');
        },
      },
    ]);
  };

  const displayName = profile?.name ?? user?.name ?? 'User';
  const appVersion = Constants.expoConfig?.version ?? '1.0.0';

  const field = (key: keyof FormData, label: string, placeholder?: string) => (
    <Input
      key={key}
      label={label}
      value={String(formData[key] ?? '')}
      onChangeText={(v) => setFormData((p) => ({ ...p, [key]: v }))}
      placeholder={placeholder}
    />
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Avatar hero */}
        <View style={styles.heroSection}>
          <View style={styles.avatarWrap}>
            <Avatar
              name={displayName}
              uri={profile?.avatar_url ?? user?.avatar_url}
              size="xl"
            />
            <TouchableOpacity
              style={[styles.cameraBtn, { backgroundColor: colors.primary, borderColor: colors.background }]}
              onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})}
            >
              <Ionicons name="camera-outline" size={14} color="#fff" />
            </TouchableOpacity>
          </View>
          <Text style={[Typography.h3, { color: colors.text }]}>{displayName}</Text>
          <Text style={[Typography.bodySmall, { color: colors.textSecondary }]}>
            {profile?.email ?? user?.email}
          </Text>
          {profile?.blood_group && (
            <Badge text={`Blood: ${profile.blood_group}`} variant="error" size="sm" style={{ marginTop: 4 }} />
          )}
        </View>

        {/* Loading skeletons */}
        {isLoading && (
          <View style={[sectionStyles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Skeleton width="40%" height={16} borderRadius={6} style={{ marginBottom: Spacing.lg }} />
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} width="100%" height={44} borderRadius={8} style={{ marginBottom: Spacing.sm }} />
            ))}
          </View>
        )}

        {/* Error */}
        {isError && !isLoading && (
          <View style={[styles.errorBox, { backgroundColor: colors.errorLight, borderColor: colors.error }]}>
            <Ionicons name="alert-circle-outline" size={16} color={colors.error} />
            <Text style={[Typography.bodySmall, { color: colors.error, flex: 1 }]}>
              Couldn't load profile
            </Text>
            <TouchableOpacity onPress={() => refetch()}>
              <Text style={[Typography.caption, { color: colors.error, fontFamily: 'Inter_600SemiBold' }]}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* View mode */}
        {!isLoading && !isError && !isEditing && (
          <>
            <SectionCard title="Personal Information" colors={colors}>
              <FieldRow icon="person-outline"    label="Full Name"     value={profile?.name}     colors={colors} />
              <FieldRow icon="mail-outline"       label="Email"         value={profile?.email}         colors={colors} />
              <FieldRow icon="call-outline"       label="Phone"         value={profile?.phone}         colors={colors} />
              <FieldRow icon="calendar-outline"   label="Date of Birth" value={profile?.date_of_birth} colors={colors} />
              <FieldRow icon="transgender-outline" label="Gender"       value={profile?.gender}        colors={colors} />
              <FieldRow icon="water-outline"      label="Blood Group"   value={profile?.blood_group}   colors={colors} />
              <FieldRow icon="call-outline"       label="Emergency Contact" value={profile?.emergency_contact} colors={colors} />
            </SectionCard>

            {profile?.allergies && profile.allergies.length > 0 && (
              <SectionCard title="Allergies" colors={colors}>
                <View style={styles.allergyRow}>
                  {profile.allergies.map((a) => (
                    <Badge key={a} text={a} variant="warning" size="md" />
                  ))}
                </View>
              </SectionCard>
            )}

            <Button
              title="Edit Profile"
              variant="outline"
              size="lg"
              fullWidth
              onPress={startEditing}
              style={{ marginBottom: Spacing.lg }}
            />
          </>
        )}

        {/* Edit mode */}
        {isEditing && (
          <>
            <SectionCard title="Edit Information" colors={colors}>
              <View style={styles.formGap}>
                {field('name', 'Full Name')}
                <Input label="Email" value={formData.email ?? ''} onChangeText={() => {}} disabled />
                {field('phone', 'Phone')}
                {field('date_of_birth', 'Date of Birth', 'YYYY-MM-DD')}
                {field('gender', 'Gender')}
                {field('blood_group', 'Blood Group')}
                <Input
                  label="Allergies (comma-separated)"
                  value={formData.allergiesText ?? ''}
                  onChangeText={(v) => setFormData((p) => ({ ...p, allergiesText: v }))}
                  placeholder="e.g. Penicillin, Peanuts"
                />
                {field('emergency_contact', 'Emergency Contact')}
              </View>
            </SectionCard>

            <View style={styles.editActions}>
              <Button title="Save Changes" variant="primary" size="lg" fullWidth loading={isSaving} onPress={handleSave} />
              <Button title="Cancel" variant="ghost" size="lg" fullWidth onPress={cancelEditing} />
            </View>
          </>
        )}

        {/* Preferences */}
        {!isEditing && (
          <SectionCard title="Preferences" colors={colors}>
            <View style={[rowStyles.row, { borderBottomColor: colors.borderLight }]}>
              <View style={[rowStyles.iconWrap, { backgroundColor: colors.backgroundSecondary }]}>
                <Ionicons name="moon-outline" size={16} color={colors.textTertiary} />
              </View>
              <Text style={[Typography.bodySmall, { color: colors.text, flex: 1 }]}>Dark Mode</Text>
              <Switch
                value={themePref === 'dark'}
                onValueChange={(v) => {
                  Haptics.selectionAsync().catch(() => {});
                  setThemePref(v ? 'dark' : 'light');
                }}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#fff"
              />
            </View>
          </SectionCard>
        )}

        {/* Log out */}
        {!isEditing && (
          <TouchableOpacity
            style={[styles.logoutBtn, { backgroundColor: colors.errorLight, borderColor: colors.error }]}
            onPress={handleLogout}
            activeOpacity={0.75}
          >
            <Ionicons name="log-out-outline" size={18} color={colors.error} />
            <Text style={[Typography.button, { color: colors.error }]}>Log Out</Text>
          </TouchableOpacity>
        )}

        <Text style={[Typography.caption, { color: colors.textTertiary, textAlign: 'center', paddingBottom: Spacing.md }]}>
          Medora v{appVersion}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { paddingHorizontal: Spacing['2xl'], paddingBottom: Spacing['4xl'] },
  heroSection: {
    alignItems: 'center',
    paddingTop: Spacing['2xl'],
    paddingBottom: Spacing['2xl'],
    gap: Spacing.sm,
  },
  avatarWrap: { position: 'relative', marginBottom: Spacing.sm },
  cameraBtn: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  allergyRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  formGap: { gap: Spacing.md },
  editActions: { gap: Spacing.sm, marginBottom: Spacing.lg },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: Spacing.lg,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: Spacing.lg,
    marginBottom: Spacing.lg,
    marginTop: Spacing.sm,
  },
});
