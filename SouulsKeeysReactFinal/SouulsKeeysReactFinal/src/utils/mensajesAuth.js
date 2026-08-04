/** Mensajes de autenticación en español (sin mencionar proveedores técnicos). */
export function mensajeAuthAmigable(mensaje) {
  const m = mensaje.toLowerCase();
  if (m.includes('invalid login') || m.includes('invalid credentials')) {
    return 'Correo o contraseña incorrectos. Verifica tus datos e inténtalo de nuevo.';
  }
  if (m.includes('email not confirmed') || m.includes('confirm')) {
    return 'Debes confirmar tu correo antes de iniciar sesión. Revisa tu bandeja de entrada.';
  }
  if (
    m.includes('user already registered') ||
    m.includes('already registered') ||
    m.includes('already been registered')
  ) {
    return 'Ya existe una cuenta con este correo. Prueba iniciando sesión.';
  }
  if (m.includes('signup is disabled') || m.includes('signups not allowed')) {
    return 'El registro no está habilitado en este momento. Contacta al administrador.';
  }
  if (m.includes('database') || m.includes('row-level security')) {
    return 'No se pudo crear tu perfil. Ejecuta el script fix-registro.sql en Supabase o contacta soporte.';
  }
  if (m.includes('password') && m.includes('least')) {
    return 'La contraseña debe tener al menos 6 caracteres.';
  }
  if (m.includes('invalid email')) {
    return 'El formato del correo electrónico no es válido.';
  }
  if (m.includes('network') || m.includes('fetch')) {
    return 'No pudimos conectar. Revisa tu internet e inténtalo de nuevo.';
  }
  if (m.includes('rate limit') || m.includes('too many')) {
    return 'Demasiados intentos. Espera un momento e inténtalo de nuevo.';
  }
  return 'No se pudo completar la acción. Inténtalo de nuevo en unos momentos.';
}
