import { supabase, isSupabaseConfigured } from '@/servicios/supabase';
import {
  leerDirecciones,
  guardarDirecciones,
} from '@/utils/perfilLocal';
import { nuevoId } from '@/utils/uuid';

function filaADireccion(row) {
  return {
    id: String(row.id),
    name: row.nombre,
    address: row.direccion_completa,
    isDefault: Boolean(row.es_principal),
  };
}

export async function obtenerDirecciones(userId) {
  if (!userId || !isSupabaseConfigured || !supabase) {
    return leerDirecciones();
  }

  const { data, error } = await supabase
    .from('direcciones')
    .select('id, nombre, direccion_completa, es_principal')
    .eq('id_usuario', userId)
    .order('es_principal', { ascending: false })
    .order('creado_en', { ascending: false });

  if (error || !data) {
    return leerDirecciones();
  }

  const lista = data.map((r) => filaADireccion(r));
  guardarDirecciones(lista);
  return lista;
}

export async function guardarDireccion(userId, input, editId) {
  const nombre = input.name.trim();
  const direccion = input.address.trim();
  if (!nombre || !direccion) {
    return { list: leerDirecciones(), error: 'Nombre y punto de retiro son obligatorios.' };
  }

  if (!userId || !isSupabaseConfigured || !supabase) {
    const local = leerDirecciones();
    let next;
    if (editId) {
      next = local.map((d) =>
        d.id === editId ? { ...d, name: nombre, address: direccion, isDefault: input.isDefault } : d,
      );
    } else {
      next = [
        { id: nuevoId(), name: nombre, address: direccion, isDefault: input.isDefault },
        ...local,
      ];
    }
    guardarDirecciones(next);
    return { list: next };
  }

  if (input.isDefault) {
    await supabase.from('direcciones').update({ es_principal: false }).eq('id_usuario', userId);
  }

  if (editId) {
    const { error } = await supabase
      .from('direcciones')
      .update({
        nombre,
        direccion_completa: direccion,
        es_principal: input.isDefault ?? false,
        actualizado_en: new Date().toISOString(),
      })
      .eq('id', editId)
      .eq('id_usuario', userId);
    if (error) return { list: leerDirecciones(), error: 'No se pudo actualizar el punto de retiro.' };
  } else {
    const { error } = await supabase.from('direcciones').insert({
      id_usuario: userId,
      nombre,
      direccion_completa: direccion,
      es_principal: input.isDefault ?? leerDirecciones().length === 0,
    });
    if (error) return { list: leerDirecciones(), error: 'No se pudo guardar el punto de retiro.' };
  }

  const list = await obtenerDirecciones(userId);
  return { list };
}

export async function eliminarDireccion(userId, id) {
  if (!userId || !isSupabaseConfigured || !supabase) {
    const next = leerDirecciones().filter((d) => d.id !== id);
    guardarDirecciones(next);
    return { list: next };
  }

  const { error } = await supabase.from('direcciones').delete().eq('id', id).eq('id_usuario', userId);
  if (error) return { list: leerDirecciones(), error: 'No se pudo eliminar el punto de retiro.' };
  const list = await obtenerDirecciones(userId);
  return { list };
}

/** Etiqueta legible del punto de retiro guardado (ej. Casa — Servientrega Amazonas). */
export function formatAddressLine(d) {
  return `${d.name} — ${d.address}`;
}
