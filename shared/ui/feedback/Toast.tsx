import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Animated,
  TouchableOpacity,
  StyleSheet,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';

// ─── Types ────────────────────────────────────────────────────────────────────

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export type ToastConfig = {
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
};

type ToastItem = ToastConfig & {
  id: string;
  slideAnim: Animated.Value;
  opacityAnim: Animated.Value;
};

// ─── Module-level ref (callable outside React tree) ──────────────────────────

type ToastController = { show: (config: ToastConfig) => void };
const _ref: { current: ToastController | null } = { current: null };

// ─── Public API ───────────────────────────────────────────────────────────────

export const Toast = {
  show(config: ToastConfig) {
    _ref.current?.show(config);
  },
  success(title: string, message?: string, duration?: number) {
    Toast.show({ type: 'success', title, message, duration });
  },
  error(title: string, message?: string, duration?: number) {
    Toast.show({ type: 'error', title, message, duration });
  },
  warning(title: string, message?: string, duration?: number) {
    Toast.show({ type: 'warning', title, message, duration });
  },
  info(title: string, message?: string, duration?: number) {
    Toast.show({ type: 'info', title, message, duration });
  },
};

// ─── Single toast item ────────────────────────────────────────────────────────

type ToastItemProps = {
  item: ToastItem;
  onDismiss: (id: string) => void;
};

const TOAST_ICONS: Record<ToastType, React.ComponentProps<typeof Ionicons>['name']> = {
  success: 'checkmark-circle',
  error: 'alert-circle',
  warning: 'warning',
  info: 'information-circle',
};

function ToastItemView({ item, onDismiss }: ToastItemProps) {
  const { colors } = useTheme();

  const accentColor = {
    success: colors.success,
    error: colors.error,
    warning: colors.warning,
    info: colors.info,
  }[item.type];

  return (
    <Animated.View
      style={[
        styles.toast,
        {
          backgroundColor: colors.surface,
          transform: [{ translateY: item.slideAnim }],
          opacity: item.opacityAnim,
          ...(colors.shadowLg as object),
        },
      ]}
    >
      {/* Left accent bar */}
      <View style={[styles.accentBar, { backgroundColor: accentColor }]} />

      {/* Icon */}
      <Ionicons name={TOAST_ICONS[item.type]} size={22} color={accentColor} />

      {/* Text */}
      <View style={styles.textBlock}>
        <Text style={[Typography.label, { color: colors.text }]} numberOfLines={1}>
          {item.title}
        </Text>
        {item.message && (
          <Text
            style={[Typography.caption, { color: colors.textSecondary }]}
            numberOfLines={2}
          >
            {item.message}
          </Text>
        )}
      </View>

      {/* Close */}
      <TouchableOpacity
        onPress={() => onDismiss(item.id)}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Ionicons name="close" size={16} color={colors.textTertiary} />
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── Provider — mount once in app/_layout.tsx ─────────────────────────────────

export function ToastProvider() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string, animVal: Animated.Value, opacityVal: Animated.Value) => {
    Animated.parallel([
      Animated.timing(animVal, { toValue: -80, duration: 220, useNativeDriver: true }),
      Animated.timing(opacityVal, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    });
  }, []);

  const handleDismiss = useCallback(
    (id: string) => {
      const item = toasts.find((t) => t.id === id);
      if (item) dismiss(id, item.slideAnim, item.opacityAnim);
    },
    [toasts, dismiss]
  );

  const show = useCallback(
    (config: ToastConfig) => {
      const id = Math.random().toString(36).slice(2, 10);
      const slideAnim = new Animated.Value(-80);
      const opacityAnim = new Animated.Value(0);

      setToasts((prev) => [...prev.slice(-2), { ...config, id, slideAnim, opacityAnim }]);

      // Animate in on next tick
      setTimeout(() => {
        Animated.parallel([
          Animated.spring(slideAnim, {
            toValue: 0,
            tension: 80,
            friction: 10,
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnim, {
            toValue: 1,
            duration: 180,
            useNativeDriver: true,
          }),
        ]).start();

        // Auto dismiss
        const duration = config.duration ?? 3500;
        setTimeout(() => {
          dismiss(id, slideAnim, opacityAnim);
        }, duration);
      }, 10);
    },
    [dismiss]
  );

  // Register controller
  useEffect(() => {
    _ref.current = { show };
    return () => { _ref.current = null; };
  }, [show]);

  if (toasts.length === 0) return null;

  return (
    <View style={styles.container} pointerEvents="box-none">
      {toasts.map((item) => (
        <ToastItemView key={item.id} item={item} onDismiss={handleDismiss} />
      ))}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 56,
    left: 16,
    right: 16,
    zIndex: 9999,
    gap: 8,
    pointerEvents: 'box-none',
  } as ViewStyle,
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingVertical: Spacing.md,
    paddingRight: Spacing.md,
    gap: Spacing.sm,
    overflow: 'hidden',
  },
  accentBar: {
    width: 4,
    alignSelf: 'stretch',
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
  },
  textBlock: {
    flex: 1,
    gap: 2,
  },
});
