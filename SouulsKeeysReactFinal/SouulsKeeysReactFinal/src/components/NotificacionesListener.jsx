import { useEffect } from 'react';
import { useToast } from '@/context/ToastContext';
import { EVENTO_NOTIFICACION_PEDIDO } from '@/utils/notificacionesPedido';

/** Muestra toasts cuando hay avisos de pedido y las notificaciones están activadas. */
export default function NotificacionesListener() {
  const { mostrarToast } = useToast();

  useEffect(() => {
    const handler = (event) => {
      const detail = event.detail;
      if (!detail?.titulo) return;
      mostrarToast(`${detail.titulo}: ${detail.mensaje}`, 'info');
    };
    window.addEventListener(EVENTO_NOTIFICACION_PEDIDO, handler);
    return () => window.removeEventListener(EVENTO_NOTIFICACION_PEDIDO, handler);
  }, [mostrarToast]);

  return null;
}
