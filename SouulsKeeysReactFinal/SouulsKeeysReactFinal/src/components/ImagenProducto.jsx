import SiteImage from '@/components/SiteImage';
import { IMAGENES_SITIO } from '@/utils/data/siteImages';

export default function ImagenProducto({
  src,
  alt,
  className = 'h-full w-full object-cover',
  fallbackSeed = 'default',
}) {
  return (
    <SiteImage
      src={src}
      alt={alt}
      className={className}
      fallback={IMAGENES_SITIO.productoDefecto(fallbackSeed)}
    />
  );
}
