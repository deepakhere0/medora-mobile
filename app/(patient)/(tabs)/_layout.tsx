import { Tabs } from 'expo-router';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';

function CustomTabBar({ state, descriptors, navigation }: any) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const tabs = [
    { icon: 'home' as const,     iconOutline: 'home-outline' as const,     label: 'Home'          },
    { icon: 'calendar' as const, iconOutline: 'calendar-outline' as const, label: 'Appointments'  },
    { icon: 'document-text' as const, iconOutline: 'document-text-outline' as const, label: 'Records' },
    { icon: 'person' as const,   iconOutline: 'person-outline' as const,   label: 'Account'       },
  ];

  return (
    <View
      style={[
        styles.tabBar,
        {
          backgroundColor: colors.surface,
          borderTopColor: colors.borderLight,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 10,
          height: 62 + (insets.bottom > 0 ? insets.bottom : 10),
        },
      ]}
    >
      {state.routes.map((route: any, index: number) => {
        const isFocused = state.index === index;
        const tab = tabs[index];
        if (!tab) return null;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            style={styles.tabItem}
            accessibilityRole="tab"
            accessibilityState={{ selected: isFocused }}
          >
            {isFocused ? (
              <View style={[styles.activeTab, { backgroundColor: colors.primary }]}>
                <Ionicons name={tab.icon} size={18} color="#FFFFFF" />
                <Text style={styles.activeLabel} numberOfLines={1}>{tab.label}</Text>
              </View>
            ) : (
              <View style={styles.inactiveTab}>
                <Ionicons name={tab.iconOutline} size={22} color={colors.textTertiary} />
                <Text style={[styles.inactiveLabel, { color: colors.textTertiary }]} numberOfLines={1}>
                  {tab.label}
                </Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingTop: 8,
    borderTopWidth: 0.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 25,
  },
  activeLabel: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  inactiveTab: {
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 4,
  },
  inactiveLabel: {
    fontSize: 10,
    fontWeight: '500',
  },
});

export default function PatientTabLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="appointments" />
      <Tabs.Screen name="records" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
