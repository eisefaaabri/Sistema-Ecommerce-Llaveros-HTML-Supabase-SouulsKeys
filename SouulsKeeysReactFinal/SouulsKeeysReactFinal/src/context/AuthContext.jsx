import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { isSupabaseConfigured, supabase } from '@/servicios/supabase';
import { readLoggedIn, writeLoggedIn } from '@/utils/authSession';
import { mensajeAuthAmigable } from '@/utils/mensajesAuth';
import { esCorreoAdmin } from '@/utils/adminUtils';
import { fusionarCarritoAlIngresar } from '@/utils/cartStorage';

const AuthContext = createContext(null);

async function asegurarPerfil(userId, displayName, email) {
  if (!supabase) return;
  const { data: existe } = await supabase.from('perfiles').select('id').eq('id', userId).maybeSingle();
  if (existe) {
    await supabase
      .from('perfiles')
      .update({
        nombre_visible: displayName,
        correo: email,
        actualizado_en: new Date().toISOString(),
      })
      .eq('id', userId);
    return;
  }
  const { error } = await supabase.from('perfiles').insert({
    id: userId,
    nombre_visible: displayName,
    correo: email,
    es_admin: false,
  });
  if (error) throw error;
}

async function fetchProfile(userId) {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('perfiles')
    .select('id, nombre_visible, correo, es_admin')
    .eq('id', userId)
    .single();
  if (error || !data) return null;
  const row = data;
  return {
    id: row.id,
    nombre_visible: row.nombre_visible,
    correo: row.correo ?? null,
    es_admin: Boolean(row.es_admin),
  };
}

export function AuthProvider({ children }) {
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);

  const refreshProfile = useCallback(async () => {
    if (!user) {
      setProfile(null);
      return;
    }
    const p = await fetchProfile(user.id);
    setProfile(p);
  }, [user]);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      writeLoggedIn(!!nextSession);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      refreshProfile();
    } else {
      setProfile(null);
    }
  }, [user, refreshProfile]);

  const signIn = useCallback(async (email, password) => {
    if (!supabase) {
      writeLoggedIn(true);
      return {};
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: mensajeAuthAmigable(error.message) };

    // Fusionar carrito de invitado (localStorage) con el de la BD
    if (data.user) {
      fusionarCarritoAlIngresar(data.user.id).catch((e) =>
        console.warn('[auth] Error al fusionar carrito:', e),
      );
    }
    return {};
  }, []);

  const resetPassword = useCallback(async (email) => {
    if (!supabase) {
      return { error: 'El servicio de recuperación no está disponible en este momento.' };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/perfil',
    });
    return error ? { error: mensajeAuthAmigable(error.message) } : {};
  }, []);

  const signUp = useCallback(async (email, password, displayName) => {
    if (!supabase) {
      writeLoggedIn(true);
      return { sessionCreated: true };
    }
    const redirectTo =
      typeof window !== 'undefined'
        ? `${window.location.origin}/perfil`
        : undefined;

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { nombre_visible: displayName },
        emailRedirectTo: redirectTo,
      },
    });
    if (error) return { error: mensajeAuthAmigable(error.message) };

    if (data.user && data.user.identities && data.user.identities.length === 0) {
      return { error: 'Este correo ya se encuentra en uso. Intenta iniciar sesión.' };
    }

    // Solo actualizar perfil con el cliente si hay sesión (auth.uid() activo).
    // Sin sesión (confirmar correo), el trigger crear_perfil_nuevo_usuario ya crea el perfil.
    if (data.user && data.session) {
      try {
        await asegurarPerfil(data.user.id, displayName, email.trim());
      } catch (e) {
        const msg = e && typeof e === 'object' && 'message' in e ? String(e.message) : '';
        if (msg && !msg.includes('duplicate') && !msg.includes('unique')) {
          return { error: mensajeAuthAmigable(msg) };
        }
      }
    }

    if (data.session) {
      writeLoggedIn(true);
      // Fusionar carrito de invitado (localStorage) con el de la BD
      if (data.user) {
        fusionarCarritoAlIngresar(data.user.id).catch((e) =>
          console.warn('[auth] Error al fusionar carrito:', e),
        );
      }
      return { sessionCreated: true };
    }

    return { needsEmailConfirmation: true };
  }, []);

  const updateEmail = useCallback(
    async (email) => {
      if (!supabase || !user) return { error: 'Debes iniciar sesión para cambiar el correo.' };
      const { error } = await supabase.auth.updateUser({ email });
      if (error) return { error: mensajeAuthAmigable(error.message) };
      await supabase.from('perfiles').update({ correo: email, actualizado_en: new Date().toISOString() }).eq('id', user.id);
      await refreshProfile();
      return {};
    },
    [user, refreshProfile],
  );

  const signOut = useCallback(async () => {
    writeLoggedIn(false);
    if (supabase) await supabase.auth.signOut();
    setProfile(null);
  }, []);

  const updateDisplayName = useCallback(
    async (name) => {
      if (!supabase || !user) return { error: 'Sin sesión' };
      const { error } = await supabase
        .from('perfiles')
        .update({ nombre_visible: name, actualizado_en: new Date().toISOString() })
        .eq('id', user.id);
      if (error) return { error: mensajeAuthAmigable(error.message) };
      await refreshProfile();
      return {};
    },
    [user, refreshProfile],
  );

  const isLoggedIn = isSupabaseConfigured ? !!user : readLoggedIn();

  const isAdmin = Boolean(
    profile?.es_admin || esCorreoAdmin(profile?.correo ?? user?.email ?? null),
  );

  const value = useMemo(
    () => ({
      configured: isSupabaseConfigured,
      loading,
      user,
      session,
      profile,
      isAdmin,
      isLoggedIn,
      signIn,
      signUp,
      signOut,
      resetPassword,
      refreshProfile,
      updateDisplayName,
      updateEmail,
    }),
    [
      loading,
      user,
      session,
      profile,
      isAdmin,
      isLoggedIn,
      signIn,
      signUp,
      signOut,
      resetPassword,
      refreshProfile,
      updateDisplayName,
      updateEmail,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
