/** Rutas SPA de cada pantalla (React Router paths). */
export const PAGE_PATHS = {
  home: '/',
  catalog: '/catalogo',
  customization: '/personalizar',
  cart: '/carrito',
  profile: '/perfil',
  checkout: '/checkout',
  tracking: '/seguimiento',
  creations: '/mis-creaciones',
  gallery: '/galeria',
  admin: '/admin',
};

export function getPagePath(page) {
  return PAGE_PATHS[page];
}

export function getPagePathWithQuery(page, params) {
  const qs = new URLSearchParams(params).toString();
  return qs ? `${getPagePath(page)}?${qs}` : getPagePath(page);
}

export function getCatalogPath(categoria) {
  return categoria
    ? getPagePathWithQuery('catalog', { categoria })
    : getPagePath('catalog');
}

export function getCatalogPopularPath() {
  return getPagePathWithQuery('catalog', { popular: '1' });
}

export function getCatalogFavoritesPath() {
  return getPagePathWithQuery('catalog', { favoritos: 'true' });
}

/**
 * Navega a una página usando la History API del navegador.
 * Dispara un evento popstate para que React Router detecte el cambio.
 */
export function navigateToPage(page) {
  const path = getPagePath(page);
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}
