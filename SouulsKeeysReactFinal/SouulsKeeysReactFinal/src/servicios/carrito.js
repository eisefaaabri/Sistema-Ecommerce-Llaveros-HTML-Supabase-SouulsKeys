/**
 * Servicio de carrito persistente en Supabase.
 *
 * Se usa cuando el usuario tiene sesión activa.
 * Para invitados se sigue usando localStorage (cartStorage.js).
 */

import { supabase, isSupabaseConfigured } from '@/servicios/supabase';
import { loadCart, clearCartSilent, CART_UPDATED_EVENT } from '@/utils/cartStorage';

/* ------------------------------------------------------------------ */
/*  Mapeo BD ↔ CartItem                                                */
/* ------------------------------------------------------------------ */

function rowToCartItem(row) {
  return {
    id: Date.now() + Math.random(), // id local efímero para React keys
    dbId: row.id,                   // id real en la BD
    name: row.nombre,
    price: Number(row.precio),
    quantity: row.cantidad,
    material: row.material,
    size: row.tamano,
    customText: row.texto_personalizado ?? undefined,
    imageUrl: row.url_imagen ?? undefined,
    productId: row.id_producto ?? undefined,
  };
}

/* ------------------------------------------------------------------ */
/*  CRUD                                                               */
/* ------------------------------------------------------------------ */

/** Carga el carrito del usuario desde la BD. */
export async function fetchCartFromDB(userId) {
  if (!isSupabaseConfigured || !supabase) return [];

  const { data, error } = await supabase
    .from('carrito')
    .select('id, nombre, precio, cantidad, material, tamano, texto_personalizado, url_imagen, id_producto')
    .eq('id_usuario', userId)
    .order('creado_en', { ascending: true });

  if (error) {
    console.warn('[carrito] Error al cargar desde BD:', error.message);
    return [];
  }

  return (data ?? []).map((r) => rowToCartItem(r));
}

/** Reemplaza todo el carrito del usuario en la BD (delete + insert). */
export async function saveCartToDB(userId, items) {
  if (!isSupabaseConfigured || !supabase) return;

  // Borrar carrito anterior
  const { error: delError } = await supabase
    .from('carrito')
    .delete()
    .eq('id_usuario', userId);

  if (delError) {
    console.warn('[carrito] Error al limpiar BD:', delError.message);
    return;
  }

  if (items.length === 0) return;

  const rows = items.map((item) => ({
    id_usuario: userId,
    nombre: item.name,
    precio: item.price,
    cantidad: item.quantity,
    material: item.material,
    tamano: item.size,
    texto_personalizado: item.customText ?? null,
    url_imagen: item.imageUrl ?? null,
    id_producto: item.productId ?? null,
  }));

  const { error: insError } = await supabase.from('carrito').insert(rows);
  if (insError) {
    console.warn('[carrito] Error al guardar en BD:', insError.message);
  }
}

/** Agrega un item al carrito del usuario en la BD. */
export async function addItemToDB(userId, item) {
  if (!isSupabaseConfigured || !supabase) return;

  const { error } = await supabase.from('carrito').insert({
    id_usuario: userId,
    nombre: item.name,
    precio: item.price,
    cantidad: item.quantity,
    material: item.material,
    tamano: item.size,
    texto_personalizado: item.customText ?? null,
    url_imagen: item.imageUrl ?? null,
    id_producto: item.productId ?? null,
  });

  if (error) {
    console.warn('[carrito] Error al agregar item en BD:', error.message);
  }
}

/** Elimina un item del carrito por su id de BD. */
export async function removeItemFromDB(userId, dbId) {
  if (!isSupabaseConfigured || !supabase) return;

  const { error } = await supabase
    .from('carrito')
    .delete()
    .eq('id', dbId)
    .eq('id_usuario', userId);

  if (error) {
    console.warn('[carrito] Error al eliminar item de BD:', error.message);
  }
}

/** Actualiza la cantidad de un item en la BD. */
export async function updateItemQuantityInDB(userId, dbId, quantity) {
  if (!isSupabaseConfigured || !supabase) return;

  const { error } = await supabase
    .from('carrito')
    .update({ cantidad: quantity })
    .eq('id', dbId)
    .eq('id_usuario', userId);

  if (error) {
    console.warn('[carrito] Error al actualizar cantidad en BD:', error.message);
  }
}

/** Vacía todo el carrito del usuario en la BD. */
export async function clearCartInDB(userId) {
  if (!isSupabaseConfigured || !supabase) return;

  const { error } = await supabase
    .from('carrito')
    .delete()
    .eq('id_usuario', userId);

  if (error) {
    console.warn('[carrito] Error al vaciar carrito en BD:', error.message);
  }
}

/* ------------------------------------------------------------------ */
/*  Fusión localStorage → BD (al iniciar sesión)                       */
/* ------------------------------------------------------------------ */

/**
 * Fusiona los items del localStorage con los de la BD del usuario.
 *
 * Estrategia: por cada item local, si en la BD ya existe uno con
 * el mismo productId + material + tamaño se suma la cantidad;
 * si no, se inserta como nuevo. Finalmente limpia localStorage.
 */
export async function mergeLocalCartToDB(userId) {
  const localItems = loadCart();
  if (localItems.length === 0) return;

  const dbItems = await fetchCartFromDB(userId);

  // Construir mapa de items existentes en BD por clave compuesta
  const keyOf = (i) =>
    `${i.productId ?? i.name}|${i.material}|${i.size}`.toLowerCase();

  const dbMap = new Map();
  for (const item of dbItems) {
    dbMap.set(keyOf(item), item);
  }

  const toInsert = [];
  const toUpdate = [];

  for (const local of localItems) {
    const key = keyOf(local);
    const existing = dbMap.get(key);
    if (existing && existing.dbId) {
      // Sumar cantidades
      toUpdate.push({ dbId: existing.dbId, quantity: existing.quantity + local.quantity });
    } else {
      toInsert.push(local);
    }
  }

  // Aplicar actualizaciones
  for (const up of toUpdate) {
    await updateItemQuantityInDB(userId, up.dbId, up.quantity);
  }

  // Insertar nuevos
  for (const item of toInsert) {
    await addItemToDB(userId, item);
  }

  // Limpiar localStorage sin disparar evento (evita flash a 0 en el header)
  clearCartSilent();

  // Notificar actualización
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(CART_UPDATED_EVENT));
  }
}
