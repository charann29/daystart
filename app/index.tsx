import WebLandingPage from '@/components/WebLandingPage';
import { Typography } from '@/constants/DesignSystem';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import React from 'react';
import {
  Dimensions,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

export default function Landing() {
  const router = useRouter();
  const { session } = useAuth();
  const { theme, isDark } = useTheme();

  // Web Specific View
  if (Platform.OS === 'web') {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <WebLandingPage />
      </>
    );
  }
  
  // CRITICAL: Prevent landing page flash for returning users
  // If we have a session, we are about to be redirected by _layout.
  // Rendering null ensures the user only sees the black background/branding overlay.
  if (session) {
    return <View style={{ flex: 1, backgroundColor: theme.background }} />;
  }

  const handlePress = () => {
    router.push(session ? '/home' : '/login');
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <Stack.Screen options={{ headerShown: false }} />

      {/* Dark Modal Background */}
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: theme.background }]} />
      
      <View style={styles.safeArea}>
        
        {/* Top Header */}
        <Animated.View entering={FadeInDown.delay(200).duration(600)} style={styles.header}>
          <Text style={[styles.headerLogo, { color: theme.brand.primary }]}>dayStart.ai</Text>
          <TouchableOpacity 
            style={[styles.signInBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
            onPress={handlePress}
            activeOpacity={0.7}
          >
            <Text style={[styles.signInText, { color: theme.text.primary }]}>Sign In</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Center Content */}
        <View style={styles.content}>
          
          {/* Premium Icon with Multiple Glows (Synced with Web) */}
          <Animated.View entering={FadeInUp.delay(300).duration(800)} style={styles.iconWrapper}>
            <View style={[styles.iconGlow, styles.iconGlowOuter, { backgroundColor: theme.brand.primary }]} />
            <View style={[styles.iconGlow, styles.iconGlowMid, { backgroundColor: theme.brand.primary }]} />
            <View style={[styles.iconGlowInner, { backgroundColor: theme.brand.primary }]} />
            <View style={[styles.iconCircle, { borderColor: theme.brand.primary, backgroundColor: isDark ? 'rgba(212, 165, 116, 0.1)' : 'rgba(212, 165, 116, 0.2)' }]}>
              <Ionicons name="sunny" size={48} color={theme.brand.primary} />
            </View>
          </Animated.View>

          {/* Main Title & Tagline */}
          <Animated.View entering={FadeInUp.delay(500).duration(800)} style={styles.textContainer}>
            <Text style={[styles.mainTitle, { color: theme.text.primary }]}>dayStart.ai</Text>
            <View style={[styles.accentLine, { backgroundColor: theme.brand.primary }]} />
            <Text style={[styles.tagline, { color: theme.text.secondary }]}>
              Your AI-powered morning{'\n'}briefing, <Text style={{ fontStyle: 'italic' }}>distilled.</Text>
            </Text>
          </Animated.View>

          {/* Get Started Button */}
          <Animated.View entering={FadeInUp.delay(700).duration(800)} style={styles.actionContainer}>
            <TouchableOpacity 
              style={[styles.primaryBtn, { backgroundColor: theme.text.primary, shadowColor: theme.text.primary }]}
              onPress={handlePress}
              activeOpacity={0.9}
            >
              <Text style={[styles.primaryBtnText, { color: theme.background }]}>Get Started</Text>
              <Ionicons name="arrow-forward" size={20} color={theme.background} />
            </TouchableOpacity>
          </Animated.View>

        </View>

        {/* Footer */}
        <Animated.View entering={FadeInUp.delay(900).duration(800)} style={styles.footer}>
          <View style={[styles.footerLine, { backgroundColor: theme.brand.primary }]} />
          <Text style={[styles.footerText, { color: theme.text.tertiary }]}>RESERVED FOR THE DISCERNING READER</Text>
        </Animated.View>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLogo: {
    fontSize: 22,
    fontFamily: 'BricolageGrotesque_700Bold',
    letterSpacing: -0.5,
  },
  signInBtn: {
    paddingVertical: 10,
    paddingHorizontal: 22,
    borderRadius: 25,
    borderWidth: 1,
  },
  signInText: {
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  content: {
    alignItems: 'center',
    width: '100%',
  },
  iconWrapper: {
    position: 'relative',
    width: 140,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  iconGlow: {
    position: 'absolute',
    borderRadius: 9999,
  },
  iconGlowOuter: {
    width: 140,
    height: 140,
    opacity: 0.08,
  },
  iconGlowMid: {
    width: 100,
    height: 100,
    opacity: 0.12,
  },
  iconGlowInner: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    opacity: 0.2,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  accentLine: {
    width: 40,
    height: 3,
    borderRadius: 2,
    marginTop: 8,
    marginBottom: 16,
  },
  mainTitle: {
    ...Typography.presets.display,
    fontSize: 54,
    textAlign: 'center',
    marginBottom: 16,
  },
  tagline: {
    fontSize: 20,
    textAlign: 'center',
    lineHeight: 30,
    letterSpacing: 0.3,
  },
  actionContainer: {
    width: '100%',
    alignItems: 'center',
  },
  primaryBtn: {
    height: 64,
    width: width * 0.85,
    borderRadius: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    // Add subtle shadow for depth
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  primaryBtnText: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  footer: {
    alignItems: 'center',
  },
  footerLine: {
    width: 40,
    height: 1,
    opacity: 0.2,
    marginBottom: 20,
  },
  footerText: {
    fontSize: 11,
    letterSpacing: 3,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
});
