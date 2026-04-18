import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable,
  TextInput, RefreshControl, Alert, Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/shared/auth/useAuth';
import { useAppointments } from '../hooks/useAppointments';

const BLUE       = '#246BFD';
const BLUE_LIGHT = '#EBF3FF';
const BG         = '#FFFFFF';
const GREY_BG    = '#F6F6F6';
const TEXT_PRIMARY   = '#1A1A2E';
const TEXT_SECONDARY = '#6B7280';
const TEXT_TERTIARY  = '#9CA3AF';

const SPECIALITIES = [
  { name: 'General',    icon: 'medkit',              color: '#246BFD', bg: '#EBF3FF' },
  { name: 'Dentist',    icon: 'fitness',             color: '#F97316', bg: '#FFF3E8' },
  { name: 'Ophthal..', icon: 'eye',                 color: '#8B5CF6', bg: '#F3EEFF' },
  { name: 'Nutrition..', icon: 'nutrition',          color: '#10B981', bg: '#E8FFF3' },
  { name: 'Neurolo..', icon: 'pulse',               color: '#EC4899', bg: '#FFF0F7' },
  { name: 'Pediatric',  icon: 'happy',               color: '#F59E0B', bg: '#FFF8EB' },
  { name: 'Radiolo..', icon: 'scan',                color: '#6366F1', bg: '#EEEEFF' },
  { name: 'More',       icon: 'ellipsis-horizontal', color: '#246BFD', bg: '#EBF3FF' },
] as const;

const FILTER_TABS = ['All', 'General', 'Dentist', 'Nutritionist', 'Cardiologist'];

