import { useEffect, useState } from 'react';
import { Shield, Package, Image, ShoppingBag, LogIn, Settings, Upload } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { getPagePath } from '@/rutas';
import LoginModal from '@/components/LoginModal';
import { guardarLogoSitio, obtenerLogoSitio } from '@/utils/logoSitio';
import { useImagenesInicio, guardarImagenInicioSitio } from '@/utils/imagenesInicio';
import { verificarEstadoSupabase } from '@/servicios/supabaseSalud';
import { CATALOG_CATEGORIES } from '@/utils/data/catalogProducts';
import { subirArchivoAdmin } from '@/servicios/almacenamiento';
import {
  actualizarEstadoPedido,
  actualizarProducto,
  actualizarGaleriaItem,
  fetchGaleriaAdmin,
  fetchPedidosAdmin,
  fetchProductosAdmin,
} from '@/servicios/admin';

const ESTADOS = ['pendiente', 'procesando', 'enviado', 'entregado'];
const MATERIALES = ['metal', 'resina', 'acrilico'];

function ProductoEditor({
  prod,
  onActualizado,
  mostrarToast,
}) {
  const [form, setForm] = useState(prod);
  const [subiendo, setSubiendo] = useState(false);

  useEffect(() => {
    setForm(prod);
  }, [prod]);

  const guardar = async () => {
    const { error } = await actualizarProducto(prod.id, {
      nombre: form.nombre.trim(),
      precio: form.precio,
      categoria: form.categoria,
      material: form.material,
      descripcion: form.descripcion.trim(),
      tamano: form.tamano.trim(),
      popular: form.popular,
      es_nuevo: form.es_nuevo,
      url_imagen: form.url_imagen.trim(),
    });
    if (error) {
      mostrarToast(error, 'error');
      return;
    }
    onActualizado(form);
    mostrarToast(`«${form.nombre}» guardado`, 'success');
  };

  const subirImagen = async (file) => {
    setSubiendo(true);
    const ext = file.type.includes('png') ? 'png' : 'jpg';
    const { url, error: errSubida } = await subirArchivoAdmin(file, `productos/${prod.id}.${ext}`);
    setSubiendo(false);
    if (!url) {
      mostrarToast(errSubida ?? 'No se pudo subir la imagen', 'error');
      return;
    }
    setForm((f) => ({ ...f, url_imagen: url }));
    const { error } = await actualizarProducto(prod.id, { url_imagen: url });
    if (error) mostrarToast(error, 'error');
    else {
      onActualizado({ ...form, url_imagen: url });
      mostrarToast('Imagen del producto actualizada', 'success');
    }
  };

  return (
    <article className="rounded-xl bg-[#2a2a2e] p-4 md:p-5">
      <div className="mb-4 flex flex-col gap-4 sm:flex-row">
        <div className="shrink-0">
          <img
            src={form.url_imagen}
            alt=""
            className="h-28 w-28 rounded-lg border border-white/10 object-cover"
            onError={(e) => {
              (e.target).src =
                'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="112" height="112"%3E%3Crect fill="%23333" width="112" height="112"/%3E%3C/svg%3E';
            }}
          />
          <label className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-white/25 px-3 py-2 text-xs text-white/70 hover:border-[#7865B8]/50">
            <Upload className="h-3.5 w-3.5" />
            {subiendo ? 'Subiendo…' : 'Cambiar imagen'}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={subiendo}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) subirImagen(f);
                e.target.value = '';
              }}
            />
          </label>
        </div>
        <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs text-white/50">Nombre</span>
            <input
              value={form.nombre}
              onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
              className="w-full rounded-lg border border-white/20 bg-[#121212] px-3 py-2 text-sm text-white"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-white/50">Precio ($)</span>
            <input
              type="number"
              step="0.01"
              min={0}
              value={form.precio}
              onChange={(e) => setForm((f) => ({ ...f, precio: parseFloat(e.target.value) || 0 }))}
              className="w-full rounded-lg border border-white/20 bg-[#121212] px-3 py-2 text-sm text-white"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-white/50">Tamaño</span>
            <input
              value={form.tamano}
              onChange={(e) => setForm((f) => ({ ...f, tamano: e.target.value }))}
              placeholder="ej. 38mm"
              className="w-full rounded-lg border border-white/20 bg-[#121212] px-3 py-2 text-sm text-white"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-white/50">Categoría</span>
            <select
              value={form.categoria}
              onChange={(e) => setForm((f) => ({ ...f, categoria: e.target.value }))}
              className="w-full rounded-lg border border-white/20 bg-[#121212] px-3 py-2 text-sm text-white"
            >
              {CATALOG_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-white/50">Material</span>
            <select
              value={form.material}
              onChange={(e) => setForm((f) => ({ ...f, material: e.target.value }))}
              className="w-full rounded-lg border border-white/20 bg-[#121212] px-3 py-2 text-sm text-white"
            >
              {MATERIALES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs text-white/50">URL de imagen</span>
            <input
              value={form.url_imagen}
              onChange={(e) => setForm((f) => ({ ...f, url_imagen: e.target.value }))}
              className="w-full rounded-lg border border-white/20 bg-[#121212] px-3 py-2 text-sm text-white"
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs text-white/50">Descripción</span>
            <textarea
              rows={2}
              value={form.descripcion}
              onChange={(e) => setForm((f) => ({ ...f, descripcion: e.target.value }))}
              className="w-full resize-y rounded-lg border border-white/20 bg-[#121212] px-3 py-2 text-sm text-white"
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-white">
            <input
              type="checkbox"
              checked={form.popular}
              onChange={(e) => setForm((f) => ({ ...f, popular: e.target.checked }))}
              className="rounded"
            />
            Popular
          </label>
          <label className="flex items-center gap-2 text-sm text-white">
            <input
              type="checkbox"
              checked={form.es_nuevo}
              onChange={(e) => setForm((f) => ({ ...f, es_nuevo: e.target.checked }))}
              className="rounded"
            />
            Nuevo
          </label>
        </div>
      </div>
      <button
        type="button"
        onClick={guardar}
        className="rounded-lg bg-[#7865B8] px-4 py-2 text-sm font-['Poppins',sans-serif] text-white hover:bg-[#6554a8]"
      >
        Guardar producto
      </button>
    </article>
  );
}

