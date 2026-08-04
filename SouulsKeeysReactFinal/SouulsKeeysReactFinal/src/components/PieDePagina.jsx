import { useState } from 'react';
import { Volume2, VolumeX, Type } from 'lucide-react';
import { useSpeech } from '@/utils/hooks/useSpeech';
import { getPagePath, getPagePathWithQuery, getCatalogPath, getCatalogPopularPath } from '@/rutas';

const footerLinkClass =
  "touch-target inline-block font-['Poppins',sans-serif] text-sm text-[#b0b0b0] hover:text-[#7865B8]";

export default function PieDePagina() {
  const { supported, speaking, speakMainContent, stop } = useSpeech();
  const [largeText, setLargeText] = useState(false);

  const toggleLargeText = () => {
    const next = !largeText;
    setLargeText(next);
    document.documentElement.classList.toggle('a11y-large-text', next);
  };

  return (
    <footer className="border-t border-black/20 bg-[#2A2A2E] py-10 md:py-12">
      <div className="page-container grid gap-8 md:grid-cols-2 lg:grid-cols-5 lg:gap-10">
        <div>
          <h3 className="mb-3 font-['Poppins',sans-serif] text-base font-medium uppercase tracking-wide text-white md:text-lg">
            SouulsKeys
          </h3>
          <p className="mb-4 font-['Poppins',sans-serif] text-sm leading-relaxed text-[#b0b0b0]">
            Somos un equipo apasionado por materializar tus ideas en piezas únicas de alta calidad, acompañándote en cada paso del proceso de diseño.
          </p>
          <a href={getPagePath('home')} className={footerLinkClass}>
            Ir al inicio
          </a>
        </div>
        <div>
          <h3 className="mb-3 font-['Poppins',sans-serif] text-base font-medium uppercase tracking-wide text-white md:text-lg">
            Productos
          </h3>
          <ul className="space-y-2">
            <li>
              <a href={getCatalogPath('pines-metalicos')} className={footerLinkClass}>
                Pines metálicos
              </a>
            </li>
            <li>
              <a href={getCatalogPath('llaveros-resina')} className={footerLinkClass}>
                Llaveros de resina
              </a>
            </li>
            <li>
              <a href={getCatalogPath('accesorios-acrilico')} className={footerLinkClass}>
                Accesorios de acrílico
              </a>
            </li>
            <li>
              <a href={getCatalogPopularPath()} className={footerLinkClass}>
                Más populares
              </a>
            </li>
            <li>
              <a href={getPagePath('catalog')} className={footerLinkClass}>
                Ver todo el catálogo
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-['Poppins',sans-serif] text-base font-medium uppercase tracking-wide text-white md:text-lg">
            Crear y explorar
          </h3>
          <ul className="space-y-2">
            <li>
              <a href={getPagePath('customization')} className={footerLinkClass}>
                Personalizar diseño
              </a>
            </li>
            <li>
              <a href={getPagePath('creations')} className={footerLinkClass}>
                Mis creaciones
              </a>
            </li>
            <li>
              <a href={getPagePath('gallery')} className={footerLinkClass}>
                Galería de inspiración
              </a>
            </li>
            <li>
              <a href={getPagePath('cart')} className={footerLinkClass}>
                Mi carrito
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-['Poppins',sans-serif] text-base font-medium uppercase tracking-wide text-white md:text-lg">
            Ayuda y cuenta
          </h3>
          <ul className="space-y-2">
            <li>
              <a href={getPagePath('tracking')} className={footerLinkClass}>
                Seguimiento de envío
              </a>
            </li>
            <li>
              <a
                href={getPagePathWithQuery('profile', { tab: 'orders' })}
                className={footerLinkClass}
              >
                Mis pedidos
              </a>
            </li>
            <li>
              <a
                href={getPagePathWithQuery('profile', { tab: 'settings' })}
                className={footerLinkClass}
              >
                Configuración de cuenta
              </a>
            </li>
            <li>
              <a href={getPagePath('profile')} className={footerLinkClass}>
                Mi perfil
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-['Poppins',sans-serif] text-base font-medium uppercase tracking-wide text-white md:text-lg">
            Accesibilidad
          </h3>
          <ul className="space-y-3">
            {supported && (
              <li>
                <button
                  type="button"
                  onClick={speaking ? stop : speakMainContent}
                  className="flex items-center gap-2 font-['Poppins',sans-serif] text-sm text-[#b0b0b0] transition-colors hover:text-[#7865B8]"
                >
                  {speaking ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
                  {speaking ? 'Detener lectura' : 'Escuchar página'}
                </button>
              </li>
            )}
            <li>
              <button
                type="button"
                onClick={toggleLargeText}
                className="flex items-center gap-2 font-['Poppins',sans-serif] text-sm text-[#b0b0b0] transition-colors hover:text-[#7865B8]"
              >
                <Type className="size-4" />
                {largeText ? 'Texto normal' : 'Texto más grande'}
              </button>
            </li>
          </ul>
        </div>
      </div>
      <div className="page-container mt-8 border-t border-white/10 pt-6 md:mt-10 md:pt-8">
        <p className="text-center font-['Poppins',sans-serif] text-sm text-[#b0b0b0]">
          © 2026 SouulsKeys. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
