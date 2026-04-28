import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, GRADIENTS, SHADOWS } from '@/constants/theme';

export type Tab = 'home' | 'appointments' | 'find-doctor' | 'records' | 'profile';

interface Props {
  active: Tab;
  onTab: (tab: Tab) => void;
}

interface NavItemProps {
  icon: string;
  tab: Tab;
  active: boolean;
  onPress: () => void;
}

function NavItem({ icon, active, onPress }: NavItemProps) {
  return (
    <Pressable style={styles.navItem} onPress={onPress}>
      {active ? (
        <View style={styles.activeCircle}>
          <Feather name={icon as any} size={22} color="#fff" />
        </View>
      ) : (
        <Feather name={icon as any} size={22} color={COLORS.textMuted} />
      )}
    </Pressable>
  );
}

export default function FloatingNav({ active, onTab }: Props) {
  return (
    <View style={[styles.nav, SHADOWS.nav]}>
      <NavItem icon="home"      tab="home"         active={active === 'home'}         onPress={() => onTab('home')} />
      <NavItem icon="calendar"  tab="appointments" active={active === 'appointments'} onPress={() => onTab('appointments')} />

      <Pressable style={styles.plusWrap} onPress={() => onTab('find-doctor')}>
        <LinearGradient colors={GRADIENTS.primary} style={styles.plusBtn}>
          <Feather name="plus" size={28} color="#fff" />
        </LinearGradient>
      </Pressable>

      <NavItem icon="file-text" tab="records"  active={active === 'records'}  onPress={() => onTab('records')} />
      <NavItem icon="user"      tab="profile"  active={active === 'profile'}  onPress={() => onTab('profile')} />
    </View>
  );
}

const styles = StyleSheet.create({
  nav: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(255,255,255,0.92)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  navItem: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.blue,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plusWrap: {
    top: -20,
  },
  plusBtn: {
    width: 58,
    height: 58,
    borderRadius: 29,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
