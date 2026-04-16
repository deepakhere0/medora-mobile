import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Animated,
  StyleSheet,
  type TextInputProps,
  type ViewStyle,
  type KeyboardTypeOptions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Spacing } from '@/shared/ui/tokens/spacing';
import { Typography } from '@/shared/ui/tokens/typography';

export type InputProps = {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  multiline?: boolean;
  disabled?: boolean;
  maxLength?: number;
  autoCapitalize?: TextInputProps['autoCapitalize'];
  autoComplete?: TextInputProps['autoComplete'];
  returnKeyType?: TextInputProps['returnKeyType'];
  onSubmitEditing?: () => void;
  style?: ViewStyle;
};

const INPUT_HEIGHT = 56;
const LABEL_FLOAT_Y = 6;
const LABEL_REST_Y = 18;
const LABEL_FLOAT_SIZE = 11;
const LABEL_REST_SIZE = 16;

export function Input({
  label,
  placeholder,
  value,
  onChangeText,
  error,
  secureTextEntry = false,
  keyboardType = 'default',
  leftIcon,
  rightIcon,
  multiline = false,
  disabled = false,
  maxLength,
  autoCapitalize,
  autoComplete,
  returnKeyType,
  onSubmitEditing,
  style,
}: InputProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const hasContent = value.length > 0;
  const isFloated = focused || hasContent;

  // Float animation (0 = resting, 1 = floated)
  const floatAnim = useRef(new Animated.Value(isFloated ? 1 : 0)).current;
  // Error slide animation
  const errorAnim = useRef(new Animated.Value(error ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(floatAnim, {
      toValue: isFloated ? 1 : 0,
      duration: 150,
      useNativeDriver: false,
    }).start();
  }, [isFloated]);

  useEffect(() => {
    Animated.timing(errorAnim, {
      toValue: error ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [error]);

  const handleFocus = useCallback(() => setFocused(true), []);
  const handleBlur = useCallback(() => setFocused(false), []);

  const labelTranslateY = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [LABEL_REST_Y, LABEL_FLOAT_Y],
  });

  const labelFontSize = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [LABEL_REST_SIZE, LABEL_FLOAT_SIZE],
  });

  const labelColor = error
    ? colors.error
    : focused
    ? colors.borderFocus
    : colors.textSecondary;

  const borderColor = error
    ? colors.error
    : focused
    ? colors.borderFocus
    : colors.border;

  const errorOpacity = errorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const errorTranslateY = errorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-4, 0],
  });

  const effectiveRightIcon =
    secureTextEntry ? (
      <TouchableOpacity
        onPress={() => setShowPassword((v) => !v)}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Ionicons
          name={showPassword ? 'eye-off-outline' : 'eye-outline'}
          size={20}
          color={colors.textSecondary}
        />
      </TouchableOpacity>
    ) : rightIcon;

  const hasLabel = !!label;

  return (
    <View style={[styles.wrapper, style]}>
      {/* Input container */}
      <View
        style={[
          styles.container,
          multiline && styles.containerMultiline,
          {
            borderColor,
            backgroundColor: disabled ? colors.backgroundSecondary : colors.surface,
          },
          focused && {
            shadowColor: error ? colors.error : colors.borderFocus,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.15,
            shadowRadius: 6,
            elevation: 2,
          },
          disabled && styles.containerDisabled,
        ]}
      >
        {/* Left icon */}
        {leftIcon && (
          <View style={styles.leftIcon}>{leftIcon}</View>
        )}

        {/* Floating label */}
        {hasLabel && (
          <Animated.Text
            style={[
              styles.floatingLabel,
              {
                transform: [{ translateY: labelTranslateY }],
                fontSize: labelFontSize,
                color: labelColor,
                left: leftIcon ? 44 : 16,
              },
            ]}
            numberOfLines={1}
            pointerEvents="none"
          >
            {label}
          </Animated.Text>
        )}

        {/* Text input */}
        <TextInput
          style={[
            styles.input,
            hasLabel && styles.inputWithLabel,
            leftIcon ? styles.inputWithLeft : undefined,
            effectiveRightIcon ? styles.inputWithRight : undefined,
            multiline && styles.inputMultiline,
            { color: colors.text },
            disabled && { color: colors.textSecondary },
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholder={hasLabel && !isFloated ? undefined : placeholder}
          placeholderTextColor={colors.textTertiary}
          secureTextEntry={secureTextEntry && !showPassword}
          keyboardType={keyboardType}
          multiline={multiline}
          editable={!disabled}
          maxLength={maxLength}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          onFocus={handleFocus}
          onBlur={handleBlur}
          textAlignVertical={multiline ? 'top' : 'center'}
          accessibilityLabel={label}
          accessibilityState={{ disabled }}
        />

        {/* Right icon */}
        {effectiveRightIcon && (
          <View style={styles.rightIcon}>{effectiveRightIcon}</View>
        )}
      </View>

      {/* Error + char count row */}
      <View style={styles.bottomRow}>
        {/* Error message */}
        <Animated.View
          style={[
            styles.errorContainer,
            { opacity: errorOpacity, transform: [{ translateY: errorTranslateY }] },
          ]}
        >
          {error ? (
            <View style={styles.errorInner}>
              <Ionicons name="alert-circle-outline" size={13} color={colors.error} />
              <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
            </View>
          ) : null}
        </Animated.View>

        {/* Character count */}
        {maxLength !== undefined && (
          <Text
            style={[
              Typography.caption,
              { color: value.length >= maxLength ? colors.error : colors.textTertiary },
            ]}
          >
            {value.length}/{maxLength}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 12,
    height: INPUT_HEIGHT,
    position: 'relative',
    overflow: 'hidden',
  },
  containerMultiline: {
    height: undefined,
    minHeight: 100,
    alignItems: 'flex-start',
  },
  containerDisabled: {
    opacity: 0.6,
  },
  floatingLabel: {
    position: 'absolute',
    zIndex: 1,
    fontFamily: 'Inter_500Medium',
    letterSpacing: 0,
  },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    height: '100%',
    ...Typography.body,
  },
  inputWithLabel: {
    paddingTop: 16,
  },
  inputWithLeft: {
    paddingLeft: 6,
  },
  inputWithRight: {
    paddingRight: 6,
  },
  inputMultiline: {
    height: undefined,
    minHeight: 100,
    paddingTop: 24,
    paddingBottom: 12,
  },
  leftIcon: {
    paddingLeft: 14,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  rightIcon: {
    paddingRight: 14,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginTop: 4,
    minHeight: 16,
  },
  errorContainer: {
    flex: 1,
  },
  errorInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  errorText: {
    ...Typography.caption,
  },
});
