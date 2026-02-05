import { DarkTheme, ThemeProvider as NavigationThemeProvider } from '@react-navigation/native';
import { Slot, useRouter, useSegments } from 'expo-router';
import { Platform } from 'react-native';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';

import { AuthProvider, useAuth } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';

import WebLandingPage from '@/components/WebLandingPage';
import { PlayfairDisplay_400Regular, PlayfairDisplay_400Regular_Italic, PlayfairDisplay_700Bold, PlayfairDisplay_700Bold_Italic, useFonts } from '@expo-google-fonts/playfair-display';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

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
    // Don't attempt navigation until everything is ready
    if (!fontsLoaded || authLoading) return;
    
    // Only protect protected routes, don't force redirect from public pages
    const inTabs = segments[0] === '(tabs)';
    const inOnboarding = segments[0] === 'onboarding';
    
    // If user is trying to access protected routes without session, redirect to index
    if (!session && (inTabs || inOnboarding)) {
      // Use setTimeout to ensure navigator is mounted
      setTimeout(() => {
        router.replace('/');
      }, 0);
    }
  }, [session, segments, fontsLoaded, authLoading]);

  // Don't show content until ready, but always render Stack to prevent navigation errors
  const isReady = fontsLoaded && !authLoading;

  // Show landing page on web, full app on mobile
  if (Platform.OS === 'web') {
    return <WebLandingPage />;
  }

  return (
    <NavigationThemeProvider value={BlackTheme}>
      <Slot />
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

