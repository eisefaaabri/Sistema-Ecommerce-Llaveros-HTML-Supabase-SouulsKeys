import { Volume2, VolumeX } from 'lucide-react';
import { useSpeech } from '@/utils/hooks/useSpeech';
import { formatMonedaUsd } from '@/utils/moneda';

export default function ListenButton({
  text,
  label = 'Escuchar descripción',
  className = '',
  compact = false,
  variant = 'default',
}) {
  const { supported, speaking, speak, stop } = useSpeech();

  if (!supported) return null;

  const isIcon = variant === 'icon';

  return (
    <button
      type="button"
      onClick={() => (speaking ? stop() : speak(text))}
      className={
        isIcon
          ? `touch-target inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white transition-colors hover:border-[#7865B8]/50 hover:bg-[#7865B8]/25 ${className}`
          : `touch-target inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/5 font-['Poppins',sans-serif] text-sm text-white transition-colors hover:border-[#7865B8]/50 hover:bg-[#7865B8]/20 ${compact ? 'px-3 py-2' : 'px-4 py-2.5'} ${className}`
      }
      aria-label={speaking ? 'Detener lectura' : label}
      title={label}
    >
      {speaking ? <VolumeX className="size-4 shrink-0" /> : <Volume2 className="size-4 shrink-0" />}
      {!isIcon && !compact ? <span>{speaking ? 'Detener' : label}</span> : null}
    </button>
  );
}

export function productListenText(product) {
  const material =
    product.material === 'acrilico'
      ? 'acrílico'
      : product.material.charAt(0).toUpperCase() + product.material.slice(1);
  return [
    product.name,
    `Precio ${formatMonedaUsd(product.price)}`,
    product.description,
    `Material ${material}`,
    `Tamaño ${product.size}`,
  ].join('. ');
}
