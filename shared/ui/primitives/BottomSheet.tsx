import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableWithoutFeedback,
  PanResponder,
  Animated,
  Dimensions,
  StyleSheet,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';
import { IconButton } from '@/shared/ui/primitives/IconButton';

const SCREEN_HEIGHT = Dimensions.get('window').height;

export type BottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  /** Fraction of screen height, e.g. [0.5] or [0.5, 0.9]. First value is used. */
  snapPoints?: number[];
  children: React.ReactNode;
  style?: ViewStyle;
};

export function BottomSheet({
  visible,
  onClose,
  title,
  snapPoints = [0.5],
  children,
  style,
}: BottomSheetProps) {
  const { colors } = useTheme();
  const snapHeight = SCREEN_HEIGHT * (snapPoints[0] ?? 0.5);

  const [mounted, setMounted] = useState(false);
  const translateY = useRef(new Animated.Value(snapHeight)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  const animateOpen = useCallback(() => {
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        tension: 65,
        friction: 11,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [translateY, backdropOpacity]);

  const animateClose = useCallback(
    (cb?: () => void) => {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: snapHeight,
          duration: 280,
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start(() => {
        cb?.();
        setMounted(false);
      });
    },
    [translateY, backdropOpacity, snapHeight]
  );

  useEffect(() => {
    if (visible) {
      translateY.setValue(snapHeight);
      backdropOpacity.setValue(0);
      setMounted(true);
    } else if (mounted) {
      animateClose();
    }
  }, [visible]);

  useEffect(() => {
    if (mounted && visible) {
      animateOpen();
    }
  }, [mounted]);

  const handleClose = useCallback(() => {
    animateClose(onClose);
  }, [animateClose, onClose]);

  // Drag-to-dismiss via PanResponder
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dy > 8 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_, g) => {
        if (g.dy > 0) {
          translateY.setValue(g.dy);
        }
      },
      onPanResponderRelease: (_, g) => {
        if (g.dy > 100 || g.vy > 0.6) {
          Animated.timing(translateY, {
            toValue: snapHeight,
            duration: 200,
            useNativeDriver: true,
          }).start(() => {
            onClose();
            setMounted(false);
          });
        } else {
          Animated.spring(translateY, {
            toValue: 0,
            tension: 80,
            friction: 12,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  if (!mounted) return null;

  return (
    <Modal
      transparent
      visible={mounted}
      animationType="none"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      {/* Backdrop */}
      <TouchableWithoutFeedback onPress={handleClose}>
        <Animated.View
          style={[
            styles.backdrop,
            {
              backgroundColor: colors.overlay,
              opacity: backdropOpacity,
            },
          ]}
        />
      </TouchableWithoutFeedback>

      {/* Sheet */}
      <Animated.View
        style={[
          styles.sheet,
          {
            height: snapHeight,
            backgroundColor: colors.surface,
            transform: [{ translateY }],
            ...(colors.shadowLg as object),
          },
          style,
        ]}
      >
        {/* Drag handle */}
        <View {...panResponder.panHandlers} style={styles.handleArea}>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
        </View>

        {/* Header */}
        {title && (
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <Text style={[Typography.subtitle, { color: colors.text, flex: 1 }]}>
              {title}
            </Text>
            <IconButton
              icon="close"
              onPress={handleClose}
              size="sm"
              variant="ghost"
              color={colors.textSecondary}
            />
          </View>
        )}

        {/* Content */}
        <View style={styles.content}>{children}</View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  handleArea: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 8,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
  },
  content: {
    flex: 1,
  },
});
