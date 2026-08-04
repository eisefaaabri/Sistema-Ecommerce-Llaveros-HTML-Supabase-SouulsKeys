import { useState, useEffect } from 'react';
import { Home, Search, ShoppingCart, User, Palette } from 'lucide-react';
import { getPagePath } from '@/rutas';
import { useAuth } from '@/context/AuthContext';
import { cartItemCount, CART_UPDATED_EVENT, loadCart, cargarCarrito } from '@/utils/cartStorage';

export default function NavegacionMovil({ active }) {
  const { isAdmin, user } = useAuth();
  const [cartCount, setCartCount] = useState(() => cartItemCount(loadCart()));

  useEffect(() => {
    const refresh = () => {
      cargarCarrito(user?.id).then((items) => setCartCount(cartItemCount(items)));
    };
    refresh();
    window.addEventListener(CART_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(CART_UPDATED_EVENT, refresh);
  }, [user?.id]);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex items-end justify-around border-t border-white/10 bg-[#121212]/95 px-2 pb-[env(safe-area-inset-bottom)] pt-2 backdrop-blur-lg lg:hidden">
      <a
        href={getPagePath('home')}
        className={`touch-target flex flex-1 flex-col items-center justify-center gap-1 rounded-lg pb-1 transition-colors ${
          active === 'home' ? 'text-[#7865B8]' : 'text-white/60 hover:bg-white/5 hover:text-white'
        }`}
        aria-label="Inicio"
      >
        <Home className="h-6 w-6" />
        <span className="font-['Poppins',sans-serif] text-[10px] font-medium">Inicio</span>
      </a>

      <a
        href={getPagePath('catalog')}
        className={`touch-target flex flex-1 flex-col items-center justify-center gap-1 rounded-lg pb-1 transition-colors ${
          active === 'catalog' ? 'text-[#7865B8]' : 'text-white/60 hover:bg-white/5 hover:text-white'
        }`}
        aria-label="Catálogo"
      >
        <Search className="h-6 w-6" />
        <span className="font-['Poppins',sans-serif] text-[10px] font-medium">Catálogo</span>
      </a>

      <div className="relative -top-3 px-2">
        <a
          href={getPagePath('customization')}
          className={`flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-transform hover:scale-105 ${
            active === 'customization' ? 'bg-[#c4b5fd] text-[#121212]' : 'bg-[#7865B8] text-white'
          }`}
          aria-label="Personalizar"
        >
          <Palette className="h-7 w-7" />
        </a>
      </div>

      <a
        href={getPagePath('cart')}
        className={`touch-target relative flex flex-1 flex-col items-center justify-center gap-1 rounded-lg pb-1 transition-colors ${
          active === 'cart' ? 'text-[#7865B8]' : 'text-white/60 hover:bg-white/5 hover:text-white'
        }`}
        aria-label="Carrito"
      >
        <div className="relative">
          <ShoppingCart className="h-6 w-6" />
          {cartCount > 0 && (
            <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#7865B8] font-['Poppins',sans-serif] text-[9px] font-bold text-white shadow-sm ring-2 ring-[#121212]">
              {cartCount > 99 ? '99+' : cartCount}
            </span>
          )}
        </div>
        <span className="font-['Poppins',sans-serif] text-[10px] font-medium">Carrito</span>
      </a>

      <a
        href={getPagePath(isAdmin ? 'admin' : 'profile')}
        className={`touch-target flex flex-1 flex-col items-center justify-center gap-1 rounded-lg pb-1 transition-colors ${
          active === 'profile' || active === 'admin'
            ? 'text-[#7865B8]'
            : 'text-white/60 hover:bg-white/5 hover:text-white'
        }`}
        aria-label="Perfil"
      >
        <User className="h-6 w-6" />
        <span className="font-['Poppins',sans-serif] text-[10px] font-medium">
          {isAdmin ? 'Admin' : 'Perfil'}
        </span>
      </a>
    </nav>
  );
}
