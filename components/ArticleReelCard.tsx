import { Layout, Typography } from '@/constants/DesignSystem';
import { useTheme } from '@/context/ThemeContext';
import { useArticleInteractions } from '@/hooks/useArticleInteractions';
import { MaterialIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Dimensions, Platform, Share, StyleSheet, Text, TouchableOpacity, UIManager, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const { width: windowWidth, height: windowHeight } = Dimensions.get('window');
const TAB_BAR_HEIGHT = Platform.OS === 'ios' ? 88 : 70;

// Layout Constants
const REEL_WIDTH = Platform.OS === 'web' ? Math.min(windowWidth, Layout.webMaxWidth) : windowWidth;
// Use a more robust height calculation
const REEL_HEIGHT = Platform.OS === 'web' 
  ? Math.min(windowHeight, Layout.webMaxHeight) 
  : windowHeight - TAB_BAR_HEIGHT;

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

interface ArticleReelCardProps {
  article: Article;
}

export function ArticleReelCard({ article }: ArticleReelCardProps) {
  const router = useRouter();
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { liked, bookmarked, toggleLike, toggleBookmark } = useArticleInteractions(article.id);
  const [imageLoading, setImageLoading] = useState(true);
  
  // Animation values
  const likeScale = useSharedValue(1);
  const bookmarkScale = useSharedValue(1);
  const shareScale = useSharedValue(1);
  
  const readTime = useMemo(() => {
    const text = article.Content || article.Summary || '';
    const words = text.trim().split(/\s+/).length;
    const minutes = Math.ceil(words / 200); // 200 words per minute
    return `${minutes} MIN READ`;
  }, [article.Content, article.Summary]);

  const triggerHaptic = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleOpenArticle = () => {
    triggerHaptic();
    router.push({
      pathname: '/article/[id]',
      params: {
        id: article.id.toString(),
        title: article.Title,
        summary: article.Summary || article.Content || '',
        content: article.Content || article.Summary || '',
        imageUrl: article['Image URL'] || '',
        articleLink: article['Article Link'] || '',
        category: article.Category || '',
        companyName: article['Company Name'] || '',
      },
    });
  };

  const handleShare = async () => {
    triggerHaptic();
    shareScale.value = withSequence(
      withSpring(1.3, { damping: 8 }),
      withSpring(1, { damping: 8 })
    );
    try {
      const shareUrl = article['Article Link'];
      await Share.share({
        message: shareUrl ? `${article.Title}\n\n${shareUrl}` : `${article.Title}\n\nRead more on DayStart`,
        url: shareUrl || undefined,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleLike = () => {
    triggerHaptic();
    likeScale.value = withSequence(withSpring(1.4), withSpring(1));
    try { toggleLike(); } catch (e) { console.error(e); }
  };

  const handleBookmark = () => {
    triggerHaptic();
    bookmarkScale.value = withSequence(withSpring(1.4), withSpring(1));
    try { toggleBookmark(); } catch (e) { console.error(e); }
  };

  const likeAnimatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: likeScale.value }] }));
  const bookmarkAnimatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: bookmarkScale.value }] }));
  const shareAnimatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: shareScale.value }] }));
  
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      
      {/* Background Image */}
      <Image
        source={{ uri: article['Image URL'] || 'https://images.unsplash.com/photo-1541560052-5e137f229371' }}
        style={styles.backgroundImage}
        contentFit="cover"
        contentPosition="center"
        cachePolicy="memory-disk"
        onLoadEnd={() => setImageLoading(false)}
      />

      {imageLoading && (
        <View style={[styles.loadingSkeleton, { backgroundColor: theme.surface }]}>
          <ActivityIndicator size="large" color={theme.brand.primary} />
        </View>
      )}
      
      {/* Gradient Overlay - Dynamic for Light/Dark Mode */}
      <LinearGradient
        colors={isDark ? [
          'rgba(0,0,0,0.95)', 
          'rgba(0,0,0,0.85)', 
          'rgba(0,0,0,0.4)', 
          'rgba(0,0,0,0.1)'
        ] : [
          'rgba(255,255,255,0.98)', 
          'rgba(255,255,255,0.95)', 
          'rgba(255,255,255,0.6)', 
          'rgba(255,255,255,0.3)',
          'rgba(255,255,255,0.6)' // Top opacity for header
        ]}
        start={{ x: 0, y: 1 }}
        end={{ x: 0, y: 0 }}
        style={styles.gradient}
      />

      {/* Top Left Category */}
      <View style={[styles.headerContainer, { top: (Platform.OS === 'ios' ? 56 : 40) + insets.top }]}>
        <View style={[styles.categoryWrapper, { borderBottomColor: isDark ? 'rgba(255,255,255,0.4)' : theme.border }]}>
            <Text style={[styles.categoryText, { color: theme.text.primary }]}>{article.Category?.toUpperCase() || 'SPORTS'}</Text>
        </View>
      </View>
      
      {/* Bottom Content Area */}
      <View style={[styles.contentContainer, { paddingBottom: Platform.OS === 'ios' ? 40 : 20 }]}>
        <View style={{ width: '100%', paddingRight: 60 }}> 
            
            <Text style={[styles.title, { color: theme.text.primary, shadowOpacity: isDark ? 0.5 : 0 }]}>
                {article.Title}
            </Text>
            
            {/* Removed numberOfLines limit to show full summary */}
            <Text style={[styles.summaryText, { color: theme.text.secondary }]}>
                {article.Summary || article.Content}
            </Text>

            <TouchableOpacity 
              onPress={handleOpenArticle} 
              style={styles.viewFullArticleBtn} 
              activeOpacity={0.8}
            >
                <View style={[styles.glassPanel, { 
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0,0,0,0.05)',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0,0,0,0.1)' 
                }]} />
                <Text style={[styles.viewFullArticleText, { color: theme.text.primary }]}>View Full Article</Text>
                <MaterialIcons name="chevron-right" size={20} color={theme.text.primary} />
            </TouchableOpacity>

            <View style={styles.metaRow}>
                <View style={[styles.blueDot, { backgroundColor: theme.brand.primary }]} />
                <Text style={[styles.updatedText, { color: theme.text.tertiary }]}> {readTime}</Text>
            </View>

        </View>
      </View>

      {/* Right Side Interactions - Vertical Column */}
      <View style={[styles.rightInteractionBar, { paddingBottom: Platform.OS === 'ios' ? 20 : 10 }]}> 
        <View style={styles.interactionGroup}>
          <TouchableOpacity onPress={handleLike} style={styles.circleButton} activeOpacity={0.8}>
             <View style={[styles.glassAction, { 
                backgroundColor: isDark ? 'rgba(0, 0, 0, 0.4)' : 'rgba(255,255,255,0.6)',
                borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0,0,0,0.1)'
             }]} />
            <Animated.View style={likeAnimatedStyle}>
               <MaterialIcons name="favorite" size={24} color={liked ? "#FF3B30" : theme.text.primary} />
            </Animated.View>
          </TouchableOpacity>
        </View>

        <View style={styles.interactionGroup}>
          <TouchableOpacity onPress={handleBookmark} style={styles.circleButton} activeOpacity={0.8}>
            <View style={[styles.glassAction, { 
                backgroundColor: isDark ? 'rgba(0, 0, 0, 0.4)' : 'rgba(255,255,255,0.6)',
                borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0,0,0,0.1)'
             }]} />
            <Animated.View style={bookmarkAnimatedStyle}>
               <MaterialIcons name="bookmark" size={24} color={bookmarked ? "#FFD700" : theme.text.primary} style={bookmarked ? {} : { opacity: 0.9 }}/>
            </Animated.View>
          </TouchableOpacity>
        </View>

        <View style={styles.interactionGroup}>
          <TouchableOpacity onPress={handleShare} style={styles.circleButton} activeOpacity={0.8}>
             <View style={[styles.glassAction, { 
                backgroundColor: isDark ? 'rgba(0, 0, 0, 0.4)' : 'rgba(255,255,255,0.6)',
                borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0,0,0,0.1)'
             }]} />
            <Animated.View style={shareAnimatedStyle}>
               <MaterialIcons name="share" size={24} color={theme.text.primary} />
            </Animated.View>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: REEL_WIDTH,
    height: REEL_HEIGHT,
    position: 'relative',
    overflow: 'hidden',
  },
  backgroundImage: {
    ...StyleSheet.absoluteFillObject,
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  loadingSkeleton: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  glassAction: {
     ...StyleSheet.absoluteFillObject,
     borderRadius: 30, // fully rounded
     borderWidth: 1,
  },
   glassPanel: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 30,
    borderWidth: 1,
  },
  
  // Header / Category
  headerContainer: {
    position: 'absolute',
    left: 24, // px-6 is 24
    zIndex: 20,
  },
  categoryWrapper: {
      borderBottomWidth: 0.5,
      paddingBottom: 2,
  },
  categoryText: {
    ...Typography.presets.label,
    letterSpacing: 2, 
    fontSize: 10,
  },

  // Right Interaction Bar
  rightInteractionBar: {
    position: 'absolute',
    right: 16, // right-4 is 16
    bottom: 40, 
    gap: 24, // space-y-6 is 24
    alignItems: 'center',
    zIndex: 50, // High z-index for interactions
  },
  interactionGroup: {
    alignItems: 'center',
  },
  circleButton: {
    width: 44, // Slightly larger touch target
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Content Area
  contentContainer: {
    position: 'absolute',
    bottom: 0, 
    left: 0,
    right: 0,
    paddingHorizontal: 24, // px-6
    zIndex: 30, // Lower than interactions
  },
  title: {
    fontSize: 22, // Slightly larger for impact
    fontFamily: Typography.fonts.primary,
    fontWeight: '700',
    lineHeight: 30,
    marginBottom: 12, // mb-6
    shadowColor: 'black',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    textAlign: 'left',
    letterSpacing: -0.5, // Tighter for headlines
    includeFontPadding: true,
  },
  summaryText: {
    ...Typography.presets.body,
    fontSize: 13, // Slightly larger for readability
    lineHeight: 20,
    marginBottom: 24,
    textAlign: 'left',
  },
  viewFullArticleBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      paddingHorizontal: 18, // px-6
      paddingVertical: 10,// py-3.5
      borderRadius: 30, // rounded-full
      marginBottom: 24, // mt-8 
      gap: 6, // space-x-3
  },
  viewFullArticleText: {
      fontSize: 12, // text-sm
      fontWeight: '600', // font-medium
      letterSpacing: 0.5, // tracking-wide
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8, // space-x-2
    marginTop: 8,
  },
  blueDot: {
    width: 4, // w-1
    height: 4, // h-1
    borderRadius: 2,
  },
  updatedText: {
    ...Typography.presets.caption,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
});
