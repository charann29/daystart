import { Typography } from '@/constants/DesignSystem';
import { useTheme } from '@/context/ThemeContext';
import { useArticleInteractions } from '@/hooks/useArticleInteractions';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Platform,
  Share as RNShare,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Article {
  id: number;
  Title: string;
  Content: string | null;
  'Image URL': string | null;
  'Company Name': string | null;
  'Article Link': string | null;
  Category: string | null;
  Summary: string | null;
}

export default function ArticleDetailScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const [fontSize, setFontSize] = useState(16);
  const [imageLoading, setImageLoading] = useState(true);
  const [relatedArticles, setRelatedArticles] = useState<Article[]>([]);
  
  // Animation values
  const likeScale = useSharedValue(1);
  const bookmarkScale = useSharedValue(1);

  // Parse article data from params
  const article = {
    id: parseInt(params.id as string),
    Title: params.title as string,
    Summary: params.summary as string,
    Content: params.content as string,
    'Image URL': params.imageUrl as string,
    'Article Link': params.articleLink as string,
    Category: params.category as string,
    'Company Name': params.companyName as string,
  };

  // Parse history IDs (visited articles in this stack)
  const historyIds = params.historyIds 
    ? (params.historyIds as string).split(',').filter(id => id && !isNaN(Number(id))).map(Number) 
    : [];

  const { liked, bookmarked, toggleLike, toggleBookmark } = useArticleInteractions(article.id);

  useEffect(() => {
    fetchRelatedArticles();
  }, [article.id, article.Category]);

  const fetchRelatedArticles = async () => {
    try {
      const rawCat = article.Category;
      const currentCategory = (rawCat && rawCat !== 'null' && rawCat !== 'undefined') ? rawCat : null;
      const excludeIds = [...historyIds, article.id].filter(id => typeof id === 'number' && !isNaN(id));
      const excludeString = `(${excludeIds.join(',')})`;

      let finalArticles: Article[] = [];

      // 1. Try to fetch same category first (if category exists)
      if (currentCategory) {
        let query = supabase
          .from('Articles')
          .select('*')
          .eq('Category', currentCategory)
          .limit(5);

        if (excludeIds.length > 0) {
          query = query.not('id', 'in', excludeString);
        }

        const { data: sameCategoryData } = await query;
        if (sameCategoryData) {
          finalArticles = sameCategoryData;
        }
      }

      // 2. If not enough, fetch fallback articles
      if (finalArticles.length < 5) {
        const needed = 5 - finalArticles.length;
        
        // Fetch more than needed to allow for filtering
        let fallbackQuery = supabase
          .from('Articles')
          .select('*')
          .limit(20);

        // If we have a category, exclude it from fallback (to prioritize diversity)
        // If we DON'T have a category, just fetch anything
        if (currentCategory) {
           fallbackQuery = fallbackQuery.neq('Category', currentCategory);
        }

        if (excludeIds.length > 0) {
          fallbackQuery = fallbackQuery.not('id', 'in', excludeString);
        }

        const { data: fallbackData } = await fallbackQuery;
        
        if (fallbackData) {
           const usedCategories = new Set<string>();
           if (currentCategory) usedCategories.add(currentCategory);
           finalArticles.forEach(a => {
             if (a.Category) usedCategories.add(a.Category);
           });

           const diverseFallback: Article[] = [];
           
           // First pass: try to add unique categories
           for (const item of fallbackData) {
             if (item.Category && !usedCategories.has(item.Category)) {
               diverseFallback.push(item);
               usedCategories.add(item.Category);
             }
             if (diverseFallback.length >= needed) break;
           }

           // Second pass: fill with anything unique by ID
           if (diverseFallback.length < needed) {
             for (const item of fallbackData) {
               // Check if already in finalArticles or diverseFallback
               const isAlreadyIncluded = finalArticles.some(fa => fa.id === item.id) || 
                                         diverseFallback.some(df => df.id === item.id);
               
               if (!isAlreadyIncluded) {
                 diverseFallback.push(item);
               }
               if (diverseFallback.length >= needed) break;
             }
           }
           
           finalArticles = [...finalArticles, ...diverseFallback];
        }
      }

      setRelatedArticles(finalArticles.slice(0, 5));
    } catch (error) {
      console.error('Error fetching related articles:', error);
    }
  };

  const readTime = React.useMemo(() => {
    const text = article.Content || article.Summary || '';
    const words = text.trim().split(/\s+/).length;
    const minutes = Math.ceil(words / 200); // 200 words per minute
    return `${minutes} min read`;
  }, [article.Content, article.Summary]);

  const likeAnimatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: likeScale.value }] }));
  const bookmarkAnimatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: bookmarkScale.value }] }));

  const handleBack = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.back();
  };

  const handleShare = async () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    try {
      await RNShare.share({
        message: article['Article Link'] 
          ? `${article.Title}\n\n${article['Article Link']}`
          : article.Title,
        url: article['Article Link'] || undefined,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleLike = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    likeScale.value = withSequence(withSpring(1.4), withSpring(1));
    toggleLike();
  };

  const handleBookmark = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    bookmarkScale.value = withSequence(withSpring(1.4), withSpring(1));
    toggleBookmark();
  };

  const increaseFontSize = () => {
    if (fontSize < 24) setFontSize(fontSize + 2);
  };

  const decreaseFontSize = () => {
    if (fontSize > 14) setFontSize(fontSize - 2);
  };

  const handleRelatedArticlePress = (relatedArticle: Article) => {
    // Append current ID to history
    const nextHistoryIds = [...historyIds, article.id].join(',');

    router.push({
      pathname: '/article/[id]',
      params: {
        id: relatedArticle.id.toString(),
        title: relatedArticle.Title,
        summary: relatedArticle.Summary || relatedArticle.Content || '',
        content: relatedArticle.Content || relatedArticle.Summary || '',
        imageUrl: relatedArticle['Image URL'] || '',
        articleLink: relatedArticle['Article Link'] || '',
        category: relatedArticle.Category || '',
        companyName: relatedArticle['Company Name'] || '',
        historyIds: nextHistoryIds, // Pass validation history
      },
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <Stack.Screen 
        options={{ 
          headerShown: false,
          contentStyle: { backgroundColor: theme.background },
        }} 
      />

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={{ paddingBottom: 40 }}
        style={styles.scrollView}
      >
          {/* Scrollable Image Section */}
          <View style={[styles.imageContainer, { backgroundColor: theme.surface }]}>
              <Image
                source={{ uri: article['Image URL'] || 'https://images.unsplash.com/photo-1541560052-5e137f229371' }}
                style={styles.headerImage}
                contentFit="cover"
                cachePolicy="memory-disk"
                onLoadEnd={() => setImageLoading(false)}
              />
              
              {imageLoading && (
                <View style={[styles.loadingSkeleton, { backgroundColor: theme.surface }]}>
                  <ActivityIndicator size="large" color={theme.brand.primary} />
                </View>
              )}

              {/* Controls Overlay - Now INSIDE Scrollable Image Container */}
              <View style={[styles.topControls, { top: (Platform.OS === 'ios' ? 50 : 20) + insets.top }]}>
                  <TouchableOpacity style={styles.iconButton} onPress={handleBack}>
                    <BlurView intensity={30} tint="dark" style={styles.glassBackground}>
                        <Ionicons name="arrow-back" size={24} color="white" />
                    </BlurView>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.iconButton} onPress={handleShare}>
                    <BlurView intensity={30} tint="dark" style={styles.glassBackground}>
                        <Ionicons name="share-outline" size={24} color="white" />
                    </BlurView>
                  </TouchableOpacity>
              </View>
          </View>

          {/* Content Section */}
          <View style={[styles.contentContainer, { backgroundColor: theme.background }]}>
              <View style={[styles.contentHeader, { backgroundColor: theme.background }]}>
                  <Text style={[styles.title, { color: theme.text.primary }]}>{article.Title}</Text>
                  
                  <View style={styles.metaRow}>
                      <Text style={[styles.timeText, { color: theme.text.tertiary }]}>{readTime}</Text>
                  </View>

                  <View style={[styles.divider, { backgroundColor: theme.border }]} />

                  <View style={styles.actionBar}>
                      <View style={styles.leftActions}>
                          <TouchableOpacity onPress={handleLike} activeOpacity={0.7} style={styles.actionButton}>
                              <Animated.View style={likeAnimatedStyle}>
                                 <Ionicons name={liked ? "heart" : "heart-outline"} size={26} color={liked ? "#FF3B30" : theme.text.primary} />
                              </Animated.View>
                          </TouchableOpacity>
                          
                          <TouchableOpacity onPress={handleBookmark} activeOpacity={0.7} style={styles.actionButton}>
                              <Animated.View style={bookmarkAnimatedStyle}>
                                 <Ionicons name={bookmarked ? "bookmark" : "bookmark-outline"} size={24} color={bookmarked ? "#FFD700" : theme.text.primary} />
                              </Animated.View>
                          </TouchableOpacity>
                      </View>

                      <View style={styles.rightActions}>
                           <TouchableOpacity onPress={decreaseFontSize} style={styles.fontButton}>
                              <Text style={[styles.fontButtonText, { fontSize: 14, color: theme.text.secondary }]}>A-</Text>
                           </TouchableOpacity>
                           <TouchableOpacity onPress={increaseFontSize} style={styles.fontButton}>
                              <Text style={[styles.fontButtonText, { fontSize: 18, color: theme.text.secondary }]}>A+</Text>
                           </TouchableOpacity>
                      </View>
                  </View>
              </View>

              <Text style={[styles.bodyText, { fontSize, color: theme.text.secondary }]}>
                  {article.Content || article.Summary || "No content available."}
              </Text>

              {/* Related Articles Section */}
              {relatedArticles.length > 0 && (
                <View style={[styles.relatedSection, { borderTopColor: theme.border }]}>
                  <Text style={[styles.relatedHeader, { color: theme.text.primary }]}>Related Articles</Text>
                  
                  {relatedArticles.map((item) => (
                    <TouchableOpacity 
                      key={item.id} 
                      style={styles.relatedCard} 
                      onPress={() => handleRelatedArticlePress(item)}
                      activeOpacity={0.8}
                    >
                      <Image 
                        source={{ uri: item['Image URL'] || 'https://images.unsplash.com/photo-1541560052-5e137f229371' }}
                        style={[styles.relatedImage, { backgroundColor: theme.surface }]}
                        contentFit="cover"
                      />
                      <View style={styles.relatedContent}>
                        <Text style={[styles.relatedTitle, { color: theme.text.primary }]} numberOfLines={2}>{item.Title}</Text>
                        <Text style={[styles.relatedMeta, { color: theme.brand.primary }]}>
                             {item.Category?.toUpperCase() || 'NEWS'}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
          </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  
  // Image Section - Now height is defined but it scrolls
  imageContainer: {
    width: '100%',
    height: 300, // Fixed height within scroll
    position: 'relative',
  },
  headerImage: {
    width: '100%',
    height: '100%',
  },
  loadingSkeleton: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Controls overlay - Absolute within Image Container
  topControls: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 100, // High z-index to stay on top
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
  },
  glassBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },

  // Content Section
  contentContainer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  contentHeader: {
    paddingTop: 24,
    paddingBottom: 0,
  },
  
  // Typography
  title: {
    fontSize: 32, // More impact
    fontWeight: '700',
    fontFamily: Typography.fonts.primary,
    lineHeight: 40,
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  timeText: {
    fontSize: 13,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  divider: {
    height: 1,
    width: '100%',
    marginBottom: 12,
  },
  
  // Interaction Bar
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingVertical: 4,
  },
  leftActions: {
    flexDirection: 'row',
    gap: 24,
    alignItems: 'center',
  },
  actionButton: {
    padding: 4,
  },
  rightActions: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center',
  },
  fontButton: {
    padding: 8,
    minWidth: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fontButtonText: {
    fontWeight: '600',
  },

  // Body Text
  bodyText: {
    lineHeight: 28,
    fontWeight: '400',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif',
    textAlign: 'left', // Better for mobile reading than justify
    letterSpacing: 0.2,
    marginTop: 8,
  },

  // Related Section
  relatedSection: {
    marginTop: 40,
    paddingTop: 24,
    borderTopWidth: 1,
  },
  relatedHeader: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 20,
    fontFamily: Typography.fonts.primary,
    letterSpacing: -0.3,
  },
  relatedCard: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
    alignItems: 'center',
  },
  relatedImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  relatedContent: {
    flex: 1,
    justifyContent: 'center',
  },
  relatedTitle: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
    marginBottom: 6,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif', // Keep readable
  },
  relatedMeta: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
});


