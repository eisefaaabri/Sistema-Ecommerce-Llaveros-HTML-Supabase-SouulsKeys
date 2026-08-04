import { isSupabaseConfigured, supabase } from './supabase';

export async function verificarEstadoSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    return {
      configurado: false,
      baseDatos: false,
      productos: 0,
      almacenamiento: false,
      mensaje: 'Falta el archivo .env con VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.',
    };
  }

  const { count, error: errProd } = await supabase
    .from('productos')
    .select('id', { count: 'exact', head: true });

  const baseDatos = !errProd;
  const productos = count ?? 0;

  // Listar objetos sí funciona con la clave anon; GET /bucket/subidas no (falso "no existe").
  const { error: errStorage } = await supabase.storage.from('subidas').list('', { limit: 1 });
  const almacenamiento = !errStorage;

  let mensaje;
  if (!baseDatos) {
    mensaje = 'No se pudo leer el catálogo. Ejecuta supabase/schema.sql en el Editor SQL.';
  } else if (productos === 0) {
    mensaje = 'La base está vacía. Ejecuta supabase/seed.sql en el Editor SQL de Supabase.';
  } else if (!almacenamiento) {
    mensaje =
      'Falta el bucket «subidas» en Storage. Créalo como público y ejecuta supabase/storage.sql.';
  }

  return {
    configurado: true,
    baseDatos,
    productos,
    almacenamiento,
    mensaje,
  };
}
