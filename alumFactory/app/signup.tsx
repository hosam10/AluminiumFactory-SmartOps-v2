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

  const handleSignup = async () => {
    if (!name.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      Alert.alert(t('measurements.alertError'), t('signup.errorFill'));
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert(t('measurements.alertError'), t('signup.errorPasswordMatch'));
      return;
    }
    if (password.length < 6) {
      Alert.alert(t('measurements.alertError'), t('signup.errorPasswordLength'));
      return;
    }
    setIsLoading(true);
    const result = await signup(name.trim(), email.trim(), password, factoryName.trim() || undefined);
    setIsLoading(false);
    if (result.success) {
      Alert.alert(t('measurements.alertSuccess'), t('signup.success'), [
        { text: t('signup.ok'), onPress: () => router.replace('/(tabs)/dashboard') },
      ]);
    } else {
      Alert.alert(t('measurements.alertError'), result.message || t('signup.errorGeneric'));
    }
  };

  const borderColor = (colors as { border?: string }).border ?? colors.icon + '50';
  const cardBg = (colors as { backgroundElevated?: string }).backgroundElevated ?? colors.background;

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
          <View style={styles.content}>
            {/* Back */}
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
              <IconSymbol name="chevron.left" size={28} color={colors.text} />
            </TouchableOpacity>

            {/* Header */}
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

            {/* Form card */}
            <View style={[styles.card, { backgroundColor: cardBg, borderColor }]}>
              <View style={styles.inputGroup}>
                <ThemedText style={[styles.label, { color: colors.text }]}>{t('signup.fullName')}</ThemedText>
                <View style={[styles.inputRow, { borderColor }]}>
                  <IconSymbol name="person" size={24} color={colors.icon} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder={t('signup.enterName')}
                    placeholderTextColor={colors.icon}
                    value={name}
                    onChangeText={setName}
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
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <ThemedText style={[styles.label, { color: colors.text }]}>{language === 'he' ? 'סיסמה' : 'Password'}</ThemedText>
                <View style={[styles.inputRow, { borderColor }]}>
                  <IconSymbol name="lock" size={24} color={colors.icon} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, styles.passwordInput, { color: colors.text }]}
                    placeholder={language === 'he' ? 'הזן סיסמה' : 'Enter your password'}
                    placeholderTextColor={colors.icon}
                    value={password}
                    onChangeText={setPassword}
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
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                    autoComplete="password-new"
                  />
                  <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.eyeBtn} hitSlop={12}>
                    <IconSymbol name={showConfirmPassword ? 'eye.slash' : 'eye'} size={24} color={colors.icon} />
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
