import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { radii } from '../theme/colors';

type Status = 'pending' | 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'rejected';
type Size = 'sm' | 'md';

interface AppointmentStatusBadgeProps {
  status: Status;
  size?: Size;
}

const STATUS_CONFIG: Record<Status, { label: string; bg: string; text: string }> = {
  pending:     { label: 'Pending',     bg: '#FEF3C7', text: '#B45309' },
  scheduled:   { label: 'Scheduled',   bg: '#D1FAE5', text: '#047857' },
  confirmed:   { label: 'Confirmed',   bg: '#D1FAE5', text: '#047857' },
  in_progress: { label: 'In Progress', bg: '#EDE9FE', text: '#6D28D9' },
  completed:   { label: 'Completed',   bg: '#DBEAFE', text: '#1D4ED8' },
  cancelled:   { label: 'Cancelled',   bg: '#FEE2E2', text: '#B91C1C' },
  rejected:    { label: 'Rejected',    bg: '#F3F4F6', text: '#4B5563' },
};

const SIZE_STYLES: Record<Size, { paddingHorizontal: number; paddingVertical: number; fontSize: number }> = {
  sm: { paddingHorizontal: 10, paddingVertical: 4,  fontSize: 11 },
  md: { paddingHorizontal: 12, paddingVertical: 6,  fontSize: 12 },
};

export default function AppointmentStatusBadge({ status, size = 'sm' }: AppointmentStatusBadgeProps) {
  const { label, bg, text } = STATUS_CONFIG[status];
  const sizeStyle = SIZE_STYLES[size];

  return (
    <View
      style={[
        styles.pill,
        {
          backgroundColor: bg,
          paddingHorizontal: sizeStyle.paddingHorizontal,
          paddingVertical: sizeStyle.paddingVertical,
        },
      ]}
    >
      <Text
        style={[
          styles.label,
          { color: text, fontSize: sizeStyle.fontSize },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    borderRadius: radii.pill,
    alignSelf: 'flex-start',
  },
  label: {
    fontWeight: '600',
  },
});
