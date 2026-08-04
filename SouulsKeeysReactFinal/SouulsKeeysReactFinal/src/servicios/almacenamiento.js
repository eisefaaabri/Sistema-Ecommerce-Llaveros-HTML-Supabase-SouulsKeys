import { supabase, isSupabaseConfigured } from '@/servicios/supabase';
import { mensajeSubidaAmigable } from '@/utils/mensajesStorage';

const BUCKET = 'subidas';

/** Sube imagen y devuelve URL pública del bucket subidas. */
export async function uploadImage(userId, file, folder) {
  if (!isSupabaseConfigured || !supabase) {
    return { url: null, error: 'Servidor no configurado.' };
  }

  const ext = file.type.includes('png') ? 'png' : 'jpg';
  const path = `${folder}/${userId}/${Date.now()}.${ext}`;

  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (error) {
    console.warn('[SouulsKeys] Error al subir:', error.message);
    return { url: null, error: mensajeSubidaAmigable(error.message) };
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return { url: data.publicUrl };
}

export async function dataUrlToBlob(dataUrl) {
  const res = await fetch(dataUrl);
  return res.blob();
}

/** Subida con ruta fija (admin, imagen de producto). Reemplaza si ya existe. */
export async function subirArchivoAdmin(file, ruta, reemplazar = true) {
  if (!isSupabaseConfigured || !supabase) {
    return { url: null, error: 'Servidor no configurado.' };
  }

  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) {
    return {
      url: null,
      error: 'Debes iniciar sesión en la web antes de subir archivos al servidor.',
    };
  }

  if (reemplazar) {
    await supabase.storage.from(BUCKET).remove([ruta]);
  }

  const { error } = await supabase.storage.from(BUCKET).upload(ruta, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (error && reemplazar) {
    const retry = await supabase.storage.from(BUCKET).upload(ruta, file, {
      cacheControl: '3600',
      upsert: true,
    });
    if (retry.error) {
      console.warn('[SouulsKeys] Error al subir:', retry.error.message);
      return { url: null, error: mensajeSubidaAmigable(retry.error.message) };
    }
  } else if (error) {
    console.warn('[SouulsKeys] Error al subir:', error.message);
    return { url: null, error: mensajeSubidaAmigable(error.message) };
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(ruta);
  return { url: `${data.publicUrl}?t=${Date.now()}` };
}
