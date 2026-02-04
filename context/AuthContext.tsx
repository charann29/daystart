import { supabase } from '@/lib/supabase';
import { Session, User } from '@supabase/supabase-js';
import React, { createContext, useContext, useEffect, useState } from 'react';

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
  const [isLoading, setIsLoading] = useState(true);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);

  const checkOnboarding = async (userId: string) => {
    try {
      console.log('Checking onboarding for user:', userId);
      const { data, error } = await supabase
        .from('user_interests')
        .select('id')
        .eq('user_id', userId)
        .limit(1);
      
      if (error) {
        console.log('Check Onboarding ERROR:', error);
        throw error;
      };
      
      const completed = data && data.length > 0;
      console.log('Onboarding check result (Data):', data, 'Completed:', completed);
      setHasCompletedOnboarding(completed);
    } catch (error) {
      console.log('Error checking onboarding status (CATCH):', error);
      setHasCompletedOnboarding(false);
    }
  };

  const refreshOnboardingStatus = async () => {
    if (user) {
      await checkOnboarding(user.id);
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      
      if (currentUser) {
        await checkOnboarding(currentUser.id);
      }
      setIsLoading(false);
    };

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session);
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      
      if (currentUser) {
        await checkOnboarding(currentUser.id);
      } else {
        setHasCompletedOnboarding(false);
      }
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, session, isLoading, hasCompletedOnboarding, refreshOnboardingStatus }}>
      {children}
    </AuthContext.Provider>
  );
}
