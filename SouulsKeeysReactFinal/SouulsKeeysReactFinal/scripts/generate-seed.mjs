/**
 * Genera supabase/seed.sql (español, PK tipo UUID).
 * Ejecutar: npm run db:seed
 */
import { createHash } from 'crypto';
import { writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

function uuidDeterministic(namespace, index) {
  const hash = createHash('sha256').update(`souulskeys:${namespace}:${index}`).digest('hex');
  return [
    hash.slice(0, 8),
    hash.slice(8, 12),
    '4' + hash.slice(13, 16),
    ((parseInt(hash.slice(16, 18), 16) & 0x3f) | 0x80).toString(16).padStart(2, '0') + hash.slice(18, 20),
    hash.slice(20, 32),
  ].join('-');
}

const CATEGORIES = [
  { id: 'pines-metalicos', material: 'metal', prefix: 'Pin metálico' },
  { id: 'llaveros-resina', material: 'resina', prefix: 'Llavero de resina' },
  { id: 'accesorios-acrilico', material: 'acrilico', prefix: 'Accesorio acrílico' },
  { id: 'stickers', material: 'acrilico', prefix: 'Sticker' },
  { id: 'imanes', material: 'metal', prefix: 'Imán' },
  { id: 'parches', material: 'resina', prefix: 'Parche' },
];

const SIZES = ['25mm', '38mm', '50mm'];
const DESC = 'Diseño personalizable de alta calidad para SouulsKeys.';

function esc(s) {
  return String(s).replace(/'/g, "''");
}

const rows = [];
let seq = 1;
CATEGORIES.forEach((cat, ci) => {
  for (let i = 1; i <= 10; i++) {
    const precio = [95, 110, 125, 85, 90, 105][ci] + (i - 1) * 6 + ((i - 1) % 3) * 4;
    const id = uuidDeterministic('producto', seq);
    rows.push({
      id,
      nombre: `${cat.prefix} — Modelo ${i}`,
      precio,
      categoria: cat.id,
      material: cat.material,
      descripcion: `${DESC} Categoría ${cat.id}.`,
      tamano: SIZES[(i - 1) % 3],
      popular: i <= 2,
      es_nuevo: i >= 9,
      url_imagen: `https://picsum.photos/seed/souulskeys-producto-${seq}/600/600`,
    });
    seq++;
  }
});

const galeria = Array.from({ length: 18 }, (_, i) => ({
  id: uuidDeterministic('galeria', i + 1),
  titulo: `Creación comunidad ${i + 1}`,
  url_imagen: `https://picsum.photos/seed/souulskeys-galeria-${i + 1}/500/${400 + (i % 5) * 40}`,
  me_gusta: 15 + i * 3,
  orden: i + 1,
}));

let sql = `-- Datos iniciales (PK UUID, sin SERIAL)\n\n`;
sql += `TRUNCATE detalle_pedido, pedidos, creaciones, galeria, productos CASCADE;\n\n`;

sql += `INSERT INTO productos (id, nombre, precio, categoria, material, descripcion, tamano, popular, es_nuevo, url_imagen) VALUES\n`;
sql += rows
  .map(
    (r) =>
      `('${r.id}', '${esc(r.nombre)}', ${r.precio}, '${r.categoria}', '${r.material}', '${esc(r.descripcion)}', '${r.tamano}', ${r.popular}, ${r.es_nuevo}, '${r.url_imagen}')`,
  )
  .join(',\n');
sql += `;\n\n`;

sql += `INSERT INTO galeria (id, titulo, url_imagen, me_gusta, orden) VALUES\n`;
sql += galeria
  .map((g) => `('${g.id}', '${esc(g.titulo)}', '${g.url_imagen}', ${g.me_gusta}, ${g.orden})`)
  .join(',\n');
sql += `;\n`;

writeFileSync(join(root, 'supabase', 'seed.sql'), sql, 'utf8');
console.log('Listo: seed.sql con', rows.length, 'productos y', galeria.length, 'ítems de galería (UUID).');
