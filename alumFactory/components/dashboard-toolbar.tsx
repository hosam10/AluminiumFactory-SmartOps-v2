import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useLanguage } from '@/contexts/language-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { usePathname, useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, TouchableOpacity, View, Dimensions } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const isMobile = SCREEN_WIDTH < 768;

interface ToolbarItem {
  labelKey: string;
  route: string;
  icon: 'cube.box.fill' | 'doc.text.fill' | 'person.2.fill' | 'ruler.fill' | 'cube.box' | 'scissors';
}

const toolbarItems: ToolbarItem[] = [
  { labelKey: 'measurements.toolbar.products', route: '/(tabs)/products', icon: 'cube.box.fill' },
  { labelKey: 'measurements.toolbar.orders', route: '/(tabs)/orders', icon: 'doc.text.fill' },
  { labelKey: 'measurements.toolbar.customers', route: '/(tabs)/customers', icon: 'person.2.fill' },
  { labelKey: 'measurements.toolbar.measurements', route: '/(tabs)/measurements', icon: 'ruler.fill' },
  { labelKey: 'nav.materials', route: '/(tabs)/materials', icon: 'cube.box' },
  { labelKey: 'nav.cuttingPlan', route: '/(tabs)/cutting-plan', icon: 'scissors' },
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

  const border = (colors as { border?: string }).border ?? colors.icon + '30';

  return (
    <ThemedView style={[styles.toolbar, { borderBottomColor: border }]}>
      <View style={styles.toolbarContent}>
        <TouchableOpacity
          style={[
            styles.toolbarItem,
            styles.homeButton,
            isDashboardActive && {
              borderBottomWidth: 2,
              borderBottomColor: colors.tint,
              paddingBottom: 6,
              marginBottom: -1,
            },
          ]}
          onPress={() => router.push('/(tabs)/dashboard' as any)}
        >
          <IconSymbol
            name="house.fill"
            size={18}
            color={isDashboardActive ? colors.tint : colors.icon}
          />
          <ThemedText
            style={[
              styles.toolbarItemText,
              isDashboardActive && { color: colors.tint },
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
                isActive && { borderBottomWidth: 2, borderBottomColor: colors.tint, paddingBottom: 6, marginBottom: -1 },
              ]}
              onPress={() => handleNavigation(item.route)}
            >
              <IconSymbol
                name={item.icon}
                size={18}
                color={isActive ? colors.tint : colors.icon}
              />
              <ThemedText
                style={[
                  styles.toolbarItemText,
                  isActive && { color: colors.tint },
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
    paddingHorizontal: isMobile ? Spacing.sm : Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  toolbarContent: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: isMobile ? 6 : Spacing.sm,
    alignItems: 'center',
  },
  toolbarItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: isMobile ? 10 : 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
    minWidth: isMobile ? 0 : 100,
  },
  toolbarItemText: {
    fontSize: isMobile ? 14 : 15,
    fontWeight: '500',
  },
  logoutText: { fontWeight: '500' },
  homeButton: {},
  logoutButton: {
    marginLeft: isMobile ? 0 : 'auto',
    ...(isMobile && { width: '100%', marginTop: Spacing.sm, justifyContent: 'center' }),
  },
});

