import { createContext, useCallback, useContext, useEffect, useState, type PropsWithChildren } from 'react';
import { supabase } from '@/lib/supabase';
import { mapProfile } from '@/lib/mappers';
import { useAuth } from '@/hooks/useAuth';
import type { Profile } from '@/types';

interface ProfileContextValue {
  profile: Profile | null;
  loading: boolean;
  errore: boolean;
  ricarica: () => void;
  creaProfile: (nickname: string, avatarId: string) => Promise<void>;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: PropsWithChildren) {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [errore, setErrore] = useState(false);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      setLoading(false);
      setErrore(false);
      return;
    }
    setLoading(true);
    setErrore(false);
    let active = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();
        if (!active) return;
        // error = rete/server; data = null = profilo non ancora creato (onboarding)
        if (error) throw error;
        setProfile(data ? mapProfile(data) : null);
      } catch {
        if (active) setErrore(true);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [user]);

  const ricarica = useCallback(() => {
    if (!user) return;
    setLoading(true);
    setErrore(false);
    (async () => {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();
        if (error) throw error;
        setProfile(data ? mapProfile(data) : null);
      } catch {
        setErrore(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  const creaProfile = useCallback(
    async (nickname: string, avatarId: string) => {
      if (!user) throw new Error('Utente non autenticato');
      const { data, error } = await supabase
        .from('profiles')
        .insert({ id: user.id, nickname, avatar_id: avatarId })
        .select()
        .single();
      if (error) throw error;
      setProfile(mapProfile(data));
    },
    [user]
  );

  return (
    <ProfileContext.Provider value={{ profile, loading, errore, ricarica, creaProfile }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile must be used within ProfileProvider');
  return ctx;
}
