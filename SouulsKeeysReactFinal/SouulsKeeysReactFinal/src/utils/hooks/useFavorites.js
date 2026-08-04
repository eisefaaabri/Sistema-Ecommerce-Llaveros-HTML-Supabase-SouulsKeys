import { useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '@/servicios/supabase';

const FAVORITES_KEY = 'souulskeys_favorites';
const FAVORITES_UPDATED_EVENT = 'FAVORITES_UPDATED';

// Funciones locales (Sincronas)
export function getLocalFavoriteIds() {
  try {
    const data = localStorage.getItem(FAVORITES_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function setLocalFavoriteIds(ids) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
  window.dispatchEvent(new Event(FAVORITES_UPDATED_EVENT));
}

// Hook Principal
export function useFavorites(userId) {
  const [favoriteIds, setFavoriteIds] = useState(getLocalFavoriteIds());
  const [isSyncing, setIsSyncing] = useState(false);

  // 1. Sincronización inicial con la Base de Datos al iniciar sesión
  const syncWithDatabase = useCallback(async () => {
    if (!userId || !isSupabaseConfigured || !supabase) return;

    setIsSyncing(true);
    try {
      // a) Subir favoritos locales pendientes a la nube
      const localIds = getLocalFavoriteIds();
      if (localIds.length > 0) {
        const inserts = localIds.map((id) => ({ id_usuario: userId, id_producto: id }));
        await supabase.from('favoritos').upsert(inserts, { onConflict: 'id_usuario, id_producto' }).select();
        localStorage.removeItem(FAVORITES_KEY);
      }

      // b) Descargar todos los favoritos de la base de datos
      const { data, error } = await supabase
        .from('favoritos')
        .select('id_producto')
        .eq('id_usuario', userId);

      if (!error && data) {
        const dbIds = data.map((row) => row.id_producto);
        setFavoriteIds(dbIds);
      }
    } catch (err) {
      console.error('Error sincronizando favoritos:', err);
    } finally {
      setIsSyncing(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) {
      void syncWithDatabase();
    } else {
      setFavoriteIds(getLocalFavoriteIds());
    }
  }, [userId, syncWithDatabase]);

  // 2. Escuchar cambios locales (para multi-pestaña o cuando no hay login)
  useEffect(() => {
    if (userId) return;

    const handleUpdate = () => {
      setFavoriteIds(getLocalFavoriteIds());
    };
    
    window.addEventListener(FAVORITES_UPDATED_EVENT, handleUpdate);
    window.addEventListener('storage', (e) => {
      if (e.key === FAVORITES_KEY) handleUpdate();
    });

    return () => {
      window.removeEventListener(FAVORITES_UPDATED_EVENT, handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [userId]);

  // 3. Acción de alternar (Toggle)
  const toggleFavorite = async (productId) => {
    const isFav = favoriteIds.includes(productId);
    const newFavorites = isFav
      ? favoriteIds.filter((id) => id !== productId)
      : [...favoriteIds, productId];

    // Optimistic UI Update
    setFavoriteIds(newFavorites);

    if (userId && isSupabaseConfigured && supabase) {
      if (isFav) {
        await supabase
          .from('favoritos')
          .delete()
          .match({ id_usuario: userId, id_producto: productId });
      } else {
        await supabase
          .from('favoritos')
          .insert({ id_usuario: userId, id_producto: productId });
      }
    } else {
      setLocalFavoriteIds(newFavorites);
    }
  };

  return {
    favoriteIds,
    toggleFavorite,
    isFavorite: (id) => favoriteIds.includes(id),
    favoriteCount: favoriteIds.length,
    isSyncing,
  };
}
