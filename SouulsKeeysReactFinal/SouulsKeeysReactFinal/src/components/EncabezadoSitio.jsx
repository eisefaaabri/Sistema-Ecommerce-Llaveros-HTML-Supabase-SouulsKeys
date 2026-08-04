import { useEffect, useState } from 'react';
import { Menu, ShoppingCart, User, X, Heart } from 'lucide-react';
import { getPagePath, getCatalogFavoritesPath } from '@/rutas';
import { cartItemCount, CART_UPDATED_EVENT, loadCart, cargarCarrito } from '@/utils/cartStorage';
import { useAuth } from '@/context/AuthContext';
import {
  obtenerLogoSitio,
  sincronizarLogoDesdeServidor,
  EVENTO_LOGO_ACTUALIZADO,
} from '@/utils/logoSitio';
import { useRefetchOnVisible } from '@/utils/hooks/useRefetchOnVisible';
import { cn } from './ui/utils';

const SHELL = 'bg-[#2A2A2E]';

const NAV_ITEMS = [
  { page: 'home', label: 'Inicio' },
  { page: 'catalog', label: 'Catálogo' },
  { page: 'customization', label: 'Personalizar' },
  { page: 'creations', label: 'Mis creaciones' },
];

function NavLink({
  page,
  current,
  children,
  className,
}) {
  const isActive = current === page;
  return (
    <a
      href={getPagePath(page)}
      className={cn(
        "touch-target inline-flex items-center rounded-lg font-['Poppins',sans-serif] text-xs uppercase tracking-wider transition-colors md:text-sm",
        isActive ? 'font-semibold text-white' : 'text-white/75 hover:text-white',
        className,
      )}
    >
      {children}
    </a>
  );
}

function inicialPerfil(nombre, correo) {
  const base = (nombre?.trim() || correo?.split('@')[0] || '').trim();
  if (!base) return null;
  return base.charAt(0).toUpperCase();
}

