import { supabase } from '@/lib/supabase';
import { Session, User } from '@supabase/supabase-js';
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';

type AuthContextType = {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  hasCompletedOnboarding: boolean;
  refreshOnboardingStatus: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  isLoading: true,
  hasCompletedOnboarding: false,
  refreshOnboardingStatus: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isStartupFinished, setIsStartupFinished] = useState(false);
  const isStartupFinishedRef = useRef(false); // Used inside listener to avoid stale closure
  const [isAuthInternalLoading, setIsAuthInternalLoading] = useState(true);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);

  // Computed isLoading: True if either internal auth is working OR the 2s branding window is open
  const isLoading = isAuthInternalLoading || !isStartupFinished;

  const checkOnboarding = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('user_interests')
        .select('user_id')
        .eq('user_id', userId)
        .limit(1);
      
      if (error) throw error;
      
      const completed = data && data.length > 0;
      setHasCompletedOnboarding(completed);
      return completed;
    } catch (error) {
      console.error('Error checking onboarding status:', error);
      setHasCompletedOnboarding(false);
      return false;
    }
  };

  const refreshOnboardingStatus = async () => {
    if (user) {
      await checkOnboarding(user.id);
    }
  };

  useEffect(() => {
    // 1. Mandatory 2-second branding timer
    const brandingTimer = setTimeout(() => {
      console.log('DEBUG: 2s Branding timer finished');
      setIsStartupFinished(true);
      isStartupFinishedRef.current = true;
    }, 2000);

    // 2. Safety "Kill Switch" - Never hang for more than 5s
    const safetyTimer = setTimeout(() => {
      if (!isStartupFinishedRef.current) {
        console.log('DEBUG: Safety timeout fired - forcing branding end');
        setIsStartupFinished(true);
        isStartupFinishedRef.current = true;
        setIsAuthInternalLoading(false);
      }
    }, 5000);

    // 3. Auth Initialization
    const initializeAuth = async () => {
      try {
        setIsAuthInternalLoading(true);
        const { data: { session } } = await supabase.auth.getSession();
        setSession(session);
        const currentUser = session?.user ?? null;
        setUser(currentUser);
        
        if (currentUser) {
          await checkOnboarding(currentUser.id);
        }
      } catch (error) {
        console.error('DEBUG: Auth initialization error:', error);
      } finally {
        setIsAuthInternalLoading(false);
        console.log('DEBUG: Internal auth initialization finished');
      }
    };

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('DEBUG: Auth state change:', event, session?.user?.id);
      
      // We only want to show the branding moment again if this is a NEW sign-in
      // and NOT the initial startup event or a background refresh.
      if (event === 'SIGNED_IN' && isStartupFinishedRef.current) {
        console.log('DEBUG: User signed in - showing premium transition');
        setIsStartupFinished(false);
        isStartupFinishedRef.current = false;
        setTimeout(() => {
          setIsStartupFinished(true);
          isStartupFinishedRef.current = true;
        }, 2000);
      }

      setIsAuthInternalLoading(true);
      try {
        setSession(session);
        const currentUser = session?.user ?? null;
        setUser(currentUser);
        
        if (currentUser) {
          await checkOnboarding(currentUser.id);
        } else {
          setHasCompletedOnboarding(false);
        }
      } finally {
        setIsAuthInternalLoading(false);
      }
    });

    return () => {
      clearTimeout(brandingTimer);
      clearTimeout(safetyTimer);
      subscription.unsubscribe();
    };
  }, []); // Run only on mount

  return (
    <AuthContext.Provider value={{ 
      user, 
      session, 
      isLoading, 
      hasCompletedOnboarding, 
      refreshOnboardingStatus 
    }}>
      {children}
    </AuthContext.Provider>
  );
}
