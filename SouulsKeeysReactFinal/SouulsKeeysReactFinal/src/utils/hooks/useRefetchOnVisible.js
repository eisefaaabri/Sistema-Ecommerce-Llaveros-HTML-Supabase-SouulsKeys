import { useEffect } from 'react';

/** Vuelve a cargar datos cuando el usuario regresa a la pestaña (otro dispositivo pudo actualizar). */
export function useRefetchOnVisible(refetch) {
  useEffect(() => {
    const ejecutar = () => {
      if (document.visibilityState === 'visible') void refetch();
    };
    document.addEventListener('visibilitychange', ejecutar);
    window.addEventListener('focus', ejecutar);
    return () => {
      document.removeEventListener('visibilitychange', ejecutar);
      window.removeEventListener('focus', ejecutar);
    };
  }, [refetch]);
}
