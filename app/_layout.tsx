import { DarkTheme, ThemeProvider as NavigationThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform, StyleSheet } from 'react-native';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';

import { AuthProvider, useAuth } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';

import { PlayfairDisplay_400Regular, PlayfairDisplay_400Regular_Italic, PlayfairDisplay_700Bold, PlayfairDisplay_700Bold_Italic, useFonts } from '@expo-google-fonts/playfair-display';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

import * as SystemUI from 'expo-system-ui';

// ... imports

// Custom Deep Black Theme
const BlackTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#000000',
    card: '#000000',
    border: '#1a1a1a',
  },
};

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { session, isLoading: authLoading, hasCompletedOnboarding } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  const [fontsLoaded] = useFonts({
    PlayfairDisplay_400Regular,
    PlayfairDisplay_700Bold,
    PlayfairDisplay_400Regular_Italic,
    PlayfairDisplay_700Bold_Italic,
  });

  useEffect(() => {
    // Set root view background to black to prevent white flash
    SystemUI.setBackgroundColorAsync('#000000');
  }, []);

  useEffect(() => {
    if (fontsLoaded && !authLoading) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, authLoading]);

  // Navigation protection logic
  useEffect(() => {
    // Only protect protected routes, don't force redirect from public pages
    const inTabs = segments[0] === '(tabs)';
    const inOnboarding = segments[0] === 'onboarding';
    
    // If user is trying to access protected routes without session, redirect to index
    if (!session && (inTabs || inOnboarding)) {
      router.replace('/');
    }
  }, [session, segments]);

  // Don't render until fonts and auth are ready
  if (!fontsLoaded || authLoading) {
    return null;
  }

  return (
    <NavigationThemeProvider value={BlackTheme}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#000' },
          gestureEnabled: true,
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        {/* Article uses dynamic ID */}
      </Stack>
      <StatusBar style="light" />
    </NavigationThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <RootLayoutNav />
      </ThemeProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  webBackground: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  phoneFrame: {
    width: '100%',
    maxWidth: 440,
    height: '100%',
    maxHeight: 880,
    backgroundColor: '#020617',
    ...Platform.select({
      web: {
        borderRadius: 44,
        overflow: 'hidden',
        borderWidth: 10,
        borderColor: '#1a1a1a',
        boxShadow: '0 60px 120px -30px rgba(0,0,0,0.8), 0 0 20px rgba(255,255,255,0.02)',
      } as any,
    }),
  },
});
