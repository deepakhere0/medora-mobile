import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  RefreshControl,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';
import { EmptyState } from '@/shared/ui';
import { FadeIn, StaggerList } from '@/shared/ui/animations';
import { useAppointments } from '@/features/patient/hooks/useAppointments';
import { AppointmentCard } from '@/features/patient/components/AppointmentCard';
import { AppointmentCardSkeleton } from '@/features/patient/components/AppointmentCardSkeleton';
import type { Appointment } from '@/features/patient/types/patient.types';

type FilterTab = 'upcoming' | 'completed' | 'cancelled';

const TABS: { key: FilterTab; label: string }[] = [
  { key: 'upcoming',  label: 'Upcoming'  },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

function filterAppointments(appointments: Appointment[], tab: FilterTab): Appointment[] {
  const today = new Date().toISOString().split('T')[0];
  switch (tab) {
    case 'upcoming':
      return appointments
        .filter((a) => (a.status === 'confirmed' || a.status === 'pending') && a.date >= today)
        .sort((a, b) => a.date.localeCompare(b.date));
    case 'completed':
      return appointments.filter((a) => a.status === 'completed').sort((a, b) => b.date.localeCompare(a.date));
    case 'cancelled':
      return appointments.filter((a) => a.status === 'cancelled').sort((a, b) => b.date.localeCompare(a.date));
  }
}

const EMPTY_CONFIG: Record<FilterTab, { icon: string; title: string; message: string; actionLabel?: string }> = {
  upcoming:  { icon: '📅', title: 'No upcoming appointments', message: 'Book an appointment with a doctor to get started.', actionLabel: 'Book Now' },
  completed: { icon: '✅', title: 'No completed appointments', message: "You haven't completed any appointments yet." },
  cancelled: { icon: '🚫', title: 'No cancelled appointments', message: 'No cancellations on record.'                  },
};

function TabBar({ activeTab, onSelect, counts, colors }: {
  activeTab: FilterTab;
  onSelect: (t: FilterTab) => void;
  counts: Record<FilterTab, number>;
  colors: any;
}) {
  return (
    <View style={[tabStyles.container, { backgroundColor: colors.backgroundSecondary }]}>
      {TABS.map((tab) => {
        const isActive = activeTab === tab.key;
        return (
          <TouchableOpacity
            key={tab.key}
            style={[tabStyles.tab, isActive && { backgroundColor: colors.surface }]}
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              onSelect(tab.key);
            }}
            activeOpacity={0.7}
          >
            <Text style={[
              Typography.label,
              { color: isActive ? colors.primary : colors.textSecondary },
              isActive && { fontFamily: 'Inter_600SemiBold' },
            ]}>
              {tab.label}
            </Text>
            {isActive && counts[tab.key] > 0 && (
              <View style={[tabStyles.badge, { backgroundColor: colors.primary }]}>
                <Text style={[Typography.caption, { color: '#fff', fontFamily: 'Inter_700Bold', fontSize: 10 }]}>
                  {counts[tab.key]}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const tabStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 4,
    marginBottom: Spacing['2xl'],
    gap: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 11,
    gap: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
  },
  badge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
});

export default function AppointmentsScreen() {
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState<FilterTab>('upcoming');
  const fabScaleAnim = useRef(new Animated.Value(1)).current;

  const { data: appointments, isLoading, isError, refetch, isFetching } = useAppointments();

  const filtered = useMemo(
    () => filterAppointments(appointments ?? [], activeTab),
    [appointments, activeTab]
  );

  const counts = useMemo(() => ({
    upcoming:  filterAppointments(appointments ?? [], 'upcoming').length,
    completed: filterAppointments(appointments ?? [], 'completed').length,
    cancelled: filterAppointments(appointments ?? [], 'cancelled').length,
  }), [appointments]);

  const renderItem = useCallback(({ item }: { item: Appointment }) => (
    <AppointmentCard appointment={item} />
  ), []);

  const keyExtractor = useCallback((item: Appointment) => item.id, []);
  const onRefresh = useCallback(() => { refetch(); }, [refetch]);

  const ec = EMPTY_CONFIG[activeTab];

  const ListHeader = (
    <View>
      <FadeIn>
        <View style={styles.titleRow}>
          <Text style={[Typography.h1, { color: colors.text }]}>Appointments</Text>
        </View>
      </FadeIn>

      <FadeIn delay={80}>
        <TabBar activeTab={activeTab} onSelect={setActiveTab} counts={counts} colors={colors} />
      </FadeIn>

      {isLoading && (
        <>
          <AppointmentCardSkeleton />
          <AppointmentCardSkeleton />
          <AppointmentCardSkeleton />
        </>
      )}

      {isError && !isLoading && (
        <View style={[styles.errorBox, { backgroundColor: colors.errorLight, borderColor: colors.error }]}>
          <Ionicons name="alert-circle-outline" size={18} color={colors.error} />
          <Text style={[Typography.bodySmall, { color: colors.error, flex: 1 }]}>
            Couldn't load appointments. Check your connection.
          </Text>
          <TouchableOpacity onPress={() => refetch()}>
            <Text style={[Typography.label, { color: colors.error }]}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <StaggerList
        data={!isLoading && !isError ? filtered : []}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListHeaderComponent={ListHeader}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={
          !isLoading && !isError ? (
            <EmptyState
              icon={ec.icon}
              title={ec.title}
              message={ec.message}
              actionLabel={ec.actionLabel}
              onAction={ec.actionLabel ? () => router.push('/(patient)/find-doctor' as any) : undefined}
              style={styles.emptyState}
            />
          ) : null
        }
      />

      {/* FAB */}
      <Animated.View style={[styles.fabWrap, { transform: [{ scale: fabScaleAnim }] }]}>
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: colors.primary, shadowColor: colors.primary }]}
          activeOpacity={1}
          onPressIn={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
            Animated.spring(fabScaleAnim, { toValue: 0.93, speed: 30, bounciness: 4, useNativeDriver: true }).start();
          }}
          onPressOut={() => {
            Animated.spring(fabScaleAnim, { toValue: 1, speed: 28, bounciness: 6, useNativeDriver: true }).start();
          }}
          onPress={() => router.push('/(patient)/find-doctor' as any)}
          accessibilityLabel="Book new appointment"
        >
          <Ionicons name="add" size={22} color="#fff" />
          <Text style={[Typography.button, { color: '#fff' }]}>Book</Text>
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  list: { paddingHorizontal: Spacing['2xl'], paddingBottom: 100 },
  titleRow: { paddingTop: Spacing['2xl'], paddingBottom: Spacing.lg },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: Spacing.lg,
  },
  emptyState: { paddingVertical: Spacing['4xl'], flex: 0 },
  fabWrap: { position: 'absolute', bottom: Spacing['3xl'], right: Spacing['2xl'] },
  fab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing['2xl'],
    paddingVertical: Spacing.md,
    borderRadius: 30,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
});
