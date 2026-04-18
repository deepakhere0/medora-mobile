import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import PrimaryButton from '../../components/PrimaryButton';
import { colors, radii, spacing, typography } from '../../theme/colors';

interface Appointment {
  id: string;
  doctorName: string;
  doctorSpecialty: string;
  doctorHospital: string;
  doctorAvatar?: string;
  dateLabel: string;
  timeRange: string;
  durationLabel: string;
  patient: {
    fullName: string;
    gender: string;
    age: number;
    problem: string;
  };
  package: {
    type: 'Messaging' | 'Voice Call' | 'Video Call';
    description: string;
    price: number;
  };
  startTimeLabel: string;
}

const MOCK_APPOINTMENT: Appointment = {
  id: 'mock-001',
  doctorName: 'Dr. Drake Boeson',
  doctorSpecialty: 'Immunologists',
  doctorHospital: 'The Valley Hospital in California, US',
  dateLabel: 'Today, December 22, 2022',
  timeRange: '16:00 - 16:30 PM',
  durationLabel: '(30 minutes)',
  startTimeLabel: '16:00 PM',
  patient: {
    fullName: 'Andrew Ainsley',
    gender: 'Male',
    age: 27,
    problem:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor.',
  },
  package: {
    type: 'Messaging',
    description: 'Chat messages with doctor',
    price: 20,
  },
};

const PACKAGE_ICON: Record<Appointment['package']['type'], React.ComponentProps<typeof Ionicons>['name']> = {
  Messaging: 'chatbubble-ellipses',
  'Voice Call': 'call',
  'Video Call': 'videocam',
};

interface Props {
  navigation: any;
  route: { params?: { appointment?: Appointment } };
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function SectionTitle({ children }: { children: string }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

function InfoRow({ label, value, extra }: { label: string; value: string; extra?: React.ReactNode }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoColon}>:</Text>
      <Text style={styles.infoValue} numberOfLines={label === 'Problem' ? 3 : undefined}>
        {value}
        {extra}
      </Text>
    </View>
  );
}

// ─── Screen ──────────────────────────────────────────────────────────────────

export default function AppointmentDetailScreen({ navigation, route }: Props) {
  const appt: Appointment = route.params?.appointment ?? MOCK_APPOINTMENT;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.headerSide} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>My Appointment</Text>
        <Pressable style={styles.headerSide} hitSlop={8}>
          <Ionicons name="ellipsis-horizontal" size={24} color={colors.textPrimary} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Doctor card */}
        <View style={styles.doctorCard}>
          {appt.doctorAvatar ? (
            <Image source={{ uri: appt.doctorAvatar }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarFallback}>
              <Ionicons name="person" size={32} color={colors.primary} />
            </View>
          )}
          <View style={styles.doctorInfo}>
            <Text style={styles.doctorName}>{appt.doctorName}</Text>
            <Text style={styles.doctorSpecialty}>{appt.doctorSpecialty}</Text>
            <Text style={styles.doctorHospital}>{appt.doctorHospital}</Text>
          </View>
        </View>

        {/* Scheduled Appointment */}
        <SectionTitle>Scheduled Appointment</SectionTitle>
        <Text style={styles.dateLabel}>{appt.dateLabel}</Text>
        <Text style={styles.timeRange}>
          {appt.timeRange}{' '}
          <Text style={styles.durationLabel}>{appt.durationLabel}</Text>
        </Text>

        {/* Patient Information */}
        <SectionTitle>Patient Information</SectionTitle>
        <InfoRow label="Full Name" value={appt.patient.fullName} />
        <InfoRow label="Gender" value={appt.patient.gender} />
        <InfoRow label="Age" value={String(appt.patient.age)} />
        <InfoRow
          label="Problem"
          value={appt.patient.problem}
          extra={
            <Text
              style={styles.viewMore}
              onPress={() => navigation.navigate?.('ProblemDetail', { problem: appt.patient.problem })}
            >
              {' '}view more
            </Text>
          }
        />

        {/* Package */}
        <SectionTitle>Your Package</SectionTitle>
        <View style={styles.packageCard}>
          <View style={styles.packageIcon}>
            <Ionicons
              name={PACKAGE_ICON[appt.package.type]}
              size={22}
              color={colors.primary}
            />
          </View>
          <View style={styles.packageCenter}>
            <Text style={styles.packageType}>{appt.package.type}</Text>
            <Text style={styles.packageDesc}>{appt.package.description}</Text>
          </View>
          <View style={styles.packageRight}>
            <Text style={styles.packagePrice}>${appt.package.price}</Text>
            <Text style={styles.packagePaid}>(paid)</Text>
          </View>
        </View>

        <View style={styles.footerSpacer} />
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <PrimaryButton
          label={`Message (Start at ${appt.startTimeLabel})`}
          onPress={() =>
            navigation.navigate?.('DoctorChat', {
              doctorId: appt.id,
              doctorName: appt.doctorName,
            })
          }
        />
      </View>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: spacing.xxl + 16,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.lg,
  },
  headerSide: {
    width: 24,
  },
  headerTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    flex: 1,
    textAlign: 'center',
  },

  /* Scroll */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
  },

  /* Doctor card */
  doctorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.md,
    shadowColor: colors.sheetShadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 2,
    marginBottom: spacing.lg,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: radii.pill,
  },
  avatarFallback: {
    width: 64,
    height: 64,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceAlt,
    justifyContent: 'center',
    alignItems: 'center',
  },
  doctorInfo: {
    flex: 1,
    gap: 3,
  },
  doctorName: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  doctorSpecialty: {
    ...typography.body,
    fontSize: 13,
    color: colors.textSecondary,
  },
  doctorHospital: {
    ...typography.caption,
    color: colors.textTertiary,
  },

  /* Section title */
  sectionTitle: {
    fontSize: 15,
    ...typography.bodyStrong,
    color: colors.textPrimary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },

  /* Schedule */
  dateLabel: {
    ...typography.body,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  timeRange: {
    ...typography.body,
    color: colors.textPrimary,
  },
  durationLabel: {
    color: colors.textTertiary,
  },

  /* Info rows */
  infoRow: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
    alignItems: 'flex-start',
  },
  infoLabel: {
    ...typography.body,
    color: colors.textSecondary,
    width: 80,
  },
  infoColon: {
    ...typography.body,
    color: colors.textSecondary,
    marginRight: spacing.sm,
  },
  infoValue: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
    lineHeight: 20,
  },
  viewMore: {
    color: colors.primary,
    fontWeight: '600',
  },

  /* Package card */
  packageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
    borderRadius: radii.lg,
    padding: spacing.md,
    backgroundColor: colors.surface,
  },
  packageIcon: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  packageCenter: {
    flex: 1,
    gap: 3,
  },
  packageType: {
    fontSize: 15,
    ...typography.bodyStrong,
    color: colors.textPrimary,
  },
  packageDesc: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  packageRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  packagePrice: {
    ...typography.h3,
    color: colors.primary,
  },
  packagePaid: {
    ...typography.caption,
    color: colors.textTertiary,
  },

  footerSpacer: {
    height: 100,
  },

  /* Footer */
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
});
