import { supabase, isSupabaseConfigured } from '@/servicios/supabase';

export async function fetchPedidosAdmin() {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('pedidos')
    .select('id, codigo_seguimiento, estado, total, punto_retiro, creado_en, id_usuario')
    .order('creado_en', { ascending: false })
    .limit(50);
  if (error || !data) return [];

  const ids = data.map((p) => p.id_usuario);
  const { data: perfiles } = await supabase
    .from('perfiles')
    .select('id, correo')
    .in('id', ids);

  const correoPorId = new Map((perfiles ?? []).map((p) => [p.id, p.correo]));

  return data.map((p) => ({
    id: p.id,
    codigo_seguimiento: p.codigo_seguimiento,
    estado: p.estado,
    total: Number(p.total),
    punto_retiro: p.punto_retiro,
    creado_en: p.creado_en,
    correo_usuario: correoPorId.get(p.id_usuario),
  }));
}

export async function actualizarEstadoPedido(id, estado) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: 'No hay conexión con el servidor.' };
  }
  const { error } = await supabase.from('pedidos').update({ estado }).eq('id', id);
  return error ? { error: 'No se pudo actualizar el pedido.' } : {};
}

export async function fetchProductosAdmin() {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('productos')
    .select('*')
    .order('categoria')
    .order('nombre');
  if (error || !data) return [];
  return data.map((r) => ({
    id: r.id,
    nombre: r.nombre,
    precio: Number(r.precio),
    categoria: r.categoria,
    material: r.material,
    descripcion: r.descripcion,
    tamano: r.tamano,
    popular: Boolean(r.popular),
    es_nuevo: Boolean(r.es_nuevo),
    url_imagen: r.url_imagen,
  }));
}

export async function actualizarProducto(id, datos) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: 'No hay conexión con el servidor.' };
  }
  const { error } = await supabase.from('productos').update(datos).eq('id', id);
  return error ? { error: 'No se pudo guardar el producto.' } : {};
}

export async function fetchGaleriaAdmin() {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('galeria')
    .select('id, titulo, url_imagen, me_gusta, orden')
    .order('orden');
  if (error || !data) return [];
  return data;
}

export async function actualizarGaleriaItem(id, datos) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: 'No hay conexión con el servidor.' };
  }
  const { error } = await supabase.from('galeria').update(datos).eq('id', id);
  return error ? { error: 'No se pudo actualizar la galería.' } : {};
}
