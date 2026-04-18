import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../../theme/colors';

interface Props {
  navigation: any;
  route: { params?: { doctorId?: string; doctorName?: string } };
}

export default function DoctorChatScreen({ navigation, route }: Props) {
  const doctorName = route.params?.doctorName ?? 'Doctor';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </Pressable>
        <Text style={styles.title}>{doctorName}</Text>
        <View style={{ width: 24 }} />
      </View>
      <View style={styles.body}>
        <Ionicons name="chatbubble-ellipses-outline" size={48} color={colors.textTertiary} />
        <Text style={styles.placeholder}>Chat coming soon</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: spacing.xxl + 16,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.lg,
  },
  title: { ...typography.h2, color: colors.textPrimary, flex: 1, textAlign: 'center' },
  body: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: spacing.md },
  placeholder: { ...typography.body, color: colors.textTertiary },
});
