import React, { useState } from 'react';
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

export default function SignupScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { t, language } = useLanguage();
  const { signup } = useAuth();
  const router = useRouter();
  const [name, setName] = useState('');
  const [factoryName, setFactoryName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);

  const borderColor = (colors as { border?: string }).border ?? colors.icon + '50';
  const cardBg = (colors as { backgroundElevated?: string }).backgroundElevated ?? colors.background;

  const handleSignup = async () => {
    setPageError(null);
    if (!name.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      setPageError(t('signup.errorFill'));
      return;
    }
    if (password !== confirmPassword) {
      setPageError(t('signup.errorPasswordMatch'));
      return;
    }
    if (password.length < 6) {
      setPageError(t('signup.errorPasswordLength'));
      return;
    }
    setIsLoading(true);
    try {
      const result = await signup(
        name.trim(),
        email.trim().toLowerCase(),
        password,
        factoryName.trim() || undefined
      );
      if (result.success) {
        Alert.alert(t('measurements.alertSuccess'), t('signup.success'), [
          { text: t('signup.ok'), onPress: () => router.replace('/(tabs)/dashboard') },
        ]);
      } else {
        setPageError(result.message || t('signup.errorGeneric'));
      }
    } catch {
      setPageError(t('signup.errorGeneric'));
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
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
              <IconSymbol
                name={language === 'he' ? 'chevron.right' : 'chevron.left'}
                size={28}
                color={colors.text}
              />
            </TouchableOpacity>

            <View style={styles.header}>
              <View style={[styles.logoWrap, { backgroundColor: colors.tint + '22' }]}>
                <IconSymbol name="person.badge.plus" size={72} color={colors.tint} />
              </View>
              <ThemedText type="display" style={[styles.title, { color: colors.text }]}>
                {t('signup.createAccount')}
              </ThemedText>
              <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>
                {t('signup.signUpToStart')}
              </ThemedText>
              <ThemedText style={[styles.tagline, { color: colors.textSecondary }]}>
                {language === 'he' ? BRAND.taglineHe : BRAND.taglineEn}
              </ThemedText>
            </View>

            <View
              style={[
                styles.card,
                {
                  backgroundColor: cardBg,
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
                <ThemedText style={[styles.label, { color: colors.text }]}>{t('signup.fullName')}</ThemedText>
                <View style={[styles.inputRow, { borderColor }]}>
                  <IconSymbol name="person" size={24} color={colors.icon} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder={t('signup.enterName')}
                    placeholderTextColor={colors.icon}
                    value={name}
                    onChangeText={(v) => { setName(v); setPageError(null); }}
                    autoCapitalize="words"
                    autoComplete="name"
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <ThemedText style={[styles.label, { color: colors.text }]}>{t('signup.factoryNameOptional')}</ThemedText>
                <View style={[styles.inputRow, { borderColor }]}>
                  <IconSymbol name="building.2" size={24} color={colors.icon} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder={t('signup.enterFactory')}
                    placeholderTextColor={colors.icon}
                    value={factoryName}
                    onChangeText={setFactoryName}
                    autoCapitalize="words"
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <ThemedText style={[styles.label, { color: colors.text }]}>{t('signup.email')}</ThemedText>
                <View style={[styles.inputRow, { borderColor }]}>
                  <IconSymbol name="envelope" size={24} color={colors.icon} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder={t('signup.email')}
                    placeholderTextColor={colors.icon}
                    value={email}
                    onChangeText={(v) => { setEmail(v); setPageError(null); }}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <ThemedText style={[styles.label, { color: colors.text }]}>{t('signup.password')}</ThemedText>
                <View style={[styles.inputRow, { borderColor }]}>
                  <IconSymbol name="lock" size={24} color={colors.icon} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, styles.passwordInput, { color: colors.text }]}
                    placeholder={t('signup.enterPassword')}
                    placeholderTextColor={colors.icon}
                    value={password}
                    onChangeText={(v) => { setPassword(v); setPageError(null); }}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoComplete="password-new"
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn} hitSlop={12}>
                    <IconSymbol name={showPassword ? 'eye.slash' : 'eye'} size={24} color={colors.icon} />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <ThemedText style={[styles.label, { color: colors.text }]}>{t('signup.confirmPassword')}</ThemedText>
                <View style={[styles.inputRow, { borderColor }]}>
                  <IconSymbol name="lock.fill" size={24} color={colors.icon} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, styles.passwordInput, { color: colors.text }]}
                    placeholder={t('signup.confirmPasswordPlaceholder')}
                    placeholderTextColor={colors.icon}
                    value={confirmPassword}
                    onChangeText={(v) => { setConfirmPassword(v); setPageError(null); }}
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                    autoComplete="password-new"
                  />
                  <TouchableOpacity
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={styles.eyeBtn}
                    hitSlop={12}
                  >
                    <IconSymbol
                      name={showConfirmPassword ? 'eye.slash' : 'eye'}
                      size={24}
                      color={colors.icon}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: colors.tint }]}
                onPress={handleSignup}
                disabled={isLoading}
                activeOpacity={0.85}
              >
                <ThemedText style={styles.primaryBtnText}>
                  {isLoading ? t('common.loading') : t('signup.submit')}
                </ThemedText>
              </TouchableOpacity>
            </View>

            {pageError ? (
              <View style={[styles.errorBox, { backgroundColor: colors.error + '18', borderColor: colors.error + '50' }]}>
                <IconSymbol name="exclamationmark.triangle.fill" size={24} color={colors.error} />
                <ThemedText style={[styles.errorText, { color: colors.error }]}>{pageError}</ThemedText>
              </View>
            ) : null}

            <View style={styles.footer}>
              <ThemedText style={[styles.footerText, { color: colors.textSecondary }]}>{t('signup.hasAccount')} </ThemedText>
              <TouchableOpacity onPress={() => router.push('/login')} activeOpacity={0.7}>
                <ThemedText type="bodyStrong" style={{ color: colors.tint, fontSize: 22 }}>{t('signup.signIn')}</ThemedText>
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
  scrollContent: { flexGrow: 1, padding: Spacing.xl, paddingTop: 48, paddingBottom: 48 },
  content: { maxWidth: 420, width: '100%', alignSelf: 'center', position: 'relative' },
  backBtn: { position: 'absolute', left: 0, top: 0, zIndex: 1, padding: Spacing.xs },
  header: { alignItems: 'center', marginBottom: Spacing.xl, marginTop: 36 },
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
    borderWidth: 2,
    borderRadius: Radius.xl + 4,
    padding: Spacing.xl + 4,
    marginBottom: Spacing.lg,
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
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.base,
    marginBottom: Spacing.lg,
  },
  errorText: { flex: 1, fontSize: 18, lineHeight: 26 },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' },
  footerText: { fontSize: 20 },
});
