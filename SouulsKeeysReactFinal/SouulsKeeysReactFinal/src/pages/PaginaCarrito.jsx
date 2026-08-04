import { useState, useEffect, useCallback } from 'react';
import { ShoppingCart, Trash2, Plus, Minus } from 'lucide-react';
import LoginModal from '@/components/LoginModal';
import ConfirmModal from '@/components/ConfirmModal';
import ModalNotificacion from '@/components/ModalNotificacion';
import {
  loadCart,
  cargarCarrito,
  saveCartSmart,
  CART_UPDATED_EVENT,
} from '@/utils/cartStorage';
import { removeItemFromDB, updateItemQuantityInDB } from '@/servicios/carrito';
import { useAuth } from '@/context/AuthContext';
import ImagenProducto from '@/components/ImagenProducto';
import { useToast } from '@/context/ToastContext';
import { formatMonedaUsd } from '@/utils/moneda';

export default function PaginaCarrito({ onNavigateToCheckout, onNavigateToCatalog }) {
  const { isLoggedIn, user } = useAuth();
  const { mostrarToast } = useToast();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [showNotification, setShowNotification] = useState(false);
  const [notification, setNotification] = useState({
    type: 'success',
    title: '',
    message: ''
  });
  const [cartItems, setCartItems] = useState(() => loadCart());
  const [loading, setLoading] = useState(false);

  // Cargar carrito según sesión
  const reloadCart = useCallback(async () => {
    setLoading(true);
    try {
      const items = await cargarCarrito(user?.id);
      setCartItems(items);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    reloadCart();
  }, [reloadCart]);

  // Escuchar evento de actualización (ej. fusión al login)
  useEffect(() => {
    const handler = () => { reloadCart(); };
    window.addEventListener(CART_UPDATED_EVENT, handler);
    return () => window.removeEventListener(CART_UPDATED_EVENT, handler);
  }, [reloadCart]);

  const updateQuantity = async (id, newQuantity) => {
    if (newQuantity <= 0) return;

    const item = cartItems.find((i) => i.id === id);

    // Actualización optimista en UI
    setCartItems((items) =>
      items.map((i) => (i.id === id ? { ...i, quantity: newQuantity } : i))
    );

    // Persistir
    if (user?.id && item?.dbId) {
      await updateItemQuantityInDB(user.id, item.dbId, newQuantity);
      window.dispatchEvent(new Event(CART_UPDATED_EVENT));
    } else {
      // Guardar carrito completo (BD si autenticado, localStorage si invitado)
      const updated = cartItems.map((i) =>
        i.id === id ? { ...i, quantity: newQuantity } : i
      );
      await saveCartSmart(user?.id ?? null, updated);
    }
  };

  const handleRemoveClick = (id) => {
    setItemToDelete(id);
    setShowConfirmModal(true);
  };

  const confirmRemoveItem = async () => {
    if (itemToDelete !== null) {
      const item = cartItems.find((i) => i.id === itemToDelete);
      const updated = cartItems.filter((i) => i.id !== itemToDelete);
      setCartItems(updated);
      setShowConfirmModal(false);

      if (user?.id && item?.dbId) {
        await removeItemFromDB(user.id, item.dbId);
        window.dispatchEvent(new Event(CART_UPDATED_EVENT));
      } else {
        await saveCartSmart(user?.id ?? null, updated);
      }

      mostrarToast('Producto eliminado del carrito', 'success');
      setItemToDelete(null);
    }
  };

  const handleProceedToCheckout = () => {
    if (isLoggedIn) {
      onNavigateToCheckout?.();
      return;
    }
    setShowLoginModal(true);
  };

  const handleLoginSuccess = () => {
    setShowLoginModal(false);
    onNavigateToCheckout?.();
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = 0; // Envío gratis
  const total = subtotal + shipping;

  return (
    <div className="w-full bg-[#121212]">
      <div className="page-container max-w-[1200px] py-8 md:py-12">
        {loading ? (
          <div className="py-20 text-center">
            <p className="font-['Poppins',sans-serif] text-white/60 text-[16px]">
              Cargando carrito…
            </p>
          </div>
        ) : cartItems.length === 0 ? (
          /* Carrito Vacío */
          <div className="py-20 text-center">
            <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-full bg-[#7865B8]/20">
              <ShoppingCart className="size-10 text-[#7865B8]" aria-hidden />
            </div>
            <h2 className="mb-4 font-['Poppins',sans-serif] text-[24px] font-semibold text-white">
              Tu carrito está vacío
            </h2>
            <p className="font-['Poppins',sans-serif] text-white/60 text-[16px] mb-8">
              Agrega productos para empezar tu pedido
            </p>
            <button
              type="button"
              onClick={onNavigateToCatalog}
              className="rounded-lg bg-[#7865B8] px-8 py-3 font-['Poppins',sans-serif] text-white transition-all hover:bg-[#6554a8]"
            >
              Ver catálogo
            </button>
          </div>
        ) : (
          <div className="flex flex-col lg:grid lg:grid-cols-3 gap-8">
            {/* Lista de Productos */}
            <div className="lg:col-span-2 space-y-4">
              <h2 className="font-['Poppins',sans-serif] text-white text-[24px] font-semibold mb-6">
                Productos en tu carrito
              </h2>

              {cartItems.map(item => (
                <div
                  key={item.id}
                  className="bg-[#2a2a2e] rounded-lg p-4 sm:p-6 flex flex-col sm:flex-row gap-4 sm:gap-6"
                >
                  <div className="flex gap-4 sm:gap-6 flex-1">
                    <div className="relative h-20 w-20 sm:h-[140px] sm:w-[140px] shrink-0 overflow-hidden rounded-lg">
                      <ImagenProducto
                        src={item.imageUrl}
                        alt={item.name}
                        fallbackSeed={String(item.id)}
                        className="size-full object-cover"
                      />
                    </div>

                    {/* Información */}
                    <div className="flex-1 flex flex-col">
                      <h3 className="font-['Poppins',sans-serif] text-white text-sm sm:text-[18px] font-semibold mb-1 sm:mb-2 line-clamp-2">
                        {item.name}
                      </h3>
                      <p className="font-['Poppins',sans-serif] text-white/60 text-xs sm:text-[14px] mb-1">
                        {item.material} • {item.size}
                        {item.customText && ` • "${item.customText}"`}
                      </p>
                      <p className="font-['Poppins',sans-serif] text-[#7865B8] text-base sm:text-[20px] font-semibold mb-2 sm:mb-4">
                        {formatMonedaUsd(item.price)}
                      </p>
                    </div>
                  </div>

                  {/* Controles de cantidad y acciones */}
                  <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between border-t border-white/10 sm:border-t-0 pt-4 sm:pt-0">
                    <div className="flex items-center gap-3 bg-[#121212] rounded-lg px-3 py-1.5 sm:px-4 sm:py-2">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="text-white hover:text-[#7865B8] transition-colors"
                        aria-label={`Reducir cantidad de ${item.name}`}
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="font-['Poppins',sans-serif] text-white text-sm sm:text-[16px] w-6 sm:w-8 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="text-white hover:text-[#7865B8] transition-colors"
                        aria-label={`Aumentar cantidad de ${item.name}`}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center sm:flex-col sm:items-end gap-4 mt-0 sm:mt-auto">
                      <p className="hidden sm:block font-['Poppins',sans-serif] text-white text-[18px] font-semibold">
                        {formatMonedaUsd(item.price * item.quantity)}
                      </p>
                      <button
                        onClick={() => handleRemoveClick(item.id)}
                        className="flex items-center gap-2 text-white/60 hover:text-red-400 transition-colors"
                        aria-label={`Eliminar ${item.name} del carrito`}
                      >
                        <Trash2 className="w-4 h-4" />
                        <span className="font-['Poppins',sans-serif] text-[14px] hidden sm:inline">Eliminar</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Resumen del pedido */}
            <div className="lg:col-span-1">
              <div className="bg-[#2a2a2e] rounded-lg p-6 sticky top-6">
                <h3 className="font-['Poppins',sans-serif] text-white text-[20px] font-semibold mb-6">
                  Resumen del pedido
                </h3>

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between">
                    <span className="font-['Poppins',sans-serif] text-white/70 text-[16px]">
                      Subtotal
                    </span>
                    <span className="font-['Poppins',sans-serif] text-white text-[16px]">
                      {formatMonedaUsd(subtotal)}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="font-['Poppins',sans-serif] text-white/70 text-[16px]">
                      Retiro en punto
                    </span>
                    <span className="font-['Poppins',sans-serif] text-[#7865B8] text-[16px]">
                      Gratis
                    </span>
                  </div>

                  <div className="h-px bg-white/10 my-4" />

                  <div className="flex justify-between">
                    <span className="font-['Poppins',sans-serif] text-white text-[18px] font-semibold">
                      Total
                    </span>
                    <span className="font-['Poppins',sans-serif] text-white text-[20px] font-bold">
                      {formatMonedaUsd(total)}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleProceedToCheckout}
                  className="w-full bg-[#7865B8] hover:bg-[#6554a8] text-white font-['Poppins',sans-serif] text-[16px] font-medium py-4 rounded-lg transition-all mb-3"
                >
                  Proceder al Pago
                </button>

                <button
                  onClick={onNavigateToCatalog}
                  className="w-full bg-transparent border-2 border-white/20 hover:border-white/40 text-white font-['Poppins',sans-serif] text-[16px] font-medium py-4 rounded-lg transition-all"
                >
                  Seguir Comprando
                </button>

                {/* Información adicional */}
                <div className="mt-6 pt-6 border-t border-white/10">
                  <p className="font-['Poppins',sans-serif] text-white/60 text-[12px] leading-relaxed">
                    • Envío gratis a puntos de retiro
                    <br />
                    • Tiempo estimado: 2-3 días hábiles
                    <br />
                    • Pago seguro
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={showConfirmModal}
        title="¿Eliminar producto?"
        message={`¿Estás seguro de que deseas eliminar "${cartItems.find(item => item.id === itemToDelete)?.name}" del carrito?`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        onConfirm={confirmRemoveItem}
        onCancel={() => {
          setShowConfirmModal(false);
          setItemToDelete(null);
        }}
      />

      {/* Notification Modal */}
      <ModalNotificacion
        isOpen={showNotification}
        type={notification.type}
        title={notification.title}
        message={notification.message}
        onClose={() => setShowNotification(false)}
      />
    </div>
  );
}
