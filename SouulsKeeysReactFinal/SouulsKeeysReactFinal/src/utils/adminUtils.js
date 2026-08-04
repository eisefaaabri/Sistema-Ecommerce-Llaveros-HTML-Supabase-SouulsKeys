/** Correos con acceso de administrador (lista en .env, separados por coma). */
export function correosAdminConfigurados() {
  const raw = import.meta.env.VITE_ADMIN_EMAILS;
  if (!raw?.trim()) return [];
  return raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function esCorreoAdmin(correo) {
  if (!correo) return false;
  return correosAdminConfigurados().includes(correo.trim().toLowerCase());
}
