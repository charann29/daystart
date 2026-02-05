import { DarkTheme, Layout, Spacing, Typography } from '@/constants/DesignSystem';
import { useTheme } from '@/context/ThemeContext';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function ProfileScreen() {
  const router = useRouter();
  const { themeMode, setThemeMode, isDark } = useTheme();
  const [userEmail, setUserEmail] = useState('');
  const [stats, setStats] = useState({
    articlesRead: 0,
    bookmarks: 0,
    likes: 0,
  });

  useEffect(() => {
    loadUserData();
    loadStats();
  }, []);

  const loadUserData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      setUserEmail(user.email || '');
    }
  };

  const loadStats = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get bookmarks count
      const { data: bookmarks } = await supabase
        .from('user_interactions')
        .select('id')
        .eq('user_id', user.id)
        .eq('bookmarked', true);

      // Get likes count
      const { data: likes } = await supabase
        .from('user_interactions')
        .select('id')
        .eq('user_id', user.id)
        .eq('liked', true);

      setStats({
        articlesRead: (bookmarks?.length || 0) + (likes?.length || 0),
        bookmarks: bookmarks?.length || 0,
        likes: likes?.length || 0,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const triggerHaptic = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleLogout = async () => {
    triggerHaptic();
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await supabase.auth.signOut();
              router.replace('/');
            } catch (error) {
              console.error('Error signing out:', error);
            }
          },
        },
      ]
    );
  };

  const handleEditInterests = () => {
    triggerHaptic();
    router.push('/edit-interests');
  };

  const handleThemeChange = (mode: 'light' | 'dark' | 'system') => {
    triggerHaptic();
    setThemeMode(mode);
  };

  const MenuItem = ({ 
    icon, 
    title, 
    subtitle, 
    onPress, 
    showChevron = true,
    rightElement 
  }: {
    icon: string;
    title: string;
    subtitle?: string;
    onPress?: () => void;
    showChevron?: boolean;
    rightElement?: React.ReactNode;
  }) => (
    <TouchableOpacity 
      style={styles.menuItem} 
      onPress={onPress}
      activeOpacity={0.7}
      disabled={!onPress}
    >
      <View style={styles.menuItemLeft}>
        <View style={styles.iconContainer}>
          <Ionicons name={icon as any} size={22} color={DarkTheme.brand.primary} />
        </View>
        <View style={styles.menuItemContent}>
          <Text style={styles.menuItemTitle}>{title}</Text>
          {subtitle && <Text style={styles.menuItemSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      {rightElement || (showChevron && (
        <Ionicons name="chevron-forward" size={20} color={DarkTheme.text.muted} />
      ))}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header with Gradient */}
        <LinearGradient
          colors={[DarkTheme.brand.primary, DarkTheme.brand.primary + '80']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          <View style={styles.header}>
            <View style={styles.avatarContainer}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {userEmail.charAt(0).toUpperCase()}
                </Text>
              </View>
            </View>
            <Text style={styles.userName}>{userEmail.split('@')[0]}</Text>
            <Text style={styles.userEmail}>{userEmail}</Text>
          </View>
        </LinearGradient>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.articlesRead}</Text>
            <Text style={styles.statLabel}>Articles Read</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.bookmarks}</Text>
            <Text style={styles.statLabel}>Bookmarks</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.likes}</Text>
            <Text style={styles.statLabel}>Likes</Text>
          </View>
        </View>

        {/* Personalization Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>PERSONALIZATION</Text>
          <View style={styles.card}>
            <MenuItem
              icon="heart-outline"
              title="Edit Interests"
              subtitle="Customize your news feed"
              onPress={handleEditInterests}
            />
          </View>
        </View>

        {/* Appearance Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>APPEARANCE</Text>
          <View style={styles.card}>
            <MenuItem
              icon="contrast-outline"
              title="Theme"
              subtitle={themeMode === 'system' ? 'System' : themeMode === 'dark' ? 'Dark' : 'Light'}
              showChevron={false}
              rightElement={
                <View style={styles.themeButtons}>
                  <TouchableOpacity
                    style={[styles.themeButton, themeMode === 'light' && styles.themeButtonActive]}
                    onPress={() => handleThemeChange('light')}
                  >
                    <Ionicons 
                      name="sunny" 
                      size={18} 
                      color={themeMode === 'light' ? 'white' : DarkTheme.text.tertiary} 
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.themeButton, themeMode === 'dark' && styles.themeButtonActive]}
                    onPress={() => handleThemeChange('dark')}
                  >
                    <Ionicons 
                      name="moon" 
                      size={18} 
                      color={themeMode === 'dark' ? 'white' : DarkTheme.text.tertiary} 
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.themeButton, themeMode === 'system' && styles.themeButtonActive]}
                    onPress={() => handleThemeChange('system')}
                  >
                    <Ionicons 
                      name="phone-portrait-outline" 
                      size={18} 
                      color={themeMode === 'system' ? 'white' : DarkTheme.text.tertiary} 
                    />
                  </TouchableOpacity>
                </View>
              }
            />
          </View>
        </View>

        {/* Account Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ACCOUNT</Text>
          <View style={styles.card}>
            <MenuItem
              icon="log-out-outline"
              title="Logout"
              subtitle="Sign out of your account"
              onPress={handleLogout}
            />
          </View>
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appInfoText}>DayStart v1.0.0</Text>
          <Text style={styles.appInfoText}>Made with ❤️ for news lovers</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DarkTheme.background,
  },
  scrollContent: {
    paddingBottom: Spacing.xxxl,
  },
  headerGradient: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: Spacing.xxxl,
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  avatarContainer: {
    marginBottom: Spacing.lg,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  avatarText: {
    ...Typography.presets.display,
    fontSize: 36,
    color: 'white',
  },
  userName: {
    ...Typography.presets.h1,
    fontSize: 24,
    color: 'white',
    marginBottom: Spacing.xs,
  },
  userEmail: {
    ...Typography.presets.body,
    color: 'rgba(255,255,255,0.8)',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    marginTop: -Spacing.xxl,
    gap: Spacing.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: DarkTheme.surface,
    borderRadius: Layout.radius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: DarkTheme.border,
    ...Layout.shadows.md,
  },
  statValue: {
    ...Typography.presets.h1,
    fontSize: 28,
    color: DarkTheme.brand.primary,
    marginBottom: Spacing.xs,
  },
  statLabel: {
    ...Typography.presets.caption,
    color: DarkTheme.text.tertiary,
  },
  section: {
    marginTop: Spacing.xl,
    paddingHorizontal: Spacing.xl,
  },
  sectionTitle: {
    ...Typography.presets.label,
    color: DarkTheme.text.muted,
    marginBottom: Spacing.md,
  },
  card: {
    backgroundColor: DarkTheme.surface,
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
    borderColor: DarkTheme.border,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: DarkTheme.border,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: Layout.radius.md,
    backgroundColor: DarkTheme.brand.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  menuItemContent: {
    flex: 1,
  },
  menuItemTitle: {
    ...Typography.presets.body,
    color: DarkTheme.text.primary,
    fontWeight: '600',
    marginBottom: 2,
  },
  menuItemSubtitle: {
    ...Typography.presets.bodySmall,
    color: DarkTheme.text.tertiary,
  },
  themeButtons: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  themeButton: {
    width: 36,
    height: 36,
    borderRadius: Layout.radius.md,
    backgroundColor: DarkTheme.surfaceElevated,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: DarkTheme.border,
  },
  themeButtonActive: {
    backgroundColor: DarkTheme.brand.primary,
    borderColor: DarkTheme.brand.primary,
  },
  appInfo: {
    alignItems: 'center',
    marginTop: Spacing.xxxl,
    paddingHorizontal: Spacing.xl,
  },
  appInfoText: {
    ...Typography.presets.caption,
    color: DarkTheme.text.muted,
    marginBottom: Spacing.xs,
  },
});
