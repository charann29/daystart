/**
 * LANDING SCREEN (ULTRA PREMIUM)
 * "Intelligence Terminal" Aesthetic.
 * Matches user screenshot.
 */

import { Colors } from '@/constants/DesignSystem';
import { useAuth } from '@/context/AuthContext';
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

  const handlePress = () => {
    router.push(session ? '/home' : '/login');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />

      {/* Dark Modal Background */}
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#0A0C10' }]} />
      
      <View style={styles.safeArea}>
        
        {/* Top Header */}
        <Animated.View entering={FadeInDown.delay(200).duration(600)} style={styles.header}>
          <Text style={styles.headerLogo}>dayStart</Text>
          <TouchableOpacity 
            style={styles.signInBtn}
            onPress={handlePress}
            activeOpacity={0.7}
          >
            <Text style={styles.signInText}>Sign In</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Center Content */}
        <View style={styles.content}>
          
          {/* Centered Sun Icon with Glow */}
          <Animated.View entering={FadeInUp.delay(300).duration(800)} style={styles.iconContainer}>
            <View style={styles.iconGlow} />
            <View style={styles.iconInner}>
              <Ionicons name="sunny" size={32} color={Colors.brand.primary} />
            </View>
          </Animated.View>

          {/* Main Title & Tagline */}
          <Animated.View entering={FadeInUp.delay(500).duration(800)} style={styles.textContainer}>
            <Text style={styles.mainTitle}>dayStart.ai</Text>
            <Text style={styles.tagline}>
              Your AI-powered morning{'\n'}briefing, <Text style={{ fontStyle: 'italic' }}>distilled.</Text>
            </Text>
          </Animated.View>

          {/* Get Started Button */}
          <Animated.View entering={FadeInUp.delay(700).duration(800)} style={styles.actionContainer}>
            <TouchableOpacity 
              style={styles.primaryBtn}
              onPress={handlePress}
              activeOpacity={0.9}
            >
              <Text style={styles.primaryBtnText}>Get Started</Text>
              <Ionicons name="arrow-forward" size={20} color="black" />
            </TouchableOpacity>
          </Animated.View>

        </View>

        {/* Footer */}
        <Animated.View entering={FadeInUp.delay(900).duration(800)} style={styles.footer}>
          <View style={styles.footerLine} />
          <Text style={styles.footerText}>RESERVED FOR THE DISCERNING READER</Text>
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
    color: Colors.brand.primary,
    fontSize: 22,
    fontWeight: '700',
    fontStyle: 'italic',
    fontFamily: Platform.OS === 'ios' ? 'PlayfairDisplay_700Bold' : 'serif',
    letterSpacing: -0.5,
  },
  signInBtn: {
    paddingVertical: 10,
    paddingHorizontal: 22,
    backgroundColor: '#1A1D23',
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  signInText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  content: {
    alignItems: 'center',
    width: '100%',
  },
  iconContainer: {
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  iconInner: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: '#111419',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  iconGlow: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(250, 204, 21, 0.03)',
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  mainTitle: {
    fontSize: 54,
    fontFamily: Platform.OS === 'ios' ? 'PlayfairDisplay_700Bold' : 'serif',
    color: 'white',
    textAlign: 'center',
    letterSpacing: -1,
    marginBottom: 16,
  },
  tagline: {
    fontSize: 20,
    color: 'rgba(255,255,255,0.6)',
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
    backgroundColor: 'white',
    borderRadius: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    // Add subtle shadow for depth
    shadowColor: 'white',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  primaryBtnText: {
    color: 'black',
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
    backgroundColor: 'rgba(250, 204, 21, 0.2)',
    marginBottom: 20,
  },
  footerText: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: 11,
    letterSpacing: 3,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
});