export default function PaginaAdmin() {
  const { isLoggedIn, isAdmin, loading, configured } = useAuth();
  const { mostrarToast } = useToast();
  const [authOpen, setAuthOpen] = useState(false);
  const [tab, setTab] = useState('pedidos');
  const [pedidos, setPedidos] = useState([]);
  const [productos, setProductos] = useState([]);
  const [galeria, setGaleria] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [logoPreview, setLogoPreview] = useState(() => obtenerLogoSitio());
  const [subiendoLogo, setSubiendoLogo] = useState(false);
  const [salud, setSalud] = useState(null);

  const imgsInicio = useImagenesInicio();
  const [subiendoImgMap, setSubiendoImgMap] = useState({});

  const subirImgInicio = async (llave, file) => {
    setSubiendoImgMap((prev) => ({ ...prev, [llave]: true }));
    const ext = file.type.includes('png') ? 'png' : 'jpg';
    const { url, error: errSubida } = await subirArchivoAdmin(file, `sitio/${llave}.${ext}`);
    if (!url) {
      setSubiendoImgMap((prev) => ({ ...prev, [llave]: false }));
      mostrarToast(errSubida ?? 'No se pudo subir la imagen', 'error');
      return;
    }
    const guardado = await guardarImagenInicioSitio(llave, url);
    setSubiendoImgMap((prev) => ({ ...prev, [llave]: false }));
    
    if (guardado.error) {
      mostrarToast(guardado.error, 'error');
    } else {
      mostrarToast('Imagen actualizada para todos', 'success');
    }
  };

  const recargar = async () => {
    if (!isAdmin) return;
    setCargando(true);
    const [p, prod, gal] = await Promise.all([
      fetchPedidosAdmin(),
      fetchProductosAdmin(),
      fetchGaleriaAdmin(),
    ]);
    setPedidos(p);
    setProductos(prod);
    setGaleria(gal);
    setCargando(false);
  };

  useEffect(() => {
    if (isAdmin) {
      recargar();
      verificarEstadoSupabase().then(setSalud);
    }
  }, [isAdmin]);

  const subirLogo = async (file) => {
    setSubiendoLogo(true);
    const ext = file.type.includes('png') ? 'png' : 'jpg';
    const { url, error: errSubida } = await subirArchivoAdmin(file, `sitio/logo.${ext}`);
    setSubiendoLogo(false);
    if (!url) {
      mostrarToast(errSubida ?? 'No se pudo subir el logo', 'error');
      return;
    }
    const guardado = await guardarLogoSitio(url);
    if (guardado.error) {
      mostrarToast(guardado.error, 'error');
      return;
    }
    setLogoPreview(url);
    mostrarToast('Logo actualizado para todos los visitantes', 'success');
  };

  if (loading) {
    return (
      <div className="page-container py-16 text-center text-white/60">
        Verificando acceso…
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="page-container max-w-lg py-16 text-center">
        <Shield className="mx-auto mb-4 h-14 w-14 text-[#7865B8]" />
        <h1 className="mb-2 font-['Poppins',sans-serif] text-2xl font-bold text-white">
          Panel de administración
        </h1>
        <p className="mb-8 font-['Poppins',sans-serif] text-white/70">
          Inicia sesión con una cuenta de administrador para gestionar pedidos, productos y galería.
        </p>
        <button
          type="button"
          onClick={() => setAuthOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#7865B8] px-8 py-3 font-['Poppins',sans-serif] text-white hover:bg-[#6554a8]"
        >
          <LogIn className="h-5 w-5" />
          Iniciar sesión
        </button>
        <LoginModal
          isOpen={authOpen}
          onClose={() => setAuthOpen(false)}
          onLoginSuccess={() => setAuthOpen(false)}
        />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="page-container max-w-lg py-16 text-center">
        <Shield className="mx-auto mb-4 h-14 w-14 text-red-400/80" />
        <h1 className="mb-2 font-['Poppins',sans-serif] text-2xl font-bold text-white">
          Acceso restringido
        </h1>
        <p className="mb-8 font-['Poppins',sans-serif] text-white/70">
          Tu cuenta no tiene permisos de administrador. Si deberías tener acceso, contacta al
          responsable del sitio.
        </p>
        <a
          href={getPagePath('home')}
          className="font-['Poppins',sans-serif] text-[#7865B8] hover:underline"
        >
          Volver al inicio
        </a>
      </div>
    );
  }

  if (!configured) {
    return (
      <div className="page-container py-16 text-center text-white/70">
        Configura las variables de Supabase en el archivo <code className="text-[#7865B8]">.env</code>{' '}
        para usar el panel en línea.
      </div>
    );
  }

  return (
    <div className="page-container max-w-6xl py-8">
      {salud && (
        <div
          className={`mb-6 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
            salud.baseDatos
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
              : 'border-red-500/40 bg-red-500/10 text-red-100'
          }`}
        >
          <span
            className={`h-3 w-3 shrink-0 rounded-full ${salud.baseDatos ? 'bg-emerald-400' : 'bg-red-400'}`}
            aria-hidden
          />
          <p className="font-semibold">
            {salud.baseDatos ? 'Base de datos activa' : 'Base de datos no disponible'}
          </p>
        </div>
      )}

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-['Poppins',sans-serif] text-sm uppercase tracking-wide text-[#c4b5fd]">
            SouulsKeys
          </p>
          <h1 className="font-['Poppins',sans-serif] text-2xl font-bold text-white md:text-3xl">
            Administración del sitio
          </h1>
        </div>
        <button
          type="button"
          onClick={recargar}
          disabled={cargando}
          className="rounded-lg border border-white/20 px-4 py-2 text-sm text-white hover:bg-white/10 disabled:opacity-50"
        >
          {cargando ? 'Actualizando…' : 'Actualizar datos'}
        </button>
      </div>

      <div className="mb-6 flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {(
          [
            { id: 'pedidos', label: 'Pedidos', icon: ShoppingBag },
            { id: 'productos', label: 'Productos', icon: Package },
            { id: 'galeria', label: 'Galería', icon: Image },
            { id: 'sitio', label: 'Logo y sitio', icon: Settings },
          ]
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 font-['Poppins',sans-serif] text-sm transition-colors ${
              tab === id ? 'bg-[#7865B8] text-white' : 'text-white/70 hover:bg-white/10'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'pedidos' && (
        <section className="space-y-3">
          {pedidos.length === 0 ? (
            <p className="text-white/60">No hay pedidos registrados.</p>
          ) : (
            pedidos.map((p) => (
              <div key={p.id} className="rounded-xl bg-[#2a2a2e] p-4 md:p-5">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="font-['Poppins',sans-serif] font-semibold text-white">
                      {p.codigo_seguimiento ?? p.id.slice(0, 8)}
                    </p>
                    <p className="text-sm text-white/60">
                      {p.correo_usuario ?? 'Cliente'} · ${p.total} · {p.punto_retiro}
                    </p>
                    <p className="text-xs text-white/40">
                      {new Date(p.creado_en).toLocaleString('es-EC')}
                    </p>
                  </div>
                  <select
                    value={p.estado}
                    onChange={async (e) => {
                      const { error } = await actualizarEstadoPedido(p.id, e.target.value);
                      if (error) {
                        mostrarToast(error, 'error');
                        return;
                      }
                      setPedidos((prev) =>
                        prev.map((x) => (x.id === p.id ? { ...x, estado: e.target.value } : x)),
                      );
                      mostrarToast('Estado del pedido actualizado', 'success');
                    }}
                    className="rounded-lg border border-white/20 bg-[#121212] px-3 py-2 text-sm text-white"
                  >
                    {ESTADOS.map((e) => (
                      <option key={e} value={e}>
                        {e}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {tab === 'productos' && (
        <section className="space-y-4">
          {productos.length === 0 ? (
            <p className="text-white/60">No hay productos en el catálogo.</p>
          ) : (
            productos.map((prod) => (
              <ProductoEditor
                key={prod.id}
                prod={prod}
                mostrarToast={mostrarToast}
                onActualizado={(actualizado) =>
                  setProductos((prev) => prev.map((p) => (p.id === prod.id ? actualizado : p)))
                }
              />
            ))
          )}
        </section>
      )}

      {tab === 'galeria' && (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {galeria.map((item) => (
            <div key={item.id} className="rounded-xl bg-[#2a2a2e] p-4">
              <img
                src={item.url_imagen}
                alt=""
                className="mb-3 h-32 w-full rounded-lg object-cover"
              />
              <label className="mb-2 block text-xs text-white/50">Título</label>
              <input
                type="text"
                defaultValue={item.titulo}
                onBlur={async (e) => {
                  const titulo = e.target.value.trim();
                  if (!titulo || titulo === item.titulo) return;
                  const { error } = await actualizarGaleriaItem(item.id, { titulo });
                  if (error) mostrarToast(error, 'error');
                  else {
                    setGaleria((g) => g.map((x) => (x.id === item.id ? { ...x, titulo } : x)));
                    mostrarToast('Título actualizado', 'success');
                  }
                }}
                className="mb-3 w-full rounded border border-white/20 bg-[#121212] px-3 py-2 text-sm text-white"
              />
              <p className="mb-3 text-xs text-white/50">
                Me gusta: <span className="text-white">{item.me_gusta}</span> (los usuarios los suman con
                el corazón en la galería)
              </p>
              <label className="mb-1 block text-xs text-white/50">URL imagen</label>
              <input
                type="text"
                defaultValue={item.url_imagen}
                onBlur={async (e) => {
                  const url_imagen = e.target.value.trim();
                  if (!url_imagen || url_imagen === item.url_imagen) return;
                  const { error } = await actualizarGaleriaItem(item.id, { url_imagen });
                  if (error) mostrarToast(error, 'error');
                  else {
                    setGaleria((g) => g.map((x) => (x.id === item.id ? { ...x, url_imagen } : x)));
                    mostrarToast('Imagen de galería actualizada', 'success');
                  }
                }}
                className="mb-2 w-full rounded border border-white/20 bg-[#121212] px-3 py-2 text-xs text-white"
              />
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-white/25 py-2 text-xs text-white/70 hover:border-[#7865B8]/50">
                <Upload className="h-3.5 w-3.5" />
                Subir nueva imagen
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (ev) => {
                    const file = ev.target.files?.[0];
                    ev.target.value = '';
                    if (!file) return;
                    const ext = file.type.includes('png') ? 'png' : 'jpg';
                    const { url, error: errSubida } = await subirArchivoAdmin(
                      file,
                      `galeria/${item.id}.${ext}`,
                    );
                    if (!url) {
                      mostrarToast(errSubida ?? 'No se pudo subir', 'error');
                      return;
                    }
                    const { error } = await actualizarGaleriaItem(item.id, { url_imagen: url });
                    if (error) mostrarToast(error, 'error');
                    else {
                      setGaleria((g) => g.map((x) => (x.id === item.id ? { ...x, url_imagen: url } : x)));
                      mostrarToast('Imagen subida', 'success');
                    }
                  }}
                />
              </label>
            </div>
          ))}
        </section>
      )}

      {tab === 'sitio' && (
        <section className="max-w-md rounded-xl bg-[#2a2a2e] p-6">
          <h2 className="mb-2 font-['Poppins',sans-serif] text-lg font-semibold text-white">
            Logo del sitio
          </h2>
          <p className="mb-4 text-sm text-white/60">
            El logo aparece en la cabecera de todas las páginas. Puedes subir PNG o JPG.
          </p>
          <div className="mb-4 flex h-24 items-center justify-center rounded-lg border border-white/15 bg-black/30 p-4">
            <img
              src={logoPreview}
              alt="Logo actual"
              className="max-h-full max-w-full object-contain"
              onError={() => setLogoPreview('./souulskeys-logo.png')}
            />
          </div>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#7865B8] px-4 py-3 text-sm text-white hover:bg-[#6554a8]">
            <Upload className="h-4 w-4" />
            {subiendoLogo ? 'Subiendo logo…' : 'Subir nuevo logo'}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={subiendoLogo}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) subirLogo(f);
                e.target.value = '';
              }}
            />
          </label>
          <p className="mt-4 text-xs text-white/40">
            También puedes pegar una URL externa (se guarda en el servidor para todos los dispositivos):
          </p>
          <div className="mt-2 flex gap-2">
            <input
              type="url"
              placeholder="https://…"
              className="min-w-0 flex-1 rounded-lg border border-white/20 bg-[#121212] px-3 py-2 text-sm text-white"
              onKeyDown={async (e) => {
                if (e.key !== 'Enter') return;
                const url = (e.target).value.trim();
                if (!url) return;
                const r = await guardarLogoSitio(url);
                if (r.error) mostrarToast(r.error, 'error');
                else {
                  setLogoPreview(url);
                  mostrarToast('Logo guardado para todos', 'success');
                }
              }}
            />
            <button
              type="button"
              className="shrink-0 rounded-lg border border-white/20 px-3 py-2 text-sm text-white hover:bg-white/10"
              onClick={async (e) => {
                const input = (e.currentTarget.previousElementSibling);
                const url = input?.value.trim();
                if (!url) return;
                const r = await guardarLogoSitio(url);
                if (r.error) mostrarToast(r.error, 'error');
                else {
                  setLogoPreview(url);
                  mostrarToast('Logo guardado para todos', 'success');
                }
              }}
            >
              Guardar URL
            </button>
          </div>
        </section>
      )}

      {tab === 'sitio' && (
        <section className="mt-8 rounded-xl bg-[#2a2a2e] p-6">
          <h2 className="mb-6 font-['Poppins',sans-serif] text-lg font-semibold text-white">
            Imágenes de Inicio
          </h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              { id: 'hero', label: 'Principal (Hero)', desc: 'Banner superior' },
              { id: 'categoriaPin', label: 'Categoría: Pines', desc: 'Cuadrado' },
              { id: 'categoriaLlavero', label: 'Categoría: Llaveros', desc: 'Cuadrado' },
              { id: 'categoriaAcrilico', label: 'Categoría: Acrílicos', desc: 'Cuadrado' },
              { id: 'categoriaExplorar', label: 'Categoría: Explorar', desc: 'Cuadrado' },
              { id: 'galeriaBanner', label: 'Banner Galería', desc: 'Horizontal ancho' },
            ].map((img) => (
              <div key={img.id} className="rounded-lg border border-white/10 bg-[#121212] p-4">
                <p className="mb-1 font-['Poppins',sans-serif] text-sm font-medium text-white">{img.label}</p>
                <p className="mb-3 text-xs text-white/50">{img.desc}</p>
                <img
                  src={imgsInicio[img.id]}
                  alt=""
                  className="mb-3 h-32 w-full rounded-md object-cover border border-white/10"
                />
                <label className="mb-3 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-white/25 py-2 text-xs text-white/70 hover:border-[#7865B8]/50">
                  <Upload className="h-3.5 w-3.5" />
                  {subiendoImgMap[img.id] ? 'Subiendo...' : 'Subir archivo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={subiendoImgMap[img.id]}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) subirImgInicio(img.id, f);
                      e.target.value = '';
                    }}
                  />
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="O pegar URL..."
                    className="min-w-0 flex-1 rounded border border-white/20 bg-black/30 px-2 py-1.5 text-xs text-white"
                    onKeyDown={async (e) => {
                      if (e.key !== 'Enter') return;
                      const url = (e.target).value.trim();
                      if (!url) return;
                      const r = await guardarImagenInicioSitio(img.id, url);
                      if (r.error) mostrarToast(r.error, 'error');
                      else mostrarToast('URL guardada', 'success');
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
