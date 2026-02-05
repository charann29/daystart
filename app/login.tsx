/**
 * AUTHENTICATION (RESTORED)
 * Friendly, Social, Standard.
 */

import { Colors, Layout, Spacing } from '@/constants/DesignSystem';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { Stack, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

// Completes the OAuth flow on web
WebBrowser.maybeCompleteAuthSession();

export default function Login() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true); // Toggle logic
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Warm up browser for faster load (Native only)
  useEffect(() => {
    if (Platform.OS !== 'web') {
      WebBrowser.warmUpAsync();
      return () => {
        WebBrowser.coolDownAsync();
      };
    }
  }, []);

  const performOAuth = async () => {
    setLoading(true);
    setErrorMsg('');
    const redirectUrl = Linking.createURL('/'); 

    try {
      if (Platform.OS === 'web') {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: redirectUrl,
          },
        });
        if (error) throw error;
      } else {
        const { data, error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: redirectUrl,
            skipBrowserRedirect: true,
          },
        });

        if (error) throw error;

        if (data?.url) {
          const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUrl);
          if (result.type === 'success' && result.url) {
            const url = new URL(result.url);
            
            // Handle implicit flow (tokens in hash)
            if (url.hash) {
                const params = new URLSearchParams(url.hash.replace('#', ''));
                const access_token = params.get('access_token');
                const refresh_token = params.get('refresh_token');

                if (access_token && refresh_token) {
                    const { error } = await supabase.auth.setSession({
                        access_token,
                        refresh_token,
                    });
                    if (error) throw error;
                    // Give AuthContext time to update, then navigate
                    setTimeout(() => {
                      router.replace('/');
                    }, 100);
                    console.log('Session set via implicit flow');
                    return; // Success
                }
            }

            // Handle PKCE flow (code in query)
            const code = url.searchParams.get('code');
            if (code) {
                const { error } = await supabase.auth.exchangeCodeForSession(code);
                if (error) throw error;
                console.log('Session set via PKCE flow');
                return; // Success
            }
          }
        }
      }
    } catch (e: any) {
      setErrorMsg(`Error: ${e.message}\n\nRedirect URL used:\n${redirectUrl}\n\nPlease add this URL to your Supabase Auth Redirect URLs.`);
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAuth = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({ 
          email, 
          password,
          options: {
            data: {
              full_name: fullName,
              phone: phone,
            },
          }
        });
        if (error) throw error;
        else setErrorMsg('Check your email for confirmation!');
      }
    } catch (e: any) {
      setErrorMsg(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />

      {/* Premium gradient background instead of image */}
      <View style={styles.gradientBg} />

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={styles.content}
      >
        <View style={styles.responsiveContainer}>

          {/* Logo/Branding Section */}
          <Animated.View entering={FadeInUp.delay(100).duration(600)} style={styles.brandSection}>
            <Text style={styles.logo}>dayStart.ai</Text>
            <Text style={styles.tagline}>Your premium news experience</Text>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(200).duration(600)} style={styles.header}>
            <Text style={styles.title}>{isLogin ? 'Welcome Back' : 'Create Account'}</Text>
            <Text style={styles.subtitle}>
              {isLogin ? 'Sign in to continue reading.' : 'Join dayStart today.'}
            </Text>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(400).duration(600)} style={styles.form}>
            
            {/* Social Buttons */}
            <View style={styles.socialRow}>
              <TouchableOpacity style={styles.socialBtn} onPress={performOAuth} disabled={loading}>
                <Ionicons name="logo-google" size={24} color={Colors.text.primary} />
                <Text style={styles.socialText}>Continue with Google</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.divider}>
              <View style={styles.line} />
              <Text style={styles.dividerText}>OR EMAIL</Text>
              <View style={styles.line} />
            </View>

            <View style={styles.inputs}>
              {!isLogin && (
                <>
                  <TextInput
                    style={styles.input}
                    placeholder="Full Name"
                    placeholderTextColor={Colors.text.muted}
                    value={fullName}
                    onChangeText={setFullName}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Phone Number"
                    placeholderTextColor={Colors.text.muted}
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                  />
                </>
              )}
              <TextInput
                style={styles.input}
                placeholder="Email Address"
                placeholderTextColor={Colors.text.muted}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
              />
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor={Colors.text.muted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            {isLogin && (
              <TouchableOpacity>
                <Text style={styles.forgotText}>Forgot Password?</Text>
              </TouchableOpacity>
            )}

            {errorMsg ? <Text style={styles.error}>{errorMsg}</Text> : null}

            <TouchableOpacity 
              style={styles.actionBtn}
              onPress={handleAuth}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text style={styles.actionBtnText}>{isLogin ? 'Sign In' : 'Sign Up'}</Text>
              )}
            </TouchableOpacity>

            <View style={styles.footer}>
              <Text style={styles.footerText}>
                {isLogin ? "Don't have an account?" : "Already have an account?"}
              </Text>
              <TouchableOpacity onPress={() => setIsLogin(!isLogin)}>
                <Text style={styles.linkText}>
                  {isLogin ? 'Sign Up' : 'Sign In'}
                </Text>
              </TouchableOpacity>
            </View>

          </Animated.View>

        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  gradientBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.background,
    // Subtle gradient for depth
    opacity: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  responsiveContainer: {
    width: '100%',
    maxWidth: 440, // Slightly wider for better web experience
    paddingHorizontal: Spacing.xl,
    ...Platform.select({
      web: {
        paddingHorizontal: Spacing.xxl,
      },
    }),
  },
  brandSection: {
    alignItems: 'center',
    marginBottom: Spacing.xxl,
  },
  logo: {
    fontSize: 32,
    fontWeight: '700',
    color: Colors.brand.primary,
    fontStyle: 'italic',
    letterSpacing: -0.5,
    marginBottom: Spacing.xs,
  },
  tagline: {
    fontSize: 14,
    color: Colors.text.tertiary,
    letterSpacing: 0.5,
  },
  header: {
    marginBottom: Spacing.xl,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
  form: {
    gap: Spacing.lg,
  },
  socialRow: {
    marginBottom: Spacing.sm,
  },
  socialBtn: {
    height: 56,
    backgroundColor: Colors.surface,
    borderRadius: Layout.radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  socialText: {
    color: Colors.text.primary,
    fontWeight: '600',
    fontSize: 16,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  dividerText: {
    fontSize: 12,
    color: Colors.text.muted,
    fontWeight: '600',
    letterSpacing: 1,
  },
  inputs: {
    gap: Spacing.md,
  },
  input: {
    height: 54,
    backgroundColor: Colors.surface,
    borderRadius: Layout.radius.md,
    paddingHorizontal: Spacing.lg,
    color: Colors.text.primary,
    fontSize: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  forgotText: {
    alignSelf: 'flex-end',
    color: Colors.brand.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  error: {
    color: Colors.error,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 20,
  },
  actionBtn: {
    height: 54,
    backgroundColor: Colors.brand.primary,
    borderRadius: Layout.radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  actionBtnText: {
    color: Colors.text.inverse,
    fontWeight: '700',
    fontSize: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: Spacing.md,
  },
  footerText: {
    color: Colors.text.secondary,
    fontSize: 15,
  },
  linkText: {
    color: Colors.brand.primary,
    fontWeight: '700',
    fontSize: 15,
  },
});
