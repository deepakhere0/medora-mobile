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
import { Avatar, Badge, Input, Button, Skeleton } from '@/shared/ui';
import { useAuth } from '@/shared/auth/useAuth';
import { useDoctorProfile, useUpdateDoctorProfile } from '@/features/doctor/hooks/useDoctorProfile';
import type { DoctorProfile } from '@/features/doctor/types/doctor.types';

const ALL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DAY_SHORT: Record<string, string> = {
  Monday: 'Mon', Tuesday: 'Tue', Wednesday: 'Wed', Thursday: 'Thu',
  Friday: 'Fri', Saturday: 'Sat', Sunday: 'Sun',
};

function SectionCard({ title, children, colors }: { title: string; children: React.ReactNode; colors: any }) {
  return (
    <View style={[secStyles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[Typography.subtitle, { color: colors.text, marginBottom: Spacing.md }]}>{title}</Text>
      {children}
    </View>
  );
}
const secStyles = StyleSheet.create({
  card: { borderRadius: 16, borderWidth: 1, padding: Spacing.lg, marginBottom: Spacing.lg },
});

function InfoRow({ icon, label, value, colors }: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  value?: string | number;
  colors: any;
}) {
  if (value === undefined || value === null || value === '') return null;
  return (
    <View style={[rowStyles.row, { borderBottomColor: colors.borderLight }]}>
      <View style={[rowStyles.iconWrap, { backgroundColor: colors.backgroundSecondary }]}>
        <Ionicons name={icon} size={15} color={colors.textTertiary} />
      </View>
      <Text style={[Typography.label, { color: colors.textSecondary, width: 110 }]}>{label}</Text>
      <Text style={[Typography.bodySmall, { color: colors.text, fontFamily: 'Inter_600SemiBold', flex: 1, textAlign: 'right' }]}>
        {String(value)}
      </Text>
    </View>
  );
}
const rowStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.md, borderBottomWidth: 1 },
  iconWrap: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
});

