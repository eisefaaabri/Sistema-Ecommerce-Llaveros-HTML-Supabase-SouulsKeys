/**
 * Comprueba conexión a Supabase (lee .env del proyecto).
 * Uso: npm run db:check
 */
import { readFileSync } from 'fs';
import { resolve } from 'path';

const root = resolve(import.meta.dirname, '..');
const envText = readFileSync(resolve(root, '.env'), 'utf8');
const url = envText.match(/VITE_SUPABASE_URL=(.+)/)?.[1]?.trim();
const key = envText.match(/VITE_SUPABASE_ANON_KEY=(.+)/)?.[1]?.trim();

if (!url || !key || url.includes('tu-proyecto')) {
  console.error('\n❌ .env incompleto. Copia .env.example y pon URL + anon key de Supabase.\n');
  process.exit(1);
}

const headers = { apikey: key, Authorization: `Bearer ${key}` };

async function get(path, opts = {}) {
  const res = await fetch(`${url}${path}`, { headers, ...opts });
  const text = await res.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = text;
  }
  return { status: res.status, body, headers: res.headers };
}

console.log('\nSouulsKeys — diagnóstico Supabase\n');
console.log('Proyecto:', url.replace('https://', '').split('.')[0]);

const auth = await get('/auth/v1/health');
console.log(auth.status === 200 ? '✅ Auth activo' : `❌ Auth (${auth.status})`);

const productos = await get('/rest/v1/productos?select=id&limit=1');
const count = productos.headers.get('content-range')?.split('/')[1] ?? '?';
console.log(
  productos.status === 200
    ? `✅ Tabla productos (${count} filas)`
    : `❌ Tabla productos: ${productos.status} ${JSON.stringify(productos.body).slice(0, 120)}`,
);

for (const tabla of ['galeria', 'pedidos', 'creaciones', 'perfiles']) {
  const r = await get(`/rest/v1/${tabla}?select=id&limit=1`);
  console.log(r.status === 200 ? `✅ Tabla ${tabla}` : `❌ Tabla ${tabla}: ${r.status}`);
}

// La clave anon no puede leer metadatos GET /bucket/:id (devuelve 404 aunque exista).
// Comprobamos listando objetos, igual que la app.
const bucketList = await get('/storage/v1/object/list/subidas', {
  method: 'POST',
  headers: { ...headers, 'Content-Type': 'application/json' },
  body: JSON.stringify({ prefix: '', limit: 1 }),
});
if (bucketList.status === 200) {
  const items = Array.isArray(bucketList.body) ? bucketList.body.length : 0;
  console.log(`✅ Bucket Storage «subidas» (accesible, ${items} elemento(s) en raíz)`);
} else {
  console.log('❌ Bucket «subidas» no accesible:', bucketList.status, JSON.stringify(bucketList.body).slice(0, 120));
  console.log('   → Revisa que el nombre sea exactamente: subidas (minúsculas)');
  console.log('   → Bucket público + ejecuta supabase/storage.sql');
}

console.log('\nSi todo está ✅ pero la app falla: reinicia npm run dev tras cambiar .env.\n');
if (bucketList.status !== 200) process.exit(1);
