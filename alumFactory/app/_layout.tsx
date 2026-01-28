import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { DataProvider } from '@/contexts/data-context';
import { AuthProvider } from '@/contexts/auth-context';
import { LanguageProvider } from '@/contexts/language-context';
import { useEffect } from 'react';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  // Suppress MetaMask errors in console (browser extension issue, not app error)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const originalError = console.error;
      console.error = (...args: any[]) => {
        // Filter out MetaMask connection errors
        const errorMessage = args[0]?.toString() || '';
        if (errorMessage.includes('MetaMask') || errorMessage.includes('Failed to connect to MetaMask')) {
          // Silently ignore MetaMask errors
          return;
        }
        // Log other errors normally
        originalError.apply(console, args);
      };

      // Cleanup on unmount
      return () => {
        console.error = originalError;
      };
    }
  }, []);

  return (
    <AuthProvider>
      <DataProvider>
        <LanguageProvider>
          <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
            <Stack>
              <Stack.Screen name="login" options={{ headerShown: false }} />
              <Stack.Screen name="signup" options={{ headerShown: false }} />
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
            </Stack>
            <StatusBar style="auto" />
          </ThemeProvider>
        </LanguageProvider>
      </DataProvider>
    </AuthProvider>
  );
}
