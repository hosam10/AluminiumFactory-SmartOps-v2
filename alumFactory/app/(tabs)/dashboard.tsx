import React from 'react';
import { Platform, StyleSheet, ScrollView } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { DashboardToolbar } from '@/components/dashboard-toolbar';
import { LanguageSwitcher } from '@/components/language-switcher';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useData } from '@/contexts/data-context';
import { useAuth } from '@/contexts/auth-context';
import { useLanguage } from '@/contexts/language-context';

export default function DashboardScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { customers, orders, measurements, products } = useData();
  const { user } = useAuth();
  const { t, language } = useLanguage();

  // Get user's name or fallback
  const userName = user?.name || user?.email?.split('@')[0] || (language === 'he' ? 'משתמש' : 'User');
  const factoryName = user?.factoryName;

  // Set RTL for Hebrew
  React.useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.dir = language === 'he' ? 'rtl' : 'ltr';
      document.documentElement.lang = language;
    }
  }, [language]);

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedView style={styles.headerTop}>
          <ThemedText type="title" style={styles.title}>{t('dashboard.title')}</ThemedText>
          <LanguageSwitcher />
        </ThemedView>
        <ThemedText style={styles.subtitle}>
          {language === 'he' ? 'ברוך שובך' : 'Welcome back'}, <ThemedText style={[styles.userName, { color: colors.tint }]}>{userName}</ThemedText>!
        </ThemedText>
        {factoryName && (
          <ThemedText style={styles.factoryName}>
            <IconSymbol name="building.2" size={16} color={colors.icon} /> {factoryName}
          </ThemedText>
        )}
      </ThemedView>

      <DashboardToolbar />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <ThemedView style={styles.statsContainer}>
          <ThemedView style={[styles.statCard, { borderColor: colors.icon + '40' }]}>
            <IconSymbol name="cube.box.fill" size={32} color={colors.tint} />
            <ThemedText type="subtitle" style={styles.statNumber}>{products.length}</ThemedText>
            <ThemedText style={styles.statLabel}>{t('dashboard.products')}</ThemedText>
          </ThemedView>

          <ThemedView style={[styles.statCard, { borderColor: colors.icon + '40' }]}>
            <IconSymbol name="doc.text.fill" size={32} color={colors.tint} />
            <ThemedText type="subtitle" style={styles.statNumber}>{orders.length}</ThemedText>
            <ThemedText style={styles.statLabel}>{t('dashboard.orders')}</ThemedText>
          </ThemedView>

          <ThemedView style={[styles.statCard, { borderColor: colors.icon + '40' }]}>
            <IconSymbol name="person.2.fill" size={32} color={colors.tint} />
            <ThemedText type="subtitle" style={styles.statNumber}>{customers.length}</ThemedText>
            <ThemedText style={styles.statLabel}>{t('dashboard.customers')}</ThemedText>
          </ThemedView>

          <ThemedView style={[styles.statCard, { borderColor: colors.icon + '40' }]}>
            <IconSymbol name="ruler.fill" size={32} color={colors.tint} />
            <ThemedText type="subtitle" style={styles.statNumber}>{measurements.length}</ThemedText>
            <ThemedText style={styles.statLabel}>{t('dashboard.measurements')}</ThemedText>
          </ThemedView>
        </ThemedView>

        <ThemedView style={styles.quickActions}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>Quick Actions</ThemedText>
          <ThemedText style={styles.sectionDescription}>
            Use the toolbar above to navigate to different sections of the application.
          </ThemedText>
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 16,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.7,
  },
  userName: {
    fontWeight: '600',
    fontSize: 16,
  },
  factoryName: {
    fontSize: 14,
    opacity: 0.6,
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 24,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    gap: 8,
  },
  statNumber: {
    fontSize: 28,
  },
  statLabel: {
    fontSize: 14,
    opacity: 0.7,
  },
  quickActions: {
    gap: 8,
  },
  sectionTitle: {
    marginBottom: 4,
  },
  sectionDescription: {
    fontSize: 14,
    opacity: 0.7,
    lineHeight: 20,
  },
});

