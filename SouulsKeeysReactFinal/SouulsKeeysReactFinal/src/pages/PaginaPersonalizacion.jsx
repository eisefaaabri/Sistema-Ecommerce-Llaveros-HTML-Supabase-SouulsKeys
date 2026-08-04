import { useState, useRef, useCallback, useEffect } from 'react';
import { Upload, Undo, Trash2, Redo, ShoppingCart, Sparkles, FolderOpen, Lightbulb } from 'lucide-react';
import ModalAsistente from '@/components/ModalAsistente';
import SiteImage from '@/components/SiteImage';
import { IMAGENES_SITIO } from '@/utils/data/siteImages';
import { agregarAlCarrito } from '@/utils/cartStorage';
import { useAuth } from '@/context/AuthContext';
import { saveCreation, updateCreation } from '@/servicios/creaciones';
import { leerCreacionParaEditar } from '@/utils/edicionCreacion';
import { uploadImage, dataUrlToBlob } from '@/servicios/almacenamiento';
import { useToast } from '@/context/ToastContext';
import ProductMoldPreview from '@/components/ProductMoldPreview';

function materialDesdeTexto(m) {
  const x = m.toLowerCase();
  if (x.includes('resina')) return 'resina';
  if (x.includes('acr')) return 'acrilico';
  return 'metal';
}

function tamanoDesdeTexto(s) {
  const n = parseInt(s, 10);
  if (n >= 45) return '50';
  if (n >= 32) return '38';
  return '25';
}

const ACCESSORY_OPTIONS = [
  { id: 'pin', label: 'Pin', hint: 'Pin metálico o similar' },
  { id: 'llavero', label: 'Llavero', hint: 'Llavero con tu diseño' },
  { id: 'acrilico', label: 'Accesorio acrílico', hint: 'Charm u otro accesorio en acrílico' },
];

