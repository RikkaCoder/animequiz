import { createContext, useCallback, useContext, useEffect, useState, type PropsWithChildren } from 'react';
import { supabase } from '@/lib/supabase';
import { mapProfile } from '@/lib/mappers';
import { useAuth } from '@/hooks/useAuth';
import type { Profile } from '@/types';

interface ProfileContextValue {
  profile: Profile | null;
  loading: boolean;
  creaProfile: (nickname: string, avatarId: string) => Promise<void>;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: PropsWithChildren) {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    (async () => {
      try {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();
        setProfile(data ? mapProfile(data) : null);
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
    <ProfileContext.Provider value={{ profile, loading, creaProfile }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile must be used within ProfileProvider');
  return ctx;
}
