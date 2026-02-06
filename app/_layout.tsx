import { DarkTheme, ThemeProvider as NavigationThemeProvider } from '@react-navigation/native';
import { Slot, usePathname, useRouter, useSegments } from 'expo-router';
import { Platform } from 'react-native';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';

import { AuthProvider, useAuth } from '@/context/AuthContext';
import { ThemeProvider, useTheme } from '@/context/ThemeContext';

import { BrandingView } from '@/components/BrandingView';
import WebLandingPage from '@/components/WebLandingPage';
import {
  BricolageGrotesque_400Regular,
  BricolageGrotesque_600SemiBold,
  BricolageGrotesque_700Bold,
  useFonts as useBricolageFonts
} from '@expo-google-fonts/bricolage-grotesque';
import { PlayfairDisplay_400Regular, PlayfairDisplay_400Regular_Italic, PlayfairDisplay_700Bold, PlayfairDisplay_700Bold_Italic, useFonts as usePlayfairFonts } from '@expo-google-fonts/playfair-display';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

SplashScreen.preventAutoHideAsync();

import * as SystemUI from 'expo-system-ui';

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
  const pathname = usePathname();
  const router = useRouter();
  const { theme, isDark } = useTheme();

  const [playfairLoaded] = usePlayfairFonts({
    PlayfairDisplay_400Regular,
    PlayfairDisplay_700Bold,
    PlayfairDisplay_400Regular_Italic,
    PlayfairDisplay_700Bold_Italic,
  });

  const [bricolageLoaded] = useBricolageFonts({
    BricolageGrotesque_400Regular,
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_700Bold,
  });

  const fontsLoaded = playfairLoaded && bricolageLoaded;

  useEffect(() => {
    // Set root view background to prevent white flash
    SystemUI.setBackgroundColorAsync(theme.background);
  }, [theme.background]);

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  // Navigation protection and proactive redirection logic
  useEffect(() => {
    // Don't attempt navigation until everything is ready
    if (!fontsLoaded || authLoading) return;
    
    const inTabs = segments[0] === '(tabs)';
    const inOnboarding = segments[0] === 'onboarding';
    const isIndex = pathname === '/';
    const isLogin = pathname === '/login';
    
    // Proactive Redirection & Protection Logic
    if (!session) {
      // 1. Logged Out: Protect private routes
      if (inTabs || inOnboarding) {
        setTimeout(() => router.replace('/'), 0);
      }
    } else {
      // 2. Logged In: Handle onboarding and landing pages
      if (!hasCompletedOnboarding) {
        // If logged in but onboarding incomplete, only allowed in 'onboarding'
        if (inTabs || isIndex || isLogin) {
          setTimeout(() => router.replace('/onboarding'), 0);
        }
      } else {
        // If logged in and onboarding complete, only allowed in 'tabs' or deep links
        if (isIndex || isLogin || inOnboarding) {
          setTimeout(() => router.replace('/home'), 0);
        }
      }
    }
  }, [session, segments, pathname, fontsLoaded, authLoading, hasCompletedOnboarding]);

  // Create dynamic Navigation Theme
  const navTheme = {
    ...DarkTheme,
    dark: isDark,
    colors: {
      ...DarkTheme.colors,
      primary: theme.brand.primary,
      background: theme.background,
      card: theme.surface,
      text: theme.text.primary,
      border: theme.border,
      notification: theme.brand.secondary,
    },
  };

  // Don't show content until ready
  const isReady = fontsLoaded && !authLoading;

  // Show landing page on web, full app on mobile
  if (Platform.OS === 'web') {
    return <WebLandingPage />;
  }

  return (
    <NavigationThemeProvider value={navTheme}>
      <Slot />
      {authLoading && <BrandingView />}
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
