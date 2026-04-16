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
import { Button, Input } from '@/shared/ui';
import { Typography } from '@/shared/ui/tokens/typography';
import { Spacing } from '@/shared/ui/tokens/spacing';
import { FadeIn } from '@/shared/ui/animations';

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email'),
    phone: z.string().min(7, 'Please enter a valid phone number'),
    date_of_birth: z.string().min(1, 'Date of birth is required'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirm_password: z.string(),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: "Passwords don't match",
    path: ['confirm_password'],
  });

type RegisterForm = z.infer<typeof registerSchema>;

export default function Register() {
  const { colors } = useTheme();
  const { role } = useLocalSearchParams<{ role: string }>();
  const { registerPatient, isLoading } = useAuth();
  const [apiError, setApiError] = useState<string | null>(null);

  const accentColor = colors.patient;
  const accentLight = colors.primaryLight;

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
  } = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

  // Doctor registration is not available through the app
  if (role === 'doctor') {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={colors.textSecondary} />
        </TouchableOpacity>
        <View style={styles.gateContainer}>
          <Ionicons name="briefcase-outline" size={48} color={colors.doctor} />
          <Text style={[Typography.h2, { color: colors.text, marginTop: Spacing.lg, textAlign: 'center' }]}>
            Doctor Registration
          </Text>
          <Text style={[Typography.body, { color: colors.textSecondary, textAlign: 'center', marginTop: Spacing.sm }]}>
            Doctor accounts are created by Medora administrators. Please contact support to get your account set up.
          </Text>
          <TouchableOpacity style={styles.backLink} onPress={() => router.back()}>
            <Text style={[Typography.label, { color: colors.textLink }]}>
              Back to Login
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const onSubmit = async (data: RegisterForm) => {
    try {
      setApiError(null);
      await registerPatient({
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone,
        date_of_birth: data.date_of_birth,
      });
      router.replace('/(patient)/(tabs)/home');
    } catch (err: any) {
      const message = err?.message ?? 'Registration failed. Please try again.';
      setApiError(message);
      Alert.alert('Registration Failed', message);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={colors.textSecondary} />
          </TouchableOpacity>

          <FadeIn style={styles.header}>
            <View style={[styles.rolePill, { backgroundColor: accentLight }]}>
              <Ionicons name="fitness-outline" size={13} color={accentColor} />
              <Text style={[Typography.caption, { color: accentColor, fontFamily: 'Inter_600SemiBold' }]}>
                Patient Registration
              </Text>
            </View>
            <Text style={[Typography.h1, styles.title, { color: colors.text }]}>
              Create Account
            </Text>
            <Text style={[Typography.body, { color: colors.textSecondary }]}>
              Join Medora today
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

          <View style={styles.form}>
            <FadeIn delay={100}>
              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="Full Name"
                    value={value ?? ''}
                    onChangeText={onChange}
                    autoCapitalize="words"
                    autoComplete="name"
                    error={errors.name?.message}
                    leftIcon={<Ionicons name="person-outline" size={18} color={colors.textTertiary} />}
                  />
                )}
              />
            </FadeIn>

            <FadeIn delay={175}>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="Email Address"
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

            <FadeIn delay={225}>
              <Controller
                control={control}
                name="phone"
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="Phone Number"
                    value={value ?? ''}
                    onChangeText={onChange}
                    keyboardType="phone-pad"
                    autoComplete="tel"
                    error={errors.phone?.message}
                    leftIcon={<Ionicons name="call-outline" size={18} color={colors.textTertiary} />}
                  />
                )}
              />
            </FadeIn>

            <FadeIn delay={275}>
              <Controller
                control={control}
                name="date_of_birth"
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="Date of Birth (YYYY-MM-DD)"
                    value={value ?? ''}
                    onChangeText={onChange}
                    placeholder="1990-01-31"
                    error={errors.date_of_birth?.message}
                    leftIcon={<Ionicons name="calendar-outline" size={18} color={colors.textTertiary} />}
                  />
                )}
              />
            </FadeIn>

            <FadeIn delay={325}>
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="Password"
                    value={value ?? ''}
                    onChangeText={onChange}
                    secureTextEntry
                    autoComplete="new-password"
                    error={errors.password?.message}
                    leftIcon={<Ionicons name="lock-closed-outline" size={18} color={colors.textTertiary} />}
                  />
                )}
              />
            </FadeIn>

            <FadeIn delay={375}>
              <Controller
                control={control}
                name="confirm_password"
                render={({ field: { onChange, value } }) => (
                  <Input
                    label="Confirm Password"
                    value={value ?? ''}
                    onChangeText={onChange}
                    secureTextEntry
                    autoComplete="new-password"
                    error={errors.confirm_password?.message}
                    leftIcon={<Ionicons name="shield-checkmark-outline" size={18} color={colors.textTertiary} />}
                  />
                )}
              />
            </FadeIn>

            <FadeIn delay={450}>
              <Button
                title="Create Account"
                onPress={handleSubmit(onSubmit)}
                variant="primary"
                size="lg"
                fullWidth
                loading={isLoading}
                style={styles.submitBtn}
              />
            </FadeIn>

            <View style={styles.footerRow}>
              <Text style={[Typography.bodySmall, { color: colors.textSecondary }]}>
                Already have an account?{' '}
              </Text>
              <Link href={{ pathname: '/(auth)/login', params: { role } }} asChild>
                <TouchableOpacity>
                  <Text style={[Typography.bodySmall, { color: colors.textLink, fontFamily: 'Inter_600SemiBold' }]}>
                    Sign In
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
  submitBtn: {
    marginTop: Spacing.sm,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: Spacing.sm,
  },
  gateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing['2xl'],
  },
  backLink: {
    marginTop: Spacing.xl,
    padding: Spacing.sm,
  },
});
