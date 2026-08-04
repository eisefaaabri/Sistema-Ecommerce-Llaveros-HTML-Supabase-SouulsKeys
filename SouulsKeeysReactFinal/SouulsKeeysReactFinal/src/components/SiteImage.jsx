import { useState } from 'react';
import { IMAGENES_SITIO } from '@/utils/data/siteImages';
import { urlImagenVisible } from '@/utils/urlImagen';

export default function SiteImage({
  src,
  alt,
  className = 'h-full w-full object-cover',
  fallback = IMAGENES_SITIO.productoDefecto('default'),
  width,
  height,
  fetchpriority,
}) {
  const [failed, setFailed] = useState(false);
  const visible = urlImagenVisible(src);
  const url = visible && !failed ? visible : fallback;

  // When fetchpriority is high, the image should load eagerly (not lazy)
  const isEager = fetchpriority === 'high';

  return (
    <img
      key={url}
      src={url}
      alt={alt}
      loading={isEager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={fetchpriority}
      className={className}
      width={width}
      height={height}
      onError={() => setFailed(true)}
    />
  );
}
