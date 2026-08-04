import { supabase, isSupabaseConfigured } from '@/servicios/supabase';

const PEDIDO_SELECT = 'id, estado, total, punto_retiro, codigo_seguimiento, creado_en';

function codigoDesdeId(id) {
  return `SK-${id.replace(/-/g, '').slice(0, 8).toUpperCase()}`;
}

/** Código visible de seguimiento (SK-…) aunque la fila aún no tenga codigo_seguimiento en BD. */
export function codigoSeguimientoPedido(id, codigo) {
  if (codigo != null && String(codigo).trim()) return String(codigo).trim();
  return codigoDesdeId(id);
}

async function cargarDetalle(idPedido) {
  if (!supabase) return [];
  const { data: items } = await supabase
    .from('detalle_pedido')
    .select('nombre_producto, precio, cantidad, material, tamano, url_imagen')
    .eq('id_pedido', idPedido);
  return items ?? [];
}

function normalizarFilaPedido(row) {
  const id = String(row.id);
  const codigo =
    row.codigo_seguimiento != null && String(row.codigo_seguimiento).trim()
      ? String(row.codigo_seguimiento).trim()
      : codigoDesdeId(id);
  return {
    id,
    estado: row.estado,
    total: Number(row.total),
    punto_retiro: String(row.punto_retiro ?? ''),
    codigo_seguimiento: codigo,
    creado_en: String(row.creado_en),
  };
}

async function pedidoPorCodigo(userId, codigo) {
  if (!supabase) return null;
  const normalizado = codigo.trim().toUpperCase();
  if (!normalizado || normalizado === '—') return null;

  const pareceUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(codigo.trim()) ||
    /^[0-9a-f]{8}$/i.test(codigo.trim());
  if (pareceUuid) {
    const porId = await supabase
      .from('pedidos')
      .select(PEDIDO_SELECT)
      .eq('id_usuario', userId)
      .eq('id', codigo.trim())
      .maybeSingle();
    if (porId.data) return normalizarFilaPedido(porId.data);
    if (/^[0-9a-f]{8}$/i.test(codigo.trim())) {
      const { data: listaId } = await supabase
        .from('pedidos')
        .select(PEDIDO_SELECT)
        .eq('id_usuario', userId)
        .order('creado_en', { ascending: false })
        .limit(30);
      const frag = codigo.trim().toLowerCase();
      const halladoFrag = listaId?.find((p) => String(p.id).toLowerCase().startsWith(frag));
      if (halladoFrag) return normalizarFilaPedido(halladoFrag);
    }
  }

  const exacto = await supabase
    .from('pedidos')
    .select(PEDIDO_SELECT)
    .eq('id_usuario', userId)
    .eq('codigo_seguimiento', normalizado)
    .maybeSingle();
  if (exacto.data) return normalizarFilaPedido(exacto.data);
  if (exacto.error) console.warn('[pedidos] búsqueda por código:', exacto.error.message);

  const { data: lista, error } = await supabase
    .from('pedidos')
    .select(PEDIDO_SELECT)
    .eq('id_usuario', userId)
    .order('creado_en', { ascending: false })
    .limit(30);

  if (error) {
    console.warn('[pedidos] listado:', error.message);
    return null;
  }
  if (!lista?.length) return null;

  const hallado = lista.find((p) => {
    const c = String(p.codigo_seguimiento ?? '').toUpperCase().trim();
    return c === normalizado || codigoDesdeId(String(p.id)) === normalizado;
  });
  return hallado ? normalizarFilaPedido(hallado) : null;
}

async function pedidoMasReciente(userId) {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('pedidos')
    .select(PEDIDO_SELECT)
    .eq('id_usuario', userId)
    .order('creado_en', { ascending: false })
    .limit(1);

  if (error) {
    console.warn('[pedidos] último pedido:', error.message);
    return null;
  }
  const row = data?.[0];
  return row ? normalizarFilaPedido(row) : null;
}

