import React from 'react';
import { Platform, StyleSheet, ScrollView, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { DashboardToolbar } from '@/components/dashboard-toolbar';
import { LanguageSwitcher } from '@/components/language-switcher';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Spacing, Radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useData } from '@/contexts/data-context';
import { useAuth } from '@/contexts/auth-context';
import { useLanguage } from '@/contexts/language-context';
import { BrandCredit } from '@/components/brand-credit';

const CARD_MIN = 220;
const ACTION_ICON_SIZE = 52;

const ACTION_ROUTES = {
  products: '/(tabs)/products',
  orders: '/(tabs)/orders',
  customers: '/(tabs)/customers',
  measurements: '/(tabs)/measurements',
} as const;

export default function DashboardScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { customers, orders, measurements, products } = useData();
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const userName = user?.name || user?.email?.split('@')[0] || (language === 'he' ? 'משתמש' : 'User');
  const factoryName = user?.factoryName;
  const borderColor = (colors as { border?: string }).border ?? colors.icon + '40';
  const elevatedBg = (colors as { backgroundElevated?: string }).backgroundElevated ?? colors.background;
  const isDark = colorScheme === 'dark';

  React.useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.dir = language === 'he' ? 'rtl' : 'ltr';
      document.documentElement.lang = language;
    }
  }, [language]);

  const actions = [
    { key: 'products' as const, count: products.length, icon: 'cube.box.fill' as const, label: t('dashboard.products') },
    { key: 'orders' as const, count: orders.length, icon: 'doc.text.fill' as const, label: t('dashboard.orders') },
    { key: 'customers' as const, count: customers.length, icon: 'person.2.fill' as const, label: t('dashboard.customers') },
    { key: 'measurements' as const, count: measurements.length, icon: 'ruler.fill' as const, label: t('dashboard.measurements') },
  ];

  const sectionTitle = language === 'he' ? 'ניווט מהיר' : 'Quick navigation';

  return (
    <ThemedView style={styles.container}>
      {/* Header – professional block with accent */}
      <View style={[styles.headerWrap, { backgroundColor: colors.tint + '0D', borderBottomColor: borderColor }]}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <ThemedText type="display" style={[styles.title, { color: colors.text }]}>
              {t('dashboard.title')}
            </ThemedText>
            <LanguageSwitcher />
          </View>
          <ThemedText style={[styles.welcome, { color: (colors as { textSecondary?: string }).textSecondary ?? colors.text }]}>
            {language === 'he' ? 'ברוך שובך' : 'Welcome back'},{' '}
            <ThemedText type="bodyStrong" style={{ color: colors.tint, fontSize: 26 }}>{userName}</ThemedText>
            !
          </ThemedText>
          {factoryName ? (
            <View style={[styles.factoryRow, { backgroundColor: colors.tint + '18', borderColor: colors.tint + '40' }]}>
              <IconSymbol name="building.2" size={26} color={colors.tint} />
              <ThemedText style={[styles.factoryName, { color: colors.text }]}>
                {factoryName}
              </ThemedText>
            </View>
          ) : null}
        </View>
      </View>

      <DashboardToolbar />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ThemedText type="overline" style={[styles.sectionTitle, { color: (colors as { textSecondary?: string }).textSecondary ?? colors.text }]}>
          {sectionTitle}
        </ThemedText>

        <View style={styles.actionsGrid}>
          {actions.map(({ key, count, icon, label }) => (
            <Pressable
              key={key}
              style={({ pressed }) => [
                styles.actionCard,
                {
                  backgroundColor: elevatedBg,
                  borderColor,
                  opacity: pressed ? 0.94 : 1,
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                  ...Platform.select({
                    ios: {
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 6 },
                      shadowOpacity: isDark ? 0.25 : 0.1,
                      shadowRadius: 16,
                    },
                    android: { elevation: pressed ? 3 : 6 },
                  }),
                },
              ]}
              onPress={() => router.push(ACTION_ROUTES[key] as any)}
            >
              <View style={[styles.actionIconWrap, { backgroundColor: colors.tint + '1A' }]}>
                <IconSymbol name={icon} size={ACTION_ICON_SIZE} color={colors.tint} />
              </View>
              <ThemedText type="subtitle" style={[styles.actionLabel, { color: colors.text }]}>
                {label}
              </ThemedText>
              <ThemedText style={[styles.actionCount, { color: (colors as { textSecondary?: string }).textSecondary ?? colors.text }]}>
                {count} {language === 'he' ? 'פריטים' : 'items'}
              </ThemedText>
              <View style={[styles.actionChevron, { backgroundColor: colors.tint + '28' }]}>
                <IconSymbol name="chevron.left" size={24} color={colors.tint} />
              </View>
            </Pressable>
          ))}
        </View>

        <BrandCredit variant="compact" />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerWrap: {
    paddingTop: 56,
    paddingBottom: Spacing.xxl,
    paddingHorizontal: Spacing.xl,
    borderBottomWidth: 1,
  },
  header: { maxWidth: 840 },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  title: { fontSize: 40, letterSpacing: -0.5 },
  welcome: { fontSize: 26, marginBottom: Spacing.sm, lineHeight: 36 },
  factoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginTop: Spacing.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.base,
    borderRadius: Radius.lg,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  factoryName: { fontSize: 22, fontWeight: '600' },
  scrollView: { flex: 1 },
  scrollContent: {
    padding: Spacing.xl,
    paddingBottom: 48,
    gap: Spacing.xl,
  },
  sectionTitle: {
    fontSize: 20,
    letterSpacing: 0.8,
    marginBottom: Spacing.sm,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xl + 4,
    justifyContent: 'center',
  },
  actionCard: {
    flex: 1,
    minWidth: CARD_MIN,
    maxWidth: 340,
    padding: Spacing.xxl + 8,
    borderRadius: 24,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  actionIconWrap: {
    width: 92,
    height: 92,
    borderRadius: 46,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  actionLabel: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: Spacing.xs,
    textAlign: 'center',
  },
  actionCount: {
    fontSize: 20,
    opacity: 0.9,
    marginBottom: Spacing.md,
  },
  actionChevron: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
