import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

const ToastContext = createContext(null);

const DURACION_MS = 3800;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const quitarToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const mostrarToast = useCallback(
    (mensaje, tipo = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev, { id, mensaje, tipo }]);
      window.setTimeout(() => quitarToast(id), DURACION_MS);
    },
    [quitarToast],
  );

  const value = useMemo(
    () => ({ toasts, mostrarToast, quitarToast }),
    [toasts, mostrarToast, quitarToast],
  );

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast debe usarse dentro de ToastProvider');
  return ctx;
}
