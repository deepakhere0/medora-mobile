import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  StyleSheet,
  Platform,
} from 'react-native';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';

const TAB_INNER_HEIGHT = 65;

type Route = {
  key: string;
  name: string;
  params?: object;
};

type Descriptor = {
  options: {
    title?: string;
    tabBarIcon?: (props: { focused: boolean; color: string; size: number }) => React.ReactNode;
  };
};

export type PremiumTabBarProps = {
  state: { index: number; routes: Route[] };
  navigation: { emit: (event: { type: string; target: string; canPreventDefault: boolean }) => { defaultPrevented: boolean }; navigate: (name: string, params?: object) => void };
  descriptors: Record<string, Descriptor>;
  activeColor: string;
};

function TabItem({
  route,
  descriptor,
  focused,
  activeColor,
  inactiveColor,
  onPress,
}: {
  route: Route;
  descriptor: Descriptor;
  focused: boolean;
  activeColor: string;
  inactiveColor: string;
  onPress: () => void;
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const dotWidthAnim = useRef(new Animated.Value(focused ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(dotWidthAnim, {
      toValue: focused ? 1 : 0,
      tension: 80,
      friction: 10,
      useNativeDriver: false,
    }).start();
  }, [focused]);

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.88, duration: 80, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, speed: 30, bounciness: 8, useNativeDriver: true }),
    ]).start();
    onPress();
  };

  const label = descriptor.options.title ?? route.name;
  const iconColor = focused ? activeColor : inactiveColor;
  const iconNode = descriptor.options.tabBarIcon?.({ focused, color: iconColor, size: focused ? 26 : 22 });

  const pillWidth = dotWidthAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 24],
  });

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={styles.tabItem}
      activeOpacity={1}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
    >
      <Animated.View style={[styles.tabInner, { transform: [{ scale: scaleAnim }] }]}>
        {/* Active pill indicator at top */}
        <Animated.View
          style={[
            styles.activePill,
            { backgroundColor: activeColor, width: pillWidth },
          ]}
        />
        {/* Icon */}
        <View style={styles.iconWrapper}>{iconNode}</View>
        {/* Label */}
        <Text
          style={[
            Typography.caption,
            styles.tabLabel,
            { color: iconColor, fontFamily: focused ? 'Inter_600SemiBold' : 'Inter_500Medium' },
          ]}
          numberOfLines={1}
        >
          {label}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

export function PremiumTabBar({
  state,
  navigation,
  descriptors,
  activeColor,
}: PremiumTabBarProps) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const totalHeight = TAB_INNER_HEIGHT + insets.bottom;

  return (
    <View
      style={[
        styles.container,
        {
          height: totalHeight,
          paddingBottom: insets.bottom,
          borderTopColor: colors.border,
          borderTopWidth: 0.5,
          backgroundColor: colors.surface,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.05,
          shadowRadius: 4,
          elevation: 5,
        },
      ]}
    >
      {/* iOS blur background */}
      {Platform.OS === 'ios' ? (
        <BlurView
          intensity={85}
          tint={isDark ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
        />
      ) : (
        <View
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.surface }]}
        />
      )}

      {/* Tab items */}
      <View style={styles.row}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const descriptor = descriptors[route.key];

          const handlePress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
              navigation.navigate(route.name, route.params);
            }
          };

          return (
            <TabItem
              key={route.key}
              route={route}
              descriptor={descriptor}
              focused={focused}
              activeColor={activeColor}
              inactiveColor={colors.textTertiary}
              onPress={handlePress}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: TAB_INNER_HEIGHT,
  },
  tabInner: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 8,
    gap: 3,
    minWidth: 60,
  },
  activePill: {
    height: 3,
    borderRadius: 2,
    marginBottom: 4,
  },
  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 24,
  },
  tabLabel: {
    fontSize: 11,
    letterSpacing: 0.1,
  },
});
