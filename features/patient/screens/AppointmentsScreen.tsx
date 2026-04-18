import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, Pressable, SafeAreaView,
  RefreshControl, Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppointments } from '../hooks/useAppointments';
import { apiClient } from '@/shared/api/client';
import { useMutation, useQueryClient } from '@tanstack/react-query';

const BLUE = '#246BFD';
const BLUE_LIGHT = '#EBF3FF';
const BG = '#FFFFFF';
const TEXT_PRIMARY = '#1A1A2E';
const TEXT_SECONDARY = '#6B7280';
const TEXT_TERTIARY = '#9CA3AF';
const GREEN = '#10B981';
const RED = '#EF4444';
const ORANGE = '#F59E0B';

type TabType = 'upcoming' | 'completed' | 'cancelled';

export default function AppointmentsScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('upcoming');
  const { data: appointments, isLoading, refetch } = useAppointments();
  const queryClient = useQueryClient();

  const appointmentsList = Array.isArray(appointments)
    ? appointments
    : (appointments?.appointments || appointments?.data || []);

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
    if (activeTab === 'upcoming') return status === 'pending' || status === 'confirmed' || status === 'upcoming';
    if (activeTab === 'completed') return status === 'completed';
    if (activeTab === 'cancelled') return status === 'cancelled';
    return true;
  });

  const handleCancel = (id: string) => {
    Alert.alert('Cancel Appointment', 'Are you sure you want to cancel this appointment?', [
      { text: 'No', style: 'cancel' },
      { text: 'Yes, Cancel', style: 'destructive', onPress: () => cancelMutation.mutate(id) },
    ]);
  };

  const tabs: { key: TabType; label: string }[] = [
    { key: 'upcoming', label: 'Upcoming' },
    { key: 'completed', label: 'Completed' },
    { key: 'cancelled', label: 'Cancelled' },
  ];

  const getTypeIcon = (type: string) => {
    if (type?.includes('video')) return { name: 'videocam', color: BLUE };
    if (type?.includes('message') || type?.includes('chat')) return { name: 'chatbubble-ellipses', color: BLUE };
    return { name: 'call', color: BLUE };
  };

  const getStatusStyle = (status: string) => {
    const s = status?.toLowerCase();
    if (s === 'completed') return { color: GREEN, bg: '#E8FFF3', border: GREEN, label: 'Completed' };
    if (s === 'cancelled') return { color: RED, bg: '#FFF1F0', border: RED, label: 'Cancelled' };
    if (s === 'confirmed') return { color: BLUE, bg: BLUE_LIGHT, border: BLUE, label: 'Upcoming' };
    return { color: ORANGE, bg: '#FFF8EB', border: ORANGE, label: 'Upcoming' };
  };

  const renderAppointment = ({ item }: { item: any }) => {
    const id = item.id || item.appointment_id || item.booking_id || '';
    const doctorName = item.doctor_name || item.guest_name || 'Doctor';
    const date = item.appointment_date || item.date || '';
    const time = item.start_time || item.time || item.time_slot || '';
    const status = (typeof item.status === 'object' ? item.status?.label : item.status) || 'pending';
    const type = item.appointment_type || item.type || 'in_person';
    const statusStyle = getStatusStyle(status);
    const typeIcon = getTypeIcon(type);

    return (
      <View style={styles.card}>
        <View style={styles.cardTop}>
          <View style={styles.cardAvatarWrap}>
            <View style={styles.cardAvatar}>
              <Ionicons name="person" size={28} color={BLUE} />
            </View>
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.cardDoctorName}>{doctorName}</Text>
            <View style={styles.cardTypeRow}>
              <Text style={styles.cardTypeText}>
                {type === 'video_call' ? 'Video Call' : type === 'messaging' ? 'Messaging' : 'Voice Call'}
              </Text>
              <Text style={styles.cardTypeDot}> - </Text>
              <View style={[styles.statusPill, { borderColor: statusStyle.border }]}>
                <Text style={[styles.statusPillText, { color: statusStyle.color }]}>{statusStyle.label}</Text>
              </View>
            </View>
            <Text style={styles.cardDateTime}>{date}  |  {time}</Text>
          </View>
          <Pressable style={[styles.typeIconCircle, { backgroundColor: BLUE_LIGHT }]}>
            <Ionicons name={typeIcon.name as any} size={20} color={typeIcon.color} />
          </Pressable>
        </View>

        {activeTab === 'upcoming' && (
          <View style={styles.cardActions}>
            <Pressable
              style={[styles.actionBtn, styles.actionBtnOutline]}
              onPress={() => handleCancel(id)}
            >
              <Text style={[styles.actionBtnText, { color: BLUE }]}>Cancel Appointment</Text>
            </Pressable>
            <Pressable
              style={[styles.actionBtn, styles.actionBtnFilled]}
              onPress={() => router.push({ pathname: '/(patient)/reschedule', params: { appointmentId: id } })}
            >
              <Text style={[styles.actionBtnText, { color: '#fff' }]}>Reschedule</Text>
            </Pressable>
          </View>
        )}

        {activeTab === 'completed' && (
          <View style={styles.cardActions}>
            <Pressable
              style={[styles.actionBtn, styles.actionBtnOutline]}
              onPress={() => router.push('/(patient)/find-doctor')}
            >
              <Text style={[styles.actionBtnText, { color: BLUE }]}>Book Again</Text>
            </Pressable>
            <Pressable
              style={[styles.actionBtn, styles.actionBtnFilled]}
              onPress={() => {}}
            >
              <Text style={[styles.actionBtnText, { color: '#fff' }]}>Leave a Review</Text>
            </Pressable>
          </View>
        )}
      </View>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIllustration}>
        <View style={[styles.emptyClipboard, { backgroundColor: '#E8EDF3' }]}>
          <View style={[styles.emptyClipboardTop, { backgroundColor: BLUE }]} />
          <View style={styles.emptyLines}>
            <View style={[styles.emptyLine, { width: '80%', backgroundColor: '#D1D5DB' }]} />
            <View style={[styles.emptyLine, { width: '60%', backgroundColor: '#D1D5DB' }]} />
            <View style={[styles.emptyLine, { width: '70%', backgroundColor: '#D1D5DB' }]} />
          </View>
        </View>
        <View style={[styles.emptyClipboard2, { backgroundColor: '#F3F4F6' }]}>
          <View style={[styles.emptyClipboardTop, { backgroundColor: BLUE }]} />
        </View>
      </View>
      <Text style={styles.emptyTitle}>You don't have an appointment yet</Text>
      <Text style={styles.emptySubtitle}>
        You don't have a doctor's appointment scheduled at the moment.
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={[styles.headerLogo, { backgroundColor: BLUE_LIGHT }]}>
            <Ionicons name="medical" size={18} color={BLUE} />
          </View>
          <Text style={styles.headerTitle}>My Appointment</Text>
        </View>
        <View style={styles.headerRight}>
          <Pressable style={styles.headerIconBtn}>
            <Ionicons name="search-outline" size={22} color={TEXT_PRIMARY} />
          </Pressable>
          <Pressable style={styles.headerIconBtn}>
            <Ionicons name="ellipsis-horizontal-circle-outline" size={22} color={TEXT_PRIMARY} />
          </Pressable>
        </View>
      </View>

      <View style={styles.tabBar}>
        {tabs.map((tab) => (
          <Pressable
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filteredAppointments}
        keyExtractor={(item, index) => item.id || item.appointment_id || index.toString()}
        renderItem={renderAppointment}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={BLUE} />
        }
      />

      <View style={styles.floatingTabBar}>
        <Pressable style={styles.tabBarItem} onPress={() => router.push('/(patient)/(tabs)/home')}>
          <Ionicons name="home-outline" size={22} color={TEXT_TERTIARY} />
          <Text style={styles.tabBarLabel}>Home</Text>
        </Pressable>
        <Pressable style={styles.tabBarItem}>
          <View style={styles.tabBarItemActive}>
            <Ionicons name="calendar" size={18} color="#fff" />
          </View>
          <Text style={[styles.tabBarLabel, { color: BLUE, fontWeight: '700' }]}>Appointme..</Text>
        </Pressable>
        <Pressable style={styles.tabBarItem} onPress={() => router.push('/(patient)/(tabs)/records')}>
          <Ionicons name="time-outline" size={22} color={TEXT_TERTIARY} />
          <Text style={styles.tabBarLabel}>History</Text>
        </Pressable>
        <Pressable style={styles.tabBarItem} onPress={() => router.push('/(patient)/ai-chat')}>
          <Ionicons name="newspaper-outline" size={22} color={TEXT_TERTIARY} />
          <Text style={styles.tabBarLabel}>Articles</Text>
        </Pressable>
        <Pressable style={styles.tabBarItem} onPress={() => router.push('/(patient)/(tabs)/profile')}>
          <Ionicons name="person-outline" size={22} color={TEXT_TERTIARY} />
          <Text style={styles.tabBarLabel}>Profile</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },

  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 24, paddingTop: 56, paddingBottom: 12,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerLogo: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: TEXT_PRIMARY },
  headerRight: { flexDirection: 'row', gap: 8 },
  headerIconBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },

  tabBar: {
    flexDirection: 'row', paddingHorizontal: 24, borderBottomWidth: 1, borderBottomColor: '#F3F4F6',
  },
  tab: { paddingVertical: 14, marginRight: 28 },
  tabActive: { borderBottomWidth: 3, borderBottomColor: BLUE },
  tabText: { fontSize: 15, color: TEXT_TERTIARY, fontWeight: '500' },
  tabTextActive: { color: BLUE, fontWeight: '700' },

  listContent: { padding: 24, paddingBottom: 120 },

  card: {
    backgroundColor: '#fff', borderRadius: 20, padding: 16, marginBottom: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 3,
  },
  cardTop: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  cardAvatarWrap: {},
  cardAvatar: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: BLUE_LIGHT,
    justifyContent: 'center', alignItems: 'center',
  },
  cardInfo: { flex: 1, gap: 4 },
  cardDoctorName: { fontSize: 17, fontWeight: '700', color: TEXT_PRIMARY },
  cardTypeRow: { flexDirection: 'row', alignItems: 'center' },
  cardTypeText: { fontSize: 13, color: TEXT_SECONDARY },
  cardTypeDot: { color: TEXT_TERTIARY },
  statusPill: {
    paddingHorizontal: 10, paddingVertical: 3, borderRadius: 6, borderWidth: 1.5,
  },
  statusPillText: { fontSize: 11, fontWeight: '600' },
  cardDateTime: { fontSize: 13, color: TEXT_SECONDARY, marginTop: 2 },
  typeIconCircle: {
    width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center',
  },

  cardActions: {
    flexDirection: 'row', gap: 10, marginTop: 14, paddingTop: 14,
    borderTopWidth: 1, borderTopColor: '#F3F4F6',
  },
  actionBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
  },
  actionBtnOutline: { borderWidth: 1.5, borderColor: BLUE, backgroundColor: '#fff' },
  actionBtnFilled: { backgroundColor: BLUE },
  actionBtnText: { fontSize: 14, fontWeight: '600' },

  emptyState: { alignItems: 'center', paddingTop: 60, paddingHorizontal: 32 },
  emptyIllustration: { width: 160, height: 130, marginBottom: 24, position: 'relative' },
  emptyClipboard: {
    width: 100, height: 120, borderRadius: 10, position: 'absolute', right: 10, top: 0,
    alignItems: 'center', paddingTop: 20,
  },
  emptyClipboard2: {
    width: 90, height: 110, borderRadius: 10, position: 'absolute', left: 10, top: 10,
    transform: [{ rotate: '-10deg' }],
  },
  emptyClipboardTop: {
    width: 30, height: 10, borderRadius: 5, position: 'absolute', top: -5, alignSelf: 'center',
  },
  emptyLines: { marginTop: 30, gap: 8, width: '70%' },
  emptyLine: { height: 6, borderRadius: 3 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: TEXT_PRIMARY, textAlign: 'center', marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: TEXT_SECONDARY, textAlign: 'center', lineHeight: 22 },

  floatingTabBar: {
    position: 'absolute', bottom: 16, left: 16, right: 16,
    flexDirection: 'row', backgroundColor: '#fff', borderRadius: 28,
    paddingVertical: 10, paddingHorizontal: 8,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 20, elevation: 12,
    justifyContent: 'space-around', alignItems: 'center',
  },
  tabBarItem: { alignItems: 'center', gap: 3 },
  tabBarItemActive: {
    width: 38, height: 38, borderRadius: 19, backgroundColor: BLUE,
    justifyContent: 'center', alignItems: 'center',
  },
  tabBarLabel: { fontSize: 10, color: TEXT_TERTIARY, fontWeight: '500' },
});
