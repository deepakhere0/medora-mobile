import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  SafeAreaView,
  RefreshControl,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { useAuth } from '@/shared/auth/useAuth';
import { useAppointments } from '../hooks/useAppointments';
import type { Appointment } from '@/features/patient/types/patient.types';

/* ── Specialty data ─────────────────────────────────── */
const SPECIALTIES = [
  { name: 'General\nPhysician', icon: 'medical'    as const, color: '#E8F0FE' },
  { name: "Women's\nHealth",    icon: 'female'     as const, color: '#FCE4EC' },
  { name: 'Skin\nSpecialist',   icon: 'body'       as const, color: '#FFF3E0' },
  { name: 'Child\nCare',        icon: 'happy'      as const, color: '#E8F5E9' },
  { name: 'Dentist',            icon: 'fitness'    as const, color: '#F3E5F5' },
  { name: 'Eye\nSpecialist',    icon: 'eye'        as const, color: '#E0F7FA' },
  { name: 'ENT',                icon: 'ear'        as const, color: '#FFF8E1' },
  { name: 'Mental\nWellness',   icon: 'heart'      as const, color: '#FFEBEE' },
];

const QUICK_ACTIONS = [
  { icon: 'calendar'      as const, label: 'Book\nAppointment', color: '#0066FF', bg: '#EBF3FF', route: '/(patient)/find-doctor'          },
  { icon: 'document-text' as const, label: 'Health\nRecords',   color: '#00C48C', bg: '#E8FFF3', route: '/(patient)/(tabs)/records'        },
  { icon: 'sparkles'      as const, label: 'AI Health\nChat',   color: '#7C3AED', bg: '#F3EEFF', route: '/(patient)/ai-chat'               },
  { icon: 'call'          as const, label: 'Emergency',         color: '#FF4D4F', bg: '#FFF1F0', route: 'emergency'                        },
];

const STATUS_COLOR: Record<string, string> = {
  confirmed: '#0066FF', pending: '#FFB020', completed: '#00C48C', cancelled: '#FF4D4F',
};
const STATUS_BG: Record<string, string> = {
  confirmed: '#EBF3FF', pending: '#FFF8E6', completed: '#E8FFF3', cancelled: '#FFF1F0',
};