const QUICK_ACTIONS = [
  { icon: 'sparkles',       label: 'AI Chat',   color: '#8B5CF6', bg: '#F3EEFF', route: '/(patient)/ai-chat'          },
  { icon: 'document-text',  label: 'Records',   color: '#10B981', bg: '#E8FFF3', route: '/(patient)/(tabs)/records'   },
  { icon: 'call',           label: 'Emergency', color: '#EF4444', bg: '#FFF1F0', route: 'emergency'                   },
] as const;

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export default function HomeScreen() {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const { data: appointments, isLoading, refetch } = useAppointments();
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchText, setSearchText] = useState('');

  const userName = user?.name || 'there';
  const raw = appointments as any;
  const appointmentsList: any[] = Array.isArray(raw) ? raw : (raw?.appointments ?? raw?.data ?? []);

  const handleQuickAction = (route: string) => {
    if (route === 'emergency') {
      Alert.alert('Emergency', 'Call 112 for emergency services?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Call 112', onPress: () => Linking.openURL('tel:112') },
      ]);
    } else {
      router.push(route as any);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={BLUE} />}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ── Header ─────────────────────────────────────── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.avatarCircle}>
              <Ionicons name="person" size={22} color={BLUE} />
            </View>
            <View>
              <Text style={styles.greetingText}>{getGreeting()} 👋</Text>
              <Text style={styles.userName}>{userName}</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <Pressable style={styles.headerIconBtn}>
              <Ionicons name="notifications-outline" size={22} color={TEXT_PRIMARY} />
            </Pressable>
            <Pressable style={styles.headerIconBtn}>
              <Ionicons name="heart-outline" size={22} color={TEXT_PRIMARY} />
            </Pressable>
          </View>
        </View>

        {/* ── Search bar ─────────────────────────────────── */}
        <View style={styles.searchRow}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={18} color={TEXT_TERTIARY} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search"
              placeholderTextColor={TEXT_TERTIARY}
              value={searchText}
              onChangeText={setSearchText}
            />
          </View>
          <Pressable
            style={styles.filterBtn}
            onPress={() => router.push('/(patient)/find-doctor' as any)}
          >
            <Ionicons name="options-outline" size={20} color={BLUE} />
          </Pressable>
        </View>

        {/* ── Promo banner ───────────────────────────────── */}
        <View style={styles.banner}>
          <View style={styles.bannerContent}>
            <Text style={styles.bannerTitle}>Medical Checks!</Text>
            <Text style={styles.bannerDesc}>
              Check your health condition regularly to minimize the incidence of disease in the future.
            </Text>
            <Pressable
              style={styles.bannerBtn}
              onPress={() => router.push('/(patient)/ai-chat' as any)}
            >
              <Text style={styles.bannerBtnText}>Check Now</Text>
            </Pressable>
          </View>
          <View style={styles.bannerImageWrap}>
            <View style={styles.bannerDoctorIcon}>
              <Ionicons name="medkit" size={48} color="#fff" />
            </View>
          </View>
        </View>

        {/* ── Doctor Speciality ──────────────────────────── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Doctor Speciality</Text>
          <Pressable onPress={() => router.push('/(patient)/find-doctor' as any)}>
            <Text style={styles.seeAll}>See All</Text>
          </Pressable>
        </View>

        <View style={styles.specialityGrid}>
          {SPECIALITIES.map((spec, i) => (
            <Pressable
              key={i}
              style={styles.specialityItem}
              onPress={() => router.push('/(patient)/find-doctor' as any)}
            >
              <View style={[styles.specialityCircle, { backgroundColor: spec.bg }]}>
                <Ionicons name={spec.icon as any} size={24} color={spec.color} />
              </View>
              <Text style={styles.specialityName}>{spec.name}</Text>
            </Pressable>
          ))}
        </View>

        {/* ── Top Doctors / Appointments ─────────────────── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Top Doctors</Text>
          <Pressable onPress={() => router.push('/(patient)/find-doctor' as any)}>
            <Text style={styles.seeAll}>See All</Text>
          </Pressable>
        </View>

        {/* Filter pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
          contentContainerStyle={styles.filterScrollContent}
        >
          {FILTER_TABS.map((tab) => (
            <Pressable
              key={tab}
              style={[styles.filterPill, activeFilter === tab && styles.filterPillActive]}
              onPress={() => setActiveFilter(tab)}
            >
              <Text style={[styles.filterPillText, activeFilter === tab && styles.filterPillTextActive]}>
                {tab}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Appointment / doctor cards */}
        {appointmentsList.length > 0 ? (
          appointmentsList.slice(0, 5).map((apt: any, i: number) => (
            <View key={apt.id || i} style={styles.doctorCard}>
              <View style={styles.doctorCardAvatar}>
                <Ionicons name="person" size={28} color={BLUE} />
              </View>
              <View style={styles.doctorCardInfo}>
                <Text style={styles.doctorCardName}>{apt.doctor_name || 'Doctor'}</Text>
                <Text style={styles.doctorCardSpec}>
                  {apt.doctor_specialization || apt.doctor_specialty || 'General'}
                </Text>
                <View style={styles.doctorCardMeta}>
                  <Ionicons name="calendar-outline" size={12} color={TEXT_TERTIARY} />
                  <Text style={styles.doctorCardMetaText}>{apt.appointment_date || apt.date || ''}</Text>
                  <Ionicons name="time-outline" size={12} color={TEXT_TERTIARY} />
                  <Text style={styles.doctorCardMetaText}>{apt.start_time || apt.time_slot || apt.time || ''}</Text>
                </View>
              </View>
              <View style={[styles.statusDot, {
                backgroundColor:
                  apt.status === 'confirmed' ? '#10B981' :
                  apt.status === 'completed'  ? BLUE :
                  apt.status === 'cancelled'  ? '#EF4444' : '#F59E0B',
              }]} />
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="calendar-outline" size={36} color={BLUE} />
            </View>
            <Text style={styles.emptyTitle}>No Appointments Yet</Text>
            <Text style={styles.emptySubtitle}>Book your first appointment with a doctor</Text>
            <Pressable
              style={styles.emptyBtn}
              onPress={() => router.push('/(patient)/find-doctor' as any)}
            >
              <Text style={styles.emptyBtnText}>Book Now</Text>
            </Pressable>
          </View>
        )}

        {/* ── Quick Actions ──────────────────────────────── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
        </View>
        <View style={styles.quickRow}>
          {QUICK_ACTIONS.map((item, i) => (
            <Pressable
              key={i}
              style={styles.quickItem}
              onPress={() => handleQuickAction(item.route)}
            >
              <View style={[styles.quickIcon, { backgroundColor: item.bg }]}>
                <Ionicons name={item.icon as any} size={22} color={item.color} />
              </View>
              <Text style={styles.quickLabel}>{item.label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={{ height: 110 }} />
      </ScrollView>

      {/* ── Floating tab bar ───────────────────────────────── */}
      <View style={styles.floatingTabBar}>
        <Pressable style={styles.tabItem} onPress={() => {}}>
          <View style={styles.tabItemActive}>
            <Ionicons name="home" size={20} color="#fff" />
          </View>
          <Text style={[styles.tabLabel, styles.tabLabelActive]}>Home</Text>
        </Pressable>
        <Pressable
          style={styles.tabItem}
          onPress={() => router.push('/(patient)/(tabs)/appointments' as any)}
        >
          <Ionicons name="calendar-outline" size={22} color={TEXT_TERTIARY} />
          <Text style={styles.tabLabel}>Appointm..</Text>
        </Pressable>
        <Pressable
          style={styles.tabItem}
          onPress={() => router.push('/(patient)/(tabs)/records' as any)}
        >
          <Ionicons name="time-outline" size={22} color={TEXT_TERTIARY} />
          <Text style={styles.tabLabel}>History</Text>
        </Pressable>
        <Pressable
          style={styles.tabItem}
          onPress={() => router.push('/(patient)/ai-chat' as any)}
        >
          <Ionicons name="newspaper-outline" size={22} color={TEXT_TERTIARY} />
          <Text style={styles.tabLabel}>Articles</Text>
        </Pressable>
        <Pressable
          style={styles.tabItem}
          onPress={() => router.push('/(patient)/(tabs)/profile' as any)}
        >
          <Ionicons name="person-outline" size={22} color={TEXT_TERTIARY} />
          <Text style={styles.tabLabel}>Profile</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  scrollContent: { paddingTop: 56 },

  /* Header */
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 24, marginBottom: 20,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatarCircle: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: BLUE_LIGHT,
    justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: BLUE,
  },
  greetingText: { fontSize: 14, color: TEXT_SECONDARY, marginBottom: 1 },
  userName: { fontSize: 18, fontWeight: '700', color: TEXT_PRIMARY },
  headerRight: { flexDirection: 'row', gap: 8 },
  headerIconBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: GREY_BG,
    justifyContent: 'center', alignItems: 'center',
  },

  /* Search */
  searchRow: { flexDirection: 'row', paddingHorizontal: 24, gap: 12, marginBottom: 20 },
  searchBar: {
    flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: GREY_BG,
    borderRadius: 14, paddingHorizontal: 16, height: 50, gap: 10,
  },
  searchInput: { flex: 1, fontSize: 15, color: TEXT_PRIMARY },
  filterBtn: {
    width: 50, height: 50, borderRadius: 14, backgroundColor: BLUE_LIGHT,
    justifyContent: 'center', alignItems: 'center',
  },

  /* Banner */
  banner: {
    marginHorizontal: 24, backgroundColor: BLUE, borderRadius: 24,
    flexDirection: 'row', overflow: 'hidden', marginBottom: 28, minHeight: 160,
  },
  bannerContent: { flex: 1, padding: 20, justifyContent: 'center' },
  bannerTitle: { fontSize: 22, fontWeight: '800', color: '#fff', marginBottom: 8 },
  bannerDesc: { fontSize: 12, color: 'rgba(255,255,255,0.8)', lineHeight: 18, marginBottom: 14 },
  bannerBtn: {
    backgroundColor: '#fff', borderRadius: 20,
    paddingHorizontal: 18, paddingVertical: 10, alignSelf: 'flex-start',
  },
  bannerBtnText: { color: BLUE, fontSize: 13, fontWeight: '700' },
  bannerImageWrap: { width: 130, justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 10 },
  bannerDoctorIcon: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },

  /* Section header */
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 24, marginBottom: 16,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: TEXT_PRIMARY },
  seeAll: { fontSize: 14, fontWeight: '600', color: BLUE },

  /* Speciality grid */
  specialityGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 24, marginBottom: 28 },
  specialityItem: { width: '25%', alignItems: 'center', marginBottom: 18 },
  specialityCircle: {
    width: 56, height: 56, borderRadius: 28,
    justifyContent: 'center', alignItems: 'center', marginBottom: 6,
  },
  specialityName: { fontSize: 12, color: TEXT_SECONDARY, fontWeight: '500', textAlign: 'center' },

  /* Filter pills */
  filterScroll: { marginBottom: 16 },
  filterScrollContent: { paddingHorizontal: 24, gap: 8 },
  filterPill: {
    paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20,
    borderWidth: 1.5, borderColor: BLUE, backgroundColor: '#fff',
  },
  filterPillActive: { backgroundColor: BLUE, borderColor: BLUE },
  filterPillText: { fontSize: 13, fontWeight: '600', color: BLUE },
  filterPillTextActive: { color: '#fff' },

  /* Doctor cards */
  doctorCard: {
    flexDirection: 'row', alignItems: 'center', marginHorizontal: 24,
    backgroundColor: '#fff', borderRadius: 18, padding: 14, marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 2, gap: 14,
  },
  doctorCardAvatar: {
    width: 52, height: 52, borderRadius: 26, backgroundColor: BLUE_LIGHT,
    justifyContent: 'center', alignItems: 'center',
  },
  doctorCardInfo: { flex: 1, gap: 2 },
  doctorCardName: { fontSize: 16, fontWeight: '700', color: TEXT_PRIMARY },
  doctorCardSpec: { fontSize: 13, color: TEXT_SECONDARY },
  doctorCardMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  doctorCardMetaText: { fontSize: 11, color: TEXT_TERTIARY, marginRight: 8 },
  statusDot: { width: 10, height: 10, borderRadius: 5 },

  /* Empty state */
  emptyState: {
    alignItems: 'center', marginHorizontal: 24, paddingVertical: 36,
    backgroundColor: GREY_BG, borderRadius: 20, marginBottom: 24, gap: 6,
  },
  emptyIconCircle: {
    width: 72, height: 72, borderRadius: 36, backgroundColor: BLUE_LIGHT,
    justifyContent: 'center', alignItems: 'center', marginBottom: 8,
  },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: TEXT_PRIMARY },
  emptySubtitle: { fontSize: 13, color: TEXT_SECONDARY },
  emptyBtn: {
    marginTop: 12, backgroundColor: BLUE,
    paddingHorizontal: 28, paddingVertical: 12, borderRadius: 22,
  },
  emptyBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },

  /* Quick actions */
  quickRow: { flexDirection: 'row', paddingHorizontal: 24, gap: 14, marginBottom: 20 },
  quickItem: {
    flex: 1, alignItems: 'center', backgroundColor: '#fff', borderRadius: 16,
    paddingVertical: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04, shadowRadius: 6, elevation: 1, gap: 8,
  },
  quickIcon: { width: 48, height: 48, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  quickLabel: { fontSize: 12, fontWeight: '600', color: TEXT_SECONDARY },

  /* Floating tab bar */
  floatingTabBar: {
    position: 'absolute', bottom: 16, left: 16, right: 16,
    flexDirection: 'row', backgroundColor: '#fff', borderRadius: 28,
    paddingVertical: 10, paddingHorizontal: 8,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12, shadowRadius: 20, elevation: 12,
    alignItems: 'center', justifyContent: 'space-around',
  },
  tabItem: { alignItems: 'center', gap: 3 },
  tabItemActive: {
    width: 38, height: 38, borderRadius: 19, backgroundColor: BLUE,
    justifyContent: 'center', alignItems: 'center',
  },
  tabLabel: { fontSize: 10, color: TEXT_TERTIARY, fontWeight: '500' },
  tabLabelActive: { color: BLUE, fontWeight: '700' },
});
