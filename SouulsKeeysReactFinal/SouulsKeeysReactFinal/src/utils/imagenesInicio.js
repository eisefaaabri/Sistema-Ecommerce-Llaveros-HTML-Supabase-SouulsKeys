import { useState, useEffect } from 'react';
import { obtenerConfiguracionesMultiples, guardarConfiguracionSitio } from '@/servicios/configSitio';
import { IMAGENES_SITIO } from '@/utils/data/siteImages';

const CACHE_KEY = 'soulkeys-imagenes-inicio';
export const EVENTO_IMAGENES_ACTUALIZADAS = 'soulkeys-images-updated';

// Claves en Supabase (configuracion_sitio)
export const KEYS_IMAGENES_INICIO = {
  hero: 'img_inicio_hero',
  categoriaPin: 'img_cat_pin',
  categoriaLlavero: 'img_cat_llavero',
  categoriaAcrilico: 'img_cat_acrilico',
  categoriaExplorar: 'img_cat_explorar',
  popular1: 'img_popular1',
  popular2: 'img_popular2',
  popular3: 'img_popular3',
  popular4: 'img_popular4',
  galeriaBanner: 'img_galeria_banner',
};

/**
 * Obtiene las imágenes desde el LocalStorage (caché).
 * Si no hay caché o falta una imagen, usa las imágenes por defecto (`siteImages.ts`).
 */
export function obtenerImagenesInicioLocales() {
  let cache = {};
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) cache = JSON.parse(raw);
  } catch {
    // ignorar error de parseo o localStorage bloqueado
  }

  // Fusionamos la caché con los defaults (los defaults siempre ganan si la caché está vacía)
  const finalImages = {};
  for (const [memKey, memValue] of Object.entries(IMAGENES_SITIO)) {
    if (memKey in KEYS_IMAGENES_INICIO) {
      finalImages[memKey] = cache[memKey] || (typeof memValue === 'string' ? memValue : '');
    }
  }

  return finalImages;
}

/**
 * Lee las imágenes desde Supabase, actualiza la caché local y dispara evento.
 */
export async function sincronizarImagenesDesdeServidor() {
  const llavesBD = Object.values(KEYS_IMAGENES_INICIO);
  const dataBD = await obtenerConfiguracionesMultiples(llavesBD);

  // Mapeamos los resultados de BD de vuelta a nuestras claves locales
  const currentLocal = obtenerImagenesInicioLocales();
  let changed = false;
  const nuevas = { ...currentLocal };

  for (const [memKey, dbKey] of Object.entries(KEYS_IMAGENES_INICIO)) {
    const dbValue = dataBD[dbKey];
    if (dbValue && dbValue !== currentLocal[memKey]) {
      nuevas[memKey] = dbValue;
      changed = true;
    }
  }

  if (changed) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(nuevas));
    } catch {}
    window.dispatchEvent(new Event(EVENTO_IMAGENES_ACTUALIZADAS));
  }
}

/**
 * Guarda una sola imagen en Supabase y actualiza la caché.
 */
export async function guardarImagenInicioSitio(llaveLocal, url) {
  const dbKey = KEYS_IMAGENES_INICIO[llaveLocal];
  const r = await guardarConfiguracionSitio(dbKey, url);
  if (r.error) return r;

  // Actualizar caché
  const locales = obtenerImagenesInicioLocales();
  locales[llaveLocal] = url;
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(locales));
  } catch {}
  
  window.dispatchEvent(new Event(EVENTO_IMAGENES_ACTUALIZADAS));
  return {};
}

/**
 * Hook para componentes de React: devuelve las imágenes inmediatamente desde caché
 * y se auto-actualiza cuando la sincronización de fondo termina o un admin cambia algo.
 */
export function useImagenesInicio() {
  const [imagenes, setImagenes] = useState(obtenerImagenesInicioLocales);

  useEffect(() => {
    // Sincronizar en background al montar
    sincronizarImagenesDesdeServidor();

    const handler = () => {
      setImagenes(obtenerImagenesInicioLocales());
    };

    window.addEventListener(EVENTO_IMAGENES_ACTUALIZADAS, handler);
    return () => window.removeEventListener(EVENTO_IMAGENES_ACTUALIZADAS, handler);
  }, []);

  return imagenes;
}
