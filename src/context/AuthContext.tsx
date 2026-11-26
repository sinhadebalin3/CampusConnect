import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { demoStore } from '../lib/demoData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  isOfflinePreviewEnabled,
  setOfflinePreviewEnabled,
} from '../services/campusService';
import type { ClubMembership, Profile, UserRole } from '../types/database';

interface AuthContextValue {
  profile: Profile | null;
  clubMemberships: ClubMembership[];
  activeClubId: string | null;
  loading: boolean;
  isConfigured: boolean;
  offlinePreview: boolean;
  enableOfflinePreview: (role?: UserRole) => void;
  disableOfflinePreview: () => void;
  switchPreviewRole: (role: UserRole) => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUpStudent: (payload: {
    fullName: string;
    email: string;
    password: string;
    studentId?: string;
    department?: string;
  }) => Promise<{ requiresEmailConfirmation: boolean }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const PREVIEW_ROLE_KEY = 'campus_connect_preview_role';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [clubMemberships, setClubMemberships] = useState<ClubMembership[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [offlinePreview, setOfflinePreview] = useState<boolean>(() =>
    isOfflinePreviewEnabled()
  );

  const loadPreviewPersona = useCallback((role: UserRole) => {
    const matched =
      demoStore.profiles.find((p) => p.role === role) ?? demoStore.profiles[0];
    setProfile(matched);
    if (matched.role === 'club_member') {
      setClubMemberships(
        demoStore.clubMemberships.filter((m) => m.profile_id === matched.id)
      );
    } else {
      setClubMemberships([]);
    }
    try {
      window.sessionStorage.setItem(PREVIEW_ROLE_KEY, role);
    } catch {
      // ignore
    }
  }, []);

  const loadLiveProfile = useCallback(async (userId: string) => {
    if (!supabase) return;
    const { data: profData, error: profErr } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (profErr) {
      console.error('Failed to load user profile:', profErr);
      setProfile(null);
      setClubMemberships([]);
      return;
    }

    if (!profData) {
      setProfile(null);
      setClubMemberships([]);
      return;
    }

    const typedProfile = profData as Profile;
    setProfile(typedProfile);

    if (typedProfile.role === 'club_member' || typedProfile.role === 'admin') {
      const { data: membershipData } = await supabase
        .from('club_members')
        .select('*, club:clubs(*)')
        .eq('profile_id', userId);
      setClubMemberships((membershipData ?? []) as ClubMembership[]);
    } else {
      setClubMemberships([]);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (offlinePreview) {
      const savedRole =
        (window.sessionStorage.getItem(PREVIEW_ROLE_KEY) as UserRole | null) ??
        'student';
      loadPreviewPersona(savedRole);
      return;
    }
    if (!supabase) return;
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      await loadLiveProfile(data.user.id);
    }
  }, [loadLiveProfile, loadPreviewPersona, offlinePreview]);

  useEffect(() => {
    let mounted = true;

    async function init() {
      if (!isSupabaseConfigured) {
        if (isOfflinePreviewEnabled()) {
          const savedRole =
            (window.sessionStorage.getItem(PREVIEW_ROLE_KEY) as UserRole | null) ??
            'student';
          loadPreviewPersona(savedRole);
        } else {
          setProfile(null);
          setClubMemberships([]);
        }
        if (mounted) setLoading(false);
        return;
      }

      if (!supabase) {
        if (mounted) setLoading(false);
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        await loadLiveProfile(session.user.id);
      }
      if (mounted) setLoading(false);
    }

    void init();

    if (!supabase) return;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        void loadLiveProfile(session.user.id);
      } else {
        setProfile(null);
        setClubMemberships([]);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadLiveProfile, loadPreviewPersona]);

  const enableOfflinePreview = useCallback(
    (role: UserRole = 'student') => {
      if (isSupabaseConfigured) return;
      setOfflinePreviewEnabled(true);
      setOfflinePreview(true);
      loadPreviewPersona(role);
    },
    [loadPreviewPersona]
  );

  const disableOfflinePreview = useCallback(() => {
    setOfflinePreviewEnabled(false);
    setOfflinePreview(false);
    setProfile(null);
    setClubMemberships([]);
  }, []);

  const switchPreviewRole = useCallback(
    (role: UserRole) => {
      if (!offlinePreview) return;
      loadPreviewPersona(role);
    },
    [loadPreviewPersona, offlinePreview]
  );

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      throw new Error(
        'Supabase is not configured. Configure .env credentials or use Offline Preview Mode to inspect the UI.'
      );
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;
    if (data.user) {
      await loadLiveProfile(data.user.id);
    }
  }, [loadLiveProfile]);

  const signUpStudent = useCallback(
    async (payload: {
      fullName: string;
      email: string;
      password: string;
      studentId?: string;
      department?: string;
    }) => {
      if (!supabase) {
        throw new Error(
          'Supabase is not configured. Configure .env credentials before registering live accounts.'
        );
      }
      // Security: Role is NEVER passed or trusted from client for admin/club privileges.
      // Database trigger handle_new_user() enforces role = 'student'.
      const { data, error } = await supabase.auth.signUp({
        email: payload.email.trim(),
        password: payload.password,
        options: {
          data: {
            full_name: payload.fullName.trim(),
            student_id: payload.studentId?.trim() || '',
            department: payload.department?.trim() || '',
          },
        },
      });
      if (error) throw error;
      const requiresEmailConfirmation = Boolean(data.user && !data.session);
      if (data.session?.user) {
        await loadLiveProfile(data.session.user.id);
      }
      return { requiresEmailConfirmation };
    },
    [loadLiveProfile]
  );

  const signOut = useCallback(async () => {
    if (offlinePreview) {
      setProfile(null);
      setClubMemberships([]);
      return;
    }
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setProfile(null);
    setClubMemberships([]);
  }, [offlinePreview]);

  const activeClubId = clubMemberships[0]?.club_id ?? null;

  return (
    <AuthContext.Provider
      value={{
        profile,
        clubMemberships,
        activeClubId,
        loading,
        isConfigured: isSupabaseConfigured,
        offlinePreview,
        enableOfflinePreview,
        disableOfflinePreview,
        switchPreviewRole,
        signIn,
        signUpStudent,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
