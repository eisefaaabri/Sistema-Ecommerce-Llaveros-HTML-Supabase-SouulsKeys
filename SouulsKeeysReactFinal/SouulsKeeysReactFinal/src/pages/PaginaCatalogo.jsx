import { useState, useMemo, useEffect, useCallback } from 'react';
import { ChevronDown, X, Info, ShoppingCart, Heart } from 'lucide-react';
import ModalNotificacion from '@/components/ModalNotificacion';
import ImagenProducto from '@/components/ImagenProducto';
import ModalDetalleProducto from '@/components/ModalDetalleProducto';
import ListenButton, { productListenText } from '@/components/ListenButton';
import TarjetaProducto from '@/components/TarjetaProducto';
import { agregarAlCarrito } from '@/utils/cartStorage';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { useFavorites } from '@/utils/hooks/useFavorites';
import { obtenerProductos } from '@/servicios/productos';
import {
  CATALOG_CATEGORIES,
  productCountLabel,
} from '@/utils/data/catalogProducts';
import { formatMonedaUsd } from '@/utils/moneda';
import { useRefetchOnVisible } from '@/utils/hooks/useRefetchOnVisible';

const MAIN_CATEGORIES = CATALOG_CATEGORIES.slice(0, 3);
const OTHER_CATEGORIES = CATALOG_CATEGORIES.slice(3);

