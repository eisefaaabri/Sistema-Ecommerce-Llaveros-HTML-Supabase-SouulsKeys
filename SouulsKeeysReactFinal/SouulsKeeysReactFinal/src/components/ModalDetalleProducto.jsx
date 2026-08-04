import { useState } from 'react';
import { X, ShoppingCart } from 'lucide-react';
import ImagenProducto from '@/components/ImagenProducto';
import ListenButton, { productListenText } from '@/components/ListenButton';
import { CATALOG_CATEGORIES } from '@/utils/data/catalogProducts';

import { formatMonedaUsd } from '@/utils/moneda';

const categoryLabel = (id) =>
  CATALOG_CATEGORIES.find((c) => c.id === id)?.label ?? id;

export default function ModalDetalleProducto({
  product,
  onClose,
  onAddToCart,
}) {
  const [quantity, setQuantity] = useState(1);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-detail-title"
    >
      <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-[#1a1824] ring-1 ring-white/10">
        <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-3 md:px-6">
          <h2 id="product-detail-title" className="pr-8 font-['Poppins',sans-serif] text-lg font-bold text-white">
            Detalle del producto
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="touch-target flex size-10 items-center justify-center rounded-lg text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Cerrar detalle"
          >
            <X className="size-6" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 md:p-6">
          <div className="grid gap-8 md:grid-cols-2">
            <ImagenProducto
              src={product.imageUrl}
              alt={product.name}
              className="aspect-square w-full rounded-xl"
            />
            <div className="flex flex-col">
              <div className="mb-3 flex flex-wrap gap-2">
                {product.popular && (
                  <span className="rounded bg-[#7865B8] px-2 py-1 text-xs font-semibold text-white">
                    Popular
                  </span>
                )}
                {product.new && (
                  <span className="rounded bg-black px-2 py-1 text-xs font-semibold text-white">
                    Nuevo
                  </span>
                )}
              </div>
              <div className="mb-2 flex items-start justify-between gap-2">
                <h3 className="text-2xl font-bold text-white">{product.name}</h3>
                <ListenButton
                  text={productListenText(product)}
                  label="Escuchar información del producto"
                  variant="icon"
                />
              </div>
              <p className="mb-2 text-sm text-white/55">{categoryLabel(product.category)}</p>
              <p className="mb-4 text-2xl font-semibold text-[#7865B8]">
                {formatMonedaUsd(product.price)}
              </p>
              <p className="mb-4 text-sm leading-relaxed text-white/70">{product.description}</p>
              <div className="mb-6 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-white/80">Material</span>
                  <span className="capitalize text-white">{product.material}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/80">Tamaño</span>
                  <span className="text-white">{product.size}</span>
                </div>
              </div>
              
              <div className="mt-auto mb-4">
                <label htmlFor="modal-quantity" className="mb-2 block text-sm text-white/80">
                  Cantidad
                </label>
                <div className="flex max-w-[150px] items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex size-10 items-center justify-center rounded-lg bg-white/10 font-bold text-white hover:bg-white/20"
                    aria-label="Reducir cantidad"
                  >
                    −
                  </button>
                  <input
                    id="modal-quantity"
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))
                    }
                    className="h-10 flex-1 rounded-lg border border-white/15 bg-white/10 text-center text-white focus:border-[#7865B8] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="flex size-10 items-center justify-center rounded-lg bg-white/10 font-bold text-white hover:bg-white/20"
                    aria-label="Aumentar cantidad"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onAddToCart(product, quantity)}
                className="flex items-center justify-center gap-2 rounded-lg bg-[#7865B8] py-3 text-base font-medium text-white transition-colors hover:bg-[#6554a8]"
              >
                <ShoppingCart className="size-5" />
                Agregar al carrito
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
