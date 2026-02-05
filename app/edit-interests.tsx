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

export default function EditInterests() {
  const router = useRouter();
  const { user, refreshOnboardingStatus } = useAuth();
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<{ id: string; label: string; image: string }[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    await Promise.all([fetchCategories(), fetchUserInterests()]);
    setLoading(false);
  };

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

  const fetchUserInterests = async () => {
    try {
      if (!user) return;

      const { data, error } = await supabase
        .from('user_interests')
        .select('category')
        .eq('user_id', user.id);

      if (error) throw error;

      if (data) {
        // Normalize the categories to match the format used in toggleInterest
        const interests = data.map(item => item.category.toLowerCase().replace(/ /g, '_'));
        console.log('Fetched interests:', interests);
        setSelected(interests);
      }
    } catch (e) {
      console.error('Error fetching user interests:', e);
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

  const handleSave = async () => {
    if (!user || selected.length < 3) return;

    setSaving(true);

    try {
      const interestsData = selected.map(cat => ({
        user_id: user.id,
        category: cat
      }));

      await supabase.from('user_interests').delete().eq('user_id', user.id);
      const { error } = await supabase.from('user_interests').insert(interestsData);

      if (error) throw error;

      await refreshOnboardingStatus();
      router.back();
    } catch (error) {
      console.error('Error saving interests:', error);
      alert('Failed to save interests. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.brand.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Interests</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Title Section */}
        <View style={styles.titleSection}>
          <Text style={styles.mainTitle}>Personalize your feed</Text>
          <Text style={styles.subtitle}>
            Select at least <Text style={{ color: 'white', fontWeight: '700' }}>3 categories</Text> to customize your news experience.
          </Text>
          <Text style={styles.currentCount}>
            Currently selected: <Text style={{ color: Colors.brand.primary, fontWeight: '700' }}>{selected.length}</Text>
          </Text>
        </View>

        {/* Categories Grid */}
        {categories.length > 0 && (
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
        )}

      </ScrollView>

      {/* Footer Action */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.saveBtn, selected.length < 3 && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={selected.length < 3 || saving}
        >
          {saving ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
              <Text style={styles.saveText}>Save Changes</Text>
              <Ionicons name="checkmark" size={20} color="white" />
            </>
          )}
        </TouchableOpacity>
        <Text style={styles.countText}>{selected.length} of 3+ selected</Text>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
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
    marginBottom: Spacing.md,
  },
  currentCount: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
  },
  card: {
    width: '48%',
    aspectRatio: 1.4,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: 'transparent',
    marginBottom: 12,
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
    backgroundColor: 'rgba(37, 99, 235, 0.2)',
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
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.xl,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.surface,
  },
  saveBtn: {
    height: 56,
    backgroundColor: Colors.brand.primary,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: Spacing.sm,
  },
  saveBtnDisabled: {
    backgroundColor: Colors.borderLight,
    opacity: 0.5,
  },
  saveText: {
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
