import { supabase, isSupabaseConfigured } from '@/servicios/supabase';
import { urlImagenVisible } from '@/utils/urlImagen';
import { obtenerIdVisitante } from '@/utils/visitanteId';
import {
  leerLikesLocales,
  guardarLikesLocales,
  toggleLikeLocal,
} from '@/utils/likesLocales';

const RESPALDO = Array.from({ length: 18 }, (_, i) => ({
  id: String(i + 1),
  title: `Creación comunidad ${i + 1}`,
  imageUrl: `https://picsum.photos/seed/souulskeys-galeria-${i + 1}/500/${400 + (i % 5) * 40}`,
  likes: 15 + i * 3,
  height: 200 + (i % 6) * 35,
  likedByMe: false,
}));

export async function fetchMisLikesGaleria(userId) {
  const local = leerLikesLocales();

  if (!isSupabaseConfigured || !supabase) {
    return local;
  }

  const visitante = userId ? null : obtenerIdVisitante();
  const { data, error } = await supabase.rpc('mis_likes_galeria', {
    p_id_visitante: visitante,
  });

  if (error || !data) {
    return local;
  }

  return new Set(data.map(String));
}

export async function obtenerGaleria(userId) {
  const likedSet = await fetchMisLikesGaleria(userId);

  if (!isSupabaseConfigured || !supabase) {
    return RESPALDO.map((item) => ({
      ...item,
      likedByMe: likedSet.has(item.id),
    }));
  }

  const { data, error } = await supabase.from('galeria').select('*').order('orden');
  if (error || !data?.length) {
    return RESPALDO.map((item) => ({ ...item, likedByMe: likedSet.has(item.id) }));
  }

  return data.map((row, i) => ({
    id: String(row.id),
    title: row.titulo,
    imageUrl: urlImagenVisible(row.url_imagen) ?? row.url_imagen,
    likes: Number(row.me_gusta) || 0,
    height: 200 + (i % 6) * 35,
    likedByMe: likedSet.has(String(row.id)),
  }));
}

export async function toggleGalleryLike(galeriaId, userId, currentLikes) {
  if (!isSupabaseConfigured || !supabase) {
    const r = toggleLikeLocal(galeriaId, currentLikes);
    return { liked: r.liked, likes: r.likes };
  }

  const visitante = userId ? null : obtenerIdVisitante();
  const { data, error } = await supabase.rpc('toggle_galeria_me_gusta', {
    p_id_galeria: galeriaId,
    p_id_visitante: visitante,
  });

  if (error) {
    const msg = error.message.toLowerCase();
    if (msg.includes('identidad')) {
      return { liked: false, likes: currentLikes, error: 'No se pudo registrar el me gusta.' };
    }
    const r = toggleLikeLocal(galeriaId, currentLikes);
    return { liked: r.liked, likes: r.likes };
  }

  const body = data;
  const liked = Boolean(body.liked);
  const likes = Number(body.likes) ?? currentLikes;

  if (!userId) {
    const local = leerLikesLocales();
    if (liked) local.add(galeriaId);
    else local.delete(galeriaId);
    guardarLikesLocales(local);
  }

  return { liked, likes };
}
