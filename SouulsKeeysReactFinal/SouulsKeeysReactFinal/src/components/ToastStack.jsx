import { CheckCircle2, Info, X, AlertCircle } from 'lucide-react';
import { useToast } from '@/context/ToastContext';

export default function ToastStack() {
  const { toasts, quitarToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed bottom-4 right-4 z-[300] flex max-w-[min(100vw-2rem,22rem)] flex-col gap-2"
      aria-live="polite"
      aria-relevant="additions"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-xl backdrop-blur-sm ${
            t.tipo === 'success'
              ? 'border-[#7865B8]/50 bg-[#2a2a2e]/95'
              : t.tipo === 'error'
                ? 'border-red-500/40 bg-[#2a1a1a]/95'
                : 'border-white/20 bg-[#2a2a2e]/95'
          }`}
        >
          {t.tipo === 'success' ? (
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#7865B8]" />
          ) : t.tipo === 'error' ? (
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-red-400" />
          ) : (
            <Info className="mt-0.5 size-5 shrink-0 text-blue-400" />
          )}
          <p className="flex-1 font-['Poppins',sans-serif] text-sm leading-snug text-white">{t.mensaje}</p>
          <button
            type="button"
            onClick={() => quitarToast(t.id)}
            className="shrink-0 rounded p-0.5 text-white/50 hover:text-white"
            aria-label="Cerrar aviso"
          >
            <X className="size-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
