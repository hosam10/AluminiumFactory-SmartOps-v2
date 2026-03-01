import React, { useState, useEffect } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, Platform, KeyboardAvoidingView, ScrollView, Alert, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/contexts/auth-context';
import { useLanguage } from '@/contexts/language-context';
import { useRouter } from 'expo-router';
import { BrandCredit } from '@/components/brand-credit';
import { BRAND } from '@/constants/branding';

export default function LoginScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { t, language } = useLanguage();
  const { login, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (isAuthenticated && !authLoading) {
      const timer = setTimeout(() => router.replace('/(tabs)/dashboard'), 100);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, authLoading, router]);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert(t('measurements.alertError'), t('login.errorFillFields'));
      return;
    }
    setIsLoading(true);
    try {
      const success = await login(email.trim().toLowerCase(), password);
      if (success) {
        await new Promise(resolve => setTimeout(resolve, 100));
        try {
          router.replace('/(tabs)/dashboard');
        } catch {
          router.push('/(tabs)/dashboard');
        }
      } else {
        Alert.alert(
          t('measurements.alertError'),
          language === 'he' ? 'אימייל או סיסמה שגויים. נא לבדוק ולנסות שוב.' : 'Invalid email or password. Please check your credentials and try again.'
        );
      }
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : t('login.errorGeneric');
      Alert.alert(t('measurements.alertError'), errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ThemedView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.content, language === 'he' ? { direction: 'rtl' as const } : undefined]}>
            {/* Header */}
            <View style={styles.header}>
              <View style={[styles.logoWrap, { backgroundColor: colors.tint + '22' }]}>
                <IconSymbol name="cube.box.fill" size={72} color={colors.tint} />
              </View>
              <ThemedText type="display" style={[styles.title, { color: colors.text }]}>
                {language === 'he' ? 'התחברות' : 'Welcome Back'}
              </ThemedText>
              <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>
                {language === 'he' ? 'התחבר כדי להמשיך' : 'Sign in to continue'}
              </ThemedText>
              <ThemedText style={[styles.tagline, { color: colors.textSecondary }]}>
                {language === 'he' ? BRAND.taglineHe : BRAND.taglineEn}
              </ThemedText>
            </View>

            {/* Form card */}
            <View style={[styles.card, { backgroundColor: (colors as { backgroundElevated?: string }).backgroundElevated ?? colors.background, borderColor: (colors as { border?: string }).border ?? colors.icon + '30' }]}>
              <View style={styles.inputGroup}>
                <ThemedText style={[styles.label, { color: colors.text }]}>{t('login.email')}</ThemedText>
                <View style={[styles.inputRow, { borderColor: (colors as { border?: string }).border ?? colors.icon + '50' }]}>
                  <IconSymbol name="envelope" size={24} color={colors.icon} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder={language === 'he' ? 'הזן אימייל' : 'Enter your email'}
                    placeholderTextColor={colors.icon}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <ThemedText style={[styles.label, { color: colors.text }]}>{t('login.password')}</ThemedText>
                <View style={[styles.inputRow, { borderColor: (colors as { border?: string }).border ?? colors.icon + '50' }]}>
                  <IconSymbol name="lock" size={24} color={colors.icon} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, styles.passwordInput, { color: colors.text }]}
                    placeholder={t('login.password')}
                    placeholderTextColor={colors.icon}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoComplete="password"
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn} hitSlop={12}>
                    <IconSymbol name={showPassword ? 'eye.slash' : 'eye'} size={24} color={colors.icon} />
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: colors.tint }]}
                onPress={handleLogin}
                disabled={isLoading}
                activeOpacity={0.85}
              >
                <ThemedText style={styles.primaryBtnText}>
                  {isLoading ? (language === 'he' ? 'מתחבר...' : 'Signing in...') : (language === 'he' ? 'התחבר' : 'Sign In')}
                </ThemedText>
              </TouchableOpacity>
            </View>

            {/* Footer link */}
            <View style={styles.footer}>
              <ThemedText style={[styles.footerText, { color: colors.textSecondary }]}>{t('login.noAccount')} </ThemedText>
              <TouchableOpacity onPress={() => router.push('/signup')} activeOpacity={0.7}>
                <ThemedText type="bodyStrong" style={{ color: colors.tint, fontSize: 22 }}>{t('login.signUp')}</ThemedText>
              </TouchableOpacity>
            </View>

            <BrandCredit variant="full" />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  keyboard: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: Spacing.xl, paddingTop: 48, paddingBottom: 48 },
  content: { maxWidth: 420, width: '100%', alignSelf: 'center' },
  header: { alignItems: 'center', marginBottom: Spacing.xxl },
  appName: { marginBottom: Spacing.sm, letterSpacing: 1.2 },
  logoWrap: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12 },
      android: { elevation: 6 },
    }),
  },
  title: { fontSize: 38, marginBottom: Spacing.sm, textAlign: 'center' },
  subtitle: { fontSize: 22, textAlign: 'center' },
  tagline: { fontSize: 15, textAlign: 'center', marginTop: Spacing.xs, opacity: 0.8 },
  card: {
    borderWidth: 1,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 12 },
      android: { elevation: 3 },
    }),
  },
  inputGroup: { marginBottom: Spacing.lg },
  label: { fontSize: 22, fontWeight: '600', marginBottom: Spacing.sm },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.base,
    minHeight: 60,
  },
  inputIcon: { marginRight: Spacing.md },
  input: { flex: 1, fontSize: 20, paddingVertical: Spacing.sm },
  passwordInput: { paddingRight: Spacing.sm },
  eyeBtn: { padding: Spacing.xs },
  primaryBtn: {
    paddingVertical: 18,
    borderRadius: Radius.md,
    alignItems: 'center',
    marginTop: Spacing.sm,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 6 },
      android: { elevation: 4 },
    }),
  },
  primaryBtnText: { color: '#fff', fontSize: 22, fontWeight: '700' },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' },
  footerText: { fontSize: 20 },
});
