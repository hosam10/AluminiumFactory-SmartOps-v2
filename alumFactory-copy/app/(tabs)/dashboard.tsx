import React from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { DashboardToolbar } from '@/components/dashboard-toolbar';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useData } from '@/contexts/data-context';

export default function DashboardScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { customers, orders, measurements, products } = useData();

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.title}>Dashboard</ThemedText>
        <ThemedText style={styles.subtitle}>Welcome to AlumFactory Management</ThemedText>
      </ThemedView>

      <DashboardToolbar />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <ThemedView style={styles.statsContainer}>
          <ThemedView style={[styles.statCard, { borderColor: colors.icon + '40' }]}>
            <IconSymbol name="cube.box.fill" size={32} color={colors.tint} />
            <ThemedText type="subtitle" style={styles.statNumber}>{products.length}</ThemedText>
            <ThemedText style={styles.statLabel}>Products</ThemedText>
          </ThemedView>

          <ThemedView style={[styles.statCard, { borderColor: colors.icon + '40' }]}>
            <IconSymbol name="doc.text.fill" size={32} color={colors.tint} />
            <ThemedText type="subtitle" style={styles.statNumber}>{orders.length}</ThemedText>
            <ThemedText style={styles.statLabel}>Orders</ThemedText>
          </ThemedView>

          <ThemedView style={[styles.statCard, { borderColor: colors.icon + '40' }]}>
            <IconSymbol name="person.2.fill" size={32} color={colors.tint} />
            <ThemedText type="subtitle" style={styles.statNumber}>{customers.length}</ThemedText>
            <ThemedText style={styles.statLabel}>Customers</ThemedText>
          </ThemedView>

          <ThemedView style={[styles.statCard, { borderColor: colors.icon + '40' }]}>
            <IconSymbol name="ruler.fill" size={32} color={colors.tint} />
            <ThemedText type="subtitle" style={styles.statNumber}>{measurements.length}</ThemedText>
            <ThemedText style={styles.statLabel}>Measurements</ThemedText>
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
  title: {
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.7,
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

