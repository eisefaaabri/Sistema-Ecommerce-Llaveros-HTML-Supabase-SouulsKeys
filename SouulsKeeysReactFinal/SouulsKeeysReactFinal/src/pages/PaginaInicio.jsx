import { useState, useEffect } from 'react';
import ModalAsistente from '@/components/ModalAsistente';
import SiteImage from '@/components/SiteImage';
import ImagenProducto from '@/components/ImagenProducto';
import ModalDetalleProducto from '@/components/ModalDetalleProducto';
import ModalNotificacion from '@/components/ModalNotificacion';
import TarjetaProducto from '@/components/TarjetaProducto';
import { useImagenesInicio } from '@/utils/imagenesInicio';
import { getCatalogPath, getCatalogPopularPath, getPagePath } from '@/rutas';
import { obtenerProductos } from '@/servicios/productos';
import { agregarAlCarrito } from '@/utils/cartStorage';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { formatMonedaUsd } from '@/utils/moneda';

// Categorías se definen dinámicamente dentro del componente ahora para usar las imágenes del hook

const cardLinkClass =
  'group block shrink-0 snap-start w-[75%] sm:w-auto overflow-hidden rounded-lg text-left outline-none transition-transform hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-[#7865B8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121212]';

export default function PaginaInicio({
  onNavigateToCustomization,
  onNavigateToGallery,
}) {
  const { user } = useAuth();
  const { mostrarToast } = useToast();
  const [mostrarAsistente, setMostrarAsistente] = useState(false);
  const [popularProducts, setPopularProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showNotification, setShowNotification] = useState(false);
  const imgs = useImagenesInicio();

  useEffect(() => {
    obtenerProductos().then((all) => {
      const populares = all.filter((p) => p.popular).slice(0, 4);
      setPopularProducts(populares);
    });
  }, []);

  const handleAddToCart = async (product, quantity = 1) => {
    await agregarAlCarrito(user?.id, {
      name: product.name,
      price: product.price,
      quantity,
      material: product.material,
      size: product.size,
      imageUrl: product.imageUrl,
      productId: product.id,
    });
    setSelectedProduct(null);
    setShowNotification(true);
    mostrarToast(`«${product.name}» agregado al carrito`, 'success');
  };

  const CATEGORIAS_INICIO = [
    { id: 'pines-metalicos', imagen: imgs.categoriaPin, titulo: 'Pines metálicos' },
    { id: 'llaveros-resina', imagen: imgs.categoriaLlavero, titulo: 'Llaveros de resina' },
    { id: 'accesorios-acrilico', imagen: imgs.categoriaAcrilico, titulo: 'Accesorios acrílico' },
  ];

  return (
    <>
      <div className="page-container pb-12 pt-6">
        <SiteImage
          src={imgs.hero}
          alt="Accesorios personalizados SouulsKeys"
          className="w-full max-h-[220px] rounded-xl object-cover sm:max-h-[280px] md:max-h-[340px] lg:max-h-[380px]"
          fetchpriority="high"
          width={1600}
          height={700}
        />

        <h1 className="mt-8 text-center font-['Poppins',sans-serif] text-hero font-medium uppercase tracking-wide text-white">
          Tus recuerdos, transformados en accesorios
        </h1>

        <section className="mt-12 text-center md:mt-16">
          <h2 className="font-['Poppins',sans-serif] text-section-title font-semibold uppercase tracking-wide text-white">
            Crea accesorios que cuenten tu historia
          </h2>
          {onNavigateToCustomization ? (
            <button
              type="button"
              onClick={onNavigateToCustomization}
              className="touch-target mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#7865B8] px-8 py-3 font-['Poppins',sans-serif] text-base font-medium text-white shadow-lg transition-all hover:bg-[#6554a8] hover:shadow-[#7865B8]/25"
            >
              ¡Personaliza ahora!
            </button>
          ) : (
            <a
              href={getPagePath('customization')}
              className="touch-target mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#7865B8] px-8 py-3 font-['Poppins',sans-serif] text-base font-medium text-white shadow-lg transition-all hover:bg-[#6554a8]"
            >
              ¡Personaliza ahora!
            </a>
          )}
          <button
            type="button"
            onClick={() => setMostrarAsistente(true)}
            className="mt-4 block w-full text-center font-['Poppins',sans-serif] text-sm text-white/60 underline-offset-4 hover:text-[#7865B8] hover:underline md:mx-auto md:w-auto"
          >
            ¿Necesitas ayuda con tu idea?
          </button>
        </section>

        <section className="mt-16 md:mt-20">
          <h2 className="mb-6 font-['Poppins',sans-serif] text-section-title font-semibold uppercase tracking-wide text-white">
            Explora por categoría
          </h2>
          <div className="flex snap-x snap-mandatory flex-nowrap gap-4 overflow-x-auto pb-4 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 lg:grid-cols-4 md:gap-5 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {CATEGORIAS_INICIO.map((cat) => (
              <a key={cat.id} href={getCatalogPath(cat.id)} className={cardLinkClass}>
                <SiteImage
                  src={cat.imagen}
                  alt={cat.titulo}
                  width={600}
                  height={600}
                  className="aspect-square w-full object-cover"
                />
                <p className="mt-2 text-center font-['Poppins',sans-serif] text-xs font-medium text-white/90 md:text-sm">
                  {cat.titulo}
                </p>
              </a>
            ))}
            <a href={getPagePath('catalog')} className={cardLinkClass}>
              <SiteImage
                src={imgs.categoriaExplorar}
                alt="Ver todo el catálogo"
                className="aspect-square w-full object-cover"
              />
              <p className="mt-2 text-center font-['Poppins',sans-serif] text-xs font-medium text-white/90 md:text-sm">
                Ver catálogo completo
              </p>
            </a>
          </div>
        </section>

        <section className="mt-16 md:mt-20">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="font-['Poppins',sans-serif] text-section-title font-semibold uppercase tracking-wide text-white">
              Los más populares
            </h2>
            <a
              href={getCatalogPopularPath()}
              className="touch-target inline-flex items-center font-['Poppins',sans-serif] text-sm text-[#c4b5fd] hover:underline"
            >
              Ver todos los populares →
            </a>
          </div>
          <div className="flex snap-x snap-mandatory flex-nowrap gap-4 overflow-x-auto pb-4 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 lg:grid-cols-4 md:gap-5 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {popularProducts.map((product) => (
              <TarjetaProducto
                key={product.id}
                product={product}
                onOpenDetails={setSelectedProduct}
                onAddToCart={handleAddToCart}
                variant="home"
              />
            ))}
          </div>
        </section>

        {onNavigateToGallery ? (
          <section className="mt-16 md:mt-20">
            <button
              type="button"
              onClick={onNavigateToGallery}
              className="block w-full overflow-hidden rounded-xl text-left outline-none focus-visible:ring-2 focus-visible:ring-[#7865B8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121212]"
            >
              <SiteImage
                src={imgs.galeriaBanner}
                alt="Galería de inspiración de la comunidad"
                className="aspect-[3/1] w-full max-h-[200px] object-cover md:max-h-[240px]"
              />
              <p className="mt-3 text-center font-['Poppins',sans-serif] text-sm text-white/80 md:text-base">
                ¡Mira lo que otros están creando!
              </p>
            </button>
          </section>
        ) : (
          <section className="mt-16 md:mt-20">
            <a
              href={getPagePath('gallery')}
              className="block w-full overflow-hidden rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[#7865B8]"
            >
              <SiteImage
                src={imgs.galeriaBanner}
                alt="Galería de inspiración"
                className="aspect-[3/1] w-full max-h-[200px] object-cover md:max-h-[240px]"
              />
              <p className="mt-3 text-center font-['Poppins',sans-serif] text-sm text-white/80">
                ¡Mira lo que otros están creando!
              </p>
            </a>
          </section>
        )}
      </div>

      <ModalAsistente open={mostrarAsistente} onClose={() => setMostrarAsistente(false)} />

      {selectedProduct && (
        <ModalDetalleProducto
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
        />
      )}

      <ModalNotificacion
        isOpen={showNotification}
        type="success"
        title="¡Agregado al carrito!"
        message="El producto ha sido agregado al carrito correctamente."
        onClose={() => setShowNotification(false)}
      />
    </>
  );
}
