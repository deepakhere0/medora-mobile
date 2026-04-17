import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
  Alert,
} from 'react-native';
import { Link, router, useLocalSearchParams } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/shared/auth/useAuth';
import { useTheme } from '@/shared/ui/theme/ThemeProvider';
import { Button, Input, Divider } from '@/shared/ui';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';
import { FadeIn } from '@/shared/ui/animations';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function Login() {
  const { colors } = useTheme();
  const { role } = useLocalSearchParams<{ role: string }>();
  const { loginPatient, loginDoctor, isLoading } = useAuth();
  const [apiError, setApiError] = useState<string | null>(null);

  const isDoctor = role === 'doctor';
  const accentColor = isDoctor ? colors.doctor : colors.patient;
  const accentLight = isDoctor ? colors.doctorLight : colors.primaryLight;

  // Error banner animation
  const errorAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(errorAnim, {
      toValue: apiError ? 1 : 0,
      tension: 80,
      friction: 10,
      useNativeDriver: true,
    }).start();
  }, [apiError]);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginForm) => {
    try {
      setApiError(null);
      if (role === 'doctor') {
        await loginDoctor(data);
        router.replace('/(doctor)/(tabs)/dashboard');
      } else {
        await loginPatient(data);
        router.replace('/(patient)/(tabs)/home');
      }
    } catch (err: any) {
      const raw = err?.message ?? err?.detail ?? err;
      const message = typeof raw === 'string' ? raw : JSON.stringify(raw) || 'Login failed. Please try again.';
      setApiError(message);
      Alert.alert('Login Failed', message);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back button */}
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={colors.textSecondary} />
          </TouchableOpacity>

          {/* Header */}
          <FadeIn style={styles.header}>
            {/* Role pill */}
            <View style={[styles.rolePill, { backgroundColor: accentLight }]}>
              <Ionicons
                name={isDoctor ? 'briefcase-outline' : 'fitness-outline'}
                size={13}
                color={accentColor}
              />
              <Text style={[Typography.caption, { color: accentColor, fontFamily: 'Inter_600SemiBold' }]}>
                {isDoctor ? 'Doctor Login' : 'Patient Login'}
              </Text>
            </View>

            <Text style={[Typography.h1, styles.title, { color: colors.text }]}>
              Welcome back
            </Text>
            <Text style={[Typography.body, { color: colors.textSecondary }]}>
              Sign in to continue
            </Text>
          </FadeIn>

          {/* API Error banner */}
          <Animated.View
            style={[
              styles.errorBanner,
              {
                backgroundColor: colors.errorLight,
                borderColor: colors.error,
                opacity: errorAnim,
                transform: [
                  {
                    translateY: errorAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-8, 0],
                    }),
                  },
                ],
              },
              !apiError && styles.errorBannerHidden,
            ]}
          >
            <Ionicons name="alert-circle-outline" size={16} color={colors.error} />
            <Text style={[Typography.bodySmall, { color: colors.error, flex: 1 }]}>
              {apiError}
            </Text>
          </Animated.View>

          {/* Form */}
          <View style={styles.form}>
            <FadeIn delay={150}>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="Email address"
                    value={value ?? ''}
                    onChangeText={onChange}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    error={errors.email?.message}
                    leftIcon={<Ionicons name="mail-outline" size={18} color={colors.textTertiary} />}
                  />
                )}
              />
            </FadeIn>

            <FadeIn delay={250}>
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="Password"
                    value={value ?? ''}
                    onChangeText={onChange}
                    secureTextEntry
                    autoComplete="password"
                    error={errors.password?.message}
                    leftIcon={<Ionicons name="lock-closed-outline" size={18} color={colors.textTertiary} />}
                  />
                )}
              />
            </FadeIn>

            {/* Forgot password */}
            <FadeIn delay={300}>
              <Link href={{ pathname: '/(auth)/forgot-password', params: { role } }} asChild>
                <TouchableOpacity style={styles.forgotBtn}>
                  <Text style={[Typography.label, { color: colors.textLink }]}>
                    Forgot Password?
                  </Text>
                </TouchableOpacity>
              </Link>
            </FadeIn>

            {/* Sign in button */}
            <FadeIn delay={380}>
              <Button
                title="Sign In"
                onPress={handleSubmit(onSubmit)}
                variant="primary"
                size="lg"
                fullWidth
                loading={isLoading}
                style={styles.submitBtn}
              />
            </FadeIn>

            {/* Divider */}
            <Divider text="or" style={styles.divider} />

            {/* Register link */}
            <View style={styles.footerRow}>
              <Text style={[Typography.bodySmall, { color: colors.textSecondary }]}>
                Don't have an account?{' '}
              </Text>
              <Link href={{ pathname: '/(auth)/register', params: { role } }} asChild>
                <TouchableOpacity>
                  <Text style={[Typography.bodySmall, { color: colors.textLink, fontFamily: 'Inter_600SemiBold' }]}>
                    Sign Up
                  </Text>
                </TouchableOpacity>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  scroll: {
    paddingHorizontal: Spacing['2xl'],
    paddingBottom: 48,
    flexGrow: 1,
  },
  backBtn: {
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.sm,
    alignSelf: 'flex-start',
    padding: 4,
  },
  header: {
    paddingTop: Spacing.lg,
    paddingBottom: Spacing['2xl'],
    gap: Spacing.sm,
  },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
    marginBottom: 4,
  },
  title: {
    marginTop: 4,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  errorBannerHidden: {
    height: 0,
    padding: 0,
    marginBottom: 0,
    overflow: 'hidden',
    borderWidth: 0,
  },
  form: {
    gap: Spacing.md,
  },
  forgotBtn: {
    alignSelf: 'flex-end',
    marginTop: -Spacing.xs,
  },
  submitBtn: {
    marginTop: Spacing.sm,
  },
  divider: {
    marginVertical: Spacing.md,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
