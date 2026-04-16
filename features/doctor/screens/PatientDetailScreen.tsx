import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Linking,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';
import { Avatar, Badge, Skeleton } from '@/shared/ui';
import { usePatient } from '@/features/doctor/hooks/usePatients';
import { useDoctorAppointments } from '@/features/doctor/hooks/useDoctorAppointments';
import { DoctorAppointmentCard } from '@/features/doctor/components/DoctorAppointmentCard';
import type { AppointmentStatus } from '@/features/doctor/types/doctor.types';

/* ─── helpers ─────────────────────────────────────────────────────────────── */

function formatDate(iso?: string) {
  if (!iso) return undefined;
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric',
  });
}

/* ─── sub-components ─────────────────────────────────────────────────────── */

function SectionCard({
  title,
  icon,
  children,
  colors,
}: {
  title: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  children: React.ReactNode;
  colors: any;
}) {
  return (
    <View style={[cardStyles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={cardStyles.header}>
        <View style={[cardStyles.iconWrap, { backgroundColor: colors.doctorLight }]}>
          <Ionicons name={icon} size={15} color={colors.doctor} />
        </View>
        <Text style={[Typography.subtitle, { color: colors.text }]}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

const cardStyles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  iconWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

function InfoRow({
  icon,
  label,
  value,
  colors,
  last = false,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  value?: string;
  colors: any;
  last?: boolean;
}) {
  if (!value) return null;
  return (
    <View style={[
      rowStyles.row,
      { borderBottomColor: colors.borderLight },
      last && { borderBottomWidth: 0 },
    ]}>
      <View style={[rowStyles.iconWrap, { backgroundColor: colors.backgroundSecondary }]}>
        <Ionicons name={icon} size={14} color={colors.textTertiary} />
      </View>
      <Text style={[Typography.label, { color: colors.textSecondary, width: 100 }]}>{label}</Text>
      <Text style={[
        Typography.bodySmall,
        { color: colors.text, fontFamily: 'Inter_600SemiBold', flex: 1, textAlign: 'right' },
      ]}>
        {value}
      </Text>
    </View>
  );
}

const rowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
  },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: 7,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
});

const STATUS_CONFIG: Record<AppointmentStatus, { label: string; color: string }> = {
  pending:   { label: 'Pending',   color: '#F59E0B' },
  confirmed: { label: 'Confirmed', color: '#3B82F6' },
  completed: { label: 'Completed', color: '#10B981' },
  cancelled: { label: 'Cancelled', color: '#EF4444' },
};

function ApptHistoryRow({
  date, timeSlot, status, type, colors,
}: {
  date: string;
  timeSlot: string;
  status: AppointmentStatus;
  type: 'in_person' | 'video_call';
  colors: any;
}) {
  const cfg = STATUS_CONFIG[status];
  return (
    <View style={[histStyles.row, { borderBottomColor: colors.borderLight }]}>
      <View style={[histStyles.dateBadge, { backgroundColor: colors.backgroundSecondary }]}>
        <Text style={[Typography.caption, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>
          {new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </Text>
        <Text style={[Typography.caption, { color: colors.textTertiary }]}>{timeSlot}</Text>
      </View>
      <View style={histStyles.mid}>
        <View style={histStyles.typeRow}>
          <Ionicons
            name={type === 'video_call' ? 'videocam-outline' : 'business-outline'}
            size={13}
            color={colors.textTertiary}
          />
          <Text style={[Typography.bodySmall, { color: colors.textSecondary }]}>
            {type === 'video_call' ? 'Video Call' : 'In Person'}
          </Text>
        </View>
      </View>
      <View style={[histStyles.statusBadge, { backgroundColor: `${cfg.color}18` }]}>
        <Text style={[Typography.caption, { color: cfg.color, fontFamily: 'Inter_600SemiBold' }]}>
          {cfg.label}
        </Text>
      </View>
    </View>
  );
}

const histStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  dateBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    alignItems: 'center',
    minWidth: 62,
  },
  mid: { flex: 1 },
  typeRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
});

/* ─── skeleton ─────────────────────────────────────────────────────────────── */

function DetailSkeleton({ colors }: { colors: any }) {
  return (
    <>
      {/* hero */}
      <View style={skelStyles.hero}>
        <Skeleton.Circle size={88} />
        <Skeleton width={160} height={22} borderRadius={6} style={{ marginTop: Spacing.md }} />
        <Skeleton width={120} height={14} borderRadius={4} style={{ marginTop: 6 }} />
        <Skeleton width={140} height={36} borderRadius={20} style={{ marginTop: Spacing.md }} />
      </View>
      {/* cards */}
      {[0, 1].map((i) => (
        <View key={i} style={[skelStyles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Skeleton width="40%" height={16} borderRadius={5} style={{ marginBottom: Spacing.md }} />
          {[0, 1, 2].map((j) => (
            <Skeleton key={j} width="100%" height={32} borderRadius={6} style={{ marginBottom: Spacing.sm }} />
          ))}
        </View>
      ))}
    </>
  );
}

const skelStyles = StyleSheet.create({
  hero: { alignItems: 'center', paddingVertical: Spacing['2xl'] },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
});

/* ─── main screen ─────────────────────────────────────────────────────────── */

export default function PatientDetailScreen() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();

  const { data: patient, isLoading, isError } = usePatient(id ?? '');
  const { data: allAppts } = useDoctorAppointments();

  const patientAppts = useMemo(
    () =>
      (allAppts ?? [])
        .filter((a) => a.patient_id === id)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [allAppts, id],
  );

  const handleCall = () => {
    if (!patient?.phone) return;
    Alert.alert('Call Patient', `Call ${patient.full_name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Call',
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          Linking.openURL(`tel:${patient.phone}`);
        },
      },
    ]);
  };

  /* error state */
  if (isError && !isLoading) {
    return (
      <SafeAreaView style={[styles.centerSafe, { backgroundColor: colors.background }]}>
        <View style={[styles.errorIconWrap, { backgroundColor: colors.errorLight }]}>
          <Ionicons name="alert-circle-outline" size={32} color={colors.error} />
        </View>
        <Text style={[Typography.h3, { color: colors.text, marginTop: Spacing.md }]}>
          Patient not found
        </Text>
        <Text style={[Typography.bodySmall, { color: colors.textSecondary, marginTop: 4 }]}>
          This record may have been removed.
        </Text>
        <TouchableOpacity
          style={[styles.goBackBtn, { backgroundColor: colors.doctorLight }]}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-back-outline" size={14} color={colors.doctor} />
          <Text style={[Typography.button, { color: colors.doctor }]}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Back button */}
        <TouchableOpacity
          style={styles.backRow}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            router.back();
          }}
          activeOpacity={0.7}
        >
          <View style={[styles.backIconWrap, { backgroundColor: colors.backgroundSecondary }]}>
            <Ionicons name="arrow-back" size={18} color={colors.text} />
          </View>
          <Text style={[Typography.bodySmall, { color: colors.textSecondary }]}>Back</Text>
        </TouchableOpacity>

        {isLoading ? (
          <DetailSkeleton colors={colors} />
        ) : (
          <>
            {/* ── Hero ─────────────────────────────────────────────────────── */}
            <View style={styles.hero}>
              <View style={styles.avatarWrap}>
                <Avatar
                  name={patient!.full_name}
                  uri={patient!.avatar_url}
                  size="xl"
                />
              </View>

              <Text style={[Typography.h2, { color: colors.text }]}>{patient!.full_name}</Text>
              <Text style={[Typography.bodySmall, { color: colors.textSecondary }]}>
                {patient!.email}
              </Text>

              {/* meta chips */}
              <View style={styles.metaRow}>
                {patient!.blood_group && (
                  <View style={[styles.metaChip, { backgroundColor: `${colors.error}18` }]}>
                    <Ionicons name="water-outline" size={12} color={colors.error} />
                    <Text style={[Typography.caption, { color: colors.error, fontFamily: 'Inter_600SemiBold' }]}>
                      {patient!.blood_group}
                    </Text>
                  </View>
                )}
                {patient!.gender && (
                  <View style={[styles.metaChip, { backgroundColor: colors.doctorLight }]}>
                    <Ionicons name="person-outline" size={12} color={colors.doctor} />
                    <Text style={[Typography.caption, { color: colors.doctor, fontFamily: 'Inter_600SemiBold' }]}>
                      {patient!.gender}
                    </Text>
                  </View>
                )}
                {patient!.last_visit && (
                  <View style={[styles.metaChip, { backgroundColor: colors.backgroundSecondary }]}>
                    <Ionicons name="time-outline" size={12} color={colors.textSecondary} />
                    <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                      {new Date(patient!.last_visit).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </Text>
                  </View>
                )}
              </View>

              {/* Call button */}
              {patient!.phone && (
                <TouchableOpacity
                  style={[styles.callBtn, { backgroundColor: colors.doctorLight, borderColor: colors.doctor }]}
                  onPress={handleCall}
                  activeOpacity={0.8}
                >
                  <Ionicons name="call-outline" size={15} color={colors.doctor} />
                  <Text style={[Typography.button, { color: colors.doctor }]}>Call Patient</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* ── Personal Info ─────────────────────────────────────────────── */}
            <SectionCard title="Personal Info" icon="person-circle-outline" colors={colors}>
              <InfoRow icon="calendar-outline"  label="Date of Birth" value={formatDate(patient!.date_of_birth)} colors={colors} />
              <InfoRow icon="male-female-outline" label="Gender"      value={patient!.gender}      colors={colors} />
              <InfoRow icon="water-outline"     label="Blood Group"   value={patient!.blood_group}  colors={colors} />
              <InfoRow icon="call-outline"      label="Phone"         value={patient!.phone}        colors={colors} />
              <InfoRow icon="mail-outline"      label="Email"         value={patient!.email}        colors={colors} last />
            </SectionCard>

            {/* ── Medical Info ─────────────────────────────────────────────── */}
            {patient!.allergies && patient!.allergies.length > 0 && (
              <SectionCard title="Medical Info" icon="medkit-outline" colors={colors}>
                <Text style={[Typography.label, { color: colors.textSecondary, marginBottom: Spacing.sm }]}>
                  Allergies
                </Text>
                <View style={styles.allergyRow}>
                  {patient!.allergies.map((a) => (
                    <View
                      key={a}
                      style={[styles.allergyChip, { backgroundColor: `${colors.error}15`, borderColor: `${colors.error}40` }]}
                    >
                      <Ionicons name="warning-outline" size={11} color={colors.error} />
                      <Text style={[Typography.caption, { color: colors.error, fontFamily: 'Inter_600SemiBold' }]}>
                        {a}
                      </Text>
                    </View>
                  ))}
                </View>
              </SectionCard>
            )}

            {/* ── Appointment History ───────────────────────────────────────── */}
            <SectionCard
              title={`Appointment History (${patientAppts.length})`}
              icon="calendar-clear-outline"
              colors={colors}
            >
              {patientAppts.length === 0 ? (
                <View style={styles.emptyAppts}>
                  <Ionicons name="calendar-outline" size={28} color={colors.textTertiary} />
                  <Text style={[Typography.bodySmall, { color: colors.textTertiary, marginTop: Spacing.sm, textAlign: 'center' }]}>
                    No appointment history with this patient yet.
                  </Text>
                </View>
              ) : (
                patientAppts.map((appt, i) => (
                  <ApptHistoryRow
                    key={appt.id}
                    date={appt.date}
                    timeSlot={appt.time_slot}
                    status={appt.status}
                    type={appt.type}
                    colors={colors}
                  />
                ))
              )}
            </SectionCard>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  centerSafe: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing['2xl'],
  },
  content: { paddingHorizontal: Spacing['2xl'], paddingBottom: Spacing['4xl'] },

  /* back */
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.lg,
    alignSelf: 'flex-start',
  },
  backIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* hero */
  hero: {
    alignItems: 'center',
    paddingBottom: Spacing['2xl'],
    gap: Spacing.sm,
  },
  avatarWrap: { marginBottom: Spacing.sm },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, justifyContent: 'center', marginTop: 4 },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing['2xl'],
    paddingVertical: Spacing.md,
    borderRadius: 30,
    borderWidth: 1.5,
    marginTop: Spacing.sm,
  },

  /* allergy */
  allergyRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  allergyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
  },

  /* empty */
  emptyAppts: { alignItems: 'center', paddingVertical: Spacing['2xl'] },

  /* error state */
  errorIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  goBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing['2xl'],
    paddingVertical: Spacing.md,
    borderRadius: 30,
    marginTop: Spacing.lg,
  },
});
