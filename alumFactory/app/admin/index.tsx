import React, { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  View,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useRouter } from 'expo-router';
import { authAPI } from '@/utils/api';
import { storage } from '@/utils/storage';

export default function AdminLoginScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);

  const handleLogin = async () => {
    setPageError(null);
    if (!email.trim() || !password.trim()) {
      setPageError('יש להזין אימייל וסיסמה');
      return;
    }
    setIsLoading(true);
    try {
      const response = await authAPI.login(email.trim().toLowerCase(), password);
      if (!response?.success || !response?.data?.user) {
        setPageError('אימייל או סיסמה שגויים.');
        return;
      }
      const role = (response.data.user.role || 'user').toString().toLowerCase();
      if (role !== 'admin') {
        await storage.removeItem('token');
        await storage.removeItem('user');
        const isStaff = role === 'staff';
        setPageError(
          isStaff
            ? 'האימייל והסיסמה נכונים, אך חשבון זה שייך לצוות (Staff). התחברות כאן אינה אפשרית – יש להתחבר דרך דף ההתחברות הרגיל (לא דרך דף המנהל).'
            : 'הפרטים נכונים, אך גישה לדף המנהל שמורה למנהלי מערכת בלבד. אם אתה צוות (Staff), התחבר בדף ההתחברות הרגיל.'
        );
        return;
      }
      // שמירה מפורשת של user ב-storage (authAPI כבר שומר token)
      const user = response.data.user;
      await storage.setItem('user', JSON.stringify({
        id: String(user.id ?? user.user_id ?? ''),
        email: user.email ?? '',
        name: user.name ?? user.full_name ?? '',
        factoryName: user.factoryName ?? user.factory_name ?? undefined,
      }));
      await new Promise((r) => setTimeout(r, 300));
      router.replace('/admin/dashboard');
    } catch (e: any) {
      setPageError(e?.message || 'לא ניתן להתחבר.');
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
          <View style={[styles.content, Platform.OS !== 'web' ? { direction: 'rtl' as const } : undefined]}>
            <View style={styles.header}>
              <View style={[styles.logoWrap, { backgroundColor: colors.tint + '22' }]}>
                <IconSymbol name="person.badge.shield.checkmark.fill" size={72} color={colors.tint} />
              </View>
              <ThemedText type="display" style={[styles.title, { color: colors.text }]}>
                ניהול מערכת
              </ThemedText>
              <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>
                התחברות מנהל
              </ThemedText>
            </View>

            <View
              style={[
                styles.card,
                {
                  backgroundColor: (colors as { backgroundElevated?: string }).backgroundElevated ?? colors.background,
                  borderColor: (colors as { border?: string }).border ?? colors.icon + '30',
                },
              ]}
            >
              <View style={styles.inputGroup}>
                <ThemedText style={[styles.label, { color: colors.text }]}>אימייל</ThemedText>
                <View
                  style={[
                    styles.inputRow,
                    { borderColor: (colors as { border?: string }).border ?? colors.icon + '50' },
                  ]}
                >
                  <IconSymbol name="envelope" size={24} color={colors.icon} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder="הזן אימייל מנהל"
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
                <ThemedText style={[styles.label, { color: colors.text }]}>סיסמה</ThemedText>
                <View
                  style={[
                    styles.inputRow,
                    { borderColor: (colors as { border?: string }).border ?? colors.icon + '50' },
                  ]}
                >
                  <IconSymbol name="lock" size={24} color={colors.icon} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, styles.passwordInput, { color: colors.text }]}
                    placeholder="סיסמה"
                    placeholderTextColor={colors.icon}
                    value={password}
                    onChangeText={(t) => { setPassword(t); setPageError(null); }}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoComplete="password"
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeBtn}
                    hitSlop={12}
                  >
                    <IconSymbol
                      name={showPassword ? 'eye.slash' : 'eye'}
                      size={24}
                      color={colors.icon}
                    />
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
                  {isLoading ? 'מתחבר...' : 'התחבר'}
                </ThemedText>
              </TouchableOpacity>
            </View>

            {pageError ? (
              <View style={[styles.errorBox, { backgroundColor: colors.error + '18', borderColor: colors.error + '50' }]}>
                <IconSymbol name="exclamationmark.triangle.fill" size={24} color={colors.error} />
                <ThemedText style={[styles.errorText, { color: colors.error }]}>{pageError}</ThemedText>
              </View>
            ) : null}

            <TouchableOpacity
              onPress={() => router.replace('/login')}
              style={styles.backLink}
              activeOpacity={0.7}
            >
              <IconSymbol name="arrow.right" size={20} color={colors.tint} />
              <ThemedText style={[styles.backLinkText, { color: colors.tint }]}>
                חזרה להתחברות רגילה
              </ThemedText>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  keyboard: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: Spacing.xl,
    paddingTop: 48,
    paddingBottom: 48,
  },
  content: { maxWidth: 420, width: '100%', alignSelf: 'center' },
  header: { alignItems: 'center', marginBottom: Spacing.xxl },
  logoWrap: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
      },
      android: { elevation: 6 },
    }),
  },
  title: { fontSize: 38, marginBottom: Spacing.sm, textAlign: 'center' },
  subtitle: { fontSize: 22, textAlign: 'center' },
  card: {
    borderWidth: 1,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
      },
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
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
      },
      android: { elevation: 4 },
    }),
  },
  primaryBtnText: { color: '#fff', fontSize: 22, fontWeight: '700' },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: Radius.xl,
    padding: Spacing.base,
    marginBottom: Spacing.lg,
  },
  errorText: { flex: 1, fontSize: 16, textAlign: 'center' },
  backLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  backLinkText: { fontSize: 18, fontWeight: '600' },
});
