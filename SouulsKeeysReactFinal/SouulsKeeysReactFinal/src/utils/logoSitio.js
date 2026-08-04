import { guardarLogoUrlRemoto, obtenerLogoUrlRemoto } from '@/servicios/configSitio';

const KEY = 'soulkeys-logo-url';
const DEFAULT = './souulskeys-logo.png';

export const EVENTO_LOGO_ACTUALIZADO = 'soulkeys-logo-updated';

/** Logo en caché local (primer pintado rápido). */
export function obtenerLogoSitio() {
  try {
    return localStorage.getItem(KEY) || DEFAULT;
  } catch {
    return DEFAULT;
  }
}

function cachearLogoLocal(url) {
  try {
    localStorage.setItem(KEY, url);
  } catch {
    /* quota / modo privado */
  }
  window.dispatchEvent(new Event(EVENTO_LOGO_ACTUALIZADO));
}

/** Lee el logo desde Supabase y actualiza la caché local. */
export async function sincronizarLogoDesdeServidor() {
  const remoto = await obtenerLogoUrlRemoto();
  if (remoto) {
    cachearLogoLocal(remoto);
    return remoto;
  }
  return obtenerLogoSitio();
}

/** Guarda en Supabase + caché local (todos los dispositivos ven el mismo logo). */
export async function guardarLogoSitio(url) {
  const limpia = url.trim();
  if (!limpia) return { error: 'URL de logo vacía.' };

  const remoto = await guardarLogoUrlRemoto(limpia);
  if (remoto.error) return remoto;

  cachearLogoLocal(limpia);
  return {};
}