export default function EncabezadoSitio({ active, subtitle }) {
  const { isAdmin, isLoggedIn, profile, user } = useAuth();
  const inicial = inicialPerfil(profile?.nombre_visible, profile?.correo ?? user?.email);
  const [cartQty, setCartQty] = useState(() => cartItemCount(loadCart()));
  const [logoUrl, setLogoUrl] = useState(() => obtenerLogoSitio());
  const [brandLogoFailed, setBrandLogoFailed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    // Carga inicial y suscripción a cambios del carrito
    const refresh = () => {
      cargarCarrito(user?.id).then((items) => setCartQty(cartItemCount(items)));
    };
    refresh();
    window.addEventListener(CART_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(CART_UPDATED_EVENT, refresh);
  }, [user?.id]);

  useEffect(() => {
    void sincronizarLogoDesdeServidor().then((url) => {
      setLogoUrl(url);
      setBrandLogoFailed(false);
    });
  }, []);

  useRefetchOnVisible(() => {
    void sincronizarLogoDesdeServidor().then((url) => {
      setLogoUrl(url);
      setBrandLogoFailed(false);
    });
  });

  useEffect(() => {
    const onLogo = () => {
      setLogoUrl(obtenerLogoSitio());
      setBrandLogoFailed(false);
    };
    window.addEventListener(EVENTO_LOGO_ACTUALIZADO, onLogo);
    return () => window.removeEventListener(EVENTO_LOGO_ACTUALIZADO, onLogo);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const subtitleLine =
    active === 'cart'
      ? `Mi carrito · ${cartQty} ${cartQty === 1 ? 'producto' : 'productos'}`
      : subtitle;

  return (
    <header className={`sticky top-0 z-50 border-b border-black/30 ${SHELL}`}>
      <div className="page-container">
        <div className="flex h-14 min-h-[3.5rem] items-center justify-between gap-3 md:h-[4.5rem] md:gap-4 lg:h-[5.75rem]">
          <a
            href={getPagePath('home')}
            className="flex min-w-0 shrink-0 items-center gap-2 rounded-lg border border-white/15 bg-black/10 px-2 py-1.5 transition-colors hover:border-[#7865B8]/40 md:gap-3 md:px-3"
            aria-label="Ir al inicio"
          >
            <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-white/20 bg-black md:size-11">
              {!brandLogoFailed ? (
                <img
                  src={logoUrl}
                  alt="SouulsKeys"
                  className="h-full w-full object-contain p-0.5"
                  onError={() => setBrandLogoFailed(true)}
                />
              ) : (
                <span className="font-['Poppins',sans-serif] text-[10px] font-bold text-white md:text-xs">SK</span>
              )}
            </div>
            <span className="hidden font-['Poppins',sans-serif] text-sm font-semibold uppercase tracking-wide text-white md:inline lg:text-base">
              SouulsKeys
            </span>
          </a>

          <nav className="hidden flex-1 flex-wrap items-center justify-center gap-4 lg:flex xl:gap-8">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.page} page={item.page} current={active}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2 md:gap-3">
            <a
              href={getCatalogFavoritesPath()}
              className="touch-target flex size-11 items-center justify-center rounded-lg border border-white/15 bg-black/15 transition-colors hover:border-[#ff4b4b]/50 lg:size-[60px]"
              aria-label="Mis Favoritos"
            >
              <Heart className="size-5 text-white md:size-6 hover:text-[#ff4b4b] transition-colors" />
            </a>
            <a
              href={getPagePath('cart')}
              className="touch-target relative flex size-11 items-center justify-center rounded-lg border border-white/15 bg-black/15 transition-colors hover:border-[#7865B8]/50 lg:size-[60px]"
              aria-label="Carrito"
            >
              <ShoppingCart className="size-5 text-white md:size-6" />
              {cartQty > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#7865B8] px-1 text-[10px] font-bold text-white">
                  {cartQty > 99 ? '99+' : cartQty}
                </span>
              )}
            </a>
            {isAdmin ? (
              <a
                href={getPagePath('admin')}
                className={cn(
                  "touch-target hidden items-center justify-center rounded-lg border px-2 font-['Poppins',sans-serif] text-xs font-semibold uppercase tracking-wide transition-colors sm:flex md:px-3 md:text-sm",
                  active === 'admin'
                    ? 'border-[#7865B8] bg-[#7865B8] text-white'
                    : 'border-amber-500/50 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20',
                )}
                aria-label="Administración"
              >
                Admin
              </a>
            ) : null}
            <a
              href={getPagePath('profile')}
              className={cn(
                "touch-target flex size-11 items-center justify-center rounded-lg border font-['Poppins',sans-serif] text-base font-bold transition-colors md:size-[60px] md:text-lg",
                active === 'profile'
                  ? 'border-[#7865B8] bg-[#7865B8] text-white'
                  : 'border-white/15 bg-black/15 text-white hover:border-[#7865B8]/50',
              )}
              aria-label="Perfil"
              title={profile?.nombre_visible ?? 'Mi perfil'}
            >
              {isLoggedIn && inicial ? (
                <span aria-hidden="true">{inicial}</span>
              ) : (
                <User className="size-5 md:size-6" aria-hidden="true" />
              )}
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="touch-target flex size-11 items-center justify-center rounded-lg border border-white/15 bg-black/15 text-white lg:hidden"
              aria-label="Abrir menú"
              aria-expanded={menuOpen}
            >
              <Menu className="size-6" />
            </button>
          </div>
        </div>

        {subtitleLine ? (
          <div className="border-t border-black/25 py-2 text-center md:py-3">
            <p className="font-['Poppins',sans-serif] text-sm font-semibold uppercase tracking-wide text-white md:text-base">
              {subtitleLine}
            </p>
          </div>
        ) : null}
        {menuOpen && (
          <div
            className="fixed inset-0 z-[60] flex flex-col bg-[#121212]/98 backdrop-blur-sm lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menú de navegación"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
              <span className="font-['Poppins',sans-serif] text-sm font-semibold uppercase tracking-wide text-white">
                Menú
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="touch-target flex items-center justify-center rounded-lg text-white"
                aria-label="Cerrar menú"
              >
                <X className="size-6" />
              </button>
            </div>
            <nav className="flex flex-1 flex-col gap-2 overflow-y-auto px-4 py-6">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.page}
                  href={getPagePath(item.page)}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "touch-target w-full rounded-xl px-4 py-3 text-left font-['Poppins',sans-serif] text-base transition-colors",
                    active === item.page
                      ? 'bg-[#7865B8] text-white'
                      : 'text-white/90 hover:bg-white/10',
                  )}
                >
                  {item.label}
                </a>
              ))}
              {isAdmin ? (
                <a
                  href={getPagePath('admin')}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "touch-target w-full rounded-xl px-4 py-3 text-left font-['Poppins',sans-serif] text-base transition-colors",
                    active === 'admin'
                      ? 'bg-amber-600 text-white'
                      : 'text-amber-200 hover:bg-white/10',
                  )}
                >
                  Administración
                </a>
              ) : null}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
