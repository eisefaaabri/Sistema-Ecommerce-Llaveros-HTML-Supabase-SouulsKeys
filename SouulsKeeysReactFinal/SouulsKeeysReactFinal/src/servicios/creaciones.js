import { supabase, isSupabaseConfigured } from '@/servicios/supabase';
import { nuevoId } from '@/utils/uuid';

const LOCAL_KEY = 'soulkeys-creaciones';

function formatearFecha(iso) {
  try {
    return new Date(iso).toLocaleDateString('es-EC', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return iso;
  }
}

function cargarLocal() {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function guardarLocal(items) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(items));
}

function filaACreacion(row) {
  const tipo = row.tipo;
  const tipoApp =
    tipo === 'llavero' || tipo === 'keychain'
      ? 'llavero'
      : tipo === 'acrilico' || tipo === 'acrylic'
        ? 'acrilico'
        : 'pin';

  return {
    id: String(row.id),
    name: row.nombre,
    type: tipoApp,
    material: row.material,
    size: row.tamano,
    customText: row.texto_personalizado || undefined,
    imageUrl: row.url_imagen || undefined,
    price: Number(row.precio),
    favorite: Boolean(row.favorito),
    dateCreated: formatearFecha(row.creado_en),
  };
}

export async function obtenerCreaciones(userId) {
  if (!userId || !isSupabaseConfigured || !supabase) {
    return cargarLocal();
  }

  const { data, error } = await supabase
    .from('creaciones')
    .select('*')
    .eq('id_usuario', userId)
    .order('creado_en', { ascending: false });

  if (error || !data) return cargarLocal();
  return data.map((r) => filaACreacion(r));
}

export async function saveCreation(userId, input) {
  const record = {
    ...input,
    id: nuevoId(),
    favorite: input.favorite ?? false,
    dateCreated: formatearFecha(new Date().toISOString()),
  };

  if (!userId || !isSupabaseConfigured || !supabase) {
    const list = cargarLocal();
    list.unshift(record);
    guardarLocal(list);
    return record;
  }

  const { data, error } = await supabase
    .from('creaciones')
    .insert({
      id_usuario: userId,
      nombre: input.name,
      tipo: input.type,
      material: input.material,
      tamano: input.size,
      texto_personalizado: input.customText ?? null,
      url_imagen: input.imageUrl ?? null,
      precio: input.price,
      favorito: input.favorite ?? false,
    })
    .select()
    .single();

  if (error || !data) {
    const list = cargarLocal();
    list.unshift(record);
    guardarLocal(list);
    return record;
  }

  return filaACreacion(data);
}

export async function updateCreationFavorite(userId, id, favorite) {
  if (!userId || !isSupabaseConfigured || !supabase) {
    const list = cargarLocal().map((c) => (c.id === id ? { ...c, favorite } : c));
    guardarLocal(list);
    return;
  }
  await supabase.from('creaciones').update({ favorito: favorite }).eq('id', id).eq('id_usuario', userId);
}

export async function updateCreation(userId, id, input) {
  const existente = cargarLocal().find((c) => c.id === id);
  const record = {
    ...input,
    id,
    favorite: input.favorite ?? existente?.favorite ?? false,
    dateCreated: existente?.dateCreated ?? formatearFecha(new Date().toISOString()),
  };

  if (!userId || !isSupabaseConfigured || !supabase) {
    const list = cargarLocal().map((c) => (c.id === id ? record : c));
    guardarLocal(list);
    return record;
  }

  const { data, error } = await supabase
    .from('creaciones')
    .update({
      nombre: input.name,
      tipo: input.type,
      material: input.material,
      tamano: input.size,
      texto_personalizado: input.customText ?? null,
      url_imagen: input.imageUrl ?? null,
      precio: input.price,
    })
    .eq('id', id)
    .eq('id_usuario', userId)
    .select()
    .single();

  if (error || !data) {
    const list = cargarLocal().map((c) => (c.id === id ? record : c));
    guardarLocal(list);
    return record;
  }

  return filaACreacion(data);
}

export async function eliminarCreacion(userId, id) {
  if (!userId || !isSupabaseConfigured || !supabase) {
    guardarLocal(cargarLocal().filter((c) => c.id !== id));
    return;
  }
  await supabase.from('creaciones').delete().eq('id', id).eq('id_usuario', userId);
}
