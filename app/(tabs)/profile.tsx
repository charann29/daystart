import { Colors } from '@/constants/DesignSystem';
import { useTheme } from '@/context/ThemeContext';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Stack, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Dimensions,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const { width } = Dimensions.get('window');

export default function ProfileScreen() {
  const router = useRouter();
  const { themeMode, setThemeMode } = useTheme();
  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName] = useState('');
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
      const fullName = user.user_metadata?.full_name || user.user_metadata?.name;
      setUserName(fullName || user.email?.split('@')[0] || 'User');
    }
  };

  const loadStats = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: bookmarks } = await supabase
        .from('user_interactions')
        .select('id')
        .eq('user_id', user.id)
        .eq('bookmarked', true);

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

  const MenuItem = ({ 
    icon, 
    title, 
    subtitle, 
    onPress, 
    showChevron = true,
    rightElement,
    accentColor = Colors.brand.primary
  }: {
    icon: string;
    title: string;
    subtitle?: string;
    onPress?: () => void;
    showChevron?: boolean;
    rightElement?: React.ReactNode;
    accentColor?: string;
  }) => (
    <TouchableOpacity 
      style={styles.menuItem} 
      onPress={onPress}
      activeOpacity={0.7}
      disabled={!onPress}
    >
      <View style={styles.menuItemLeft}>
        <View style={[styles.iconContainer, { backgroundColor: accentColor + '15' }]}>
          <Ionicons name={icon as any} size={20} color={accentColor} />
        </View>
        <View style={styles.menuItemContent}>
          <Text style={styles.menuItemTitle}>{title}</Text>
          {subtitle && <Text style={styles.menuItemSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      {rightElement || (showChevron && (
        <Ionicons name="chevron-forward" size={16} color={Colors.text.muted} />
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
        {/* Profile Header */}
        <View style={styles.header}>
            <View style={styles.avatarWrapper}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarInitial}>
                        {userName.charAt(0).toUpperCase() || 'P'}
                    </Text>
                </View>
            </View>
            <Text style={styles.userName}>{userName}</Text>
            <Text style={styles.userEmail}>{userEmail}</Text>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{stats.articlesRead}</Text>
            <Text style={styles.statLabel}>ARTICLES</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{stats.bookmarks}</Text>
            <Text style={styles.statLabel}>BOOKMARKS</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{stats.likes}</Text>
            <Text style={styles.statLabel}>LIKES</Text>
          </View>
        </View>

        {/* Content Sections */}
        <View style={styles.sectionsContainer}>
            {/* Personalization Section */}
            <View style={styles.section}>
                <Text style={styles.sectionHeader}>PERSONALIZATION</Text>
                <View style={styles.card}>
                    <MenuItem
                    icon="heart"
                    title="Edit Interests"
                    subtitle="Customize your news feed"
                    onPress={handleEditInterests}
                    />
                    <MenuItem
                    icon="notifications"
                    title="Notifications"
                    subtitle="Manage your alerts"
                    onPress={() => triggerHaptic()}
                    />
                </View>
            </View>

            {/* Appearance Section */}
            <View style={styles.section}>
                <Text style={styles.sectionHeader}>APPEARANCE</Text>
                <View style={styles.card}>
                    <MenuItem
                        icon="moon"
                        title="Theme"
                        subtitle="Dark Mode"
                        showChevron={false}
                        rightElement={
                            <View style={styles.themeToggle}>
                                <TouchableOpacity 
                                    style={[styles.themePill, themeMode === 'light' && styles.themePillActive]}
                                    onPress={() => { triggerHaptic(); setThemeMode('light'); }}
                                >
                                    <Ionicons name="sunny-outline" size={14} color={themeMode === 'light' ? '#000' : '#888'} />
                                </TouchableOpacity>
                                <TouchableOpacity 
                                    style={[styles.themePill, themeMode === 'dark' && styles.themePillActive]}
                                    onPress={() => { triggerHaptic(); setThemeMode('dark'); }}
                                >
                                    <Ionicons name="moon" size={14} color={themeMode === 'dark' ? '#000' : '#888'} />
                                </TouchableOpacity>
                            </View>
                        }
                    />
                </View>
            </View>

            {/* Account Section */}
            <View style={styles.section}>
                <Text style={styles.sectionHeader}>ACCOUNT</Text>
                <View style={styles.card}>
                    <MenuItem
                        icon="log-out"
                        title="Logout"
                        subtitle="Sign out of your account"
                        onPress={handleLogout}
                        accentColor="#EF4444"
                    />
                </View>
            </View>
        </View>

        {/* App Footer */}
        <View style={styles.footer}>
            <Text style={styles.footerVersion}>ELITE NEWS V2.4.0</Text>
            <Text style={styles.footerCopyright}>Made with 💛 for news lovers</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  scrollContent: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 100,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatarWrapper: {
    marginBottom: 20,
    position: 'relative',
  },
  avatar: {
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 3,
    borderColor: Colors.brand.primary,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
    // Shadow for more depth
    shadowColor: Colors.brand.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
  },
  avatarInitial: {
    fontSize: 50,
    fontFamily: Platform.OS === 'ios' ? 'PlayfairDisplay_700Bold' : 'serif',
    color: Colors.brand.primary,
  },
  userName: {
    fontSize: 28,
    fontFamily: Platform.OS === 'ios' ? 'PlayfairDisplay_700Bold' : 'serif',
    color: Colors.brand.primary,
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: Colors.text.secondary,
    letterSpacing: 0.5,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  statBox: {
    width: (width - 60) / 3,
    height: 100,
    backgroundColor: '#111',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#222',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontFamily: Platform.OS === 'ios' ? 'PlayfairDisplay_700Bold' : 'serif',
    color: Colors.brand.primary,
    marginBottom: 6,
  },
  statLabel: {
    fontSize: 10,
    color: Colors.text.tertiary,
    fontWeight: '700',
    letterSpacing: 1,
  },
  sectionsContainer: {
    paddingHorizontal: 20,
  },
  section: {
    marginBottom: 28,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.text.muted,
    letterSpacing: 1.5,
    marginBottom: 12,
    marginLeft: 4,
  },
  card: {
    backgroundColor: '#151515',
    borderRadius: 20,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  menuItemContent: {
    flex: 1,
  },
  menuItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginBottom: 2,
  },
  menuItemSubtitle: {
    fontSize: 12,
    color: Colors.text.tertiary,
  },
  themeToggle: {
    flexDirection: 'row',
    backgroundColor: '#222',
    borderRadius: 20,
    padding: 4,
    gap: 4,
  },
  themePill: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  themePillActive: {
    backgroundColor: Colors.brand.primary,
  },
  footer: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  footerVersion: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.text.muted,
    letterSpacing: 2,
    marginBottom: 8,
  },
  footerCopyright: {
    fontSize: 13,
    color: Colors.text.secondary,
  },
});
