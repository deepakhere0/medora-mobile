import React from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors, radii, spacing, typography } from '../theme/colors';
import PrimaryButton from './PrimaryButton';

interface CancelAppointmentModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  refundPercent?: number;
}

export default function CancelAppointmentModal({
  visible,
  onClose,
  onConfirm,
  refundPercent = 50,
}: CancelAppointmentModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.backdrop}>
        {/* Tap-outside dismiss */}
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <View style={styles.sheet}>
          <View style={styles.grabber} />

          <Text style={styles.title}>Cancel Appointment</Text>

          <Text style={styles.question}>
            Are you sure you want to cancel your appointment?
          </Text>

          <Text style={styles.refundNote}>
            Only {refundPercent}% of the funds will be returned to your account.
          </Text>

          <View style={styles.actions}>
            <PrimaryButton
              label="Back"
              variant="secondary"
              onPress={onClose}
              style={styles.actionBtn}
            />
            <PrimaryButton
              label="Yes, Cancel"
              variant="primary"
              onPress={onConfirm}
              style={styles.actionBtn}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.modalBackdrop,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    alignItems: 'center',
  },
  grabber: {
    width: 44,
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.border,
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.h2,
    color: colors.primary,
    marginBottom: spacing.lg,
  },
  question: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  refundNote: {
    ...typography.body,
    color: colors.textTertiary,
    textAlign: 'center',
    marginBottom: spacing.xxl,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    alignSelf: 'stretch',
  },
  actionBtn: {
    flex: 1,
    alignSelf: 'auto',
  },
});