export default function PaginaCatalogo() {
  const { mostrarToast } = useToast();
  const { user } = useAuth();
  const [allProducts, setAllProducts] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);

  const cargarCatalogo = useCallback(() => {
    setCatalogLoading(true);
    obtenerProductos().then((items) => {
      setAllProducts(items);
      setCatalogLoading(false);
    });
  }, []);

  useEffect(() => {
    cargarCatalogo();
  }, [cargarCatalogo]);

  useRefetchOnVisible(cargarCatalogo);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('categoria');
    const popular = params.get('popular');
    const favs = params.get('favoritos');
    if (cat && CATALOG_CATEGORIES.some((c) => c.id === cat)) {
      setSelectedCategories([cat]);
    }
    if (popular === '1' || popular === 'true') {
      setSelectedPopularity(['popular']);
    }
    if (favs === '1' || favs === 'true') {
      setShowFavoritesOnly(true);
    }
  }, []);

  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedMaterials, setSelectedMaterials] = useState([]);
  const [selectedPopularity, setSelectedPopularity] = useState([]);
  const [priceRange, setPriceRange] = useState([5, 250]);
  const [showOtherDropdown, setShowOtherDropdown] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [sortBy, setSortBy] = useState('relevance');
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [resultsAnnouncement, setResultsAnnouncement] = useState('');
  
  const { favoriteIds, toggleFavorite, isFavorite } = useFavorites(user?.id);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  const toggleCategory = (cat) => {
    setSelectedCategories((prev) => (prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]));
  };

  const toggleMaterial = (mat) => {
    setSelectedMaterials((prev) => (prev.includes(mat) ? prev.filter((m) => m !== mat) : [...prev, mat]));
  };

  const togglePopularity = (pop) => {
    setSelectedPopularity((prev) => (prev.includes(pop) ? prev.filter((p) => p !== pop) : [...prev, pop]));
  };

  const setPriceMin = (v) => {
    const next = Math.min(v, priceRange[1]);
    setPriceRange([next, priceRange[1]]);
  };

  const setPriceMax = (v) => {
    const next = Math.max(v, priceRange[0]);
    setPriceRange([priceRange[0], next]);
  };

  const filteredProducts = useMemo(() => {
    let filtered = allProducts;

    if (selectedCategories.length > 0) {
      filtered = filtered.filter((p) => selectedCategories.includes(p.category));
    }

    if (selectedMaterials.length > 0) {
      filtered = filtered.filter((p) => selectedMaterials.includes(p.material));
    }

    filtered = filtered.filter((p) => p.price >= priceRange[0] && p.price <= priceRange[1]);

    if (selectedPopularity.length > 0) {
      filtered = filtered.filter(
        (p) =>
          (selectedPopularity.includes('popular') && p.popular) ||
          (selectedPopularity.includes('new') && p.new),
      );
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q),
      );
    }

    if (sortBy === 'price-asc') {
      filtered = [...filtered].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      filtered = [...filtered].sort((a, b) => b.price - a.price);
    }

    if (showFavoritesOnly) {
      filtered = filtered.filter((p) => favoriteIds.includes(p.id));
    }

    return filtered;
  }, [allProducts, selectedCategories, selectedMaterials, selectedPopularity, priceRange, sortBy, searchQuery, showFavoritesOnly, favoriteIds]);

  useEffect(() => {
    setResultsAnnouncement(productCountLabel(filteredProducts.length));
  }, [filteredProducts.length]);

  const handleAddCatalogProduct = async (product, quantity = 1) => {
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

  const categoryLabel = (id) =>
    CATALOG_CATEGORIES.find((c) => c.id === id)?.label ?? id;

  const filtrosContenido = (
    <>
      <h2 className="mb-2 text-lg font-semibold text-white">Filtros</h2>
      <p className="mb-6 text-xs text-white/50">60 productos · 10 por categoría</p>

      <div className="mb-6">
        <h3 className="mb-3 text-sm font-medium text-white/90">Categoría</h3>
        <div className="space-y-2">
          {MAIN_CATEGORIES.map((cat) => (
            <label key={cat.id} className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={selectedCategories.includes(cat.id)}
                onChange={() => toggleCategory(cat.id)}
                className="size-4 rounded border-white/30 accent-[#7865B8]"
              />
              <span className="text-sm text-white/80">
                {cat.label} <span className="text-white/40">(10)</span>
              </span>
            </label>
          ))}

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowOtherDropdown(!showOtherDropdown)}
              className="flex w-full items-center gap-2"
              aria-expanded={showOtherDropdown}
            >
              <span
                className={`flex size-4 items-center justify-center rounded border border-white/30 ${
                  selectedCategories.some((c) => OTHER_CATEGORIES.some((o) => o.id === c))
                    ? 'bg-[#7865B8]'
                    : ''
                }`}
              />
              <span className="flex-1 text-left text-sm text-white/80">
                Otros <span className="text-white/40">(30)</span>
              </span>
              <ChevronDown
                className={`size-4 text-white/60 transition-transform ${showOtherDropdown ? 'rotate-180' : ''}`}
              />
            </button>
            {showOtherDropdown && (
              <div className="ml-6 mt-2 space-y-2 rounded-lg bg-white/5 p-2">
                {OTHER_CATEGORIES.map((cat) => (
                  <label key={cat.id} className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(cat.id)}
                      onChange={() => toggleCategory(cat.id)}
                      className="size-3.5 accent-[#7865B8]"
                    />
                    <span className="text-xs text-white/80">
                      {cat.label} (10)
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="h-px bg-white/10" />

      <div className="my-6">
        <h3 className="mb-3 text-sm font-medium text-white/90">Material</h3>
        <div className="space-y-2">
          {['metal', 'resina', 'acrilico'].map((mat) => (
            <label key={mat} className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={selectedMaterials.includes(mat)}
                onChange={() => toggleMaterial(mat)}
                className="size-4 rounded border-white/30 accent-[#7865B8]"
              />
              <span className="text-sm capitalize text-white/80">
                {mat === 'acrilico' ? 'Acrílico' : mat}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="h-px bg-white/10" />

      <div className="my-6">
        <h3 className="mb-3 text-sm font-medium text-white/90">Rango de precio</h3>
        <div className="space-y-3">
          <input
            type="range"
            min={5}
            max={250}
            value={priceRange[0]}
            onChange={(e) => setPriceMin(Number(e.target.value))}
            className="w-full accent-[#7865B8]"
            aria-label="Precio mínimo"
          />
          <input
            type="range"
            min={5}
            max={250}
            value={priceRange[1]}
            onChange={(e) => setPriceMax(Number(e.target.value))}
            className="w-full accent-[#7865B8]"
            aria-label="Precio máximo"
          />
          <div className="flex justify-between text-xs text-white/60">
            <span>{formatMonedaUsd(priceRange[0])}</span>
            <span>{formatMonedaUsd(priceRange[1])}</span>
          </div>
        </div>
      </div>

      <div className="h-px bg-white/10" />

      <div className="my-6">
        <h3 className="mb-3 text-sm font-medium text-white/90">Popularidad</h3>
        <div className="space-y-2">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={selectedPopularity.includes('popular')}
              onChange={() => togglePopularity('popular')}
              className="size-4 accent-[#7865B8]"
            />
            <span className="text-sm text-white/80">Más vendidos</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={selectedPopularity.includes('new')}
              onChange={() => togglePopularity('new')}
              className="size-4 accent-[#7865B8]"
            />
            <span className="text-sm text-white/80">Novedades</span>
          </label>
        </div>
      </div>

      <div className="h-px bg-white/10" />

      <div className="my-6">
        <h3 className="mb-3 text-sm font-medium text-white/90">Colección</h3>
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={showFavoritesOnly}
            onChange={(e) => setShowFavoritesOnly(e.target.checked)}
            className="size-4 accent-[#ff4b4b] rounded border-white/30"
          />
          <span className="flex items-center gap-1.5 text-sm font-medium text-[#ff4b4b]">
            <Heart className="size-4 fill-current" />
            Mis Favoritos
          </span>
        </label>
      </div>
    </>
  );

  return (
    <div className="w-full font-['Poppins',sans-serif] text-white">
      <div className="page-container flex max-w-7xl flex-col gap-6 py-6 lg:flex-row lg:py-8">
        {/* Filtros Modal Móvil */}
        {isMobileFiltersOpen && (
          <div className="fixed inset-0 z-[60] flex flex-col bg-[#121212]/98 backdrop-blur-sm lg:hidden" role="dialog" aria-modal="true">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
              <span className="font-['Poppins',sans-serif] text-sm font-semibold uppercase tracking-wide text-white">
                Filtros
              </span>
              <button
                type="button"
                onClick={() => setIsMobileFiltersOpen(false)}
                className="touch-target flex items-center justify-center rounded-lg text-white"
                aria-label="Cerrar filtros"
              >
                <X className="size-6" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-4 pb-24">
              {filtrosContenido}
            </div>
            <div className="border-t border-white/10 bg-[#121212] p-4 pb-8">
              <button
                type="button"
                onClick={() => setIsMobileFiltersOpen(false)}
                className="touch-target w-full rounded-lg bg-[#7865B8] py-3 font-semibold text-white transition-colors hover:bg-[#6554a8]"
              >
                Ver {filteredProducts.length} resultados
              </button>
            </div>
          </div>
        )}

        {/* Panel lateral Escritorio */}
        <aside
          className="hidden w-full shrink-0 rounded-xl bg-[#1a1824] p-6 ring-1 ring-white/5 lg:block lg:w-[280px]"
          aria-label="Filtros del catálogo"
        >
          {filtrosContenido}
        </aside>

        <main className="min-w-0 flex-1" aria-label="Listado de productos">
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {resultsAnnouncement}
          </p>

          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center justify-between lg:justify-start lg:w-auto">
              <p className="text-sm text-white/90 md:text-base" aria-hidden="true">
                <span className="font-semibold text-white">{filteredProducts.length}</span>{' '}
                {filteredProducts.length === 1 ? 'producto' : 'productos'}
              </p>
              <button
                type="button"
                onClick={() => setIsMobileFiltersOpen(true)}
                className="touch-target flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/20 lg:hidden"
              >
                Filtros
              </button>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <div className="flex items-center gap-2">
                <label htmlFor="catalog-sort" className="whitespace-nowrap text-sm text-white/70">
                  Ordenar por:
                </label>
                <select
                  id="catalog-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-lg border border-white/15 bg-[#1a1824] px-3 py-2 text-sm text-white focus:border-[#7865B8] focus:outline-none"
                >
                  <option value="relevance">Relevancia</option>
                  <option value="price-asc">Precio: menor a mayor</option>
                  <option value="price-desc">Precio: mayor a menor</option>
                </select>
              </div>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar producto"
                aria-label="Buscar producto por nombre o descripción"
                className="w-full rounded-lg border border-white/15 bg-[#1a1824] px-4 py-2 text-sm text-white placeholder:text-white/40 focus:border-[#7865B8] focus:outline-none sm:w-56"
              />
            </div>
          </div>

          {catalogLoading ? (
            <p className="py-16 text-center text-white/60" role="status">
              Cargando catálogo…
            </p>
          ) : null}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {!catalogLoading &&
              filteredProducts.map((product) => (
              <TarjetaProducto
                key={product.id}
                product={product}
                onOpenDetails={setSelectedProduct}
                onAddToCart={handleAddCatalogProduct}
                isFavorite={isFavorite(product.id)}
                onToggleFavorite={toggleFavorite}
                variant="catalog"
              />
              ))}
          </div>

          {!catalogLoading && filteredProducts.length === 0 && (
            <div className="py-20 text-center" role="status">
              <p className="text-white/55">No se encontraron productos con los filtros seleccionados</p>
            </div>
          )}
        </main>
      </div>

      {selectedProduct && (
        <ModalDetalleProducto
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddCatalogProduct}
        />
      )}

      <ModalNotificacion
        isOpen={showNotification}
        type="success"
        title="¡Agregado al carrito!"
        message="El producto ha sido agregado al carrito correctamente."
        onClose={() => setShowNotification(false)}
      />
    </div>
  );
}