export default function PaginaPersonalizacion({
  onNavigateToCreations,
  onNavigateToCart,
}) {
  const { user } = useAuth();
  const { mostrarToast } = useToast();
  const [data, setData] = useState({
    accessoryType: '',
    uploadedImage: null,
    customText: '',
    material: 'metal',
    size: '25',
    quantity: 1,
  });
  const [accessoryError, setAccessoryError] = useState(false);

  const [imagePreview, setImagePreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [mostrarAsistente, setMostrarAsistente] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [edicionId, setEdicionId] = useState(null);
  const [edicionNombre, setEdicionNombre] = useState(null);
  const [textPos, setTextPos] = useState({ x: 50, y: 85 });
  const fileInputRef = useRef(null);
  const previewRef = useRef(null);

  useEffect(() => {
    const creacion = leerCreacionParaEditar();
    if (!creacion) return;

    setEdicionId(creacion.id);
    setEdicionNombre(creacion.name);
    setData({
      accessoryType: creacion.type,
      uploadedImage: null,
      customText: creacion.customText ?? '',
      material: materialDesdeTexto(creacion.material),
      size: tamanoDesdeTexto(creacion.size),
      quantity: 1,
    });
    if (creacion.imageUrl) {
      setImagePreview(creacion.imageUrl);
      setHistory([creacion.imageUrl]);
      setHistoryIndex(0);
    }
    setAccessoryError(false);
    mostrarToast(`Editando «${creacion.name}»`, 'info');
  }, [mostrarToast]);

  const handleFileUpload = (file) => {
    if (file && file.size <= 5 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result;
        setImagePreview(result);
        setData((d) => ({ ...d, uploadedImage: file }));
        const newHistory = [...history.slice(0, historyIndex + 1), result];
        setHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
      };
      reader.readAsDataURL(file);
    } else if (file) {
      mostrarToast('El archivo debe ser menor a 5 MB', 'error');
    }
  };

  const moverTextoEnVista = useCallback((e) => {
    const contenedor = previewRef.current;
    if (!contenedor) return;
    e.preventDefault();
    const rect = contenedor.getBoundingClientRect();
    const actualizar = (clientX, clientY) => {
      const x = ((clientX - rect.left) / rect.width) * 100;
      const y = ((clientY - rect.top) / rect.height) * 100;
      setTextPos({
        x: Math.min(92, Math.max(8, x)),
        y: Math.min(92, Math.max(8, y)),
      });
    };
    const onMove = (ev) => actualizar(ev.clientX, ev.clientY);
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }, []);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileUpload(file);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setImagePreview(history[historyIndex - 1]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setImagePreview(history[historyIndex + 1]);
    }
  };

  const handleClear = () => {
    setImagePreview(null);
    setData((d) => ({ ...d, uploadedImage: null, customText: '' }));
    setHistory([]);
    setHistoryIndex(-1);
    setTextPos({ x: 50, y: 85 });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const accessoryLabel = (t) =>
    ACCESSORY_OPTIONS.find((o) => o.id === t)?.label ?? 'Accesorio';

  const calcularPrecio = () => {
    let precio = 10;
    if (data.accessoryType === 'llavero') precio += 4;
    if (data.accessoryType === 'acrilico') precio += 3;
    if (data.accessoryType === 'pin') precio += 2;
    if (data.material === 'metal') precio += 5;
    if (data.material === 'acrilico') precio += 3;
    if (data.size === '38') precio += 2;
    if (data.size === '50') precio += 5;
    precio *= data.quantity;
    return precio;
  };

  const validarDiseno = () => {
    if (!data.accessoryType) {
      setAccessoryError(true);
      mostrarToast('Elige un tipo de accesorio para continuar', 'error');
      return false;
    }
    if (!imagePreview && !data.customText.trim()) {
      mostrarToast('Sube una imagen o escribe un texto personalizado', 'error');
      return false;
    }
    setAccessoryError(false);
    return true;
  };

  const prepararUrlImagen = async () => {
    let imageUrl = imagePreview ?? undefined;
    if (user?.id && imagePreview?.startsWith('data:')) {
      const blob = await dataUrlToBlob(imagePreview);
      const { url: uploaded, error: errSubida } = await uploadImage(user.id, blob, 'personalizaciones');
      if (uploaded) imageUrl = uploaded;
      else if (errSubida) mostrarToast(errSubida, 'error');
    }
    return imageUrl;
  };

  const payloadCreacion = async () => {
    const typeMap = { pin: 'pin', llavero: 'llavero', acrilico: 'acrilico' };
    const imageUrl = await prepararUrlImagen();
    const accLabel = accessoryLabel(data.accessoryType);
    return {
      name: edicionNombre ?? `${accLabel} personalizado`,
      type: typeMap[data.accessoryType],
      material: data.material.charAt(0).toUpperCase() + data.material.slice(1),
      size: `${data.size} mm`,
      customText: data.customText.trim() || undefined,
      imageUrl,
      price: calcularPrecio(),
    };
  };

  const guardarEnMisCreaciones = async () => {
    const payload = await payloadCreacion();
    if (edicionId) {
      await updateCreation(user?.id ?? null, edicionId, payload);
    } else {
      await saveCreation(user?.id ?? null, payload);
    }
  };

  const handleMisCreaciones = async () => {
    if (!validarDiseno()) return;
    setGuardando(true);
    try {
      await guardarEnMisCreaciones();
      mostrarToast(
        edicionId ? 'Cambios guardados en Mis creaciones' : 'Diseño guardado en Mis creaciones',
        'success',
      );
      setEdicionId(null);
      setEdicionNombre(null);
      onNavigateToCreations?.();
    } catch {
      mostrarToast('No se pudo guardar el diseño', 'error');
    } finally {
      setGuardando(false);
    }
  };

  const handleAddToCart = async () => {
    if (!validarDiseno()) return;
    setGuardando(true);
    try {
      await guardarEnMisCreaciones();
      const accLabel = accessoryLabel(data.accessoryType);
      await agregarAlCarrito(user?.id, {
        name: `${accLabel} personalizado`,
        price: calcularPrecio(),
        quantity: data.quantity,
        material: data.material.charAt(0).toUpperCase() + data.material.slice(1),
        size: `${data.size} mm`,
        customText: data.customText.trim() || undefined,
        imageUrl: imagePreview || undefined,
      });
      mostrarToast('Guardado en Mis creaciones y añadido al carrito', 'success');
      if (onNavigateToCart) {
        window.setTimeout(() => onNavigateToCart(), 700);
      }
    } catch {
      mostrarToast('No se pudo completar la acción', 'error');
    } finally {
      setGuardando(false);
    }
  };

  const priceLabel = `$${calcularPrecio().toFixed(2)}`;

  return (
    <div className="font-['Poppins',sans-serif] text-white">
      {onNavigateToCreations && (
        <div className="page-container flex max-w-7xl justify-end pb-2 pt-1">
          <button
            type="button"
            onClick={handleMisCreaciones}
            className="flex items-center gap-2 rounded-lg border border-white/25 px-3 py-2 text-sm text-white transition-colors hover:border-[#7865B8]/60"
          >
            <FolderOpen className="size-4 shrink-0" />
            Guardar y ver mis creaciones
          </button>
        </div>
      )}

      <div className="page-container max-w-7xl py-4 md:py-6">
        {edicionId && edicionNombre ? (
          <div className="mb-4 rounded-lg border border-[#7865B8]/50 bg-[#7865B8]/15 px-4 py-3">
            <p className="font-['Poppins',sans-serif] text-sm text-white">
              Editando: <strong>{edicionNombre}</strong> — los cambios se guardan al usar «Guardar» o «Agregar al
              carrito».
            </p>
          </div>
        ) : null}
        <section
          className="mb-6 rounded-xl border-2 border-[#7865B8]/50 bg-gradient-to-br from-[#7865B8]/20 to-[#121212] p-4 md:mb-8 md:p-6"
          aria-labelledby="asistente-decision-heading"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
            <div className="flex gap-3 md:gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#7865B8]/30 md:size-14">
                <Lightbulb className="size-6 text-[#c4b5fd] md:size-7" />
              </div>
              <div>
                <p className="font-['Poppins',sans-serif] text-xs font-medium uppercase tracking-wide text-[#c4b5fd] md:text-sm">
                  Antes de personalizar
                </p>
                <h2
                  id="asistente-decision-heading"
                  className="mt-1 font-['Poppins',sans-serif] text-lg font-semibold text-white md:text-xl"
                >
                  ¿Necesitas ayuda con tu idea?
                </h2>
                <p className="mt-2 max-w-xl font-['Poppins',sans-serif] text-sm leading-relaxed text-white/75">
                  El asistente te guía en pocos pasos para definir tu diseño. Es opcional; si prefieres, usa las
                  opciones de personalización de abajo.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMostrarAsistente(true)}
              className="touch-target inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-lg bg-[#7865B8] px-6 py-3 font-['Poppins',sans-serif] text-sm font-medium text-white transition-colors hover:bg-[#6554a8] lg:self-center"
            >
              <Sparkles className="size-4 shrink-0" />
              Abrir asistente de ideas
            </button>
          </div>
        </section>

        <div className="grid items-start gap-8 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <div
              ref={previewRef}
              className="relative aspect-square w-full max-w-xl overflow-hidden rounded-xl bg-[#121212] ring-1 ring-white/10 lg:max-w-none"
            >
              <ProductMoldPreview
                accessoryType={data.accessoryType}
                imagePreview={imagePreview}
                customText={data.customText}
                textPos={textPos}
                moverTextoEnVista={moverTextoEnVista}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleUndo}
                disabled={historyIndex <= 0}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                  historyIndex > 0
                    ? 'bg-white/15 text-white hover:bg-white/25'
                    : 'cursor-not-allowed bg-white/5 text-white/35'
                }`}
              >
                <Undo className="size-4" />
                Deshacer
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="flex items-center gap-2 rounded-lg bg-white/15 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-white/25"
              >
                <Trash2 className="size-4" />
                Borrar
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={historyIndex >= history.length - 1}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                  historyIndex < history.length - 1
                    ? 'bg-white/15 text-white hover:bg-white/25'
                    : 'cursor-not-allowed bg-white/5 text-white/35'
                }`}
              >
                <Redo className="size-4" />
                Rehacer
              </button>
            </div>
          </div>

          <div
            id="opciones-personalizacion"
            className="scroll-mt-24 rounded-xl bg-[#1a1824] p-6 ring-1 ring-white/5 md:p-8"
          >
            <h2 className="font-['Poppins',sans-serif] text-lg font-medium text-white md:text-xl">
              Opciones de personalización
            </h2>
            <div className="mb-6 mt-4 h-px bg-white/10" />

            <fieldset className="mb-6">
              <legend className="mb-1 block text-base text-white">Tipo de accesorio</legend>
              <p className="mb-3 text-sm text-white/55">
                Indica si tu diseño será un pin, un llavero u otro accesorio antes de subir la imagen.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                {ACCESSORY_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={data.accessoryType === opt.id}
                    onClick={() => {
                      setAccessoryError(false);
                      setData({ ...data, accessoryType: opt.id });
                    }}
                    className={`flex flex-1 flex-col rounded-lg border-2 p-3 text-left transition-all ${
                      data.accessoryType === opt.id
                        ? 'border-[#7865B8] bg-[#7865B8]/20'
                        : 'border-white/15 bg-white/5 hover:border-white/30'
                    }`}
                  >
                    <span className="font-['Poppins',sans-serif] text-sm font-medium text-white">{opt.label}</span>
                    <span className="mt-1 text-xs text-white/50">{opt.hint}</span>
                  </button>
                ))}
              </div>
              {accessoryError ? (
                <p className="mt-2 text-sm text-red-400" role="alert">
                  Elige un tipo de accesorio para continuar.
                </p>
              ) : null}
            </fieldset>

            <div className="mb-6">
              <label htmlFor="image-upload" className="mb-3 block text-base text-white">Imagen / Logo</label>
              <input
                id="image-upload"
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".png,.jpg,.jpeg"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file);
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`flex w-full flex-col items-center justify-center rounded-lg border-2 border-dashed py-8 transition-all ${
                  isDragging
                    ? 'border-[#7865B8] bg-[#7865B8]/10'
                    : 'border-white/25 hover:border-[#7865B8]/60 hover:bg-white/5'
                }`}
              >
                <Upload className="mb-2 size-6 text-[#7865B8]" />
                <span className="text-sm text-white/85">
                  {data.uploadedImage ? data.uploadedImage.name : 'Arrastra o haz clic para subir'}
                </span>
                <span className="mt-1 text-xs text-white/45">PNG, JPG máx. 5MB</span>
              </button>
            </div>

            <div className="mb-6">
              <label htmlFor="custom-text-input" className="mb-3 block text-base text-white">Texto personalizado</label>
              <input
                id="custom-text-input"
                type="text"
                value={data.customText}
                onChange={(e) => setData({ ...data, customText: e.target.value })}
                placeholder="Escribe una frase..."
                maxLength={50}
                className="h-11 w-full rounded-lg border border-white/15 bg-white/10 px-4 text-sm text-white placeholder:text-white/40 focus:border-[#7865B8] focus:outline-none focus:ring-1 focus:ring-[#7865B8]"
              />
              <p className="mt-1 text-xs text-white/45">
                {data.customText.length}/50 caracteres · arrastra el texto en la vista previa para ubicarlo
              </p>
            </div>

            <fieldset className="mb-6">
              <legend className="mb-3 block text-base text-white">Material</legend>
              <div className="flex gap-3">
                {[
                  { id: 'metal', label: 'Metal', color: '#c4c4c4' },
                  { id: 'resina', label: 'Resina', color: '#6b6b6b' },
                  { id: 'acrilico', label: 'Acrílico', color: '#f0f0f0' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setData({ ...data, material: m.id })}
                    className={`flex flex-1 flex-col items-center gap-2 rounded-lg p-3 transition-all ${
                      data.material === m.id
                        ? 'bg-[#7865B8]/25 ring-2 ring-[#7865B8]'
                        : 'bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    <div
                      className="size-10 rounded-full border-2 border-white/25"
                      style={{ backgroundColor: m.color }}
                    />
                    <span className="text-xs text-white">{m.label}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="mb-6">
              <legend className="mb-3 block text-base text-white">Tamaño</legend>
              <div className="flex gap-2">
                {(['25', '38', '50']).map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setData({ ...data, size })}
                    className={`h-10 flex-1 rounded-lg text-sm font-medium transition-all ${
                      data.size === size
                        ? 'bg-[#7865B8] text-white'
                        : 'bg-white/10 text-white/75 hover:bg-white/15'
                    }`}
                  >
                    {size} mm
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mb-6">
              <label htmlFor="quantity-input" className="mb-3 block text-base text-white">Cantidad</label>
              <div className="flex max-w-xs items-center gap-3">
                <button
                  type="button"
                  onClick={() => setData({ ...data, quantity: Math.max(1, data.quantity - 1) })}
                  className="flex size-10 items-center justify-center rounded-lg bg-white/10 font-bold hover:bg-white/20"
                  aria-label="Reducir cantidad"
                >
                  −
                </button>
                <input
                  id="quantity-input"
                  type="number"
                  min={1}
                  value={data.quantity}
                  onChange={(e) =>
                    setData({ ...data, quantity: Math.max(1, parseInt(e.target.value, 10) || 1) })
                  }
                  className="h-10 flex-1 rounded-lg border border-white/15 bg-white/10 text-center text-white focus:border-[#7865B8] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setData({ ...data, quantity: data.quantity + 1 })}
                  className="flex size-10 items-center justify-center rounded-lg bg-white/10 font-bold hover:bg-white/20"
                  aria-label="Aumentar cantidad"
                >
                  +
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>

      <div className="page-container border-t border-white/10 bg-[#1a1824] py-4">
        <div className="mx-auto flex max-w-7xl flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-white/55">Precio</p>
            <p className="font-['Poppins',sans-serif] text-2xl font-semibold text-[#7865B8] md:text-3xl">
              {priceLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={guardando}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#7865B8] px-8 py-4 text-base font-medium text-white transition-all hover:bg-[#6554a8] disabled:opacity-60 sm:min-w-[240px]"
          >
            <ShoppingCart className="size-5" />
            {guardando ? 'Guardando…' : 'Agregar al carrito'}
          </button>
        </div>
      </div>

      <ModalAsistente open={mostrarAsistente} onClose={() => setMostrarAsistente(false)} />
    </div>
  );
}