export default function DoctorProfileScreen() {
  const { colors, themePref, setThemePref } = useTheme();
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const { data: profile, isLoading, isError, refetch } = useDoctorProfile();
  const { mutateAsync: updateProfile, isPending: isSaving } = useUpdateDoctorProfile();

  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState<Partial<DoctorProfile>>({});

  const startEditing = useCallback(() => {
    setForm({ ...profile });
    setIsEditing(true);
  }, [profile]);

  const cancelEditing = useCallback(() => {
    setIsEditing(false);
    setForm({});
  }, []);

  const toggleDay = useCallback((day: string) => {
    setForm((prev) => {
      const days = prev.available_days ?? [];
      return {
        ...prev,
        available_days: days.includes(day) ? days.filter((d) => d !== day) : [...days, day],
      };
    });
  }, []);

  const handleSave = async () => {
    try {
      await updateProfile(form);
      setIsEditing(false);
      setForm({});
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

  const field = (key: keyof DoctorProfile, label: string, opts?: { keyboardType?: 'numeric'; multiline?: boolean }) => (
    <Input
      key={key}
      label={label}
      value={String(form[key] ?? '')}
      onChangeText={(v) =>
        setForm((p) => ({ ...p, [key]: opts?.keyboardType === 'numeric' ? Number(v) || 0 : v }))
      }
      keyboardType={opts?.keyboardType}
      multiline={opts?.multiline}
    />
  );

  const displayName = profile?.name ?? user?.name ?? 'Doctor';
  const appVersion = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Avatar hero */}
        <View style={styles.hero}>
          <View style={styles.avatarWrap}>
            <Avatar name={displayName} uri={profile?.avatar_url ?? user?.avatar_url} size="xl" />
            <TouchableOpacity
              style={[styles.cameraBtn, { backgroundColor: colors.doctor, borderColor: colors.background }]}
              onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})}
            >
              <Ionicons name="camera-outline" size={14} color="#fff" />
            </TouchableOpacity>
          </View>

          <Text style={[Typography.h2, { color: colors.text }]}>Dr. {displayName}</Text>

          {profile?.specialty && (
            <View style={[styles.specialtyBadge, { backgroundColor: colors.doctorLight }]}>
              <Ionicons name="briefcase-outline" size={13} color={colors.doctor} />
              <Text style={[Typography.caption, { color: colors.doctor, fontFamily: 'Inter_600SemiBold' }]}>
                {profile.specialty}
              </Text>
            </View>
          )}

          {profile?.rating !== undefined && (
            <View style={styles.ratingRow}>
              {Array.from({ length: 5 }, (_, i) => (
                <Ionicons
                  key={i}
                  name={i < Math.round(profile.rating!) ? 'star' : 'star-outline'}
                  size={16}
                  color={i < Math.round(profile.rating!) ? '#F59E0B' : colors.borderLight}
                />
              ))}
              <Text style={[Typography.bodySmall, { color: colors.textSecondary }]}>
                {profile.rating.toFixed(1)} ({profile.total_reviews ?? 0} reviews)
              </Text>
            </View>
          )}
        </View>

        {/* Loading */}
        {isLoading && (
          <SectionCard title="Professional Details" colors={colors}>
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} width="100%" height={44} borderRadius={8} style={{ marginBottom: Spacing.sm }} />
            ))}
          </SectionCard>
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
            <SectionCard title="Professional Details" colors={colors}>
              <InfoRow icon="card-outline"         label="License No."   value={profile?.license_number}       colors={colors} />
              <InfoRow icon="business-outline"     label="Hospital"      value={profile?.hospital}             colors={colors} />
              <InfoRow icon="time-outline"         label="Experience"    value={profile?.experience_years !== undefined ? `${profile.experience_years} yrs` : undefined} colors={colors} />
              <InfoRow icon="cash-outline"         label="Consult. Fee"  value={profile?.consultation_fee !== undefined ? `₹${profile.consultation_fee}` : undefined} colors={colors} />
              <InfoRow icon="timer-outline"        label="Slot Duration" value={profile?.slot_duration_minutes !== undefined ? `${profile.slot_duration_minutes} min` : undefined} colors={colors} />
              <InfoRow icon="call-outline"         label="Phone"         value={profile?.phone}                colors={colors} />
            </SectionCard>

            {profile?.bio && (
              <SectionCard title="About" colors={colors}>
                <Text style={[Typography.body, { color: colors.text, lineHeight: 24 }]}>
                  {profile.bio}
                </Text>
              </SectionCard>
            )}

            {profile?.available_days && profile.available_days.length > 0 && (
              <SectionCard title="Availability" colors={colors}>
                <View style={styles.dayRow}>
                  {ALL_DAYS.map((day) => {
                    const active = profile.available_days.includes(day);
                    return (
                      <View
                        key={day}
                        style={[
                          styles.dayChip,
                          {
                            backgroundColor: active ? colors.doctorLight : colors.backgroundSecondary,
                            borderColor: active ? colors.doctor : colors.border,
                          },
                        ]}
                      >
                        <Text style={[
                          Typography.caption,
                          { color: active ? colors.doctor : colors.textTertiary },
                          active && { fontFamily: 'Inter_700Bold' },
                        ]}>
                          {DAY_SHORT[day]}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </SectionCard>
            )}

            {/* Settings */}
            <SectionCard title="Settings" colors={colors}>
              <View style={[rowStyles.row, { borderBottomColor: colors.borderLight }]}>
                <View style={[rowStyles.iconWrap, { backgroundColor: colors.backgroundSecondary }]}>
                  <Ionicons name="moon-outline" size={15} color={colors.textTertiary} />
                </View>
                <Text style={[Typography.bodySmall, { color: colors.text, flex: 1 }]}>Dark Mode</Text>
                <Switch
                  value={themePref === 'dark'}
                  onValueChange={(v) => {
                    Haptics.selectionAsync().catch(() => {});
                    setThemePref(v ? 'dark' : 'light');
                  }}
                  trackColor={{ false: colors.border, true: colors.doctor }}
                  thumbColor="#fff"
                />
              </View>
              <TouchableOpacity style={[rowStyles.row, { borderBottomWidth: 0 }]} onPress={startEditing} activeOpacity={0.7}>
                <View style={[rowStyles.iconWrap, { backgroundColor: colors.backgroundSecondary }]}>
                  <Ionicons name="create-outline" size={15} color={colors.textTertiary} />
                </View>
                <Text style={[Typography.bodySmall, { color: colors.text, flex: 1 }]}>Edit Profile</Text>
                <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
              </TouchableOpacity>
            </SectionCard>
          </>
        )}

        {/* Edit mode */}
        {isEditing && (
          <>
            <SectionCard title="Edit Professional Details" colors={colors}>
              <View style={styles.formGap}>
                {field('phone', 'Phone')}
                {field('hospital', 'Hospital')}
                {field('consultation_fee', 'Consultation Fee (₹)', { keyboardType: 'numeric' })}
                {field('slot_duration_minutes', 'Slot Duration (min)', { keyboardType: 'numeric' })}
                {field('bio', 'Bio', { multiline: true })}
              </View>
            </SectionCard>

            <SectionCard title="Available Days" colors={colors}>
              <View style={styles.dayRow}>
                {ALL_DAYS.map((day) => {
                  const active = (form.available_days ?? []).includes(day);
                  return (
                    <TouchableOpacity
                      key={day}
                      style={[
                        styles.dayChip,
                        {
                          backgroundColor: active ? colors.doctorLight : colors.backgroundSecondary,
                          borderColor: active ? colors.doctor : colors.border,
                        },
                      ]}
                      onPress={() => {
                        Haptics.selectionAsync().catch(() => {});
                        toggleDay(day);
                      }}
                      activeOpacity={0.7}
                    >
                      <Text style={[
                        Typography.caption,
                        { color: active ? colors.doctor : colors.textTertiary },
                        active && { fontFamily: 'Inter_700Bold' },
                      ]}>
                        {DAY_SHORT[day]}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </SectionCard>

            <View style={styles.editActions}>
              <Button title="Save Changes" variant="primary" size="lg" fullWidth loading={isSaving} onPress={handleSave} />
              <Button title="Cancel" variant="ghost" size="lg" fullWidth onPress={cancelEditing} />
            </View>
          </>
        )}

        {/* Logout */}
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
  hero: {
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
  specialtyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  dayRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  dayChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
  },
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
