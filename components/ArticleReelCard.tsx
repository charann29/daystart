import { Colors, Layout } from '@/constants/DesignSystem';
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
    <View style={styles.container}>
      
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
        <View style={styles.loadingSkeleton}>
          <ActivityIndicator size="large" color={Colors.brand.primary} />
        </View>
      )}
      
      {/* Gradient Overlay */}
      <LinearGradient
        colors={[
          'rgba(0,0,0,0.95)', 
          'rgba(0,0,0,0.85)', 
          'rgba(0,0,0,0.4)', 
          'rgba(0,0,0,0.1)'
        ]}
        start={{ x: 0, y: 1 }}
        end={{ x: 0, y: 0 }}
        style={styles.gradient}
      />

      {/* Top Left Category */}
      <View style={[styles.headerContainer, { top: (Platform.OS === 'ios' ? 56 : 40) + insets.top }]}>
        <View style={styles.categoryWrapper}>
            <Text style={styles.categoryText}>{article.Category?.toUpperCase() || 'SPORTS'}</Text>
        </View>
      </View>
      
      {/* Bottom Content Area */}
      <View style={[styles.contentContainer, { paddingBottom: Platform.OS === 'ios' ? 40 : 20 }]}>
        <View style={{ width: '100%', paddingRight: 60 }}> 
            
            <Text style={styles.title}>
                {article.Title}
            </Text>
            
            {/* Removed numberOfLines limit to show full summary */}
            <Text style={styles.summaryText}>
                {article.Summary || article.Content}
            </Text>

            <TouchableOpacity onPress={handleOpenArticle} style={styles.viewFullArticleBtn} activeOpacity={0.8}>
                <View style={styles.glassPanel} />
                <Text style={styles.viewFullArticleText}>View Full Article</Text>
                <MaterialIcons name="chevron-right" size={20} color="white" />
            </TouchableOpacity>

            <View style={styles.metaRow}>
                <View style={styles.blueDot} />
                <Text style={styles.updatedText}> {readTime}</Text>
            </View>

        </View>
      </View>

      {/* Right Side Interactions - Vertical Column */}
      <View style={[styles.rightInteractionBar, { paddingBottom: Platform.OS === 'ios' ? 20 : 10 }]}> 
        <View style={styles.interactionGroup}>
          <TouchableOpacity onPress={handleLike} style={styles.circleButton} activeOpacity={0.8}>
             <View style={styles.glassAction} />
            <Animated.View style={likeAnimatedStyle}>
               <MaterialIcons name="favorite" size={20} color={liked ? "#FF3B30" : "white"} />
            </Animated.View>
          </TouchableOpacity>
        </View>

        <View style={styles.interactionGroup}>
          <TouchableOpacity onPress={handleBookmark} style={styles.circleButton} activeOpacity={0.8}>
            <View style={styles.glassAction} />
            <Animated.View style={bookmarkAnimatedStyle}>
               <MaterialIcons name="bookmark" size={20} color={bookmarked ? "#FFD700" : "white"} style={bookmarked ? {} : { opacity: 0.9 }}/>
            </Animated.View>
          </TouchableOpacity>
        </View>

        <View style={styles.interactionGroup}>
          <TouchableOpacity onPress={handleShare} style={styles.circleButton} activeOpacity={0.8}>
             <View style={styles.glassAction} />
            <Animated.View style={shareAnimatedStyle}>
               <MaterialIcons name="share" size={20} color="white" />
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
    backgroundColor: '#000',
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
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  glassAction: {
     ...StyleSheet.absoluteFillObject,
     backgroundColor: 'rgba(0, 0, 0, 0.4)',
     borderRadius: 30, // fully rounded
     borderWidth: 1,
     borderColor: 'rgba(255, 255, 255, 0.1)',
  },
   glassPanel: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  
  // Header / Category
  headerContainer: {
    position: 'absolute',
    left: 24, // px-6 is 24
    zIndex: 20,
  },
  categoryWrapper: {
      borderBottomWidth: 0.5,
      borderBottomColor: 'rgba(255,255,255,0.4)',
      paddingBottom: 2,
  },
  categoryText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2, // tracking-[0.2em]
    textTransform: 'uppercase',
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
    width: 40, // w-12
    height: 40, // h-12
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    // glass background is handled by glassAction absolute fill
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
    fontSize: 16, 
    fontFamily: Platform.OS === 'ios' ? 'PlayfairDisplay_700Bold_Italic' : 'serif',
    fontWeight: '600', // font-bold
    color: 'white',
    lineHeight: 26, 
    marginBottom: 12, // mb-6
    shadowColor: 'black',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    textAlign: 'justify', // Switched back to left for better readability
    // @ts-ignore
    textJustify: 'inter-word',
    letterSpacing: 0.2,
    includeFontPadding: true,
  },
  summaryText: {
    color: 'rgba(255,255,255,0.95)', // text-white/95
    fontSize: 12, // text-[15px]
    lineHeight: 24, // leading-relaxed
    fontWeight: '400', // font-normal
    marginBottom: 24, // mb-8
    fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif',
    textAlign: 'justify', // Switched back to left
    // @ts-ignore
    textJustify: 'inter-word',
    letterSpacing: 0.2,
    includeFontPadding: true,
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
      color: 'white',
      fontSize: 12, // text-sm
      fontWeight: '500', // font-medium
      letterSpacing: 0.5, // tracking-wide
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8, // space-x-2
  },
  blueDot: {
    width: 4, // w-1
    height: 4, // h-1
    borderRadius: 2,
    backgroundColor: '#3B82F6', // bg-primary
  },
  updatedText: {
    color: 'rgba(255,255,255,0.6)', // text-white/60
    fontSize: 10, // text-[10px]
    fontWeight: '500', // font-medium
    letterSpacing: 1.6, // tracking-widest
    textTransform: 'uppercase',
  },
});