export async function crearPedido(userId, items, pickupPoint, total, shippingAddress) {
  if (!isSupabaseConfigured || !supabase) {
    return { orderId: 'local-demo', trackingCode: 'SK-DEMO1234' };
  }

  const insertPayload = {
    id_usuario: userId,
    estado: 'procesando',
    total,
    punto_retiro: pickupPoint,
    codigo_seguimiento: null,
  };
  if (shippingAddress?.trim()) {
    insertPayload.direccion_entrega = shippingAddress.trim();
  }

  const { data: pedido, error: pedidoError } = await supabase
    .from('pedidos')
    .insert(insertPayload)
    .select('id')
    .single();

  if (pedidoError || !pedido) {
    const sinDireccion = pedidoError?.message?.includes('direccion_entrega');
    if (sinDireccion) {
      delete insertPayload.direccion_entrega;
      const retry = await supabase.from('pedidos').insert(insertPayload).select('id').single();
      if (retry.error || !retry.data) {
        return { error: retry.error?.message ?? 'No se pudo crear el pedido' };
      }
      const codigoSeguimiento = codigoDesdeId(retry.data.id);
      await supabase.from('pedidos').update({ codigo_seguimiento: codigoSeguimiento }).eq('id', retry.data.id);
      const detalle = items.map((item) => ({
        id_pedido: retry.data.id,
        nombre_producto: item.name,
        precio: item.price,
        cantidad: item.quantity,
        material: item.material,
        tamano: item.size,
        texto_personalizado: item.customText ?? null,
        url_imagen: item.imageUrl ?? null,
      }));
      await supabase.from('detalle_pedido').insert(detalle);
      return { orderId: retry.data.id, trackingCode: codigoSeguimiento };
    }
    return { error: pedidoError?.message ?? 'No se pudo crear el pedido' };
  }

  const codigoSeguimiento = codigoDesdeId(pedido.id);
  await supabase.from('pedidos').update({ codigo_seguimiento: codigoSeguimiento }).eq('id', pedido.id);

  const detalle = items.map((item) => ({
    id_pedido: pedido.id,
    nombre_producto: item.name,
    precio: item.price,
    cantidad: item.quantity,
    material: item.material,
    tamano: item.size,
    texto_personalizado: item.customText ?? null,
    url_imagen: item.imageUrl ?? null,
  }));

  const { error: detalleError } = await supabase.from('detalle_pedido').insert(detalle);
  if (detalleError) return { error: detalleError.message };

  return { orderId: pedido.id, trackingCode: codigoSeguimiento };
}

export async function obtenerPedidosUsuario(userId) {
  if (!isSupabaseConfigured || !supabase) return [];

  const { data: pedidos, error } = await supabase
    .from('pedidos')
    .select('id, estado, total, punto_retiro, codigo_seguimiento, creado_en')
    .eq('id_usuario', userId)
    .order('creado_en', { ascending: false });

  if (error || !pedidos) return [];

  const conCantidad = await Promise.all(
    pedidos.map(async (p) => {
      const { count } = await supabase
        .from('detalle_pedido')
        .select('*', { count: 'exact', head: true })
        .eq('id_pedido', p.id);
      const row = normalizarFilaPedido(p);
      return { ...row, items: count ?? 1 };
    }),
  );

  return conCantidad;
}

export async function fetchOrderByTracking(userId, trackingCode) {
  if (!isSupabaseConfigured || !supabase) {
    return { order: null, items: [] };
  }

  const row = await pedidoPorCodigo(userId, trackingCode);
  if (!row) return { order: null, items: [] };

  const items = await cargarDetalle(row.id);
  return { order: row, items };
}

export async function fetchLatestOrder(userId) {
  const list = await obtenerPedidosUsuario(userId);
  return list[0] ?? null;
}

export async function fetchPedidoSeguimiento(userId, codigoPreferido) {
  if (!isSupabaseConfigured || !supabase) return null;

  let order = null;

  if (codigoPreferido?.trim()) {
    order = await pedidoPorCodigo(userId, codigoPreferido);
  }
  if (!order) {
    order = await pedidoMasReciente(userId);
  }
  if (!order) return null;

  const items = await cargarDetalle(order.id);
  return { order, items };
}
