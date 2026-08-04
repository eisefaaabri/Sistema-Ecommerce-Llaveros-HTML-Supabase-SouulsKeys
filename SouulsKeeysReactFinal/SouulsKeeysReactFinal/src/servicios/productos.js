import { supabase, isSupabaseConfigured } from '@/servicios/supabase';
import { urlImagenVisible } from '@/utils/urlImagen';
import { CATALOG_PRODUCTS } from '@/utils/data/catalogProducts';

function filaAProducto(row) {
  return {
    id: String(row.id),
    name: row.nombre,
    price: Number(row.precio),
    category: row.categoria,
    material: row.material,
    description: row.descripcion,
    size: row.tamano,
    popular: Boolean(row.popular),
    new: Boolean(row.es_nuevo),
    imageUrl:
      urlImagenVisible(row.url_imagen) ||
      `https://picsum.photos/seed/souulskeys-producto-${String(row.id)}/600/600`,
  };
}

export async function obtenerProductos() {
  const respaldo = CATALOG_PRODUCTS.map((p) => ({
    ...p,
    imageUrl: `https://picsum.photos/seed/souulskeys-producto-${p.id}/600/600`,
  }));

  if (!isSupabaseConfigured || !supabase) {
    return respaldo;
  }

  const { data, error } = await supabase.from('productos').select('*').order('id');
  if (error || !data?.length) {
    console.warn('[SouulsKeys] Catálogo local (respaldo):', error?.message);
    return respaldo;
  }

  return data.map((row) => filaAProducto(row));
}
