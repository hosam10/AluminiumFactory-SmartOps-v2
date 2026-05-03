import { ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import 'react-native-reanimated';
import { useEffect, useState } from 'react';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { DataProvider } from '@/contexts/data-context';
import { AuthProvider } from '@/contexts/auth-context';
import { LanguageProvider } from '@/contexts/language-context';
import { ProfileCatalogProvider } from '@/1700/profile-catalog';
import { NotoSans_400Regular, NotoSans_600SemiBold, NotoSans_700Bold } from '@expo-google-fonts/noto-sans';

SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  anchor: '(tabs)',
};

const NAV_FONTS = {
  regular: { fontFamily: 'NotoSans_400Regular', fontWeight: '400' as const },
  medium: { fontFamily: 'NotoSans_400Regular', fontWeight: '500' as const },
  bold: { fontFamily: 'NotoSans_600SemiBold', fontWeight: '600' as const },
  heavy: { fontFamily: 'NotoSans_700Bold', fontWeight: '700' as const },
};

function NavigationTheme() {
  const colorScheme = useColorScheme() ?? 'light';
  const c = Colors[colorScheme];
  const theme = {
    dark: colorScheme === 'dark',
    colors: {
      primary: c.tint,
      background: c.background,
      card: (c as { backgroundElevated?: string }).backgroundElevated ?? c.background,
      text: c.text,
      border: (c as { border?: string }).border ?? c.icon + '40',
      notification: c.tint,
    },
    fonts: NAV_FONTS,
  };
  return (
    <ThemeProvider value={theme}>
      <Stack>
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="signup" options={{ headerShown: false }} />
        <Stack.Screen name="admin" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    NotoSans_400Regular,
    NotoSans_600SemiBold,
    NotoSans_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  // Don't block app if fonts take long or fail (e.g. on some web envs)
  const [showApp, setShowApp] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => {
      setShowApp(true);
      SplashScreen.hideAsync();
    }, 1500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const originalError = console.error;
      console.error = (...args: unknown[]) => {
        const errorMessage = String(args[0] ?? '');
        if (errorMessage.includes('MetaMask') || errorMessage.includes('Failed to connect to MetaMask')) return;
        originalError.apply(console, args);
      };
      return () => { console.error = originalError; };
    }
  }, []);

  const ready = showApp || fontsLoaded || fontError;
  if (!ready) return null;

  return (
    <AuthProvider>
      <DataProvider>
        <ProfileCatalogProvider>
          <LanguageProvider>
            <NavigationTheme />
          </LanguageProvider>
        </ProfileCatalogProvider>
      </DataProvider>
    </AuthProvider>
  );
}
