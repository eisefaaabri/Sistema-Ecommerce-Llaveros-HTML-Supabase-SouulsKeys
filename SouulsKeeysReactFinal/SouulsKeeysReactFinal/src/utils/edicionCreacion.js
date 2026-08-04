const KEY = 'soulkeys-editar-creacion';

export function guardarCreacionParaEditar(creacion) {
  sessionStorage.setItem(KEY, JSON.stringify(creacion));
}

export function leerCreacionParaEditar() {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    sessionStorage.removeItem(KEY);
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function limpiarCreacionParaEditar() {
  sessionStorage.removeItem(KEY);
}
