import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, Pressable,
  RefreshControl, Alert, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppointments } from '../hooks/useAppointments';
import { apiClient } from '@/shared/api/client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import CancelAppointmentModal from '../../../src/components/CancelAppointmentModal';

const BLUE   = '#2A7EFF';
const PURPLE = '#7C5CFC';
const BG     = '#F4F6FB';
const CARD   = '#FFFFFF';
const DARK   = '#0F1828';
const MID    = '#5B6B8A';
const LIGHT  = '#8E99B0';
const XLIGHT = '#B0BAD0';

const AVATAR_COLORS = [BLUE, PURPLE, '#34C759', '#FF9F0A', '#FF6B6B'];

type TabType = 'upcoming' | 'completed' | 'cancelled';

function getInitials(name: string): string {
  return name.split(' ').map(w => w[0] || '').join('').slice(0, 2).toUpperCase() || 'DR';
}

export default function AppointmentsScreen() {
  const router       = useRouter();
  const queryClient  = useQueryClient();
  const [activeTab, setActiveTab]       = useState<TabType>('upcoming');
  const [cancelVisible, setCancelVisible] = useState(false);
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);

  const { data: appointments, isLoading, refetch } = useAppointments();

  const raw = appointments as any;
  const appointmentsList = Array.isArray(raw) ? raw : (raw?.appointments ?? raw?.data ?? []);

  const cancelMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.patch(`/patient/appointments/${id}/cancel`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient'] });
      Alert.alert('Success', 'Appointment cancelled successfully');
    },
    onError: (err: any) => {
      Alert.alert('Error', err.response?.data?.detail || 'Failed to cancel');
    },
  });

  const filteredAppointments = appointmentsList.filter((apt: any) => {
    const status = (apt.status || '').toLowerCase();
    if (activeTab === 'upcoming') return ['pending', 'confirmed', 'upcoming', 'scheduled'].includes(status);
    if (activeTab === 'completed') return status === 'completed';
    if (activeTab === 'cancelled') return status === 'cancelled' || status === 'rejected';
    return true;
  });

  const handleCancel = (id: string) => {
    setCancelTargetId(id);
    setCancelVisible(true);
  };

  const tabs: { key: TabType; label: string }[] = [
    { key: 'upcoming',  label: 'Upcoming'  },
    { key: 'completed', label: 'Completed' },
    { key: 'cancelled', label: 'Cancelled' },
  ];

  const tabCounts = {
    upcoming:  appointmentsList.filter((a: any) => ['pending','confirmed','upcoming','scheduled'].includes((a.status||'').toLowerCase())).length,
    completed: appointmentsList.filter((a: any) => (a.status||'').toLowerCase() === 'completed').length,
    cancelled: appointmentsList.filter((a: any) => ['cancelled','rejected'].includes((a.status||'').toLowerCase())).length,
  };

  const statusConfig: Record<string, { bg: string; color: string; label: string }> = {
    upcoming:  { bg: '#EBF3FF', color: BLUE,      label: 'Upcoming'  },
    completed: { bg: '#EDFAF2', color: '#1DB954',  label: 'Completed' },
    cancelled: { bg: '#FFF0F0', color: '#FF3B30',  label: 'Cancelled' },
  };

  const renderItem = ({ item, index }: { item: any; index: number }) => {
    const id          = item.id || item.appointment_id || item.booking_id || '';
    const doctorName  = item.doctor_name || 'Doctor';
    const initials    = getInitials(doctorName);
    const avatarColor = AVATAR_COLORS[index % AVATAR_COLORS.length];
    const specialty   = item.doctor_specialization || item.doctor_specialty || 'General';
    const date        = item.appointment_date || item.date || '';
    const time        = item.start_time || item.time || item.time_slot || '';
    const status      = (typeof item.status === 'object' ? item.status?.label : item.status) || 'pending';
    const type        = item.appointment_type || item.type || 'in_person';
    const isPending   = status.toLowerCase() === 'pending';
    const isRejected  = status.toLowerCase() === 'rejected';
    const rejectionReason = item.rejection_reason || item.reject_reason || '';
    const isVideo     = type.includes('video');
    const sc          = statusConfig[activeTab];

    return (
      <Pressable
        style={styles.card}
        onPress={() => router.push({
          pathname: '/(patient)/appointment-detail',
          params: { appointment: JSON.stringify(item) },
        })}
      >
        {/* Doctor row */}
        <View style={styles.cardTop}>
          <View style={[styles.cardAvatar, { backgroundColor: `${avatarColor}25` }]}>
            <Text style={[styles.cardInitials, { color: avatarColor }]}>{initials}</Text>
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.cardName}>{doctorName}</Text>
            <Text style={styles.cardSpec}>{specialty}</Text>
          </View>
          <View style={[styles.statusPill, { backgroundColor: sc.bg }]}>
            <Text style={[styles.statusPillText, { color: sc.color }]}>{sc.label}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Date / time row */}
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <View style={[styles.metaIconBox, { backgroundColor: `${BLUE}15` }]}>
              <Ionicons name="calendar-outline" size={13} color={BLUE} />
            </View>
            <View>
              <Text style={styles.metaLabel}>DATE</Text>
              <Text style={styles.metaValue}>{date || '—'}</Text>
            </View>
          </View>
          <View style={styles.metaDivider} />
          <View style={styles.metaItem}>
            <View style={[styles.metaIconBox, { backgroundColor: `${PURPLE}15` }]}>
              <Ionicons name="time-outline" size={13} color={PURPLE} />
            </View>
            <View>
              <Text style={styles.metaLabel}>TIME</Text>
              <Text style={styles.metaValue}>{time || '—'}</Text>
            </View>
          </View>
          <View style={[styles.typeChip, { backgroundColor: isVideo ? `${BLUE}12` : '#F0F0F0' }]}>
            <Ionicons name={isVideo ? 'videocam-outline' : 'person-outline'} size={10} color={isVideo ? BLUE : LIGHT} />
            <Text style={[styles.typeChipText, { color: isVideo ? BLUE : LIGHT }]}>
              {isVideo ? 'Video' : 'In-Person'}
            </Text>
          </View>
        </View>

        {/* Upcoming actions */}
        {activeTab === 'upcoming' && (
          <>
            <View style={styles.actionRow}>
              <Pressable
                style={[styles.actionBtn, { backgroundColor: '#FFF0F0' }]}
                onPress={e => { e.stopPropagation?.(); handleCancel(id); }}
              >
                <Text style={[styles.actionBtnText, { color: '#FF3B30' }]}>Cancel</Text>
              </Pressable>
              {!isPending && (
                <Pressable
                  style={[styles.actionBtn, { backgroundColor: `${BLUE}15` }]}
                  onPress={e => { e.stopPropagation?.(); router.push({ pathname: '/(patient)/reschedule', params: { appointmentId: id } }); }}
                >
                  <Text style={[styles.actionBtnText, { color: BLUE }]}>Reschedule</Text>
                </Pressable>
              )}
            </View>
            {isPending && (
              <Text style={styles.pendingNote}>Waiting for doctor to confirm your booking</Text>
            )}
          </>
        )}

        {/* Completed actions */}
        {activeTab === 'completed' && (
          <View style={styles.actionRow}>
            <Pressable
              style={[styles.actionBtn, { backgroundColor: `${PURPLE}15` }]}
              onPress={() => {}}
            >
              <Text style={[styles.actionBtnText, { color: PURPLE }]}>Leave Review</Text>
            </Pressable>
            <Pressable
              style={[styles.actionBtn, { backgroundColor: `${BLUE}15` }]}
              onPress={() => router.push('/(patient)/find-doctor')}
            >
              <Text style={[styles.actionBtnText, { color: BLUE }]}>Rebook</Text>
            </Pressable>
          </View>
        )}

        {/* Cancelled: rejection reason */}
        {activeTab === 'cancelled' && isRejected && !!rejectionReason && (
          <View style={styles.rejectionRow}>
            <Text style={styles.rejectionText}>Doctor's reason: {rejectionReason}</Text>
          </View>
        )}

        {/* Cancelled: book again */}
        {activeTab === 'cancelled' && (
          <Pressable
            style={[styles.bookAgainBtn, { backgroundColor: `${BLUE}12` }]}
            onPress={() => router.push('/(patient)/find-doctor')}
          >
            <Text style={[styles.actionBtnText, { color: BLUE }]}>Book Again</Text>
          </Pressable>
        )}
      </Pressable>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <View style={[styles.emptyIcon, { backgroundColor: `${BLUE}12` }]}>
        <Ionicons name="calendar-outline" size={34} color={BLUE} />
      </View>
      <Text style={styles.emptyTitle}>No appointments</Text>
      <Text style={styles.emptySubtitle}>
        {activeTab === 'upcoming' ? 'Book a doctor to get started' : `No ${activeTab} appointments`}
      </Text>
      {activeTab === 'upcoming' && (
        <Pressable
          style={styles.emptyBtn}
          onPress={() => router.push('/(patient)/find-doctor' as any)}
        >
          <Text style={styles.emptyBtnText}>Find Doctors</Text>
        </Pressable>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          style={styles.backBtn}
          onPress={() => router.push('/(patient)/(tabs)/home' as any)}
        >
          <Ionicons name="arrow-back" size={18} color={DARK} />
        </Pressable>
        <Text style={styles.headerTitle}>My Appointments</Text>
        <View style={{ width: 38 }} />
      </View>

      {/* Tab toggle */}
      <View style={styles.tabWrap}>
        <View style={styles.tabTrack}>
          {tabs.map(t => (
            <Pressable
              key={t.key}
              style={[styles.tabBtn, activeTab === t.key && { backgroundColor: BLUE, shadowColor: BLUE, shadowOpacity: 0.35, shadowRadius: 8, elevation: 4 }]}
              onPress={() => setActiveTab(t.key)}
            >
              <Text style={[styles.tabBtnText, activeTab === t.key && { color: '#fff' }]}>{t.label}</Text>
              {tabCounts[t.key] > 0 && (
                <View style={[styles.tabCount, { backgroundColor: activeTab === t.key ? 'rgba(255,255,255,0.3)' : `${BLUE}20` }]}>
                  <Text style={[styles.tabCountText, { color: activeTab === t.key ? '#fff' : BLUE }]}>{tabCounts[t.key]}</Text>
                </View>
              )}
            </Pressable>
          ))}
        </View>
      </View>

      <FlatList
        data={filteredAppointments}
        keyExtractor={(item, i) => item.id || item.appointment_id || String(i)}
        renderItem={renderItem}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={BLUE} />}
      />

      <CancelAppointmentModal
        visible={cancelVisible}
        onClose={() => setCancelVisible(false)}
        onConfirm={() => {
          setCancelVisible(false);
          router.push({
            pathname: '/(patient)/cancel-appointment-reason',
            params: { appointmentId: cancelTargetId ?? '' },
          });
        }}
        refundPercent={50}
      />

      {/* Floating Nav */}
      <View style={styles.floatingNav}>
        {NAV_ITEMS.map(item => {
          const active = item.id === 'cal';
          return (
            <Pressable
              key={item.id}
              style={styles.navItem}
              onPress={() => item.route ? router.push(item.route as any) : undefined}
            >
              <View style={[styles.navIconWrap, active && { backgroundColor: BLUE, shadowColor: BLUE, shadowOpacity: 0.4, shadowRadius: 8, elevation: 4 }]}>
                <Ionicons
                  name={active ? item.iconActive : item.iconInactive}
                  size={20}
                  color={active ? '#fff' : LIGHT}
                />
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const NAV_ITEMS = [
  { id: 'home', iconActive: 'home'             as const, iconInactive: 'home-outline'             as const, route: '/(patient)/(tabs)/home' },
  { id: 'cal',  iconActive: 'calendar'          as const, iconInactive: 'calendar-outline'          as const, route: null },
  { id: 'book', iconActive: 'document-text'     as const, iconInactive: 'document-text-outline'     as const, route: '/(patient)/(tabs)/records' },
  { id: 'chat', iconActive: 'sparkles'          as const, iconInactive: 'sparkles-outline'          as const, route: '/(patient)/ai-chat' },
  { id: 'user', iconActive: 'person'            as const, iconInactive: 'person-outline'            as const, route: '/(patient)/(tabs)/profile' },
];

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },

  /* Header */
  header:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingBottom: 16 },
  backBtn:    { width: 38, height: 38, borderRadius: 13, backgroundColor: CARD, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2 },
  headerTitle: { fontSize: 17, fontWeight: '800', color: DARK },

  /* Tab toggle */
  tabWrap:    { paddingHorizontal: 20, marginBottom: 20 },
  tabTrack:   { backgroundColor: '#E8EDF5', borderRadius: 26, padding: 4, flexDirection: 'row', gap: 2 },
  tabBtn:     { flex: 1, height: 36, borderRadius: 22, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: 4 },
  tabBtnText: { fontSize: 11, fontWeight: '700', color: LIGHT },
  tabCount:   { minWidth: 16, height: 16, borderRadius: 8, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 3 },
  tabCountText: { fontSize: 9, fontWeight: '800' },

  /* List */
  listContent: { paddingHorizontal: 20, paddingBottom: 120 },

  /* Card */
  card:       { backgroundColor: CARD, borderRadius: 22, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.07, shadowRadius: 14, elevation: 3 },
  cardTop:    { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  cardAvatar: { width: 48, height: 48, borderRadius: 16, flexShrink: 0, justifyContent: 'center', alignItems: 'center' },
  cardInitials: { fontSize: 14, fontWeight: '700' },
  cardInfo:   { flex: 1 },
  cardName:   { fontSize: 14, fontWeight: '700', color: DARK, marginBottom: 2 },
  cardSpec:   { fontSize: 11, color: LIGHT, fontWeight: '500' },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusPillText: { fontSize: 10, fontWeight: '700' },

  /* Divider */
  divider:    { height: 1, backgroundColor: '#F0F4FA', marginBottom: 12 },

  /* Meta row */
  metaRow:    { backgroundColor: '#F7F9FD', borderRadius: 14, padding: 10, flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 12 },
  metaItem:   { flexDirection: 'row', alignItems: 'center', gap: 7 },
  metaIconBox: { width: 28, height: 28, borderRadius: 9, justifyContent: 'center', alignItems: 'center' },
  metaLabel:  { fontSize: 9, color: XLIGHT, fontWeight: '600' },
  metaValue:  { fontSize: 12, fontWeight: '700', color: DARK },
  metaDivider: { width: 1, height: 28, backgroundColor: '#E4EAF5' },
  typeChip:   { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, marginLeft: 'auto' },
  typeChipText: { fontSize: 9, fontWeight: '700' },

  /* Action row */
  actionRow:  { flexDirection: 'row', gap: 9 },
  actionBtn:  { flex: 1, height: 40, borderRadius: 13, justifyContent: 'center', alignItems: 'center' },
  actionBtnText: { fontSize: 12, fontWeight: '700' },
  pendingNote: { fontSize: 12, color: LIGHT, textAlign: 'center', marginTop: 10 },

  bookAgainBtn: { height: 40, borderRadius: 13, justifyContent: 'center', alignItems: 'center', marginTop: 0 },

  rejectionRow: { borderTopWidth: 1, borderTopColor: '#F0F4FA', paddingTop: 10, marginTop: 2, marginBottom: 4 },
  rejectionText: { fontSize: 12, color: MID },

  /* Empty */
  emptyState:  { alignItems: 'center', paddingVertical: 40 },
  emptyIcon:   { width: 72, height: 72, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginBottom: 14 },
  emptyTitle:  { fontSize: 16, fontWeight: '700', color: DARK, marginBottom: 6 },
  emptySubtitle: { fontSize: 13, color: LIGHT, fontWeight: '500', textAlign: 'center', marginBottom: 20, paddingHorizontal: 24 },
  emptyBtn:    { height: 44, borderRadius: 22, backgroundColor: BLUE, paddingHorizontal: 26, justifyContent: 'center', shadowColor: BLUE, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.35, shadowRadius: 10, elevation: 4 },
  emptyBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },

  /* Floating nav */
  floatingNav: { position: 'absolute', bottom: 16, left: 16, right: 16, height: 68, borderRadius: 34, backgroundColor: 'rgba(255,255,255,0.92)', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 20, elevation: 12 },
  navItem:     { width: 48, height: 48, justifyContent: 'center', alignItems: 'center' },
  navIconWrap: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
});
