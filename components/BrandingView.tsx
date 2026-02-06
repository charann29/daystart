import { Spacing } from '@/constants/DesignSystem';
import { useTheme } from '@/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, ZoomIn } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

export const BrandingView = () => {
  const { theme, isDark } = useTheme();

  return (
    <Animated.View 
      entering={FadeIn.duration(600)}
      exiting={FadeOut.duration(400)}
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <View style={styles.content}>
        {/* Premium Icon with Multiple Glows (Synced with Web) */}
        <Animated.View 
          entering={ZoomIn.delay(200).duration(800)} 
          style={styles.iconWrapper}
        >
          <View style={[styles.iconGlow, styles.iconGlowOuter, { backgroundColor: theme.brand.primary }]} />
          <View style={[styles.iconGlow, styles.iconGlowMid, { backgroundColor: theme.brand.primary }]} />
          <View style={[styles.iconGlowInner, { backgroundColor: theme.brand.primary }]} />
          <View style={[styles.iconCircle, { borderColor: theme.brand.primary, backgroundColor: isDark ? 'rgba(212, 165, 116, 0.1)' : 'rgba(212, 165, 116, 0.2)' }]}>
            <Ionicons name="sunny" size={56} color={theme.brand.primary} />
          </View>
        </Animated.View>

        {/* Premium Typography Branding */}
        <Animated.View 
          entering={FadeIn.delay(500).duration(800)} 
          style={styles.textContainer}
        >
          <Text style={[styles.logoText, { color: theme.brand.primary }]}>dayStart.ai</Text>
          <View style={[styles.accentLine, { backgroundColor: theme.brand.primary }]} />
          <Text style={[styles.tagline, { color: theme.text.secondary }]}>INTELLIGENCE DISTILLED</Text>
        </Animated.View>
      </View>

      {/* Subtle Footer hint */}
      <Animated.View 
        entering={FadeIn.delay(800).duration(1000)} 
        style={styles.footer}
      >
        <Text style={[styles.footerText, { color: theme.text.tertiary }]}>YOUR MORNING BRIEFING</Text>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
  },
  iconWrapper: {
    position: 'relative',
    width: 160,
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  iconGlow: {
    position: 'absolute',
    borderRadius: 9999,
  },
  iconGlowOuter: {
    width: 160,
    height: 160,
    opacity: 0.08,
  },
  iconGlowMid: {
    width: 120,
    height: 120,
    opacity: 0.12,
  },
  iconGlowInner: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    opacity: 0.2,
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    alignItems: 'center',
  },
  logoText: {
    fontSize: 48,
    fontWeight: '700',
    fontStyle: 'italic',
    fontFamily: 'BricolageGrotesque_700Bold',
    letterSpacing: -2,
    textAlign: 'center',
  },
  accentLine: {
    width: 40,
    height: 3,
    borderRadius: 2,
    marginVertical: Spacing.md,
  },
  tagline: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 4,
    textTransform: 'uppercase',
  },
  footer: {
    position: 'absolute',
    bottom: 60,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 10,
    letterSpacing: 2,
    fontWeight: '600',
  },
});
