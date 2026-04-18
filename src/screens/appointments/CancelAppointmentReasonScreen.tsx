import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import PrimaryButton from '../../components/PrimaryButton';
import { colors, radii, spacing, typography } from '../../theme/colors';

const REASONS = [
  'I want to change to another doctor',
  'I want to change package',
  'I don\'t want to consult',
  'I have recovered from the disease',
  'I have found a suitable medicine',
  'I just want to cancel',
  'I don\'t want to tell',
  'Others',
] as const;

interface RouteParams {
  appointmentId: string;
}

interface Props {
  navigation: any;
  route: { params: RouteParams };
}

export default function CancelAppointmentReasonScreen({ navigation, route }: Props) {
  const { appointmentId } = route.params;

  const [selected, setSelected] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      // await api.patch(`/appointments/${appointmentId}/cancel`, { reason: selected, note: selected === 'Others' ? note : undefined })
      await new Promise<void>((r) => setTimeout(r, 600));
      setShowSuccess(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSuccessClose = () => {
    setShowSuccess(false);
    navigation.popToTop?.();
    navigation.navigate?.('Appointments', { tab: 'Cancelled' });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>Cancel Appointment</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Reason list */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.sectionTitle}>Reason for Schedule Change</Text>

        {REASONS.map((reason) => {
          const isActive = selected === reason;
          return (
            <Pressable
              key={reason}
              style={styles.reasonRow}
              onPress={() => setSelected(reason)}
            >
              <View style={[styles.radioOuter, isActive && styles.radioOuterActive]}>
                {isActive && <View style={styles.radioDot} />}
              </View>
              <Text
                style={[
                  styles.reasonText,
                  isActive && styles.reasonTextActive,
                ]}
              >
                {reason}
              </Text>
            </Pressable>
          );
        })}

        {selected === 'Others' && (
          <View style={styles.noteCard}>
            <TextInput
              style={styles.noteInput}
              placeholder="Please tell us more..."
              placeholderTextColor={colors.textTertiary}
              multiline
              textAlignVertical="top"
              value={note}
              onChangeText={setNote}
            />
          </View>
        )}

        {/* Spacer so content clears the absolute footer */}
        <View style={styles.footerSpacer} />
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <PrimaryButton
          label="Submit"
          onPress={handleSubmit}
          disabled={!selected}
          loading={submitting}
        />
      </View>

      {/* Success modal */}
      <Modal
        visible={showSuccess}
        transparent
        animationType="fade"
        onRequestClose={handleSuccessClose}
        statusBarTranslucent
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            {/* Icon cluster */}
            <View style={styles.iconWrap}>
              <View style={styles.dotTL} />
              <View style={styles.dotTR} />
              <View style={styles.outerCircle}>
                <View style={styles.innerCircle}>
                  <Ionicons name="checkmark" size={32} color={colors.textOnPrimary} />
                </View>
              </View>
              <View style={styles.dotBL} />
              <View style={styles.dotBR} />
            </View>

            <Text style={styles.modalTitle}>Cancel Appointment Success!</Text>
            <Text style={styles.modalBody}>
              We are very sad that you have canceled your appointment. We will always improve our
              service to satisfy you in the next appointment.
            </Text>

            <PrimaryButton label="OK" onPress={handleSuccessClose} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const DOT_SIZE = 8;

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
  backBtn: {
    width: 24,
  },
  headerTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 24,
  },

  /* Scroll */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
  },
  sectionTitle: {
    fontSize: 15,
    ...typography.bodyStrong,
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },

  /* Reason rows */
  reasonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: radii.pill,
    borderWidth: 2,
    borderColor: colors.radioBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioOuterActive: {
    borderColor: colors.radioSelected,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.radioSelected,
  },
  reasonText: {
    ...typography.body,
    color: colors.textSecondary,
    flex: 1,
  },
  reasonTextActive: {
    color: colors.textPrimary,
    fontWeight: '500',
  },

  /* Others text input */
  noteCard: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.md,
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  noteInput: {
    ...typography.body,
    color: colors.textPrimary,
    minHeight: 110,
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

  /* Success modal */
  modalBackdrop: {
    flex: 1,
    backgroundColor: colors.modalBackdrop,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  modalCard: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xl,
    alignItems: 'center',
  },

  /* Icon cluster */
  iconWrap: {
    width: 110,
    height: 110,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  outerCircle: {
    width: 80,
    height: 80,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerCircle: {
    width: 60,
    height: 60,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dotTL: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
  },
  dotTR: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
  },
  dotBL: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
  },
  dotBR: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
  },

  /* Modal text */
  modalTitle: {
    ...typography.h2,
    color: colors.primary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  modalBody: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.xl,
  },
});
