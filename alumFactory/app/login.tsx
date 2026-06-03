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
  const { login, logout, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated && !authLoading) {
      const timer = setTimeout(() => router.replace('/(tabs)/dashboard'), 100);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, authLoading, router]);

  const handleLogin = async () => {
    setPageError(null);
    if (!email.trim() || !password.trim()) {
      setPageError(language === 'he' ? 'יש למלא אימייל וסיסמה.' : t('login.errorFillFields'));
      return;
    }
    setIsLoading(true);
    try {
      const result = await login(email.trim().toLowerCase(), password);
      if (result.success) {
        const isAdmin = (result.user?.role || '').toString().toLowerCase() === 'admin';
        const isStaff = (result.user?.role || '').toString().toLowerCase() === 'staff';
        if (isAdmin) {
          await logout();
          setPageError(
            language === 'he'
              ? 'זה חשבון מנהל. התחברות כאן אינה אפשרית – יש להתחבר רק דרך דף המנהל (לחץ "מנהל מערכת? התחבר כאן" בתחתית).'
              : 'This is an admin account. Sign-in here is not allowed. Use the admin page instead ("Admin? Sign in here" at the bottom).'
          );
          return;
        }
        if (isStaff && language === 'he') {
          Alert.alert('התחברת בהצלחה', 'חשבון צוות (Staff).');
        } else if (isStaff) {
          Alert.alert('Signed in', 'Staff account.');
        }
        await new Promise(resolve => setTimeout(resolve, 300));
        try {
          router.replace('/(tabs)/dashboard');
        } catch (navErr) {
          try {
            router.push('/(tabs)/dashboard');
          } catch {
            console.warn('Navigation failed after login:', navErr);
          }
        }
      } else {
        setPageError(
          language === 'he' ? 'אימייל או סיסמה שגויים. נא לבדוק ולנסות שוב.' : 'Invalid email or password. Please check your credentials and try again.'
        );
      }
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : t('login.errorGeneric');
      setPageError(errorMsg);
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
          <View
            style={[
              styles.content,
              language === 'he' && Platform.OS !== 'web' ? { direction: 'rtl' as const } : undefined,
            ]}
          >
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

            {/* Form card – accent border + tinted shadow */}
            <View
              style={[
                styles.card,
                {
                  backgroundColor: (colors as { backgroundElevated?: string }).backgroundElevated ?? colors.background,
                  borderColor: `${colors.tint}4D`,
                  ...Platform.select({
                    ios: {
                      shadowColor: colors.tint,
                      shadowOffset: { width: 0, height: 12 },
                      shadowOpacity: colorScheme === 'dark' ? 0.35 : 0.28,
                      shadowRadius: 28,
                    },
                    android: { elevation: 12 },
                    default: {
                      shadowColor: colors.tint,
                      shadowOffset: { width: 0, height: 8 },
                      shadowOpacity: 0.2,
                      shadowRadius: 20,
                    },
                  }),
                },
              ]}
            >
              <View style={styles.inputGroup}>
                <ThemedText style={[styles.label, { color: colors.text }]}>{t('login.email')}</ThemedText>
                <View style={[styles.inputRow, { borderColor: (colors as { border?: string }).border ?? colors.icon + '50' }]}>
                  <IconSymbol name="envelope" size={28} color={colors.icon} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder={language === 'he' ? 'הזן אימייל' : 'Enter your email'}
                    placeholderTextColor={colors.icon}
                    value={email}
                    onChangeText={(t) => { setEmail(t); setPageError(null); }}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <ThemedText style={[styles.label, { color: colors.text }]}>{t('login.password')}</ThemedText>
                <View style={[styles.inputRow, { borderColor: (colors as { border?: string }).border ?? colors.icon + '50' }]}>
                  <IconSymbol name="lock" size={28} color={colors.icon} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, styles.passwordInput, { color: colors.text }]}
                    placeholder={t('login.password')}
                    placeholderTextColor={colors.icon}
                    value={password}
                    onChangeText={(t) => { setPassword(t); setPageError(null); }}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoComplete="password"
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn} hitSlop={12}>
                    <IconSymbol name={showPassword ? 'eye.slash' : 'eye'} size={28} color={colors.icon} />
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

            {pageError ? (
              <View style={[styles.errorBox, { backgroundColor: colors.error + '18', borderColor: colors.error + '50' }]}>
                <IconSymbol name="exclamationmark.triangle.fill" size={28} color={colors.error} style={styles.errorIcon} />
                <ThemedText style={[styles.errorText, { color: colors.error }]}>{pageError}</ThemedText>
              </View>
            ) : null}

            <View style={styles.signupFooter}>
              <ThemedText style={[styles.signupFooterText, { color: colors.textSecondary }]}>
                {t('login.noAccount')}{' '}
              </ThemedText>
              <TouchableOpacity onPress={() => router.push('/signup')} activeOpacity={0.7}>
                <ThemedText type="bodyStrong" style={{ color: colors.tint, fontSize: 22 }}>
                  {t('login.signUp')}
                </ThemedText>
              </TouchableOpacity>
            </View>

            <TouchableOpacity onPress={() => router.push('/admin')} style={styles.adminLink} activeOpacity={0.7}>
              <IconSymbol name="person.badge.shield.checkmark" size={22} color={colors.textSecondary} />
              <ThemedText style={[styles.adminLinkText, { color: colors.textSecondary }]}>
                {language === 'he' ? 'מנהל מערכת? התחבר כאן' : 'Admin? Sign in here'}
              </ThemedText>
            </TouchableOpacity>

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
  title: { fontSize: 44, marginBottom: Spacing.sm, textAlign: 'center', fontWeight: '700', letterSpacing: -0.5 },
  subtitle: { fontSize: 26, textAlign: 'center', fontWeight: '500' },
  tagline: { fontSize: 18, textAlign: 'center', marginTop: Spacing.sm, opacity: 0.85, lineHeight: 26 },
  card: {
    borderWidth: 2,
    borderRadius: Radius.xl + 4,
    padding: Spacing.xl + 4,
    marginBottom: Spacing.xl,
  },
  inputGroup: { marginBottom: Spacing.lg },
  label: { fontSize: 26, fontWeight: '600', marginBottom: Spacing.sm },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.lg,
    minHeight: 68,
  },
  inputIcon: { marginRight: Spacing.md },
  input: { flex: 1, fontSize: 24, paddingVertical: Spacing.md },
  passwordInput: { paddingRight: Spacing.sm },
  eyeBtn: { padding: Spacing.xs },
  primaryBtn: {
    paddingVertical: 20,
    borderRadius: Radius.lg,
    alignItems: 'center',
    marginTop: Spacing.md,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.22, shadowRadius: 10 },
      android: { elevation: 5 },
    }),
  },
  primaryBtnText: { color: '#fff', fontSize: 26, fontWeight: '700' },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.base,
    marginBottom: Spacing.lg,
  },
  errorIcon: {},
  errorText: { flex: 1, fontSize: 19, textAlign: 'center', lineHeight: 26 },
  signupFooter: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', marginTop: Spacing.lg },
  signupFooterText: { fontSize: 20 },
  adminLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: Spacing.xl },
  adminLinkText: { fontSize: 21 },
});
