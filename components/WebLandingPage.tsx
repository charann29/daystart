import { Colors, Typography } from '@/constants/DesignSystem';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    useWindowDimensions
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

export default function WebLandingPage() {
  const { width, height } = useWindowDimensions();
  const isSmall = width < 768;
  const isMedium = width >= 768 && width < 1024;

  const handleDownload = () => {
    // Update with real app store links
    alert('App coming soon to iOS and Android!');
  };

  const adaptiveTitleSize = Math.min(isSmall ? 48 : 72, width * (isSmall ? 0.14 : 0.08));

  return (
    <View style={[styles.container, { minHeight: height }]}>
      {/* Animated gradient background */}
      <LinearGradient
        colors={['#000000', '#0A0A0B', '#1a1410']}
        style={StyleSheet.absoluteFillObject}
      />
      
      <ScrollView 
        contentContainerStyle={[styles.content, { paddingVertical: Math.max(60, height * 0.08) }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        <Animated.View 
          entering={FadeInUp.delay(200).duration(800)}
          style={[styles.hero, { gap: isSmall ? 16 : 24 }]}
        >
          {/* Premium Icon with Multiple Glows */}
          <View style={[styles.iconWrapper, isSmall && { width: 120, height: 120 }]}>
            <View style={[styles.iconGlow, styles.iconGlowOuter, isSmall && { width: 120, height: 120 }]} />
            <View style={[styles.iconGlow, styles.iconGlowMid, isSmall && { width: 90, height: 90 }]} />
            <View style={[styles.iconGlowInner, isSmall && { width: 80, height: 80 }]} />
            <View style={[styles.iconCircle, isSmall && { width: 90, height: 90 }]}>
              <Ionicons name="sunny" size={isSmall ? 40 : 56} color={Colors.brand.primary} />
            </View>
          </View>

          {/* Main Branding */}
          <Text style={[styles.mainTitle, { fontSize: adaptiveTitleSize }]}>dayStart.ai</Text>
          <View style={styles.accentLine} />
          <Text style={[styles.tagline, { fontSize: Math.min(isSmall ? 20 : 32, width * 0.06) }]}>
            Your AI-powered morning briefing
          </Text>
          <Text style={[styles.subtagline, { fontSize: Math.min(isSmall ? 14 : 20, width * 0.04) }]}>
            Distilled intelligence for the discerning reader
          </Text>

          {/* CTA Buttons */}
          <View style={styles.ctaContainer}>
            <TouchableOpacity 
              style={styles.primaryBtn}
              onPress={handleDownload}
            >
              <LinearGradient
                colors={[Colors.brand.primary, '#C9954A']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.gradientBtn, isSmall && { paddingVertical: 16, paddingHorizontal: 32 }]}
              >
                <Ionicons name="download-outline" size={isSmall ? 18 : 22} color="#000" />
                <Text style={[styles.primaryBtnText, isSmall && { fontSize: 16 }]}>Get the App</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Features Section */}
        <Animated.View 
          entering={FadeInUp.delay(400).duration(800)}
          style={styles.featuresSection}
        >
          <Text style={styles.sectionLabel}>WHY DAYSTART</Text>
          
          <View style={styles.featuresGrid}>
            <FeatureCard
              icon="sparkles-outline"
              title="AI-Curated"
              description="Machine learning algorithms select only what matters to you"
              delay={500}
              width={width}
            />
            <FeatureCard
              icon="newspaper-outline"
              title="Premium Content"
              description="Curated from the world's most trusted sources"
              delay={600}
              width={width}
            />
            <FeatureCard
              icon="time-outline"
              title="Time-Saving"
              description="Your complete briefing in under 5 minutes"
              delay={700}
              width={width}
            />
            <FeatureCard
              icon="flash-outline"
              title="Real-Time"
              description="Breaking news alerts for critical developments"
              delay={800}
              width={width}
            />
          </View>
        </Animated.View>

        {/* Stats Section */}
        <Animated.View 
          entering={FadeInDown.delay(600).duration(800)}
          style={styles.statsSection}
        >
          <View style={[styles.statsGrid, isSmall && { gap: 32 }]}>
            <StatItem number="10K+" label="Active Readers" />
            <StatItem number="50+" label="News Sources" />
            <StatItem number="5min" label="Daily Digest" isSmall={isSmall} />
          </View>
        </Animated.View>

        {/* Ready Section */}
        <Animated.View 
          entering={FadeInUp.delay(700).duration(800)}
          style={[styles.readySection, isSmall && { padding: 32, gap: 16 }]}
        >
          <LinearGradient
            colors={['rgba(212, 165, 116, 0.08)', 'transparent']}
            style={styles.readyGradient}
          />
          <Text style={[styles.readyTitle, isSmall && { fontSize: 28 }]}>Ready to transform your mornings?</Text>
          <Text style={[styles.readySub, isSmall && { fontSize: 15 }]}>Join thousands of readers who start their day with intelligence.</Text>
          <TouchableOpacity 
            style={[styles.readyBtn, isSmall && { paddingVertical: 14, paddingHorizontal: 28 }]}
            onPress={handleDownload}
          >
            <Text style={[styles.readyBtnText, isSmall && { fontSize: 14 }]}>Start Your Briefing</Text>
            <Ionicons name="rocket-outline" size={isSmall ? 18 : 20} color="#000" />
          </TouchableOpacity>
        </Animated.View>

        {/* Simplified Robust Footer */}
        <Animated.View 
          entering={FadeInUp.delay(900).duration(800)}
          style={[styles.footer, isSmall && styles.footerSmall]}
        >
          <View style={styles.footerGrid}>
            {/* Brand Column */}
            <View style={[styles.footerColumn, isSmall && styles.footerColumnSmall, !isSmall && { flex: 2 }]}>
              <Text style={[styles.footerBrand, isSmall && styles.textCenter]}>dayStart.ai</Text>
              <Text style={[styles.footerDescription, isSmall && styles.textCenter]}>
                The essential morning briefing for the intelligent reader. Curated by AI, refined by excellence.
              </Text>
              <View style={[styles.socialIcons, isSmall && styles.justifyCenter]}>
                <Ionicons name="logo-twitter" size={isSmall ? 22 : 20} color={Colors.text.secondary} />
                <Ionicons name="logo-linkedin" size={isSmall ? 22 : 20} color={Colors.text.secondary} />
                <Ionicons name="logo-instagram" size={isSmall ? 22 : 20} color={Colors.text.secondary} />
              </View>
            </View>

            {/* Link Columns */}
            <View style={[styles.footerLinkColumn, isSmall && styles.footerLinkColumnSmall]}>
              <Text style={[styles.footerTitle, isSmall && styles.textCenter]}>Experience</Text>
              <TouchableOpacity><Text style={[styles.footerLink, isSmall && styles.textCenter]}>Features</Text></TouchableOpacity>
              <TouchableOpacity><Text style={[styles.footerLink, isSmall && styles.textCenter]}>Design</Text></TouchableOpacity>
              <TouchableOpacity><Text style={[styles.footerLink, isSmall && styles.textCenter]}>Briefing</Text></TouchableOpacity>
            </View>

            <View style={[styles.footerLinkColumn, isSmall && styles.footerLinkColumnSmall]}>
              <Text style={[styles.footerTitle, isSmall && styles.textCenter]}>Support</Text>
              <TouchableOpacity><Text style={[styles.footerLink, isSmall && styles.textCenter]}>Privacy Policy</Text></TouchableOpacity>
              <TouchableOpacity><Text style={[styles.footerLink, isSmall && styles.textCenter]}>Terms of Service</Text></TouchableOpacity>
              <TouchableOpacity><Text style={[styles.footerLink, isSmall && styles.textCenter]}>Contact Us</Text></TouchableOpacity>
            </View>

            <View style={[styles.footerLinkColumn, isSmall && styles.footerLinkColumnSmall]}>
              <Text style={[styles.footerTitle, isSmall && styles.textCenter]}>Connect</Text>
              <TouchableOpacity onPress={handleDownload}><Text style={[styles.footerLink, isSmall && styles.textCenter]}>iOS App</Text></TouchableOpacity>
              <TouchableOpacity onPress={handleDownload}><Text style={[styles.footerLink, isSmall && styles.textCenter]}>Android App</Text></TouchableOpacity>
              <TouchableOpacity><Text style={[styles.footerLink, isSmall && styles.textCenter]}>Newsletter</Text></TouchableOpacity>
            </View>
          </View>

          <View style={styles.footerBottom}>
            <View style={styles.divider} />
            <View style={[styles.footerBottomContent, isSmall && styles.footerBottomContentSmall]}>
              <Text style={styles.footerTagline}>
                RESERVED FOR THE DISCERNING READER
              </Text>
              <Text style={[styles.copyright, isSmall && styles.textCenter]}>
                © 2026 dayStart.ai • San Francisco
              </Text>
            </View>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

function FeatureCard({ icon, title, description, delay, width }: any) {
  const isSmall = width < 768;
  const isMedium = width >= 768 && width < 1200;
  
  // Calculate card width based on screen width
  let cardWidth;
  if (isSmall) {
    cardWidth = width - 64; // Single column
  } else if (isMedium) {
    cardWidth = (width - 64 - 24) / 2; // Two columns
  } else {
    cardWidth = Math.min(260, (width - 120) / 4); // Four columns
  }

  return (
    <Animated.View 
      entering={FadeInUp.delay(delay).duration(600)}
      style={[styles.featureCard, { width: cardWidth }]}
    >
      <View style={styles.featureIconContainer}>
        <LinearGradient
          colors={['rgba(212, 165, 116, 0.15)', 'rgba(212, 165, 116, 0.05)']}
          style={styles.featureIconGradient}
        >
          <Ionicons name={icon} size={28} color={Colors.brand.primary} />
        </LinearGradient>
      </View>
      <Text style={styles.featureTitle}>{title}</Text>
      <Text style={styles.featureDesc}>{description}</Text>
    </Animated.View>
  );
}

function StatItem({ number, label, isSmall }: { number: string; label: string; isSmall?: boolean }) {
  return (
    <View style={[styles.statItem, isSmall && { minWidth: 100 }]}>
      <Text style={[styles.statNumber, isSmall && { fontSize: 36 }]}>{number}</Text>
      <Text style={[styles.statLabel, isSmall && { fontSize: 12 }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  textCenter: {
    textAlign: 'center',
  },
  justifyCenter: {
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: '#0A0A0B',
  },
  content: {
    paddingHorizontal: 32,
    alignItems: 'center',
    gap: 120,
    overflow: 'visible',
  },
  
  // Hero Section
  hero: {
    alignItems: 'center',
    maxWidth: 800,
  },
  iconWrapper: {
    position: 'relative',
    width: 160,
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  iconGlow: {
    position: 'absolute',
    borderRadius: 9999,
    backgroundColor: Colors.brand.primary,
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
    backgroundColor: Colors.brand.primary,
    opacity: 0.2,
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(212, 165, 116, 0.1)',
    borderWidth: 2,
    borderColor: 'rgba(212, 165, 116, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.brand.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 24,
  },
  mainTitle: {
    fontFamily: Typography.fonts.primary,
    fontWeight: '700',
    fontStyle: 'italic',
    color: Colors.brand.primary,
    letterSpacing: -2,
    textAlign: 'center',
  },
  accentLine: {
    width: 60,
    height: 3,
    backgroundColor: Colors.brand.primary,
    borderRadius: 2,
    marginTop: 8,
  },
  tagline: {
    fontFamily: Typography.fonts.primary,
    fontWeight: '400',
    color: Colors.text.primary,
    textAlign: 'center',
    letterSpacing: -0.5,
    marginTop: 16,
  },
  subtagline: {
    color: Colors.text.secondary,
    textAlign: 'center',
    fontStyle: 'italic',
    marginTop: 8,
  },
  ctaContainer: {
    marginTop: 32,
    gap: 16,
  },
  primaryBtn: {
    borderRadius: 50,
    overflow: 'hidden',
    shadowColor: Colors.brand.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
  },
  gradientBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 20,
    paddingHorizontal: 48,
  },
  primaryBtnText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
    letterSpacing: 0.5,
  },

  // Features Section
  featuresSection: {
    width: '100%',
    maxWidth: 1200,
    gap: 48,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.brand.primary,
    letterSpacing: 3,
    textAlign: 'center',
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 24,
    justifyContent: 'center',
  },
  featureCard: {
    padding: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(212, 165, 116, 0.15)',
    gap: 16,
  },
  featureIconContainer: {
    width: 72,
    height: 72,
  },
  featureIconGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(212, 165, 116, 0.2)',
  },
  featureTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text.primary,
    letterSpacing: -0.3,
  },
  featureDesc: {
    fontSize: 15,
    color: Colors.text.secondary,
    lineHeight: 22,
  },

  // Stats Section
  statsSection: {
    width: '100%',
    maxWidth: 900,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 48,
    flexWrap: 'wrap',
  },
  statItem: {
    alignItems: 'center',
    gap: 8,
  },
  statNumber: {
    fontSize: 48,
    fontWeight: '700',
    color: Colors.brand.primary,
    fontFamily: Typography.fonts.primary,
  },
  statLabel: {
    fontSize: 14,
    color: Colors.text.secondary,
    letterSpacing: 1,
    textTransform: 'uppercase',
    fontWeight: '600',
  },

  // Ready Section
  readySection: {
    width: '100%',
    maxWidth: 900,
    padding: 60,
    borderRadius: 32,
    backgroundColor: 'rgba(212, 165, 116, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(212, 165, 116, 0.1)',
    alignItems: 'center',
    gap: 24,
    overflow: 'hidden',
  },
  readyGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  readyTitle: {
    fontFamily: Typography.fonts.primary,
    fontSize: 48,
    color: Colors.text.primary,
    textAlign: 'center',
    letterSpacing: -1,
  },
  readySub: {
    fontSize: 18,
    color: Colors.text.secondary,
    textAlign: 'center',
    maxWidth: 500,
  },
  readyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 18,
    paddingHorizontal: 36,
    backgroundColor: Colors.brand.primary,
    borderRadius: 50,
  },
  readyBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
  },

  // Footer
  footer: {
    width: '100%',
    maxWidth: 1200,
    gap: 60,
    paddingBottom: 60,
  },
  footerSmall: {
    paddingHorizontal: 16,
    gap: 40,
  },
  footerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 40,
    justifyContent: 'space-between',
  },
  footerColumn: {
    minWidth: 280,
    gap: 20,
    flex: 1,
  },
  footerColumnSmall: {
    minWidth: '100%',
    alignItems: 'center',
    marginBottom: 20,
  },
  footerLinkColumn: {
    minWidth: 160,
    gap: 16,
    flex: 1,
  },
  footerLinkColumnSmall: {
    minWidth: '100%',
    alignItems: 'center',
  },
  footerBrand: {
    fontFamily: Typography.fonts.primary,
    fontSize: 28,
    fontWeight: '700',
    fontStyle: 'italic',
    color: Colors.brand.primary,
  },
  footerDescription: {
    fontSize: 15,
    color: Colors.text.secondary,
    lineHeight: 24,
  },
  socialIcons: {
    flexDirection: 'row',
    gap: 20,
  },
  footerTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.text.primary,
    letterSpacing: 2,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  footerLink: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  footerBottom: {
    width: '100%',
    gap: 32,
    marginTop: 20,
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: 'rgba(212, 165, 116, 0.1)',
  },
  footerBottomContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 20,
  },
  footerBottomContentSmall: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 12,
  },
  footerTagline: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.text.tertiary,
    letterSpacing: 3,
    textAlign: 'center',
  },
  copyright: {
    fontSize: 13,
    color: Colors.text.secondary,
  },
});
