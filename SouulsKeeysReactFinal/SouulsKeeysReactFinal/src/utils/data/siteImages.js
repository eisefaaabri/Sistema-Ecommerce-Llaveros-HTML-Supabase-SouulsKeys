/** URLs de imágenes para prototipo de alta fidelidad (todas las pantallas). */
const base = (seed, w, h) =>
  `https://picsum.photos/seed/souulskeys-${seed}/${w}/${h}`;

export const IMAGENES_SITIO = {
  hero: base('inicio-hero', 1600, 700),
  categoriaPin: base('cat-pin', 600, 600),
  categoriaLlavero: base('cat-llavero', 600, 600),
  categoriaAcrilico: base('cat-acrilico', 600, 600),
  categoriaExplorar: base('cat-explorar', 600, 600),
  popular1: base('popular-1', 600, 600),
  popular2: base('popular-2', 600, 600),
  popular3: base('popular-3', 600, 600),
  popular4: base('popular-4', 600, 600),
  galeriaBanner: base('galeria-banner', 1400, 450),
  personalizarVacio: base('personalizar-preview', 800, 800),
  carritoVacio: base('carrito-vacio', 800, 600),
  checkout: base('checkout', 900, 500),
  seguimiento: base('seguimiento', 900, 500),
  perfil: base('perfil', 900, 400),
  admin: base('admin', 900, 400),
  productoDefecto: (id) => base(`producto-${id}`, 600, 600),
  creacionDefecto: (id) => base(`creacion-${id}`, 600, 600),
};
