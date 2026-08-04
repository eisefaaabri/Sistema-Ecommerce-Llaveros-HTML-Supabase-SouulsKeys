import { detectarMarcaTarjeta, longitudNumeroTarjeta } from './tarjeta';

const KEY_DIRECCIONES = 'soulkeys-direcciones';
const KEY_TARJETAS = 'soulkeys-tarjetas';
const KEY_NOTIFICACIONES = 'soulkeys-notificaciones';
const KEY_HISTORIAL_NOTIF = 'soulkeys-notificaciones-historial';

function leer(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function guardar(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function leerDirecciones() {
  return leer(KEY_DIRECCIONES, []);
}

export function guardarDirecciones(lista) {
  guardar(KEY_DIRECCIONES, lista);
}

export function leerTarjetas() {
  const lista = leer(KEY_TARJETAS, []);
  return lista.map((t) => ({
    ...t,
    titular: t.titular?.trim() || 'Titular',
    marca: t.marca || 'desconocida',
  }));
}

export function crearTarjetaDesdeFormulario(cardNumber, cardName) {
  const digitos = cardNumber.replace(/\D/g, '');
  const marca = detectarMarcaTarjeta(digitos);
  const maxDigitos = longitudNumeroTarjeta(marca);
  if (digitos.length !== maxDigitos || !cardName.trim()) return null;
  const ultimos4 = digitos.slice(-4);
  return {
    id: `${Date.now()}-${ultimos4}`,
    ultimos4,
    marca,
    titular: cardName.trim(),
  };
}

export function guardarTarjetas(lista) {
  guardar(KEY_TARJETAS, lista);
}

export function leerNotificaciones() {
  return leer(KEY_NOTIFICACIONES, true);
}

export function guardarNotificaciones(activo) {
  guardar(KEY_NOTIFICACIONES, activo);
}

export function leerHistorialNotificaciones() {
  return leer(KEY_HISTORIAL_NOTIF, []);
}

export function agregarNotificacionHistorial(item) {
  const lista = leerHistorialNotificaciones();
  const next = [item, ...lista].slice(0, 40);
  guardar(KEY_HISTORIAL_NOTIF, next);
}

export function marcarTodasNotificacionesLeidas() {
  const lista = leerHistorialNotificaciones().map((n) => ({ ...n, leida: true }));
  guardar(KEY_HISTORIAL_NOTIF, lista);
}

export function contarNotificacionesNoLeidas() {
  return leerHistorialNotificaciones().filter((n) => !n.leida).length;
}
