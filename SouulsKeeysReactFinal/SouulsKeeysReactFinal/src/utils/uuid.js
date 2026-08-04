/**
 * UUID determinísticos para datos de prueba (mismo id en cada seed).
 * En producción, la BD genera ids con gen_random_uuid().
 */
export function uuidDeterministic(namespace, index) {
  const seed = `souulskeys:${namespace}:${index}`;
  let h1 = 0;
  let h2 = 0;
  for (let i = 0; i < seed.length; i++) {
    const c = seed.charCodeAt(i);
    h1 = (Math.imul(31, h1) + c) | 0;
    h2 = (Math.imul(33, h2) + c) | 0;
  }
  const hex = (n, len) =>
    Math.abs(n).toString(16).padStart(len, '0').slice(-len);
  return `${hex(h1, 8)}-${hex(h2 >>> 16, 4)}-4${hex(h2, 3)}-8${hex(h1 >>> 8, 3)}-${hex((h1 ^ h2) >>> 0, 12)}`;
}

export function nuevoId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return uuidDeterministic('temporal', Date.now());
}
