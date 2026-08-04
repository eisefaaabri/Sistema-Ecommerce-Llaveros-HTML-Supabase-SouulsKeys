import { uuidDeterministic } from '@/utils/uuid';

export const CATALOG_CATEGORIES = [
  { id: 'pines-metalicos', label: 'Pines metálicos', material: 'metal', namePrefix: 'Pin metálico' },
  { id: 'llaveros-resina', label: 'Llaveros de resina', material: 'resina', namePrefix: 'Llavero de resina' },
  { id: 'accesorios-acrilico', label: 'Accesorios acrílico', material: 'acrilico', namePrefix: 'Accesorio acrílico' },
  { id: 'stickers', label: 'Stickers', material: 'acrilico', namePrefix: 'Sticker' },
  { id: 'imanes', label: 'Imanes', material: 'metal', namePrefix: 'Imán' },
  { id: 'parches', label: 'Parches', material: 'resina', namePrefix: 'Parche' },
];

const SIZES = ['25mm', '38mm', '50mm'];

const DESCRIPTIONS = {
  'pines-metalicos': Array.from({ length: 10 }, (_, i) => `Pin metálico modelo ${i + 1}. Acabado esmaltado.`),
  'llaveros-resina': Array.from({ length: 10 }, (_, i) => `Llavero de resina modelo ${i + 1}. Ligero y resistente.`),
  'accesorios-acrilico': Array.from({ length: 10 }, (_, i) => `Accesorio acrílico modelo ${i + 1}. Grabado láser.`),
  stickers: Array.from({ length: 10 }, (_, i) => `Sticker vinílico modelo ${i + 1}. Resistente al agua.`),
  imanes: Array.from({ length: 10 }, (_, i) => `Imán decorativo modelo ${i + 1}.`),
  parches: Array.from({ length: 10 }, (_, i) => `Parche bordado modelo ${i + 1}.`),
};

function priceFor(categoryIndex, itemIndex) {
  const base = [95, 110, 125, 85, 90, 105][categoryIndex];
  return base + itemIndex * 6 + (itemIndex % 3) * 4;
}

export const CATALOG_PRODUCTS = CATALOG_CATEGORIES.flatMap((cat, catIndex) =>
  Array.from({ length: 10 }, (_, i) => {
    const n = i + 1;
    const seq = catIndex * 10 + n;
    const id = uuidDeterministic('producto', seq);
    return {
      id,
      name: `${cat.namePrefix} — Modelo ${n}`,
      price: priceFor(catIndex, i),
      category: cat.id,
      material: cat.material,
      description: DESCRIPTIONS[cat.id][i],
      size: SIZES[i % SIZES.length],
      popular: n <= 2,
      new: n >= 9,
      imageUrl: `https://picsum.photos/seed/souulskeys-product-${id}/600/600`,
    };
  }),
);

export function productCountLabel(count) {
  return count === 1 ? '1 producto encontrado' : `${count} productos encontrados`;
}
