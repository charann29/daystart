import { DarkTheme } from '@/constants/DesignSystem';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { Stack, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    FlatList,
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const RECENT_SEARCHES_KEY = '@recent_searches';
const MAX_RECENT_SEARCHES = 3;
const { width } = Dimensions.get('window');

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
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<Article[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Added "Trending" categories
  const categories = ['Artificial Intelligence', 'Global Finance', 'Technology', 'Startups', 'Venture Capital'];

  useEffect(() => {
    loadRecentSearches();
    // Fetch initial "Trending" data
    performSearch(''); 
  }, []);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      performSearch(searchQuery);
    }, 400);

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
      let dbQuery = supabase
        .from('Articles')
        .select('id, Title, Summary, Content, "Image URL", "Article Link", Category, "Company Name"')
        .order('id', { ascending: false }) // Latest first for trending
        .limit(20);

      const trimmedQuery = query.trim();

      // If search query exists, filter by it
      if (trimmedQuery) {
        dbQuery = dbQuery.or(`Title.ilike.%${trimmedQuery}%,Summary.ilike.%${trimmedQuery}%,Content.ilike.%${trimmedQuery}%`);
      }

      // If category selected, filter by it
      if (selectedCategory) {
        // Simple mapping for display pills to DB categories if needed, strict match for now
        // For "Artificial Intelligence", db might have "AI" or "Tech". 
        // Assuming strict match for now based on previous files.
        // Or using ilike for looser matching
        dbQuery = dbQuery.ilike('Category', `%${selectedCategory}%`);
      }

      const { data, error } = await dbQuery;

      if (error) throw error;
      setResults(data || []);
      
      if (trimmedQuery) {
        saveRecentSearch(trimmedQuery);
      }
    } catch (error) {
      console.error('Search error:', error);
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

  const renderArticle = ({ item }: { item: Article }) => {
    const minutes = Math.ceil((item.Content || item.Summary || '').split(/\s+/).length / 200);

    return (
      <TouchableOpacity 
        style={styles.card} 
        onPress={() => handleArticlePress(item)} 
        activeOpacity={0.8}
      >
        <View style={styles.cardContent}>
           {item.Category && (
             <Text style={styles.cardCategory}>{item.Category.toUpperCase()}</Text>
           )}
           <Text style={styles.cardTitle} numberOfLines={3}>{item.Title}</Text>
           
           <View style={styles.cardMeta}>
             <Text style={styles.cardSource}>
               {item['Company Name'] ? item['Company Name'].toUpperCase() : 'NEWS'}
             </Text>
             <View style={styles.dot} />
             <Text style={styles.cardTime}>{minutes} MIN READ</Text>
           </View>
        </View>

        <Image
          source={{ uri: item['Image URL'] || 'https://images.unsplash.com/photo-1541560052-5e137f229371' }}
          style={styles.cardImage}
          contentFit="cover"
        />
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Search</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchBarContainer}>
        <View style={styles.searchBar}>
          <TouchableOpacity onPress={() => performSearch(searchQuery)}>
             <Ionicons name="search" size={20} color="#666" style={{ marginRight: 8 }} />
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            placeholder="Search global insights..."
            placeholderTextColor="#666"
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
            onSubmitEditing={() => performSearch(searchQuery)}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color="#666" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <FlatList
          horizontal
          data={categories}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20 }}
          keyExtractor={(item) => item}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.pill,
                selectedCategory === item && styles.pillActive
              ]}
              onPress={() => setSelectedCategory(selectedCategory === item ? null : item)}
            >
              <Text style={[
                styles.pillText,
                selectedCategory === item && styles.pillTextActive
              ]}>{item}</Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Results Header */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          {searchQuery ? 'SEARCH RESULTS' : 'TRENDING NOW'}
        </Text>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={DarkTheme.brand.primary} />
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderArticle}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyText}>No articles found.</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000', // Deep black
  },
  header: {
    paddingHorizontal: 20,
    marginTop: 10,
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 42,
    color: '#fff',
    fontFamily: Platform.OS === 'ios' ? 'PlayfairDisplay_700Bold' : 'serif',
    letterSpacing: -0.5,
  },
  searchBarContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1C1E',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 52,
    borderWidth: 1,
    borderColor: '#333',
  },
  input: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif',
  },
  filtersContainer: {
    marginBottom: 30,
  },
  pill: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 24,
    backgroundColor: '#1C1C1E',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#333',
  },
  pillActive: {
    backgroundColor: '#FACC15', // Yellow/Gold accent
    borderColor: '#FACC15',
  },
  pillText: {
    color: '#A1A1AA',
    fontSize: 14,
    fontWeight: '500',
  },
  pillTextActive: {
    color: '#000',
    fontWeight: '600',
  },
  sectionHeader: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    color: '#52525B', // Dark gray text
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50,
  },
  emptyText: {
    color: '#666',
    fontSize: 16,
  },
  
  // Card Styles
  card: {
    flexDirection: 'row',
    marginBottom: 24,
    backgroundColor: 'transparent', // Minimal look
    gap: 16,
    alignItems: 'flex-start',
  },
  cardContent: {
    flex: 1,
  },
  cardCategory: {
    color: '#FACC15',
    fontSize: 10,
    fontWeight: '700',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  cardTitle: {
    color: '#fff',
    fontSize: 17, // Refined size
    fontWeight: '600',
    lineHeight: 24,
    marginBottom: 10,
    fontFamily: Platform.OS === 'ios' ? 'PlayfairDisplay_700Bold' : 'serif',
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardSource: {
    color: '#71717A',
    fontSize: 11,
    fontWeight: '600',
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#3F3F46',
    marginHorizontal: 8,
  },
  cardTime: {
    color: '#71717A',
    fontSize: 11,
    fontWeight: '500',
  },
  cardImage: {
    width: 100,
    height: 75,
    borderRadius: 12,
    backgroundColor: '#1C1C1E',
  },
});
