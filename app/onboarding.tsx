/**
 * ONBOARDING - PERSONALIZE FEED
 * Ultra-Premium "Intelligence Terminal" Style.
 * Matches screenshot reference.
 */

import { Colors, Spacing, Type } from '@/constants/DesignSystem';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';


export default function Onboarding() {
  const router = useRouter();
  const { user, refreshOnboardingStatus } = useAuth();
  const [selected, setSelected] = useState<string[]>(['tech', 'finance']); // Pre-select to match screenshot
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<{ id: string; label: string; image: string }[]>([]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('Articles')
        .select('Category, "Image URL"') 
        .not('Category', 'is', null)
        .order('Category');

      if (error) throw error;

      if (data) {
        const categoryMap = new Map<string, string>();
        
        data.forEach(item => {
          if (item.Category && !categoryMap.has(item.Category)) {
             if (item['Image URL']) {
                categoryMap.set(item.Category, item['Image URL']);
             }
          }
        });

        const fetchedCats = Array.from(categoryMap.entries()).map(([cat, img]) => ({
            id: cat.toLowerCase().replace(/ /g, '_'),
            label: cat,
            image: img || 'https://images.unsplash.com/photo-1557683311-eac922347aa1'
        }));

        setCategories(fetchedCats);
      }
    } catch (e) {
      console.error('Error fetching categories:', e);
    }
  };

  const toggleInterest = (id: string) => {
    const normalizedId = id.toLowerCase().replace(/ /g, '_');
    console.log('Toggling:', normalizedId, 'Current selected:', selected);
    
    if (selected.includes(normalizedId)) {
      setSelected(prev => prev.filter((i) => i !== normalizedId));
    } else {
      setSelected(prev => [...prev, normalizedId]);
    }
  };

  const isSelected = (id: string) => {
    const normalizedId = id.toLowerCase().replace(/ /g, '_');
    return selected.includes(normalizedId);
  };

  const handleFinish = async () => {
    if (!user) return;
    if (selected.length < 3) return;
    
    setLoading(true);

    const interestsData = selected.map(cat => ({ 
        user_id: user.id, 
        category: cat 
    }));

    console.log('Saving interests for user:', user.id);
    const del = await supabase.from('user_interests').delete().eq('user_id', user.id);
    console.log('Delete result:', del);

    const ins = await supabase.from('user_interests').insert(interestsData);
    console.log('Insert result:', ins);

    if (ins.error) {
      console.log('INSERT ERROR:', ins.error);
      alert(`Database Error: ${ins.error.message}. Did you run the setup_schema.sql?`);
      setLoading(false);
      return; 
    }
    
    await refreshOnboardingStatus();
    console.log('✅ Onboarding completed, redirecting to home...');
    router.replace('/(tabs)/home');
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.replace('/')} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Personalize Your Feed</Text>
        <TouchableOpacity onPress={async () => {
             const { data, error } = await supabase.from('user_interests').select('*').limit(1);
             alert(`DB Test:\nData: ${JSON.stringify(data)}\nError: ${JSON.stringify(error)}`);
        }}>
           <Ionicons name="bug" size={24} color="red" />
        </TouchableOpacity>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressLabels}>
          <Text style={styles.progressText}>ONBOARDING PROGRESS</Text>
          <Text style={styles.stepText}>Step 0 of 1</Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.bar, { width: '10%' }]} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Title Section */}
        <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.titleSection}>
          <Text style={styles.mainTitle}>What interests you?</Text>
          <Text style={styles.subtitle}>
            Select a minimum of <Text style={{ color: 'white', fontWeight: '700' }}>3 categories</Text> to curate your premium experience.
          </Text>
        </Animated.View>

        {/* Dynamic Categories Grid */}
        {categories.length > 0 && (
          <Animated.View entering={FadeInDown.delay(300).duration(600)} style={styles.moreSection}>
            <Text style={styles.sectionHeader}>ALL CATEGORIES</Text>
            <View style={styles.gridContainer}>
              {categories.map((item) => {
                const active = isSelected(item.id);
                return (
                  <TouchableOpacity 
                    key={item.id}
                    style={[styles.card, active && styles.cardActive]}
                    onPress={() => toggleInterest(item.id)}
                    activeOpacity={0.9}
                  >
                    <Image source={{ uri: item.image }} style={styles.cardImage} contentFit="cover" />
                    <LinearGradient
                      colors={['transparent', 'rgba(0,0,0,0.9)']}
                      style={styles.cardGradient}
                    />
                    
                    <View style={styles.cardContent}>
                      <Text style={styles.cardLabel}>{item.label}</Text>
                    </View>

                    {active && (
                      <View style={styles.checkIcon}>
                        <Ionicons name="checkmark-circle" size={24} color="white" />
                      </View>
                    )}
                    {active && <View style={styles.activeOverlay} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          </Animated.View>
        )}

      </ScrollView>

      {/* Footer Action */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.continueBtn, selected.length < 3 && styles.continueBtnDisabled]}
          onPress={handleFinish}
          disabled={selected.length < 3 || loading}
        >
          {loading ? (
             <ActivityIndicator color="white" />
          ) : (
             <>
               <Text style={styles.continueText}>Continue</Text>
               <Ionicons name="arrow-forward" size={20} color="white" />
             </>
          )}
        </TouchableOpacity>
        <Text style={styles.countText}>{selected.length} of 3 selected</Text>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background, // Deep charcoal/black
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: Spacing.md,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    ...Type.body,
    fontWeight: '700',
    fontSize: 16,
    color: 'white',
  },
  progressContainer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressText: {
    ...Type.label,
    fontSize: 10,
    color: Colors.text.tertiary,
    letterSpacing: 1,
  },
  stepText: {
    ...Type.label,
    fontSize: 10,
    color: Colors.brand.primary,
    fontWeight: '700',
  },
  track: {
    height: 4,
    backgroundColor: Colors.surface,
    borderRadius: 2,
  },
  bar: {
    height: '100%',
    backgroundColor: Colors.brand.primary,
    borderRadius: 2,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: 140,
  },
  titleSection: {
    marginBottom: Spacing.xl,
  },
  mainTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: 'white',
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.text.secondary,
    lineHeight: 22,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
  },
  card: {
    width: '48%', // Approx half
    aspectRatio: 1.4,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: 'transparent',
    marginBottom: 12, // Gap replacement
  },
  cardActive: {
    borderColor: Colors.brand.primary,
  },
  cardImage: {
    width: '100%',
    height: '100%',
    opacity: 0.6,
  },
  cardGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  activeOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(37, 99, 235, 0.2)', // Blue tint
  },
  cardContent: {
    position: 'absolute',
    bottom: Spacing.md,
    left: Spacing.md,
  },
  cardLabel: {
    color: 'white',
    fontWeight: '700',
    fontSize: 16,
  },
  checkIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  moreSection: {
    marginTop: Spacing.sm,
  },
  sectionHeader: {
    ...Type.label,
    fontSize: 11,
    color: Colors.text.tertiary,
    marginBottom: Spacing.md,
    letterSpacing: 1,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  chipActive: {
    backgroundColor: Colors.brand.primary,
    borderColor: Colors.brand.primary,
  },
  chipText: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '500',
  },
  chipTextActive: {
    color: 'white',
    fontWeight: '700',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.xl,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    backgroundColor: Colors.background, // Match bg
    borderTopWidth: 1,
    borderTopColor: Colors.surface,
  },
  continueBtn: {
    height: 56,
    backgroundColor: Colors.brand.primary,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: Spacing.sm,
  },
  continueBtnDisabled: {
    backgroundColor: Colors.borderLight,
    opacity: 0.5,
  },
  continueText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  countText: {
    color: Colors.text.tertiary,
    fontSize: 12,
    textAlign: 'center',
  },
});
