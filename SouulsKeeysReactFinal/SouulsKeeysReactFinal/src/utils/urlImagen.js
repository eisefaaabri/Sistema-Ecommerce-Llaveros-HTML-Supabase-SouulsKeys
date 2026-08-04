/** Normaliza URL de imagen para reducir caché obsoleto del navegador/CDN. */
export function urlImagenVisible(url) {
  if (!url?.trim()) return undefined;
  const limpia = url.trim();
  if (!limpia.includes('supabase.co/storage/')) return limpia;

  try {
    const parsed = new URL(limpia);
    if (!parsed.searchParams.has('t') && !parsed.searchParams.has('v')) {
      parsed.searchParams.set('v', String(Math.floor(Date.now() / 60_000)));
    }
    return parsed.toString();
  } catch {
    return limpia;
  }
}
