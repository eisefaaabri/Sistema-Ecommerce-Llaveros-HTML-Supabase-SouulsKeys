import { supabase, isSupabaseConfigured } from '@/servicios/supabase';

const CLAVE_LOGO = 'logo_url';

export async function obtenerLogoUrlRemoto() {
  if (!isSupabaseConfigured || !supabase) return null;

  const { data, error } = await supabase
    .from('configuracion_sitio')
    .select('valor')
    .eq('clave', CLAVE_LOGO)
    .maybeSingle();

  if (error) {
    console.warn('[SouulsKeys] Logo remoto:', error.message);
    return null;
  }

  const url = String(data?.valor ?? '').trim();
  return url || null;
}

export async function guardarLogoUrlRemoto(url) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: 'Servidor no configurado.' };
  }

  const { error } = await supabase.from('configuracion_sitio').upsert(
    {
      clave: CLAVE_LOGO,
      valor: url.trim(),
      actualizado_en: new Date().toISOString(),
    },
    { onConflict: 'clave' },
  );

  if (error) {
    console.warn('[SouulsKeys] Guardar logo:', error.message);
    return { error: 'No se pudo guardar el logo en el servidor.' };
  }
  return {};
}

/** Obtiene múltiples claves de configuración a la vez */
export async function obtenerConfiguracionesMultiples(claves) {
  if (!isSupabaseConfigured || !supabase || claves.length === 0) return {};

  const { data, error } = await supabase
    .from('configuracion_sitio')
    .select('clave, valor')
    .in('clave', claves);

  if (error) {
    console.warn('[SouulsKeys] Leer múltiples configs:', error.message);
    return {};
  }

  const result = {};
  for (const row of data || []) {
    result[row.clave] = row.valor;
  }
  return result;
}

/** Guarda cualquier clave de configuración */
export async function guardarConfiguracionSitio(clave, valor) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: 'Servidor no configurado.' };
  }

  const { error } = await supabase.from('configuracion_sitio').upsert(
    {
      clave,
      valor: valor.trim(),
      actualizado_en: new Date().toISOString(),
    },
    { onConflict: 'clave' },
  );

  if (error) {
    console.warn(`[SouulsKeys] Guardar config ${clave}:`, error.message);
    return { error: `No se pudo guardar la configuración: ${error.message}` };
  }
  return {};
}
