/** Mensajes amigables para errores de subida de archivos. */
export function mensajeSubidaAmigable(mensaje) {
  const m = mensaje.toLowerCase();
  if (m.includes('row-level security') || m.includes('policy')) {
    return 'No tienes permiso para subir aquí. En Supabase ejecuta de nuevo supabase/storage.sql (incluye política SELECT para reemplazar logo), cierra sesión en la web y vuelve a entrar.';
  }
  if (m.includes('already exists') || m.includes('duplicate')) {
    return 'Ese archivo ya existe. Se intentará reemplazarlo; si falla, ejecuta storage.sql en Supabase.';
  }
  if (m.includes('payload too large') || m.includes('entity too large')) {
    return 'La imagen es demasiado grande. Usa una menor a 5 MB.';
  }
  if (m.includes('not authenticated') || m.includes('jwt')) {
    return 'Debes iniciar sesión para subir imágenes al servidor.';
  }
  if (m.includes('rate limit') || m.includes('too many')) {
    return 'Demasiadas subidas seguidas. Espera un minuto e inténtalo de nuevo.';
  }
  return `No se pudo subir: ${mensaje}`;
}
