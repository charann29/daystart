import { Colors, Spacing, Type } from '@/constants/DesignSystem';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Stack, useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    FlatList,
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    View
} from 'react-native';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - Spacing.lg * 3) / 2;

interface Article {
  id: number;
  Title: string;
  'Image URL': string | null;
  Category: string | null;
}

export default function BookmarksScreen() {
  const [bookmarkedArticles, setBookmarkedArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookmarkedArticles();
  }, []);

  // Refresh bookmarks when tab is focused
  useFocusEffect(
    useCallback(() => {
      fetchBookmarkedArticles();
    }, [])
  );

  const fetchBookmarkedArticles = async () => {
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
        return;
      }

      const articleIds = interactions.map(i => i.article_id);
      console.log('Fetching articles with IDs:', articleIds);
      
      const { data: articles } = await supabase
        .from('Articles')
        .select('id, Title, "Image URL", Category')
        .in('id', articleIds);

      console.log('Fetched articles:', articles?.length);
      
      if (articles) {
        setBookmarkedArticles(articles);
      }
    } catch (error) {
      console.error('Error fetching bookmarks:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderArticleCard = ({ item }: { item: Article }) => (
    <View style={styles.card}>
      <Image
        source={{ uri: item['Image URL'] || 'https://images.unsplash.com/photo-1541560052-5e137f229371' }}
        style={styles.cardImage}
        contentFit="cover"
      />
      <View style={styles.cardContent}>
        <Text style={styles.cardCategory}>{item.Category?.toUpperCase() || 'NEWS'}</Text>
        <Text style={styles.cardTitle} numberOfLines={3}>{item.Title}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Saved</Text>
        <Text style={styles.headerSubtitle}>{bookmarkedArticles.length} articles</Text>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.brand.primary} />
        </View>
      ) : bookmarkedArticles.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="bookmark-outline" size={64} color={Colors.text.muted} />
          <Text style={styles.emptyText}>No saved articles yet</Text>
          <Text style={styles.emptySubtext}>Bookmark articles to read them later</Text>
        </View>
      ) : (
        <FlatList
          data={bookmarkedArticles}
          renderItem={renderArticleCard}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.row}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  headerTitle: {
    ...Type.title,
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 4,
  },
  headerSubtitle: {
    ...Type.body,
    color: Colors.text.muted,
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
    paddingHorizontal: Spacing.xl,
  },
  emptyText: {
    ...Type.title,
    fontSize: 20,
    marginTop: Spacing.lg,
    marginBottom: Spacing.xs,
  },
  emptySubtext: {
    ...Type.body,
    color: Colors.text.muted,
    textAlign: 'center',
  },
  grid: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardImage: {
    width: '100%',
    height: 120,
  },
  cardContent: {
    padding: Spacing.md,
  },
  cardCategory: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.brand.primary,
    marginBottom: 4,
  },
  cardTitle: {
    ...Type.body,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
});
