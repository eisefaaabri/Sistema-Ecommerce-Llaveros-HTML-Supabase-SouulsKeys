import {
  fetchCartFromDB,
  saveCartToDB,
  addItemToDB,
  clearCartInDB,
  mergeLocalCartToDB,
} from '@/servicios/carrito';

const CART_KEY = 'soulkeys-cart';

export const CART_UPDATED_EVENT = 'soulkeys-cart-updated';

function notifyCartUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(CART_UPDATED_EVENT));
  }
}

/* ------------------------------------------------------------------ */
/*  Funciones localStorage (invitado) — se mantienen sin cambios       */
/* ------------------------------------------------------------------ */

export function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((i) => ({ ...i })) : [];
  } catch {
    return [];
  }
}

export function saveCart(items) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  } catch {
    // ignore quota
  }
  notifyCartUpdated();
}

export function clearCart() {
  saveCart([]);
}

/**
 * Limpia el carrito de localStorage SIN disparar el evento de actualización.
 * Se usa durante la fusión al login para evitar que los listeners refresquen
 * con user=null y muestren 0 items momentáneamente.
 */
export function clearCartSilent() {
  try {
    localStorage.removeItem(CART_KEY);
  } catch {
    // ignore
  }
}

export function cartItemCount(items) {
  return items.reduce((sum, i) => sum + i.quantity, 0);
}

export function addToCart(item) {
  const items = loadCart();
  const newItem = { ...item, id: item.id ?? Date.now() };
  items.push(newItem);
  saveCart(items);
  return items;
}

/* ------------------------------------------------------------------ */
/*  Funciones "Smart" — eligen localStorage o Supabase según sesión    */
/* ------------------------------------------------------------------ */

/**
 * Carga el carrito según el estado de sesión.
 * - Con userId → Supabase
 * - Sin userId → localStorage
 */
export async function cargarCarrito(userId) {
  if (userId) {
    return fetchCartFromDB(userId);
  }
  return loadCart();
}

/**
 * Guarda el carrito completo según el estado de sesión.
 */
export async function saveCartSmart(userId, items) {
  if (userId) {
    await saveCartToDB(userId, items);
  } else {
    saveCart(items);
    return;
  }
  notifyCartUpdated();
}

/**
 * Agrega un item al carrito según el estado de sesión.
 */
export async function agregarAlCarrito(userId, item) {
  if (userId) {
    await addItemToDB(userId, item);
  } else {
    addToCart(item);
    return; // addToCart ya notifica
  }
  notifyCartUpdated();
}

/**
 * Vacía el carrito según el estado de sesión.
 */
export async function clearCartSmart(userId) {
  if (userId) {
    await clearCartInDB(userId);
  } else {
    clearCart();
    return; // clearCart ya notifica
  }
  notifyCartUpdated();
}

/**
 * Fusiona el carrito de localStorage con el de la BD al iniciar sesión.
 */
export async function fusionarCarritoAlIngresar(userId) {
  await mergeLocalCartToDB(userId);
}
