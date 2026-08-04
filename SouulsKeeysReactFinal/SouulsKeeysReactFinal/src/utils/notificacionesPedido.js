import {
  agregarNotificacionHistorial,
  leerNotificaciones,
} from './perfilLocal';

export const EVENTO_NOTIFICACION_PEDIDO = 'soulkeys-notificacion-pedido';

export function notificarPedidoSiActivo(titulo, mensaje) {
  if (!leerNotificaciones()) return;

  const item = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    titulo,
    mensaje,
    creadoEn: new Date().toISOString(),
    leida: false,
  };
  agregarNotificacionHistorial(item);

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(EVENTO_NOTIFICACION_PEDIDO, { detail: { titulo, mensaje } }),
    );
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(titulo, { body: mensaje, tag: item.id });
      } catch {
        /* navegador sin soporte completo */
      }
    }
  }
}

export async function solicitarPermisoNotificacionesNavegador() {
  if (typeof window === 'undefined' || !('Notification' in window)) return null;
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';
  try {
    return await Notification.requestPermission();
  } catch {
    return null;
  }
}
