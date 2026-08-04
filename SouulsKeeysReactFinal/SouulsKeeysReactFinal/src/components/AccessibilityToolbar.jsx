import { useState } from 'react';
import { Volume2, VolumeX, Type, Accessibility } from 'lucide-react';
import { useSpeech } from '@/utils/hooks/useSpeech';

export default function AccessibilityToolbar() {
  const { supported, speaking, speakMainContent, stop } = useSpeech();
  const [largeText, setLargeText] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);

  const toggleLargeText = () => {
    const next = !largeText;
    setLargeText(next);
    document.documentElement.classList.toggle('a11y-large-text', next);
  };

  if (!supported) {
    return null;
  }

  return (
    <div
      className="fixed bottom-24 right-4 z-[90] flex flex-col items-end gap-2 lg:bottom-4"
      role="region"
      aria-label="Accesibilidad"
    >
      {panelOpen && (
        <div className="w-[min(100vw-2rem,260px)] rounded-xl border border-white/10 bg-[#2A2A2E]/95 p-3 shadow-xl backdrop-blur-sm">
          <p className="mb-2 font-['Poppins',sans-serif] text-xs font-semibold uppercase tracking-wide text-[#c4b5fd]">
            Accesibilidad
          </p>
          <p className="mb-3 font-['Poppins',sans-serif] text-[11px] leading-snug text-white/60">
            Escucha el contenido principal de esta página. En el catálogo, abre un producto para
            escuchar solo ese artículo.
          </p>
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={speakMainContent}
              disabled={speaking}
              className="flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#7865B8] px-3 py-2 font-['Poppins',sans-serif] text-xs font-medium text-white hover:bg-[#6554a8] disabled:opacity-60"
            >
              <Volume2 className="size-3.5 shrink-0" />
              Escuchar página
            </button>
            <button
              type="button"
              onClick={stop}
              disabled={!speaking}
              className="flex min-h-10 items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2 font-['Poppins',sans-serif] text-xs text-white/90 hover:bg-white/5 disabled:opacity-40"
            >
              <VolumeX className="size-3.5 shrink-0" />
              Detener
            </button>
            <button
              type="button"
              onClick={toggleLargeText}
              className={`flex min-h-10 items-center justify-center gap-2 rounded-lg border px-3 py-2 font-['Poppins',sans-serif] text-xs transition-colors ${
                largeText
                  ? 'border-[#7865B8] bg-[#7865B8]/20 text-white'
                  : 'border-white/15 text-white/90 hover:bg-white/5'
              }`}
              aria-pressed={largeText}
            >
              <Type className="size-3.5 shrink-0" />
              {largeText ? 'Texto normal' : 'Texto más grande'}
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setPanelOpen((o) => !o)}
        className="flex size-11 items-center justify-center rounded-full bg-[#2A2A2E] text-white shadow-lg ring-1 ring-white/15 transition-colors hover:bg-[#7865B8] hover:ring-[#7865B8]/40"
        aria-label={panelOpen ? 'Cerrar menú de accesibilidad' : 'Abrir accesibilidad'}
        aria-expanded={panelOpen}
        aria-haspopup="dialog"
      >
        <Accessibility className="size-5" />
      </button>

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {speaking ? 'Leyendo contenido en voz alta' : ''}
      </div>
    </div>
  );
}
