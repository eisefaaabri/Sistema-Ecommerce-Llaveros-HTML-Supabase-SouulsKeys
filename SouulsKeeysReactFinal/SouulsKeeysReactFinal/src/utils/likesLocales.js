const KEY_LIKES = 'soulkeys-galeria-likes';
const KEY_COUNTS = 'soulkeys-galeria-counts';

export function leerLikesLocales() {
  try {
    const raw = localStorage.getItem(KEY_LIKES);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

export function guardarLikesLocales(ids) {
  localStorage.setItem(KEY_LIKES, JSON.stringify([...ids]));
}

function leerConteosLocales() {
  try {
    const raw = localStorage.getItem(KEY_COUNTS);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function toggleLikeLocal(galeriaId, baseLikes) {
  const likedSet = leerLikesLocales();
  const counts = leerConteosLocales();
  const base = counts[galeriaId] ?? baseLikes;

  if (likedSet.has(galeriaId)) {
    likedSet.delete(galeriaId);
    counts[galeriaId] = Math.max(0, base - 1);
  } else {
    likedSet.add(galeriaId);
    counts[galeriaId] = base + 1;
  }

  guardarLikesLocales(likedSet);
  localStorage.setItem(KEY_COUNTS, JSON.stringify(counts));
  return { liked: likedSet.has(galeriaId), likes: counts[galeriaId] };
}
