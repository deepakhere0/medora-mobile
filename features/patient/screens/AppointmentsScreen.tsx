import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  SafeAreaView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { useAppointments } from '@/features/patient/hooks/useAppointments';
import type { Appointment, AppointmentStatus } from '@/features/patient/types/patient.types';

type FilterTab = 'upcoming' | 'completed' | 'cancelled';

const TABS: { key: FilterTab; label: string }[] = [
  { key: 'upcoming',  label: 'Upcoming'  },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

function filterAppointments(list: Appointment[], tab: FilterTab): Appointment[] {
  const today = new Date().toISOString().split('T')[0];
  switch (tab) {
    case 'upcoming':
      return list
        .filter((a) => (a.status === 'confirmed' || a.status === 'pending') && a.date >= today)
        .sort((a, b) => a.date.localeCompare(b.date));
    case 'completed':
      return list.filter((a) => a.status === 'completed').sort((a, b) => b.date.localeCompare(a.date));
    case 'cancelled':
      return list.filter((a) => a.status === 'cancelled').sort((a, b) => b.date.localeCompare(a.date));
  }
}

const STATUS_COLOR: Record<AppointmentStatus, string> = {
  confirmed: '#0066FF',
  pending:   '#FFB020',
  completed: '#00C48C',
  cancelled: '#FF4D4F',
};

const STATUS_BG: Record<AppointmentStatus, string> = {
  confirmed: 'rgba(0,102,255,0.1)',
  pending:   'rgba(255,176,32,0.1)',
  completed: 'rgba(0,196,140,0.1)',
  cancelled: 'rgba(255,77,79,0.1)',
};

const EMPTY_CONFIG: Record<FilterTab, { title: string; subtitle: string; showBook: boolean }> = {
  upcoming:  { title: 'No upcoming appointments', subtitle: 'Book an appointment with a doctor to get started.', showBook: true  },
  completed: { title: 'No completed appointments', subtitle: "You haven't completed any appointments yet.",      showBook: false },
  cancelled: { title: 'No cancelled appointments', subtitle: 'No cancellations on record.',                     showBook: false },
};

export default function AppointmentsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<FilterTab>('upcoming');

  const { data: appointments, isLoading, isError, refetch, isFetching } = useAppointments();

  const allList: Appointment[] = Array.isArray(appointments) ? appointments : [];

  const filtered = useMemo(() => filterAppointments(allList, activeTab), [allList, activeTab]);

  const counts = useMemo(() => ({
    upcoming:  filterAppointments(allList, 'upcoming').length,
    completed: filterAppointments(allList, 'completed').length,
    cancelled: filterAppointments(allList, 'cancelled').length,
  }), [allList]);

  const renderCard = useCallback(({ item }: { item: Appointment }) => {
    const color = STATUS_COLOR[item.status];
    const bg    = STATUS_BG[item.status];
    return (
      <Pressable
        style={({ pressed }) => [
          styles.appointmentCard,
          { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
        ]}
        onPress={() => router.push(`/(patient)/appointment/${item.id}` as any)}
      >
        <View style={[styles.cardAvatar, { backgroundColor: bg }]}>
          <Ionicons name="person" size={20} color={color} />
        </View>

        <View style={styles.cardInfo}>
          <Text style={[styles.cardDoctor, { color: colors.text }]} numberOfLines={1}>
            Dr. {item.doctor_name}
          </Text>
          <Text style={[styles.cardSpecialty, { color: colors.textSecondary }]} numberOfLines={1}>
            {item.doctor_specialty}
          </Text>
          <View style={styles.cardMeta}>
            <Ionicons name="calendar-outline" size={12} color={colors.textTertiary} />
            <Text style={[styles.cardMetaText, { color: colors.textSecondary }]}>
              {item.date} · {item.time_slot}
            </Text>
          </View>
        </View>

        <View style={[styles.statusBadge, { backgroundColor: bg }]}>
          <Text style={[styles.statusText, { color }]}>
            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
          </Text>
        </View>
      </Pressable>
    );
  }, [colors, router]);

  const ec = EMPTY_CONFIG[activeTab];

  const ListHeader = (
    <View>
      {/* Title row */}
      <View style={styles.titleRow}>
        <Text style={[styles.screenTitle, { color: colors.text }]}>Appointments</Text>
      </View>

      {/* Filter Tabs */}
      <View style={[styles.tabRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              style={[
                styles.tab,
                isActive
                  ? { backgroundColor: colors.primary }
                  : { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border },
              ]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Text style={[
                styles.tabLabel,
                { color: isActive ? '#FFF' : colors.textSecondary },
                isActive && { fontWeight: '600' },
              ]}>
                {tab.label}
              </Text>
              {counts[tab.key] > 0 && (
                <View style={[
                  styles.tabBadge,
                  { backgroundColor: isActive ? 'rgba(255,255,255,0.25)' : colors.backgroundSecondary },
                ]}>
                  <Text style={[styles.tabBadgeText, { color: isActive ? '#FFF' : colors.textSecondary }]}>
                    {counts[tab.key]}
                  </Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>

      {/* Loading indicator */}
      {isLoading && (
        <ActivityIndicator size="small" color={colors.primary} style={{ marginVertical: 24 }} />
      )}

      {/* Error */}
      {isError && !isLoading && (
        <View style={[styles.errorBox, { backgroundColor: 'rgba(255,77,79,0.08)', borderColor: '#FF4D4F' }]}>
          <Ionicons name="alert-circle-outline" size={18} color="#FF4D4F" />
          <Text style={[styles.errorText, { color: '#FF4D4F' }]}>Couldn't load appointments.</Text>
          <Pressable onPress={() => refetch()}>
            <Text style={[styles.retryText, { color: '#FF4D4F' }]}>Retry</Text>
          </Pressable>
        </View>
      )}
    </View>
  );

  const ListEmpty = !isLoading && !isError ? (
    <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Ionicons name="calendar-outline" size={52} color={colors.textTertiary} />
      <Text style={[styles.emptyTitle, { color: colors.text }]}>{ec.title}</Text>
      <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>{ec.subtitle}</Text>
      {ec.showBook && (
        <Pressable
          style={[styles.bookButton, { backgroundColor: colors.primary }]}
          onPress={() => router.push('/(patient)/find-doctor' as any)}
        >
          <Text style={styles.bookButtonText}>Book Now</Text>
        </Pressable>
      )}
    </View>
  ) : null;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={!isLoading && !isError ? filtered : []}
        renderItem={renderCard}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={ListEmpty}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={refetch}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
      />

      {/* FAB */}
      <Pressable
        style={({ pressed }) => [
          styles.fab,
          { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
        ]}
        onPress={() => router.push('/(patient)/find-doctor' as any)}
        accessibilityLabel="Book new appointment"
      >
        <Ionicons name="add" size={28} color="#FFF" />
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: { padding: 20, paddingBottom: 120 },

  // Title
  titleRow: { paddingBottom: 20 },
  screenTitle: { fontSize: 28, fontWeight: '700' },

  // Tabs
  tabRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
    padding: 4,
    borderRadius: 14,
    borderWidth: 1,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 10,
    gap: 5,
  },
  tabLabel: { fontSize: 13 },
  tabBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  tabBadgeText: { fontSize: 10, fontWeight: '700' },

  // Error
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  errorText: { flex: 1, fontSize: 13 },
  retryText: { fontSize: 13, fontWeight: '600' },

  // Appointment Card
  appointmentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  cardAvatar: { width: 46, height: 46, borderRadius: 23, justifyContent: 'center', alignItems: 'center' },
  cardInfo: { flex: 1 },
  cardDoctor: { fontSize: 15, fontWeight: '600', marginBottom: 2 },
  cardSpecialty: { fontSize: 12, marginBottom: 5 },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cardMetaText: { fontSize: 12 },

  // Status badge
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, alignSelf: 'center' },
  statusText: { fontSize: 11, fontWeight: '600' },

  // Empty
  emptyCard: {
    alignItems: 'center',
    padding: 40,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
    marginTop: 8,
  },
  emptyTitle: { fontSize: 16, fontWeight: '600', marginTop: 8, textAlign: 'center' },
  emptySubtitle: { fontSize: 13, textAlign: 'center', lineHeight: 20 },
  bookButton: { marginTop: 12, paddingHorizontal: 28, paddingVertical: 11, borderRadius: 12 },
  bookButtonText: { color: '#FFF', fontSize: 14, fontWeight: '600' },

  // FAB
  fab: {
    position: 'absolute',
    bottom: 90,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
});
