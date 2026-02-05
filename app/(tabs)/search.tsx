import { DarkTheme, Layout, Spacing, Typography } from '@/constants/DesignSystem';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { Stack, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

const RECENT_SEARCHES_KEY = '@recent_searches';
const MAX_RECENT_SEARCHES = 5;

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

export default function SearchScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<Article[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories = ['Technology', 'Business', 'Science', 'Sports', 'Entertainment', 'Health'];

  useEffect(() => {
    loadRecentSearches();
  }, []);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim()) {
        performSearch(searchQuery);
      } else {
        setResults([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategory]);

  const loadRecentSearches = async () => {
    try {
      const saved = await AsyncStorage.getItem(RECENT_SEARCHES_KEY);
      if (saved) {
        setRecentSearches(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading recent searches:', error);
    }
  };

  const saveRecentSearch = async (query: string) => {
    try {
      const updated = [query, ...recentSearches.filter(q => q !== query)].slice(0, MAX_RECENT_SEARCHES);
      setRecentSearches(updated);
      await AsyncStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Error saving recent search:', error);
    }
  };

  const performSearch = async (query: string) => {
    setLoading(true);
    try {
      let searchQuery = supabase
        .from('Articles')
        .select('id, Title, Summary, Content, "Image URL", "Article Link", Category, "Company Name"')
        .or(`Title.ilike.%${query}%,Summary.ilike.%${query}%,Content.ilike.%${query}%`)
        .limit(20);

      if (selectedCategory) {
        searchQuery = searchQuery.eq('Category', selectedCategory);
      }

      const { data, error } = await searchQuery;

      if (error) throw error;
      setResults(data || []);
      
      if (query.trim()) {
        saveRecentSearch(query.trim());
      }
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleArticlePress = (article: Article) => {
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

  const handleRecentSearchPress = (query: string) => {
    setSearchQuery(query);
  };

  const clearRecentSearches = async () => {
    setRecentSearches([]);
    await AsyncStorage.removeItem(RECENT_SEARCHES_KEY);
  };

  const renderArticle = ({ item }: { item: Article }) => (
    <TouchableOpacity style={styles.resultCard} onPress={() => handleArticlePress(item)} activeOpacity={0.7}>
      <Image
        source={{ uri: item['Image URL'] || 'https://images.unsplash.com/photo-1541560052-5e137f229371' }}
        style={styles.resultImage}
        contentFit="cover"
      />
      <View style={styles.resultContent}>
        {item.Category && (
          <Text style={styles.resultCategory}>{item.Category.toUpperCase()}</Text>
        )}
        <Text style={styles.resultTitle} numberOfLines={2}>
          {item.Title}
        </Text>
        <Text style={styles.resultSummary} numberOfLines={2}>
          {item.Summary || item.Content}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Search</Text>
      </View>

      {/* Search Input */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputWrapper}>
          <Ionicons name="search" size={20} color={DarkTheme.text.tertiary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search articles..."
            placeholderTextColor={DarkTheme.text.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton}>
              <Ionicons name="close-circle" size={20} color={DarkTheme.text.tertiary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Category Filters */}
      <View style={styles.filtersContainer}>
        <FlatList
          horizontal
          data={categories}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.filterChip, selectedCategory === item && styles.filterChipActive]}
              onPress={() => setSelectedCategory(selectedCategory === item ? null : item)}
              activeOpacity={0.7}
            >
              <Text style={[styles.filterText, selectedCategory === item && styles.filterTextActive]}>
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={DarkTheme.brand.primary} />
        </View>
      ) : searchQuery.trim() === '' ? (
        <View style={styles.emptyContainer}>
          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <View style={styles.recentSection}>
              <View style={styles.recentHeader}>
                <Text style={styles.recentTitle}>Recent Searches</Text>
                <TouchableOpacity onPress={clearRecentSearches}>
                  <Text style={styles.clearText}>Clear</Text>
                </TouchableOpacity>
              </View>
              {recentSearches.map((query, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.recentItem}
                  onPress={() => handleRecentSearchPress(query)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="time-outline" size={20} color={DarkTheme.text.tertiary} />
                  <Text style={styles.recentText}>{query}</Text>
                  <Ionicons name="arrow-forward" size={16} color={DarkTheme.text.muted} />
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Empty State */}
          <View style={styles.emptyState}>
            <Ionicons name="search-outline" size={64} color={DarkTheme.text.muted} />
            <Text style={styles.emptyText}>Search for articles</Text>
            <Text style={styles.emptySubtext}>Find news on any topic</Text>
          </View>
        </View>
      ) : results.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="document-text-outline" size={64} color={DarkTheme.text.muted} />
          <Text style={styles.emptyText}>No results found</Text>
          <Text style={styles.emptySubtext}>Try a different search term</Text>
        </View>
      ) : (
        <FlatList
          data={results}
          renderItem={renderArticle}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.resultsList}
          showsVerticalScrollIndicator={false}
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
    paddingBottom: Spacing.md,
  },
  headerTitle: {
    ...Typography.presets.h1,
    color: DarkTheme.text.primary,
  },
  searchContainer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.md,
  },
  searchInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: DarkTheme.surface,
    borderRadius: Layout.radius.lg,
    paddingHorizontal: Spacing.md,
    height: 50,
    borderWidth: 1,
    borderColor: DarkTheme.border,
  },
  searchIcon: {
    marginRight: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...Typography.presets.body,
    color: DarkTheme.text.primary,
    paddingVertical: 0,
  },
  clearButton: {
    padding: Spacing.xs,
  },
  filtersContainer: {
    marginBottom: Spacing.md,
  },
  filtersList: {
    paddingHorizontal: Spacing.xl,
    gap: Spacing.sm,
  },
  filterChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: DarkTheme.surface,
    borderRadius: Layout.radius.full,
    marginRight: Spacing.sm,
    borderWidth: 1,
    borderColor: DarkTheme.border,
  },
  filterChipActive: {
    backgroundColor: DarkTheme.brand.primary,
    borderColor: DarkTheme.brand.primary,
  },
  filterText: {
    ...Typography.presets.bodySmall,
    color: DarkTheme.text.secondary,
    fontWeight: '600',
  },
  filterTextActive: {
    color: 'white',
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
  emptyState: {
    alignItems: 'center',
  },
  emptyText: {
    ...Typography.presets.h3,
    color: DarkTheme.text.primary,
    marginTop: Spacing.lg,
    marginBottom: Spacing.xs,
  },
  emptySubtext: {
    ...Typography.presets.body,
    color: DarkTheme.text.muted,
    textAlign: 'center',
  },
  recentSection: {
    width: '100%',
    marginBottom: Spacing.xxl,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  recentTitle: {
    ...Typography.presets.h3,
    color: DarkTheme.text.primary,
  },
  clearText: {
    ...Typography.presets.bodySmall,
    color: DarkTheme.brand.primary,
    fontWeight: '600',
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  recentText: {
    ...Typography.presets.body,
    color: DarkTheme.text.secondary,
    flex: 1,
  },
  resultsList: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
  },
  resultCard: {
    flexDirection: 'row',
    backgroundColor: DarkTheme.surface,
    borderRadius: Layout.radius.lg,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: DarkTheme.border,
  },
  resultImage: {
    width: 100,
    height: 100,
  },
  resultContent: {
    flex: 1,
    padding: Spacing.md,
  },
  resultCategory: {
    ...Typography.presets.label,
    color: DarkTheme.brand.primary,
    fontSize: 10,
    marginBottom: Spacing.xs,
  },
  resultTitle: {
    ...Typography.presets.h3,
    fontSize: 16,
    color: DarkTheme.text.primary,
    marginBottom: Spacing.xs,
  },
  resultSummary: {
    ...Typography.presets.bodySmall,
    color: DarkTheme.text.tertiary,
    lineHeight: 18,
  },
});