/* ── Component ──────────────────────────────────────── */
export default function HomeScreen() {
  const { colors, isDark } = useTheme();
  const user = useAuth((s) => s.user);
  const router = useRouter();
  const { data: appointments, isLoading, refetch } = useAppointments();
  const [careTab, setCareTab] = useState<'general' | 'advanced'>('general');

  const raw = appointments as any;
  const appointmentsList: Appointment[] = Array.isArray(raw)
    ? raw
    : (raw?.appointments ?? raw?.data ?? []);

  const handleEmergency = () => {
    Alert.alert('Emergency', 'Call 112 for emergency services?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Call 112', onPress: () => Linking.openURL('tel:112') },
    ]);
  };

  /* colours that differ between light/dark for hero cards */
  const heroInPerson = isDark ? { card: '#1a2744', title: '#fff', sub: '#94A3B8', iconBg: '#2a3a5c' }
                              : { card: '#EBF3FF', title: '#1a1a2e', sub: '#666',   iconBg: '#D4E4FF' };
  const heroVideo    = isDark ? { card: '#1a3a2a', title: '#fff', sub: '#94A3B8', iconBg: '#2a4a3a' }
                              : { card: '#E8FFF3', title: '#1a1a2e', sub: '#666',   iconBg: '#C8F7DC' };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={colors.primary} />
        }
        contentContainerStyle={styles.scrollContent}
      >
        {/* ── Location bar ─────────────────────────────── */}
        <View style={styles.locationBar}>
          <Pressable style={styles.locationLeft}>
            <Ionicons name="location" size={18} color={colors.primary} />
            <Text style={[styles.locationText, { color: colors.text }]}>Gurugram</Text>
            <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
          </Pressable>
        </View>

        {/* ── Search + AI button ───────────────────────── */}
        <View style={styles.searchRow}>
          <Pressable
            style={[
              styles.searchBar,
              { backgroundColor: isDark ? colors.surface : '#F5F5F5', borderColor: colors.border },
            ]}
            onPress={() => router.push('/(patient)/find-doctor' as any)}
          >
            <Ionicons name="search" size={18} color={colors.textTertiary} />
            <Text style={[styles.searchPlaceholder, { color: colors.textTertiary }]}>
              Search specialities, doctors…
            </Text>
          </Pressable>
          <Pressable
            style={[styles.aiButton, { backgroundColor: colors.primaryLight, borderColor: colors.primary }]}
            onPress={() => router.push('/(patient)/ai-chat' as any)}
          >
            <Text style={[styles.aiButtonText, { color: colors.primary }]}>Ask{'\n'}Medora AI</Text>
            <Ionicons name="sparkles" size={13} color={colors.primary} />
          </Pressable>
        </View>

        {/* ── Hero cards ───────────────────────────────── */}
        <View style={styles.heroRow}>
          <Pressable
            style={[styles.heroCard, { backgroundColor: heroInPerson.card }]}
            onPress={() => router.push('/(patient)/find-doctor' as any)}
          >
            <Text style={[styles.heroTitle, { color: heroInPerson.title }]}>
              {'In-Person\nConsultation'}
            </Text>
            <Text style={[styles.heroSubtitle, { color: heroInPerson.sub }]}>At Hospital</Text>
            <View style={[styles.heroIconWrap, { backgroundColor: heroInPerson.iconBg }]}>
              <Ionicons name="medical" size={26} color={colors.primary} />
            </View>
          </Pressable>

          <Pressable
            style={[styles.heroCard, { backgroundColor: heroVideo.card }]}
            onPress={() => router.push('/(patient)/find-doctor' as any)}
          >
            <Text style={[styles.heroTitle, { color: heroVideo.title }]}>
              {'Video\nConsultation'}
            </Text>
            <Text style={[styles.heroSubtitle, { color: heroVideo.sub }]}>Connect in 5 sec</Text>
            <View style={[styles.heroIconWrap, { backgroundColor: heroVideo.iconBg }]}>
              <Ionicons name="videocam" size={26} color="#00C48C" />
            </View>
          </Pressable>
        </View>

        {/* ── Quick actions ────────────────────────────── */}
        <View style={styles.quickRow}>
          {QUICK_ACTIONS.map((item) => (
            <Pressable
              key={item.label}
              style={styles.quickItem}
              onPress={() => {
                if (item.route === 'emergency') { handleEmergency(); return; }
                router.push(item.route as any);
              }}
            >
              <View style={[styles.quickIcon, { backgroundColor: isDark ? `${item.color}22` : item.bg }]}>
                <Ionicons name={item.icon} size={22} color={item.color} />
              </View>
              <Text style={[styles.quickLabel, { color: colors.text }]}>{item.label}</Text>
            </Pressable>
          ))}
        </View>

        {/* ── Specialty section ────────────────────────── */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Find doctors by speciality</Text>

        {/* Care toggle */}
        <View style={[styles.careToggle, { backgroundColor: isDark ? colors.surface : '#F0F0F0' }]}>
          {(['general', 'advanced'] as const).map((key) => (
            <Pressable
              key={key}
              style={[
                styles.careTab,
                careTab === key && {
                  backgroundColor: colors.surface,
                  shadowColor: '#000',
                  shadowOpacity: 0.08,
                  shadowRadius: 4,
                  shadowOffset: { width: 0, height: 1 },
                  elevation: 2,
                },
              ]}
              onPress={() => setCareTab(key)}
            >
              <Text style={[
                styles.careTabText,
                { color: careTab === key ? colors.text : colors.textTertiary },
              ]}>
                {key === 'general' ? 'General Care' : 'Advanced Care'}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Specialty horizontal scroll */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.specialtyScroll}
        >
          {SPECIALTIES.map((spec) => (
            <Pressable
              key={spec.name}
              style={styles.specialtyItem}
              onPress={() => router.push('/(patient)/find-doctor' as any)}
            >
              <View style={[
                styles.specialtyIcon,
                { backgroundColor: isDark ? `${colors.primary}18` : spec.color },
              ]}>
                <Ionicons name={spec.icon} size={28} color={colors.primary} />
              </View>
              <Text style={[styles.specialtyName, { color: colors.text }]}>{spec.name}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* ── Appointments section ─────────────────────── */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}>
            Your Appointments
          </Text>
          <Pressable onPress={() => router.push('/(patient)/(tabs)/appointments' as any)}>
            <Text style={[styles.seeAll, { color: colors.primary }]}>See All</Text>
          </Pressable>
        </View>

        {isLoading ? (
          <ActivityIndicator size="small" color={colors.primary} style={{ marginVertical: 28 }} />
        ) : appointmentsList.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="calendar-outline" size={44} color={colors.textTertiary} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No appointments yet</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              Book your first appointment
            </Text>
            <Pressable
              style={[styles.bookBtn, { backgroundColor: colors.primary }]}
              onPress={() => router.push('/(patient)/find-doctor' as any)}
            >
              <Text style={styles.bookBtnText}>Book Now</Text>
            </Pressable>
          </View>
        ) : (
          appointmentsList.slice(0, 3).map((apt, i) => {
            const sc = STATUS_COLOR[apt.status] ?? '#0066FF';
            const sb = STATUS_BG[apt.status]   ?? '#EBF3FF';
            return (
              <Pressable
                key={apt.id ?? i}
                style={[styles.aptCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={() => router.push(`/(patient)/appointment/${apt.id}` as any)}
              >
                <View style={[styles.aptAvatar, { backgroundColor: sb }]}>
                  <Ionicons name="person" size={20} color={sc} />
                </View>
                <View style={styles.aptInfo}>
                  <Text style={[styles.aptDoctor, { color: colors.text }]} numberOfLines={1}>
                    Dr. {apt.doctor_name}
                  </Text>
                  <Text style={[styles.aptDate, { color: colors.textSecondary }]}>
                    {apt.date} · {apt.time_slot}
                  </Text>
                </View>
                <View style={[styles.aptBadge, { backgroundColor: sb }]}>
                  <Text style={[styles.aptBadgeText, { color: sc }]}>
                    {apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                  </Text>
                </View>
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

/* ── Styles ──────────────────────────────────────────── */
const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingBottom: 110 },

  /* Location */
  locationBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 10 },
  locationLeft: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  locationText: { fontSize: 16, fontWeight: '700' },

  /* Search */
  searchRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 10, marginBottom: 18 },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 46,
    borderRadius: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
  },
  searchPlaceholder: { fontSize: 14 },
  aiButton: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  aiButtonText: { fontSize: 11, fontWeight: '600', lineHeight: 15 },

  /* Hero cards */
  heroRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 12, marginBottom: 22 },
  heroCard: { flex: 1, borderRadius: 16, padding: 16, height: 140, justifyContent: 'space-between' },
  heroTitle: { fontSize: 15, fontWeight: '700', lineHeight: 21 },
  heroSubtitle: { fontSize: 12 },
  heroIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-end',
  },

  /* Quick actions */
  quickRow: { flexDirection: 'row', paddingHorizontal: 16, marginBottom: 28, justifyContent: 'space-around' },
  quickItem: { alignItems: 'center', width: 76 },
  quickIcon: { width: 52, height: 52, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
  quickLabel: { fontSize: 11, textAlign: 'center', lineHeight: 14, fontWeight: '500' },

  /* Section titles */
  sectionTitle: { fontSize: 17, fontWeight: '700', paddingHorizontal: 20, marginBottom: 14 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 14 },
  seeAll: { fontSize: 14, fontWeight: '500' },

  /* Care toggle */
  careToggle: { flexDirection: 'row', marginHorizontal: 20, borderRadius: 12, padding: 4, marginBottom: 16 },
  careTab: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  careTabText: { fontSize: 14, fontWeight: '600' },

  /* Specialties */
  specialtyScroll: { paddingLeft: 20, paddingRight: 8, paddingBottom: 4, marginBottom: 28 },
  specialtyItem: { alignItems: 'center', marginRight: 20, width: 72 },
  specialtyIcon: { width: 62, height: 62, borderRadius: 31, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  specialtyName: { fontSize: 11, textAlign: 'center', lineHeight: 15, fontWeight: '500' },

  /* Empty state */
  emptyCard: { marginHorizontal: 20, padding: 36, borderRadius: 16, borderWidth: 1, alignItems: 'center', gap: 8 },
  emptyTitle: { fontSize: 16, fontWeight: '600', marginTop: 8 },
  emptySubtitle: { fontSize: 13, textAlign: 'center' },
  bookBtn: { marginTop: 12, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 12 },
  bookBtnText: { color: '#FFF', fontWeight: '600', fontSize: 14 },

  /* Appointment cards */
  aptCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
  },
  aptAvatar: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  aptInfo: { flex: 1 },
  aptDoctor: { fontSize: 15, fontWeight: '600', marginBottom: 2 },
  aptDate: { fontSize: 12 },
  aptBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  aptBadgeText: { fontSize: 11, fontWeight: '600' },
});
