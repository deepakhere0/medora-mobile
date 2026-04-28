/**
 * @deprecated ORPHAN FILE — migrated to app/(patient)/(tabs)/home.tsx on 24-Apr-2026.
 * Safe to delete after Records + Appointments migrations are stable.
 * Do NOT import from this file.
 */



import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable,
  TextInput, RefreshControl, Platform, StatusBar, Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Feather, Ionicons } from '@expo/vector-icons';

// Aapke asli FSD aur Backend Hooks
import { useAuth } from '@/shared/auth/useAuth';
import { useAppointments } from '../hooks/useAppointments';

const { width } = Dimensions.get('window');

// Exact Colors from your Claude Design
const COLORS = {
  background: '#F8F9FA',
  card: '#FFFFFF',
  primary: '#2A7EFF', 
  primaryGradient: ['#2A7EFF', '#5C9DFF'] as const,
  textDark: '#0F1828',
  textMuted: '#8E99B0',
  border: '#E8EDF5',
  success: '#10B981',
  softBlue: '#F0F5FF',
};

// Health Overview Data
const VITALS = [
  { id: '1', title: 'Heart Rate', value: '82', unit: 'bpm', icon: 'activity', color: '#FF6B6B', bg: '#FFF0F0', trend: '+2% Normal' },
  { id: '2', title: 'Blood Pressure', value: '120/80', unit: 'mmHg', icon: 'heart', color: '#7C5CFC', bg: '#F2EFFF', trend: 'Normal' },
  { id: '3', title: 'Blood Sugar', value: '95', unit: 'mg/dL', icon: 'droplet', color: '#10B981', bg: '#E6F8F0', trend: '-1% Normal' },
];

// Specialities Data matching the design
const SPECIALITIES = [
  { id: '1', name: 'General', icon: 'activity', color: '#2A7EFF', bg: '#EAF2FF' },
  { id: '2', name: 'Dentist', icon: 'smile', color: '#7C5CFC', bg: '#F2EFFF' },
  { id: '3', name: 'Ophthal', icon: 'eye', color: '#FF6B6B', bg: '#FFF0F0' },
  { id: '4', name: 'Nutrition', icon: 'coffee', color: '#10B981', bg: '#E6F8F0' },
  { id: '5', name: 'Neuro', icon: 'cpu', color: '#F59E0B', bg: '#FEF5E7' },
  { id: '6', name: 'Derma', icon: 'sun', color: '#EC4899', bg: '#FCEEF5' },
  { id: '7', name: 'Cardio', icon: 'heart', color: '#EF4444', bg: '#FDEEEA' },
  { id: '8', name: 'More', icon: 'grid', color: '#6B7280', bg: '#F3F4F6' },
];

