import { ArticleReelCard } from '@/components/ArticleReelCard';
import { DarkTheme, Layout, Spacing, Typography } from '@/constants/DesignSystem';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Platform,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';

const { width: windowWidth, height: windowHeight } = Dimensions.get('window');
const TAB_BAR_HEIGHT = Platform.OS === 'ios' ? 88 : 70;

const REEL_WIDTH = Platform.OS === 'web' ? Math.min(windowWidth, Layout.webMaxWidth) : windowWidth;
const REEL_HEIGHT = Platform.OS === 'web' 
  ? Math.min(windowHeight, Layout.webMaxHeight) 
  : windowHeight - TAB_BAR_HEIGHT;

interface Article {
  id: number;
  Title: string;
  Summary: string;
  Content: string;
  'Image URL': string | null;
  'Article Link': string;
  Category: string | null;
  'Company Name': string | null;
}

const AnimatedFlatList = Animated.createAnimatedComponent(FlatList<Article>);

export default function BookmarksScreen() {
  const router = useRouter();
  const [bookmarkedArticles, setBookmarkedArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const scrollY = useSharedValue(0);

  useFocusEffect(
    useCallback(() => {
      fetchBookmarkedArticles();
    }, [])
  );

  const fetchBookmarkedArticles = async (isRefreshing = false) => {
    if (!isRefreshing) setLoading(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) return;

      const { data: interactions } = await supabase
        .from('user_interactions')
        .select('article_id')
        .eq('user_id', user.id)
        .eq('bookmarked', true);

      if (!interactions || interactions.length === 0) {
        setBookmarkedArticles([]);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      const articleIds = interactions.map(i => i.article_id);
      
      const { data: articles } = await supabase
        .from('Articles')
        .select('id, Title, Summary, Content, "Image URL", "Article Link", Category, "Company Name"')
        .in('id', articleIds);
      
      if (articles) {
        setBookmarkedArticles(articles);
      }
    } catch (error) {
      console.error('Error fetching bookmarks:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = useCallback(async () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setRefreshing(true);
    await fetchBookmarkedArticles(true);
  }, []);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const renderItem = ({ item }: { item: Article }) => (
    <ArticleReelCard article={item} />
  );

  const EmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconContainer}>
        <Ionicons name="bookmark-outline" size={80} color={DarkTheme.text.muted} />
      </View>
      <Text style={styles.emptyTitle}>No saved articles</Text>
      <Text style={styles.emptySubtitle}>
        You haven't bookmarked any articles yet.
      </Text>
      <TouchableOpacity 
        style={styles.emptyButton}
        onPress={() => router.push('/(tabs)/home')}
        activeOpacity={0.7}
      >
        <Text style={styles.emptyButtonText}>Explore Articles</Text>
        <Ionicons name="arrow-forward" size={18} color="white" />
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.loadingContainer}>
           <ActivityIndicator size="large" color={DarkTheme.brand.primary} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header if list is not empty, can be an overlay. For reels, we usually don't have a sticky header blocking view.
          But we might want a title. Let's keep it clean like Home. 
          If we want a header, it should be absolute.
      */}
      {bookmarkedArticles.length > 0 && (
          <View style={[styles.headerOverlay, { top: Platform.OS === 'ios' ? 60 : 40 }]}>
             <Text style={styles.headerTitle}>Saved Collection</Text>
          </View>
      )}

      {bookmarkedArticles.length === 0 ? (
        <EmptyState />
      ) : (
        <AnimatedFlatList
          data={bookmarkedArticles}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          pagingEnabled
          showsVerticalScrollIndicator={false}
          snapToInterval={REEL_HEIGHT}
          snapToAlignment="start"
          decelerationRate="fast"
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={DarkTheme.brand.primary}
              colors={[DarkTheme.brand.primary]}
              progressViewOffset={50}
            />
          }
          getItemLayout={(data, index) => ({
            length: REEL_HEIGHT,
            offset: REEL_HEIGHT * index,
            index,
          })}
          removeClippedSubviews={Platform.OS === 'android'}
          maxToRenderPerBatch={3}
          windowSize={5}
          initialNumToRender={2}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black', // Match Home
  },
  headerOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 100,
    pointerEvents: 'none', // Allow touches to pass through to the list
  },
  headerTitle: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 2,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xxxl,
    backgroundColor: DarkTheme.background,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: DarkTheme.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: DarkTheme.border,
  },
  emptyTitle: {
    ...Typography.presets.h2,
    color: DarkTheme.text.primary,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...Typography.presets.body,
    color: DarkTheme.text.tertiary,
    textAlign: 'center',
    marginBottom: Spacing.xxl,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: DarkTheme.brand.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Layout.radius.full,
    gap: Spacing.sm,
  },
  emptyButtonText: {
    ...Typography.presets.body,
    color: 'white',
    fontWeight: '700',
  },
});
