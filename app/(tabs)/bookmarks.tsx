import { DarkTheme, Layout, Spacing, Typography } from '@/constants/DesignSystem';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { Stack, useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Platform,
    RefreshControl,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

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

export default function BookmarksScreen() {
  const router = useRouter();
  const [bookmarkedArticles, setBookmarkedArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'recent'>('all');

  useFocusEffect(
    useCallback(() => {
      fetchBookmarkedArticles();
    }, [])
  );

  const fetchBookmarkedArticles = async (isRefreshing = false) => {
    if (!isRefreshing) setLoading(true);
    
    try {
      console.log('=== FETCHING BOOKMARKS ===');
      const { data: { user } } = await supabase.auth.getUser();
      console.log('User ID:', user?.id);
      
      if (!user) return;

      const { data: interactions } = await supabase
        .from('user_interactions')
        .select('article_id')
        .eq('user_id', user.id)
        .eq('bookmarked', true);

      console.log('Bookmarked interactions:', interactions);

      if (!interactions || interactions.length === 0) {
        console.log('No bookmarks found');
        setBookmarkedArticles([]);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      const articleIds = interactions.map(i => i.article_id);
      console.log('Fetching articles with IDs:', articleIds);
      
      const { data: articles } = await supabase
        .from('Articles')
        .select('id, Title, Summary, Content, "Image URL", "Article Link", Category, "Company Name"')
        .in('id', articleIds);

      console.log('Fetched articles:', articles?.length);
      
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

  const handleRefresh = () => {
    setRefreshing(true);
    fetchBookmarkedArticles(true);
  };

  const handleArticlePress = (article: Article) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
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

  const renderArticleCard = ({ item, index }: { item: Article; index: number }) => (
    <TouchableOpacity 
      style={[styles.card, index === 0 && styles.firstCard]} 
      onPress={() => handleArticlePress(item)}
      activeOpacity={0.7}
    >
      <Image
        source={{ uri: item['Image URL'] || 'https://images.unsplash.com/photo-1541560052-5e137f229371' }}
        style={styles.cardImage}
        contentFit="cover"
      />
      <View style={styles.cardContent}>
        {item.Category && (
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{item.Category.toUpperCase()}</Text>
          </View>
        )}
        <Text style={styles.cardTitle} numberOfLines={3}>
          {item.Title}
        </Text>
        <Text style={styles.cardSummary} numberOfLines={2}>
          {item.Summary || item.Content}
        </Text>
        <View style={styles.cardFooter}>
          <Text style={styles.cardSource}>{item['Company Name'] || 'DayStart'}</Text>
          <Ionicons name="bookmark" size={16} color={DarkTheme.brand.secondary} />
        </View>
      </View>
    </TouchableOpacity>
  );

  const EmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconContainer}>
        <Ionicons name="bookmark-outline" size={80} color={DarkTheme.text.muted} />
      </View>
      <Text style={styles.emptyTitle}>No saved articles yet</Text>
      <Text style={styles.emptySubtitle}>
        Bookmark articles to read them later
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

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Saved</Text>
          <Text style={styles.headerSubtitle}>
            {bookmarkedArticles.length} {bookmarkedArticles.length === 1 ? 'article' : 'articles'}
          </Text>
        </View>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={DarkTheme.brand.primary} />
          <Text style={styles.loadingText}>Loading your bookmarks...</Text>
        </View>
      ) : bookmarkedArticles.length === 0 ? (
        <EmptyState />
      ) : (
        <FlatList
          data={bookmarkedArticles}
          renderItem={renderArticleCard}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={DarkTheme.brand.primary}
              colors={[DarkTheme.brand.primary]}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DarkTheme.background,
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  headerTitle: {
    ...Typography.presets.h1,
    color: DarkTheme.text.primary,
    marginBottom: Spacing.xs,
  },
  headerSubtitle: {
    ...Typography.presets.body,
    color: DarkTheme.text.tertiary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.md,
  },
  loadingText: {
    ...Typography.presets.body,
    color: DarkTheme.text.tertiary,
  },
  list: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xxxl,
  },
  card: {
    backgroundColor: DarkTheme.surface,
    borderRadius: Layout.radius.xl,
    marginBottom: Spacing.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: DarkTheme.border,
    ...Layout.shadows.md,
  },
  firstCard: {
    marginTop: 0,
  },
  cardImage: {
    width: '100%',
    height: 200,
    backgroundColor: DarkTheme.surfaceElevated,
  },
  cardContent: {
    padding: Spacing.lg,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: DarkTheme.brand.primary + '20',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Layout.radius.full,
    marginBottom: Spacing.sm,
  },
  categoryText: {
    ...Typography.presets.label,
    color: DarkTheme.brand.primary,
    fontSize: 10,
  },
  cardTitle: {
    ...Typography.presets.h3,
    fontSize: 18,
    color: DarkTheme.text.primary,
    marginBottom: Spacing.sm,
    lineHeight: 24,
  },
  cardSummary: {
    ...Typography.presets.bodySmall,
    color: DarkTheme.text.tertiary,
    lineHeight: 20,
    marginBottom: Spacing.md,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: DarkTheme.border,
  },
  cardSource: {
    ...Typography.presets.caption,
    color: DarkTheme.text.muted,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xxxl,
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