export default function HomeScreen() {
  const router = useRouter();
  
  // Real Backend Logic
  const user = useAuth((s: any) => s.user);
  const { data: raw, isLoading, refetch } = useAppointments();
  const [searchText, setSearchText] = useState('');

  const appointments = Array.isArray(raw) ? raw : (raw?.appointments || raw?.data || []);
  const upcomingApps = appointments.filter((a: any) => a.status !== 'cancelled' && a.status !== 'completed').slice(0, 3);

  const getInitials = (name?: string) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <ScrollView 
        style={styles.scroll} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} />}
      >
        
        {/* HEADER SECTION */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good Morning,</Text>
            <Text style={styles.userName}>{user?.first_name || 'Deepak'}</Text>
          </View>
          <View style={styles.headerRight}>
            <Pressable style={styles.bellBtn}>
              <Feather name="bell" size={20} color={COLORS.textDark} />
              <View style={styles.notificationDot} />
            </Pressable>
            <Pressable onPress={() => router.push('/profile')}>
              <LinearGradient colors={COLORS.primaryGradient} style={styles.avatar}>
                <Text style={styles.avatarText}>{getInitials(user?.first_name || 'Deepak')}</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>

        {/* EXACT SEARCH BAR & FILTER FROM DESIGN */}
        <View style={styles.searchRow}>
          <View style={styles.searchBar}>
            <Feather name="search" size={20} color={COLORS.textMuted} style={{ marginLeft: 16 }} />
            <TextInput 
              style={styles.searchInput}
              placeholder="Search doctors, symptoms..."
              placeholderTextColor={COLORS.textMuted}
              value={searchText}
              onChangeText={setSearchText}
            />
          </View>
          <Pressable style={styles.filterBtn} onPress={() => router.push('/ai-chat')}>
            <LinearGradient colors={COLORS.primaryGradient} style={styles.filterBtnGradient}>
              <Feather name="sliders" size={20} color="#FFF" />
            </LinearGradient>
          </Pressable>
        </View>

        {/* HEALTH OVERVIEW (HORIZONTAL SCROLL) */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Health Overview</Text>
            <Pressable><Text style={styles.seeAll}>See All</Text></Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hScroll} contentContainerStyle={{ paddingRight: 24 }}>
            {VITALS.map(item => (
              <View key={item.id} style={styles.vitalCard}>
                <View style={styles.vitalHeader}>
                  <View style={[styles.vitalIconBox, { backgroundColor: item.bg }]}>
                    <Feather name={item.icon as any} size={18} color={item.color} />
                  </View>
                  <Ionicons name="ellipsis-horizontal" size={18} color={COLORS.textMuted} />
                </View>
                <Text style={styles.vitalTitle}>{item.title}</Text>
                <View style={styles.vitalValueRow}>
                  <Text style={styles.vitalValue}>{item.value}</Text>
                  <Text style={styles.vitalUnit}>{item.unit}</Text>
                </View>
                <Text style={styles.vitalTrend}>{item.trend}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* DOCTOR SPECIALITY GRID */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Doctor Speciality</Text>
            <Pressable><Text style={styles.seeAll}>See All</Text></Pressable>
          </View>
          <View style={styles.grid}>
            {SPECIALITIES.map(item => (
              <Pressable key={item.id} style={styles.gridItem} onPress={() => router.push(`/find-doctor?spec=${item.name}`)}>
                <View style={[styles.iconBox, { backgroundColor: item.bg }]}>
                  <Feather name={item.icon as any} size={24} color={item.color} />
                </View>
                <Text style={styles.gridItemText}>{item.name}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* UPCOMING APPOINTMENTS */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Upcoming Appointments</Text>
            <Pressable onPress={() => router.push('/appointments')}><Text style={styles.seeAll}>See All</Text></Pressable>
          </View>

          {upcomingApps.length === 0 ? (
            <View style={styles.emptyCard}>
               <Feather name="calendar" size={40} color={COLORS.textMuted} style={{marginBottom: 10}} />
               <Text style={styles.emptyText}>No upcoming appointments yet.</Text>
            </View>
          ) : (
            upcomingApps.map((app: any, idx: number) => (
              <Pressable key={idx} style={styles.apptCard} onPress={() => router.push(`/appointment-detail?id=${app.id}`)}>
                <View style={styles.apptHeader}>
                   <LinearGradient colors={COLORS.primaryGradient} style={styles.docAvatar}>
                     <Text style={styles.docAvatarText}>{getInitials(app.doctor_name || 'Dr')}</Text>
                   </LinearGradient>
                   <View style={styles.docInfo}>
                     <Text style={styles.docName}>{app.doctor_name || 'Dr. Consult'}</Text>
                     <Text style={styles.docSpec}>{app.speciality || 'General Checkup'}</Text>
                   </View>
                   <View style={styles.videoBadge}>
                     <Text style={styles.videoBadgeText}>Video Consult</Text>
                   </View>
                </View>
                <View style={styles.apptFooter}>
                   <View style={styles.chipRow}>
                     <Feather name="calendar" size={14} color={COLORS.textMuted} />
                     <Text style={styles.chipText}>{app.date || 'Today, 10:00 AM'}</Text>
                   </View>
                   <View style={styles.statusDot} />
                </View>
              </Pressable>
            ))
          )}
        </View>
        <View style={{height: 100}} /> 
      </ScrollView>

      {/* PIXEL-PERFECT FLOATING NAV */}
      <View style={styles.floatingNav}>
        <NavIcon icon="home" active />
        <NavIcon icon="calendar" onPress={() => router.push('/appointments')} />
        
        {/* CENTER BUTTON EXACTLY LIKE IMAGE */}
        <Pressable style={styles.mainNavBtn} onPress={() => router.push('/find-doctor')}>
          <LinearGradient colors={COLORS.primaryGradient} style={styles.mainNavBtnInner}>
            <Feather name="plus" size={28} color="#FFF" />
          </LinearGradient>
        </Pressable>

        <NavIcon icon="file-text" onPress={() => router.push('/records')} />
        <NavIcon icon="user" onPress={() => router.push('/profile')} />
      </View>
    </View>
  );
}

const NavIcon = ({ icon, active, onPress }: { icon: any, active?: boolean, onPress?: () => void }) => (
  <Pressable onPress={onPress} style={styles.navItem}>
    <Feather name={icon} size={24} color={active ? COLORS.primary : COLORS.textMuted} />
    {active && <View style={styles.activeNavDot} />}
  </Pressable>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 40, paddingTop: Platform.OS === 'ios' ? 60 : 20 },
  
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, marginBottom: 24 },
  greeting: { fontSize: 14, color: COLORS.textMuted, marginBottom: 4, fontWeight: '500' },
  userName: { fontSize: 24, fontWeight: '800', color: COLORS.textDark },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  bellBtn: { width: 44, height: 44, backgroundColor: COLORS.card, borderRadius: 14, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  notificationDot: { position: 'absolute', top: 12, right: 12, width: 8, height: 8, backgroundColor: '#FF6B6B', borderRadius: 4, borderWidth: 1.5, borderColor: COLORS.card },
  avatar: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#FFF', fontSize: 16, fontWeight: '700' },

  searchRow: { flexDirection: 'row', paddingHorizontal: 24, gap: 12, marginBottom: 32 },
  searchBar: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, height: 54, borderRadius: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 10, elevation: 2 },
  searchInput: { flex: 1, marginLeft: 12, fontSize: 15, color: COLORS.textDark, fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif' },
  filterBtn: { width: 54, height: 54, borderRadius: 16, overflow: 'hidden' },
  filterBtnGradient: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  section: { marginBottom: 32 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textDark },
  seeAll: { color: COLORS.primary, fontSize: 14, fontWeight: '600' },

  hScroll: { paddingLeft: 24 },
  vitalCard: { width: 150, backgroundColor: COLORS.card, padding: 16, borderRadius: 20, marginRight: 16, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 8, elevation: 2 },
  vitalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  vitalIconBox: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  vitalTitle: { fontSize: 13, color: COLORS.textMuted, fontWeight: '500', marginBottom: 4 },
  vitalValueRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 8 },
  vitalValue: { fontSize: 22, fontWeight: '800', color: COLORS.textDark },
  vitalUnit: { fontSize: 12, color: COLORS.textMuted, marginLeft: 4, fontWeight: '500' },
  vitalTrend: { fontSize: 12, color: COLORS.success, fontWeight: '600' },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, paddingHorizontal: 24, justifyContent: 'space-between' },
  gridItem: { width: (width - 48 - 48) / 4, alignItems: 'center', marginBottom: 8 },
  iconBox: { width: 56, height: 56, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  gridItemText: { fontSize: 13, color: COLORS.textDark, fontWeight: '600' },

  apptCard: { backgroundColor: COLORS.card, borderRadius: 20, padding: 16, marginHorizontal: 24, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 8, elevation: 2 },
  apptHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  docAvatar: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  docAvatarText: { color: '#FFF', fontWeight: '700', fontSize: 16 },
  docInfo: { flex: 1 },
  docName: { fontSize: 16, fontWeight: '700', color: COLORS.textDark, marginBottom: 4 },
  docSpec: { fontSize: 13, color: COLORS.textMuted },
  videoBadge: { backgroundColor: COLORS.softBlue, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  videoBadgeText: { color: COLORS.primary, fontSize: 11, fontWeight: '700' },
  
  apptFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 16 },
  chipRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  chipText: { color: COLORS.textDark, fontWeight: '600', fontSize: 13 },
  statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.success },

  emptyCard: { marginHorizontal: 24, backgroundColor: COLORS.card, borderRadius: 20, padding: 30, alignItems: 'center', borderStyle: 'dashed', borderWidth: 1, borderColor: COLORS.border },
  emptyText: { color: COLORS.textMuted, fontSize: 14 },

  floatingNav: { position: 'absolute', bottom: 20, left: 24, right: 24, height: 72, backgroundColor: COLORS.card, borderRadius: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 10 },
  navItem: { alignItems: 'center', justifyContent: 'center', width: 50, height: 50 },
  activeNavDot: { position: 'absolute', bottom: 4, width: 4, height: 4, borderRadius: 2, backgroundColor: COLORS.primary },
  mainNavBtn: { top: -20 },
  mainNavBtnInner: { width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', shadowColor: COLORS.primary, shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 8 }
});