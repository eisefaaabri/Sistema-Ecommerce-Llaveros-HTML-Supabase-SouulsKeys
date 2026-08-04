import { useState } from 'react';
import { Info, ShoppingCart, Heart } from 'lucide-react';
import ImagenProducto from '@/components/ImagenProducto';
import { CATALOG_CATEGORIES } from '@/utils/data/catalogProducts';
import { formatMonedaUsd } from '@/utils/moneda';

const categoryLabel = (id) =>
  CATALOG_CATEGORIES.find((c) => c.id === id)?.label ?? id;

export default function TarjetaProducto({
  product,
  onOpenDetails,
  isFavorite,
  onToggleFavorite,
  variant = 'catalog', // 'catalog' or 'home'
}) {

  // Home card layout vs Catalog card layout
  const isHome = variant === 'home';

  return (
    <article
      className={`relative overflow-hidden flex flex-col rounded-xl bg-[#1a1824] ring-1 ring-white/5 transition-shadow hover:ring-white/10 ${
        isHome ? 'w-[75%] sm:w-[220px] shrink-0 snap-start bg-[#2a2a2e]' : 'w-full'
      }`}
      aria-labelledby={`product-name-${product.id}`}
    >
      {/* Botón de Favorito (fuera del enlace de imagen) solo si se provee onToggleFavorite */}
      {onToggleFavorite && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleFavorite(product.id);
          }}
          className="absolute left-2 top-2 z-20 flex size-8 items-center justify-center rounded-full bg-black/40 backdrop-blur-md transition-all hover:scale-110 hover:bg-black/60"
          aria-label={isFavorite ? "Quitar de favoritos" : "Añadir a favoritos"}
        >
          <Heart 
            className={`size-4 transition-colors ${isFavorite ? 'fill-[#ff4b4b] text-[#ff4b4b]' : 'text-white/80'}`} 
          />
        </button>
      )}

      <div 
        className="relative aspect-square overflow-hidden cursor-pointer group shrink-0"
        onClick={() => onOpenDetails(product)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenDetails(product);
          }
        }}
        aria-label={`Ver detalles de ${product.name}`}
      >
        <ImagenProducto
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full transition-transform duration-300 group-hover:scale-105"
          label={!isHome ? categoryLabel(product.category) : undefined}
        />
        <div className="absolute right-2 top-2 z-10 flex flex-col items-end gap-1">
          {product.popular && (
            <span className="rounded bg-[#7865B8] px-2 py-0.5 text-[10px] font-semibold text-white">
              Popular
            </span>
          )}
          {product.new && (
            <span className="rounded bg-black px-2 py-0.5 text-[10px] font-semibold text-white">
              Nuevo
            </span>
          )}
        </div>
      </div>
      
      <div className={`flex flex-col flex-1 p-3 md:p-4 ${isHome ? '' : 'border-t border-white/5'}`}>
        <h3 id={`product-name-${product.id}`} className="mb-1 text-sm font-semibold text-white line-clamp-1">
          {product.name}
        </h3>
        {!isHome && (
          <p className="mb-1 text-xs text-white/50">{categoryLabel(product.category)}</p>
        )}
        <p className={`font-medium text-white/90 ${isHome ? 'mb-0 text-[#7865B8]' : 'mb-3'}`}>
          {formatMonedaUsd(product.price)}
        </p>

        {/* Add to Cart Section (Opens Modal) */}
        <div className="mt-auto pt-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => onOpenDetails(product)}
            className="flex w-full h-10 items-center justify-center gap-2 rounded-lg bg-[#7865B8] text-sm font-medium text-white transition-colors hover:bg-[#6554a8]"
          >
            <ShoppingCart className="size-4 shrink-0" />
            <span>Agregar</span>
          </button>
        </div>
      </div>
    </article>
  );
}
