import { Tabs, useRouter } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useLanguage } from '@/contexts/language-context';
import { useAuth } from '@/contexts/auth-context';
import { storage } from '@/utils/storage';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { t } = useLanguage();
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading, reloadUser } = useAuth();

  // When not authenticated: if token exists in storage (e.g. just logged in), sync user from API
  // instead of redirecting; only redirect to login when there is no token.
  React.useEffect(() => {
    if (authLoading || isAuthenticated) return;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    const run = async () => {
      const token = await storage.getItem('token');
      if (token) {
        await reloadUser();
        return;
      }
      timeoutId = setTimeout(() => router.replace('/login'), 400);
    };
    run();
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [authLoading, isAuthenticated, router, reloadUser]);

  if (authLoading || !isAuthenticated) {
    return null;
  }

  /** סרגל טאבים תחתון מוסתר – ניווט מלוח הבקרה ומסכי המודולים */
  const hiddenTabBar = Platform.select({
    web: {
      display: 'none' as const,
      height: 0,
      minHeight: 0,
      overflow: 'hidden' as const,
    },
    default: {
      height: 0,
      minHeight: 0,
      borderTopWidth: 0,
      elevation: 0,
      overflow: 'hidden' as const,
    },
  });

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.tint,
        tabBarInactiveTintColor: colors.tabIconDefault,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarShowLabel: false,
        tabBarStyle: hiddenTabBar,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          href: null, // Hide from tab bar
        }}
      />
      <Tabs.Screen
        name="dashboard"
        options={{
          title: t('nav.dashboard'),
          tabBarIcon: ({ color }) => <IconSymbol size={24} name="house.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="products"
        options={{
          title: t('nav.products'),
          tabBarIcon: ({ color }) => <IconSymbol size={24} name="cube.box.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: t('nav.orders'),
          tabBarIcon: ({ color }) => <IconSymbol size={24} name="doc.text.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="customers"
        options={{
          title: t('nav.customers'),
          tabBarIcon: ({ color }) => <IconSymbol size={24} name="person.2.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="measurements"
        options={{
          title: t('nav.measurements'),
          tabBarIcon: ({ color }) => <IconSymbol size={24} name="ruler.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          href: null,
          title: t('nav.search'),
          tabBarIcon: ({ color }) => <IconSymbol size={24} name="magnifyingglass" color={color} />,
        }}
      />
      <Tabs.Screen
        name="materials"
        options={{
          title: t('nav.materials'),
          tabBarIcon: ({ color }) => <IconSymbol size={24} name="cube.box.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="cutting-plan"
        options={{
          title: t('nav.cuttingPlan'),
          tabBarIcon: ({ color }) => <IconSymbol size={24} name="ruler.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile-catalog"
        options={{
          href: null, // Hide from tab bar – open via Materials
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          href: null, // Hide from tab bar
        }}
      />
    </Tabs>
  );
}
