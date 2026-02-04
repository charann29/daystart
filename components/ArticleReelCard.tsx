/**
 * ARTICLE REEL CARD (RESTORED)
 * Standard Inshorts-style card.
 * Engaging, readable, shareable.
 */

import { Colors, Layout, Spacing, Type } from '@/constants/DesignSystem';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as Linking from 'expo-linking';
import React from 'react';
import { Dimensions, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width: windowWidth, height: windowHeight } = Dimensions.get('window');
const TAB_BAR_HEIGHT = 80;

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

  const handleReadMore = () => {
    if (article['Article Link']) {
      Linking.openURL(article['Article Link']);
    }
  };

  return (
    <View style={styles.container}>
      
      {/* Article Image (Top Half) */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: article['Image URL'] || 'https://images.unsplash.com/photo-1541560052-5e137f229371' }}
          style={styles.image}
          contentFit="cover"
        />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.8)']}
          style={styles.gradient}
        />
        
        {/* Category Badge */}
        <View style={styles.badge}>
            <Text style={styles.badgeText}>{article.Category?.toUpperCase() || 'NEWS'}</Text>
        </View>
      </View>

      {/* Content (Bottom Half) */}
      <View style={styles.contentContainer}>
        <Text style={styles.title} numberOfLines={3}>{article.Title}</Text>
        
        <Text style={styles.summary} numberOfLines={6}>
            {article.Summary || article.Content}
        </Text>
        
        <View style={styles.footer}>
            <Text style={styles.source}>
                {article['Company Name'] || 'DayStart'}
            </Text>
            
            <TouchableOpacity onPress={handleReadMore} style={styles.readMoreBtn}>
                <Text style={styles.readMoreText}>Read Link</Text>
                <Ionicons name="chevron-forward" size={16} color={Colors.text.primary} />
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
    backgroundColor: Colors.surface,
    overflow: 'hidden',
  },
  imageContainer: {
    height: '45%',
    width: '100%',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
  },
  badge: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
    backgroundColor: Colors.brand.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '700',
  },
  contentContainer: {
    flex: 1,
    padding: Spacing.lg,
    justifyContent: 'center',
  },
  title: {
    ...Type.title, // 28px
    fontSize: 24, 
    lineHeight: 32,
    marginBottom: Spacing.md,
    color: Colors.text.primary,
  },
  summary: {
    ...Type.body,
    fontSize: 16,
    lineHeight: 24,
    color: Colors.text.secondary,
    marginBottom: Spacing.lg,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto',
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  source: {
    ...Type.label,
    color: Colors.text.muted,
  },
  readMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  readMoreText: {
    color: Colors.text.primary,
    fontWeight: '600',
    fontSize: 14,
  },
});
