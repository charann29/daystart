import { Colors, Layout, Spacing } from '@/constants/DesignSystem';
import { useArticleInteractions } from '@/hooks/useArticleInteractions';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { ActivityIndicator, Dimensions, Platform, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSequence,
    withSpring
} from 'react-native-reanimated';

const { width: windowWidth, height: windowHeight } = Dimensions.get('window');
const TAB_BAR_HEIGHT = Platform.OS === 'ios' ? 88 : 70;

// Layout Constants
const REEL_WIDTH = Platform.OS === 'web' ? Math.min(windowWidth, Layout.webMaxWidth) : windowWidth;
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
  const { liked, bookmarked, saved_offline, toggleLike, toggleBookmark, toggleSaveOffline } = useArticleInteractions(article.id);
  const [imageLoading, setImageLoading] = useState(true);
  
  // Animation values
  const likeScale = useSharedValue(1);
  const bookmarkScale = useSharedValue(1);
  const shareScale = useSharedValue(1);
  const saveScale = useSharedValue(1);
  const likeRotation = useSharedValue(0);

  const triggerHaptic = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleShare = async () => {
    triggerHaptic();
    shareScale.value = withSequence(
      withSpring(1.3, { damping: 8 }),
      withSpring(1, { damping: 8 })
    );
    
    try {
      const shareUrl = article['Article Link'];
      console.log('Sharing article:', article.Title, 'URL:', shareUrl);
      
      const result = await Share.share({
        message: shareUrl 
          ? `${article.Title}\n\n${shareUrl}` 
          : `${article.Title}\n\nRead more on DayStart`,
        url: shareUrl || undefined,
      });
      
      console.log('Share result:', result);
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleLike = () => {
    console.log('Like button pressed for article:', article.id);
    triggerHaptic();
    likeScale.value = withSequence(
      withSpring(1.4, { damping: 6 }),
      withSpring(1, { damping: 8 })
    );
    likeRotation.value = withSequence(
      withSpring(15, { damping: 8 }),
      withSpring(-15, { damping: 8 }),
      withSpring(0, { damping: 8 })
    );
    
    try {
      toggleLike();
      console.log('Like toggled successfully');
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleBookmark = () => {
    console.log('Bookmark button pressed for article:', article.id);
    triggerHaptic();
    bookmarkScale.value = withSequence(
      withSpring(1.4, { damping: 6 }),
      withSpring(1, { damping: 8 })
    );
    
    try {
      toggleBookmark();
      console.log('Bookmark toggled successfully');
    } catch (error) {
      console.error('Error toggling bookmark:', error);
    }
  };

  const handleSave = () => {
    console.log('Save button pressed for article:', article.id);
    triggerHaptic();
    saveScale.value = withSequence(
      withSpring(1.4, { damping: 6 }),
      withSpring(1, { damping: 8 })
    );
    
    try {
      toggleSaveOffline();
      console.log('Save toggled successfully');
    } catch (error) {
      console.error('Error toggling save:', error);
    }
  };

  const likeAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: likeScale.value },
      { rotate: `${likeRotation.value}deg` }
    ],
  }));

  const bookmarkAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: bookmarkScale.value }],
  }));

  const shareAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: shareScale.value }],
  }));

  const saveAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: saveScale.value }],
  }));

  return (
    <View style={styles.container}>
      
      {/* Full Background Image */}
      <Image
        source={{ uri: article['Image URL'] || 'https://images.unsplash.com/photo-1541560052-5e137f229371' }}
        style={styles.backgroundImage}
        contentFit="cover"
        onLoadEnd={() => setImageLoading(false)}
        transition={300}
      />

      {/* Loading Skeleton */}
      {imageLoading && (
        <View style={styles.loadingSkeleton}>
          <ActivityIndicator size="large" color={Colors.brand.primary} />
        </View>
      )}
      
      {/* Enhanced Gradient Overlay - Better readability */}
      <LinearGradient
        colors={[
          'rgba(0,0,0,0.1)', 
          'rgba(0,0,0,0.3)', 
          'rgba(0,0,0,0.7)', 
          'rgba(0,0,0,0.95)'
        ]}
        style={styles.gradient}
        locations={[0, 0.3, 0.7, 1]}
      />

      {/* Category Badge - Top Left with Glassmorphism */}
      <View style={styles.categoryBadgeContainer}>
        {Platform.OS === 'ios' ? (
          <BlurView intensity={30} tint="dark" style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{article.Category?.toUpperCase() || 'NEWS'}</Text>
          </BlurView>
        ) : (
          <View style={[styles.categoryBadge, styles.categoryBadgeAndroid]}>
            <Text style={styles.categoryText}>{article.Category?.toUpperCase() || 'NEWS'}</Text>
          </View>
        )}
      </View>

      {/* Interaction Buttons - Right Side with Enhanced Design */}
      <View style={styles.interactionBar}>
        <TouchableOpacity 
          onPress={handleLike} 
          style={styles.interactionBtn} 
          activeOpacity={0.6}
        >
          <Animated.View style={likeAnimatedStyle}>
            <Ionicons 
              name={liked ? "heart" : "heart-outline"} 
              size={34} 
              color={liked ? "#FF3B30" : "white"} 
            />
          </Animated.View>
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={handleBookmark} 
          style={styles.interactionBtn} 
          activeOpacity={0.6}
        >
          <Animated.View style={bookmarkAnimatedStyle}>
            <Ionicons 
              name={bookmarked ? "bookmark" : "bookmark-outline"} 
              size={34} 
              color={bookmarked ? "#FFD700" : "white"} 
            />
          </Animated.View>
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={handleShare} 
          style={styles.interactionBtn} 
          activeOpacity={0.6}
        >
          <Animated.View style={shareAnimatedStyle}>
            <Ionicons name="share-social-outline" size={34} color="white" />
          </Animated.View>
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={handleSave} 
          style={styles.interactionBtn} 
          activeOpacity={0.6}
        >
          <Animated.View style={saveAnimatedStyle}>
            <Ionicons 
              name={saved_offline ? "download" : "download-outline"} 
              size={34} 
              color={saved_offline ? "#34C759" : "white"} 
            />
          </Animated.View>
        </TouchableOpacity>
      </View>

      {/* Content - Bottom with Enhanced Typography */}
      <View style={styles.contentContainer}>
        
        {/* Title with enhanced typography */}
        <Text style={styles.title} numberOfLines={4}>
          {article.Title}
        </Text>
        
        {/* Summary with better contrast */}
        <Text style={styles.summary} numberOfLines={8}>
          {article.Summary || article.Content}
        </Text>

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
  },
  backgroundImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  loadingSkeleton: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  categoryBadgeContainer: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 50,
    left: Spacing.lg,
  },
  categoryBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    overflow: 'hidden',
  },
  categoryBadgeAndroid: {
    backgroundColor: 'rgba(37, 99, 235, 0.9)',
  },
  categoryText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  interactionBar: {
    position: 'absolute',
    right: Spacing.lg,
    bottom: 140,
    gap: 28,
    alignItems: 'center',
  },
  interactionBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 50,
    height: 50,
  },
  contentContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 90,
    padding: Spacing.lg,
    paddingBottom: Platform.OS === 'ios' ? 100 : 90,
  },
  title: {
    color: 'white',
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 28,
    marginBottom: 10,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  summary: {
    color: 'rgba(255,255,255,0.95)',
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '500',
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
});
