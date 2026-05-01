import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  SafeAreaView,
  Alert,
  Switch,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { useAuth } from '@/shared/auth/useAuth';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

export default function ProfileScreen() {
  const { colors, isDark, toggleTheme } = useTheme();
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const router = useRouter();

  const userName    = user?.name         ?? 'User';
  const userEmail   = user?.email        ?? '';
  const userPhone   = user?.phone        ?? '';
  const patientCode = (user as any)?.patient_code ?? '';
  const appVersion  = Constants.expoConfig?.version ?? '1.0.0';

  const initials = userName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      if (!window.confirm('Are you sure you want to log out?')) return;
      logout().then(() => router.replace('/(auth)/role-select' as any));
      return;
    }
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/role-select' as any);
        },
      },
    ]);
  };

  const menuSections: { title: string; items: { icon: IoniconName; label: string; route: string | null }[] }[] = [
    {
      title: 'My Health',
      items: [
        { icon: 'calendar-outline',      label: 'Appointments',   route: '/(patient)/(tabs)/appointments' },
        { icon: 'document-text-outline', label: 'Health Records', route: '/(patient)/(tabs)/records' },
        { icon: 'sparkles-outline',      label: 'AI Health Chat', route: '/(patient)/ai-chat' },
        { icon: 'medical-outline',       label: 'Prescriptions',  route: '/(patient)/(tabs)/records' },
      ],
    },
    {
      title: 'Account',
      items: [
        { icon: 'shield-checkmark-outline', label: 'Privacy & Security', route: null },
        { icon: 'help-circle-outline',      label: 'Help Center',        route: null },
        { icon: 'information-circle-outline', label: 'About Medora',     route: null },
      ],
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ── Profile Header ──────────────────────────────── */}
        <View style={styles.profileHeader}>
          <View style={[styles.avatarLarge, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarLargeText}>{initials}</Text>
          </View>
          <Text style={[styles.profileName, { color: colors.text }]}>{userName}</Text>
          <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>{userEmail}</Text>
          {!!patientCode && (
            <View style={[styles.codeBadge, { backgroundColor: colors.primaryLight }]}>
              <Text style={[styles.codeText, { color: colors.primary }]}>ID: {patientCode}</Text>
            </View>
          )}
        </View>

        {/* ── Personal Information ────────────────────────── */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Personal Information</Text>

          <InfoRow icon="person-outline" label="Full Name" value={userName} colors={colors} />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <InfoRow icon="mail-outline" label="Email" value={userEmail || 'Not set'} colors={colors} />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <InfoRow icon="call-outline" label="Phone" value={userPhone || 'Not set'} colors={colors} />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <InfoRow icon="id-card-outline" label="Patient Code" value={patientCode || 'N/A'} colors={colors} isLast />
        </View>

        {/* ── Menu Sections ────────────────────────────────── */}
        {menuSections.map((section, si) => (
          <View
            key={si}
            style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
              {section.title.toUpperCase()}
            </Text>
            {section.items.map((item, ii) => (
              <React.Fragment key={ii}>
                <Pressable
                  style={({ pressed }) => [styles.menuItem, pressed && { opacity: 0.65 }]}
                  onPress={() => item.route && router.push(item.route as any)}
                  disabled={!item.route}
                >
                  <View style={[styles.menuIconWrap, { backgroundColor: colors.backgroundSecondary }]}>
                    <Ionicons name={item.icon} size={18} color={colors.primary} />
                  </View>
                  <Text style={[styles.menuItemLabel, { color: colors.text }]}>{item.label}</Text>
                  <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
                </Pressable>
                {ii < section.items.length - 1 && (
                  <View style={[styles.divider, { backgroundColor: colors.border, marginLeft: 50 }]} />
                )}
              </React.Fragment>
            ))}
          </View>
        ))}

        {/* ── Preferences ─────────────────────────────────── */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>PREFERENCES</Text>
          <View style={styles.menuItem}>
            <View style={[styles.menuIconWrap, { backgroundColor: colors.backgroundSecondary }]}>
              <Ionicons name={isDark ? 'moon' : 'sunny-outline'} size={18} color={colors.primary} />
            </View>
            <Text style={[styles.menuItemLabel, { color: colors.text }]}>Dark Mode</Text>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* ── Log Out ──────────────────────────────────────── */}
        <Pressable
          style={({ pressed }) => [
            styles.logoutButton,
            { borderColor: '#FF4D4F', opacity: pressed ? 0.7 : 1 },
          ]}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={20} color="#FF4D4F" />
          <Text style={styles.logoutText}>Log Out</Text>
        </Pressable>

        <Text style={[styles.version, { color: colors.textTertiary }]}>
          Medora v{appVersion}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

/* ── Sub-components ─────────────────────────────────── */

function InfoRow({
  icon,
  label,
  value,
  colors,
  isLast = false,
}: {
  icon: IoniconName;
  label: string;
  value: string;
  colors: any;
  isLast?: boolean;
}) {
  return (
    <View style={[styles.infoRow, isLast && { paddingBottom: 0 }]}>
      <Ionicons name={icon} size={18} color={colors.textSecondary} />
      <View style={styles.infoContent}>
        <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>{label}</Text>
        <Text style={[styles.infoValue, { color: colors.text }]}>{value}</Text>
      </View>
    </View>
  );
}

/* ── Styles ─────────────────────────────────────────── */

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 100 },

  // Header
  profileHeader: { alignItems: 'center', paddingVertical: 24, marginBottom: 8 },
  avatarLarge: {
    width: 84,
    height: 84,
    borderRadius: 42,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  avatarLargeText: { color: '#FFF', fontSize: 30, fontWeight: '700' },
  profileName: { fontSize: 22, fontWeight: '700', marginBottom: 4 },
  profileEmail: { fontSize: 14, marginBottom: 10 },
  codeBadge: { paddingHorizontal: 14, paddingVertical: 5, borderRadius: 12 },
  codeText: { fontSize: 12, fontWeight: '600' },

  // Card wrapper
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  cardTitle: { fontSize: 16, fontWeight: '600', marginBottom: 14 },

  // Info rows
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 12, marginBottom: 2 },
  infoValue: { fontSize: 15, fontWeight: '500' },

  // Divider
  divider: { height: 1 },

  // Section label
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginBottom: 12,
  },

  // Menu items
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  menuIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuItemLabel: { flex: 1, fontSize: 15 },

  // Logout
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    marginBottom: 16,
  },
  logoutText: { color: '#FF4D4F', fontSize: 15, fontWeight: '600' },

  // Footer
  version: { textAlign: 'center', fontSize: 12, paddingBottom: 8 },
});
