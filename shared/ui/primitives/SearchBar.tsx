import React, { useRef, useCallback, useEffect } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Animated,
  StyleSheet,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Typography } from '@/shared/ui/tokens/typography';

export type SearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onFocus?: () => void;
  onBlur?: () => void;
  onClear?: () => void;
  /** If provided, calls onDebouncedChange after this delay (ms). Default 300. */
  onDebouncedChange?: (text: string) => void;
  debounceMs?: number;
  style?: ViewStyle;
};

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search…',
  onFocus,
  onBlur,
  onClear,
  onDebouncedChange,
  debounceMs = 300,
  style,
}: SearchBarProps) {
  const { colors } = useTheme();
  const inputRef = useRef<TextInput>(null);
  const borderAnim = useRef(new Animated.Value(0)).current;
  const clearAnim = useRef(new Animated.Value(value.length > 0 ? 1 : 0)).current;
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Animate clear button visibility
  useEffect(() => {
    Animated.timing(clearAnim, {
      toValue: value.length > 0 ? 1 : 0,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [value]);

  // Debounced change
  const handleChangeText = useCallback(
    (text: string) => {
      onChangeText(text);
      if (onDebouncedChange) {
        if (debounceTimer.current) clearTimeout(debounceTimer.current);
        debounceTimer.current = setTimeout(() => {
          onDebouncedChange(text);
        }, debounceMs);
      }
    },
    [onChangeText, onDebouncedChange, debounceMs]
  );

  const handleFocus = useCallback(() => {
    Animated.timing(borderAnim, {
      toValue: 1,
      duration: 180,
      useNativeDriver: false,
    }).start();
    onFocus?.();
  }, [borderAnim, onFocus]);

  const handleBlur = useCallback(() => {
    Animated.timing(borderAnim, {
      toValue: 0,
      duration: 180,
      useNativeDriver: false,
    }).start();
    onBlur?.();
  }, [borderAnim, onBlur]);

  const handleClear = useCallback(() => {
    onChangeText('');
    onDebouncedChange?.('');
    onClear?.();
    inputRef.current?.focus();
  }, [onChangeText, onDebouncedChange, onClear]);

  const borderColor = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.backgroundTertiary, colors.borderFocus],
  });

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: colors.backgroundSecondary,
          borderColor,
        },
        style,
      ]}
    >
      {/* Search icon */}
      <Ionicons
        name="search-outline"
        size={18}
        color={colors.textTertiary}
        style={styles.searchIcon}
      />

      {/* Text input */}
      <TextInput
        ref={inputRef}
        style={[Typography.bodySmall, styles.input, { color: colors.text }]}
        value={value}
        onChangeText={handleChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textTertiary}
        onFocus={handleFocus}
        onBlur={handleBlur}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        clearButtonMode="never"
      />

      {/* Clear button */}
      <Animated.View
        style={{
          opacity: clearAnim,
          transform: [
            {
              scale: clearAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.7, 1],
              }),
            },
          ],
        }}
        pointerEvents={value.length > 0 ? 'auto' : 'none'}
      >
        <TouchableOpacity onPress={handleClear} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <View style={[styles.clearBtn, { backgroundColor: colors.textTertiary }]}>
            <Ionicons name="close" size={11} color={colors.background} />
          </View>
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 12,
    gap: 8,
  },
  searchIcon: {
    flexShrink: 0,
  },
  input: {
    flex: 1,
    height: '100%',
  },
  clearBtn: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
