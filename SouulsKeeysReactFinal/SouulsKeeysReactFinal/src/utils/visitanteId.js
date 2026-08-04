const KEY = 'soulkeys-visitante-id';

/** Identificador anónimo estable en este navegador (para likes sin cuenta). */
export function obtenerIdVisitante() {
  try {
    let id = localStorage.getItem(KEY);
    if (!id || id.length < 8) {
      id =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `v-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return `v-${Date.now()}`;
  }
}
