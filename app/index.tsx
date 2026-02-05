/**
 * LANDING SCREEN (ULTRA PREMIUM)
 * "Intelligence Terminal" Aesthetic.
 * Matches user screenshot.
 */

import { Colors, Spacing } from '@/constants/DesignSystem';
import { useAuth } from '@/context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useRouter } from 'expo-router';
import React from 'react';
import {
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

export default function Landing() {
  const router = useRouter();
  const { session } = useAuth();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />

      {/* Deep Blue Background */}
      <LinearGradient
        colors={['#020617', '#0f172a', '#020617']}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />
      
      {/* Subtle Grid/Mesh (Optional, using opacity) */}
      <Image 
        source={{ uri: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe' }}
        style={styles.texture}
        contentFit="cover"
      />

      <View style={styles.safeArea}>
        
        {/* Top Header */}
        <Animated.View entering={FadeInDown.delay(200).duration(600)} style={styles.header}>
          <Text style={styles.headerLogo}>dayStart.ai</Text>
          <TouchableOpacity 
            style={styles.signInBtn}
            onPress={() => router.push(session ? '/home' : '/login')}
          >
            <Text style={styles.signInText}>Sign In</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Center Content */}
        <View style={styles.content}>
          
          {/* Sun Icon */}
          <Animated.View entering={FadeInUp.delay(300).duration(800)} style={styles.iconContainer}>
            <LinearGradient
              colors={['#1e293b', '#0f172a']}
              style={styles.iconBg}
            />
            <Ionicons name="sunny" size={40} color={Colors.brand.primary} />
          </Animated.View>

          {/* Main Title */}
          <Animated.View entering={FadeInUp.delay(500).duration(800)}>
            <Text style={styles.mainTitle}>dayStart.ai</Text>
            <Text style={styles.tagline}>
              Your AI-powered morning briefing,{'\n'}distilled.
            </Text>
          </Animated.View>

          {/* Get Started Button */}
          <Animated.View entering={FadeInUp.delay(700).duration(800)} style={styles.actionContainer}>
            <TouchableOpacity 
              style={styles.primaryBtn}
              onPress={() => router.push(session ? '/home' : '/login')}
              activeOpacity={0.9}
            >
              <Text style={styles.primaryBtnText}>Get Started</Text>
              <Ionicons name="arrow-forward" size={20} color="black" />
            </TouchableOpacity>
          </Animated.View>

        </View>

        {/* Footer */}
        <Animated.View entering={FadeInUp.delay(900).duration(800)} style={styles.footer}>
          <Text style={styles.footerText}>RESERVED FOR THE DISCERNING READER</Text>
        </Animated.View>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
  },
  texture: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: 60,
    paddingBottom: 40,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLogo: {
    color: Colors.brand.primary,
    fontSize: 20,
    fontWeight: '700',
    fontStyle: 'italic',
    fontFamily: Platform.OS === 'ios' ? 'PlayfairDisplay_700Bold' : 'serif',
  },
  signInBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  signInText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    alignItems: 'center',
    gap: Spacing.xl,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    shadowColor: Colors.brand.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
  },
  iconBg: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  mainTitle: {
    fontSize: 48,
    fontWeight: '700', 
    color: 'white',
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'PlayfairDisplay_700Bold' : 'serif',
    marginBottom: Spacing.md,
  },
  tagline: {
    fontSize: 18,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 28,
  },
  actionContainer: {
    width: '100%',
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  primaryBtn: {
    height: 56,
    width: '80%',
    backgroundColor: 'white',
    borderRadius: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    shadowColor: 'white',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
  },
  primaryBtnText: {
    color: 'black',
    fontSize: 16,
    fontWeight: '700',
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: 10,
    letterSpacing: 3,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
});
