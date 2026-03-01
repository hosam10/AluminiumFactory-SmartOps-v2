import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useLanguage } from '@/contexts/language-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { usePathname, useRouter } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet, TouchableOpacity, View, Dimensions } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const isMobile = SCREEN_WIDTH < 768;

interface ToolbarItem {
  labelKey: string;
  route: string;
  icon: 'cube.box.fill' | 'doc.text.fill' | 'person.2.fill' | 'ruler.fill';
}

const toolbarItems: ToolbarItem[] = [
  { labelKey: 'measurements.toolbar.products', route: '/(tabs)/products', icon: 'cube.box.fill' },
  { labelKey: 'measurements.toolbar.orders', route: '/(tabs)/orders', icon: 'doc.text.fill' },
  { labelKey: 'measurements.toolbar.customers', route: '/(tabs)/customers', icon: 'person.2.fill' },
  { labelKey: 'measurements.toolbar.measurements', route: '/(tabs)/measurements', icon: 'ruler.fill' },
];

export function DashboardToolbar() {
  const router = useRouter();
  const pathname = usePathname();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { t } = useLanguage();

  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  const handleNavigation = (route: string) => {
    router.push(route as any);
  };

  const isActiveRoute = (route: string) => {
    const routePath = route.replace('/(tabs)/', '');
    return pathname === route || pathname?.includes(routePath);
  };

  const isDashboardActive = pathname === '/(tabs)/dashboard' || pathname?.includes('/dashboard');

  return (
    <ThemedView style={[styles.toolbar, { borderBottomColor: (colors as { border?: string }).border ?? colors.icon + '40' }]}>
      <View style={styles.toolbarContent}>
        <TouchableOpacity
          style={[
            styles.toolbarItem,
            styles.homeButton,
            isDashboardActive && { backgroundColor: colors.tint + '20' },
          ]}
          onPress={() => router.push('/(tabs)/dashboard' as any)}
        >
          <IconSymbol
            name="house.fill"
            size={20}
            color={isDashboardActive ? colors.tint : colors.icon}
          />
          <ThemedText
            style={[
              styles.toolbarItemText,
              isDashboardActive && { color: colors.tint, fontWeight: '600' },
            ]}
          >
            {t('measurements.toolbar.home')}
          </ThemedText>
        </TouchableOpacity>
        {toolbarItems.map((item) => {
          const isActive = isActiveRoute(item.route);
          return (
            <TouchableOpacity
              key={item.route}
              style={[
                styles.toolbarItem,
                isActive && { backgroundColor: colors.tint + '20' },
              ]}
              onPress={() => handleNavigation(item.route)}
            >
              <IconSymbol
                name={item.icon}
                size={20}
                color={isActive ? colors.tint : colors.icon}
              />
              <ThemedText
                style={[
                  styles.toolbarItemText,
                  isActive && { color: colors.tint, fontWeight: '600' },
                ]}
              >
                {t(item.labelKey)}
              </ThemedText>
            </TouchableOpacity>
          );
        })}
        <TouchableOpacity
          style={[styles.toolbarItem, styles.logoutButton]}
          onPress={handleLogout}
        >
          <IconSymbol name="arrow.right.square" size={20} color={(colors as { error?: string }).error ?? '#d32f2f'} />
          <ThemedText style={[styles.toolbarItemText, { color: (colors as { error?: string }).error ?? '#d32f2f' }]}>{t('measurements.toolbar.logout')}</ThemedText>
        </TouchableOpacity>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  toolbar: {
    paddingHorizontal: isMobile ? Spacing.md : Spacing.lg,
    paddingVertical: isMobile ? Spacing.md : Spacing.base,
    borderBottomWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  toolbarContent: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: isMobile ? Spacing.sm : Spacing.md,
    alignItems: 'center',
  },
  toolbarItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: isMobile ? Spacing.md : Spacing.base,
    paddingVertical: isMobile ? Spacing.sm : 10,
    borderRadius: Radius.md,
    gap: isMobile ? 6 : Spacing.sm,
    minWidth: isMobile ? 90 : 110,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  toolbarItemText: {
    fontSize: isMobile ? 17 : 19,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  homeButton: {},
  logoutButton: {
    marginLeft: isMobile ? 0 : 'auto',
    ...(isMobile && { width: '100%', marginTop: Spacing.sm, justifyContent: 'center' }),
  },
});

