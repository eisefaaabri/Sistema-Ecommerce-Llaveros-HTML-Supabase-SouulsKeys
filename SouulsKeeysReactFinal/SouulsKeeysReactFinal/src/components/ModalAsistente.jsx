import { useEffect } from 'react';
import { X } from 'lucide-react';
import DesignWizard from '@/components/DesignWizard';

export default function ModalAsistente({ open, onClose }) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assistant-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="flex h-[min(90dvh,720px)] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#121212] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#2A2A2E] px-4 py-3 md:px-5">
          <div className="min-w-0">
            <h2
              id="assistant-modal-title"
              className="font-['Poppins',sans-serif] text-base font-semibold text-white md:text-lg"
            >
              Asistente de diseño
            </h2>
            <p className="font-['Poppins',sans-serif] text-xs text-white/55">
              Guía opcional · puedes cerrar en cualquier momento
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="touch-target flex size-11 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-black/30 text-white transition-colors hover:border-[#7865B8]/60 hover:bg-[#7865B8]/30"
            aria-label="Cerrar asistente"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col">
          <DesignWizard embedded onClose={onClose} />
        </div>
      </div>
    </div>
  );
}
