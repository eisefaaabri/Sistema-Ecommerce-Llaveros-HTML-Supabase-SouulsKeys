import { useEffect, useState, useCallback } from 'react';
import { X, ArrowLeft, Heart } from 'lucide-react';
import { obtenerGaleria, toggleGalleryLike } from '@/servicios/galeria';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import ImagenProducto from '@/components/ImagenProducto';
import SiteImage from '@/components/SiteImage';
import { IMAGENES_SITIO } from '@/utils/data/siteImages';
import { useRefetchOnVisible } from '@/utils/hooks/useRefetchOnVisible';

function BotonMeGusta({
  image,
  disabled,
  onToggle,
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onToggle(image);
      }}
      className="inline-flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1.5 text-white backdrop-blur-sm transition-colors hover:bg-black/70 disabled:opacity-50"
      aria-label={image.likedByMe ? 'Quitar me gusta' : 'Dar me gusta'}
      aria-pressed={image.likedByMe}
    >
      <Heart
        className={`h-4 w-4 shrink-0 transition-colors ${image.likedByMe ? 'fill-[#7865B8] text-[#7865B8]' : 'text-white'
          }`}
      />
      <span className="font-['Poppins',sans-serif] text-xs tabular-nums">{image.likes}</span>
    </button>
  );
}

export default function PaginaGaleria({ onNavigateToHome }) {
  const { user } = useAuth();
  const { mostrarToast } = useToast();
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  const cerrarLightbox = useCallback(() => setSelectedImage(null), []);

  const cargarGaleria = useCallback(() => {
    setLoading(true);
    obtenerGaleria(user?.id ?? null).then((items) => {
      setImages(items);
      setLoading(false);
    });
  }, [user?.id]);

  useEffect(() => {
    cargarGaleria();
  }, [cargarGaleria]);

  useRefetchOnVisible(cargarGaleria);

  const actualizarImagen = (id, likes, likedByMe) => {
    setImages((prev) => prev.map((img) => (img.id === id ? { ...img, likes, likedByMe } : img)));
    setSelectedImage((prev) => (prev?.id === id ? { ...prev, likes, likedByMe } : prev));
  };

  const handleToggleLike = async (image) => {
    if (togglingId) return;
    setTogglingId(image.id);
    const result = await toggleGalleryLike(image.id, user?.id ?? null, image.likes);
    setTogglingId(null);

    if (result.error) {
      mostrarToast(result.error, 'error');
      return;
    }

    actualizarImagen(image.id, result.likes, result.liked);
    if (result.liked) {
      mostrarToast('¡Gracias por tu me gusta!', 'success');
    }
  };

  useEffect(() => {
    if (!selectedImage) return;
    const onKey = (e) => {
      if (e.key === 'Escape') cerrarLightbox();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedImage, cerrarLightbox]);

  return (
    <div className="w-full bg-[#121212]">
      <div className="page-container max-w-[1400px] pt-6">
        <button
          type="button"
          onClick={onNavigateToHome}
          className="group mb-6 flex items-center gap-2 text-white/70 transition-all hover:text-white"
        >
          <ArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
          <span className="font-['Poppins',sans-serif] text-[14px]">Volver al inicio</span>
        </button>
      </div>

      <div className="page-container mb-8 max-w-[1400px]">
        <SiteImage
          src={IMAGENES_SITIO.galeriaBanner}
          alt="Galería de inspiración"
          className="mb-6 h-40 w-full rounded-xl object-cover md:h-52"
        />
        <p className="max-w-2xl font-['Poppins',sans-serif] text-[16px] text-white/70">
          Explora diseños creados por nuestra comunidad. Pulsa el corazón para dar me gusta (cuenta con
          sesión o como visitante en este navegador).
        </p>
      </div>

      <div className="page-container max-w-[1400px] pb-12">
        {loading ? (
          <p className="py-12 text-center text-white/60">Cargando galería…</p>
        ) : (
          <div className="columns-1 gap-3 sm:columns-2 md:columns-3 lg:columns-4 xl:columns-5">
            {images.map((image) => (
              <article key={image.id} className="group mb-3 w-full break-inside-avoid">
                <div
                  className="relative overflow-hidden rounded-lg bg-[#1a1824]"
                  style={{ height: `${image.height}px` }}
                >
                  <button
                    type="button"
                    className="h-full w-full cursor-pointer text-left"
                    onClick={() => setSelectedImage(image)}
                  >
                    <ImagenProducto src={image.imageUrl} alt={image.title} className="h-full w-full" />
                    <div className="pointer-events-none absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 via-transparent to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      <p className="font-['Poppins',sans-serif] text-sm font-medium text-white">
                        {image.title}
                      </p>
                    </div>
                  </button>
                  <div className="absolute right-2 top-2 z-10">
                    <BotonMeGusta
                      image={image}
                      disabled={togglingId === image.id}
                      onToggle={handleToggleLike}
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {selectedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selectedImage.title}
          onClick={cerrarLightbox}
        >
          <div
            className="relative inline-block max-h-[90vh] max-w-[min(100%,48rem)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={cerrarLightbox}
              className="absolute right-2 top-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/70 text-white shadow-lg transition-colors hover:bg-black/90"
              aria-label="Cerrar imagen"
            >
              <X className="h-6 w-6" />
            </button>
            <img
              src={selectedImage.imageUrl}
              alt={selectedImage.title}
              className="max-h-[85vh] max-w-full rounded-lg object-contain"
            />
            <div className="mt-3 flex flex-col items-center gap-2 sm:flex-row sm:justify-center">
              <p className="text-center font-['Poppins',sans-serif] text-sm text-white md:text-base">
                {selectedImage.title}
              </p>
              <BotonMeGusta
                image={selectedImage}
                disabled={togglingId === selectedImage.id}
                onToggle={handleToggleLike}
              />
            </div>
            <p className="mt-1 text-center font-['Poppins',sans-serif] text-xs text-white/50">
              Pulsa fuera de la imagen o Esc para cerrar
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
