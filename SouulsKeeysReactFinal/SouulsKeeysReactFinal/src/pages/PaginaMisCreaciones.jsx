import { useState, useEffect, useCallback } from 'react';
import { Edit2, Trash2, Plus, Filter, Grid3x3, List, Heart, Copy, ShoppingCart } from 'lucide-react';
import ConfirmModal from '@/components/ConfirmModal';
import ModalNotificacion from '@/components/ModalNotificacion';
import ImagenProducto from '@/components/ImagenProducto';
import { agregarAlCarrito } from '@/utils/cartStorage';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import {
  obtenerCreaciones,
  saveCreation,
  updateCreationFavorite,
  eliminarCreacion,
} from '@/servicios/creaciones';
import { formatMonedaUsd } from '@/utils/moneda';
import { guardarCreacionParaEditar } from '@/utils/edicionCreacion';
export default function PaginaMisCreaciones({ onNavigateToCustomization }) {
  const { user } = useAuth();
  const { mostrarToast } = useToast();
  const [viewMode, setViewMode] = useState('grid');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [creationToDelete, setCreationToDelete] = useState(null);
  const [showNotification, setShowNotification] = useState(false);
  const [notification, setNotification] = useState({
    type: 'success',
    title: '',
    message: ''
  });

  const [creations, setCreations] = useState([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    const items = await obtenerCreaciones(user?.id ?? null);
    setCreations(items);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    reload();
  }, [reload]);

  const toggleFavorite = async (id) => {
    const item = creations.find((c) => c.id === id);
    if (!item) return;
    await updateCreationFavorite(user?.id ?? null, id, !item.favorite);
    await reload();
  };

  const handleDeleteClick = (id) => {
    setCreationToDelete(id);
    setShowConfirmModal(true);
  };

  const confirmDeleteCreation = async () => {
    if (creationToDelete !== null) {
      await eliminarCreacion(user?.id ?? null, creationToDelete);
      await reload();
      setShowConfirmModal(false);
      setNotification({
        type: 'success',
        title: '¡Creación eliminada!',
        message: 'La creación ha sido eliminada correctamente.'
      });
      setShowNotification(true);
      setCreationToDelete(null);
    }
  };

  const duplicateCreation = async (id) => {
    const original = creations.find((c) => c.id === id);
    if (!original) return;
    const copia = await saveCreation(user?.id ?? null, {
      name: `${original.name} (copia)`,
      type: original.type,
      material: original.material,
      size: original.size,
      customText: original.customText,
      imageUrl: original.imageUrl,
      price: original.price,
      favorite: false,
    });
    setCreations((prev) => [copia, ...prev]);
    mostrarToast(`Copia de «${original.name}» creada`, 'success');
  };

  const editarCreacion = (creation) => {
    guardarCreacionParaEditar(creation);
    onNavigateToCustomization?.();
  };

  const addCreationToCart = async (creation) => {
    await agregarAlCarrito(user?.id, {
      name: creation.name,
      price: creation.price,
      quantity: 1,
      material: creation.material,
      size: creation.size,
      customText: creation.customText,
      imageUrl: creation.imageUrl,
    });
    mostrarToast(`«${creation.name}» agregado al carrito`, 'success');
  };

  const getFilteredCreations = () => {
    let filtered = creations;

    if (selectedFilter !== 'all') {
      filtered = filtered.filter(c => c.type === selectedFilter);
    }

    if (showFavoritesOnly) {
      filtered = filtered.filter(c => c.favorite);
    }

    return filtered;
  };

  const filteredCreations = getFilteredCreations();

  const getTypeLabel = (type) => {
    switch (type) {
      case 'pin': return 'Pin';
      case 'llavero': return 'Llavero';
      case 'acrilico': return 'Acrílico';
      default: return type;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'pin': return 'bg-blue-500/20 text-blue-400';
      case 'llavero': return 'bg-purple-500/20 text-purple-400';
      case 'acrilico': return 'bg-green-500/20 text-green-400';
      default: return 'bg-white/20 text-white';
    }
  };

  return (
    <div className="w-full bg-[#121212]">
      {/* Hero Section */}
      <div className="relative">
        <div className="h-[200px] bg-gradient-to-b from-[#7865B8]/10 to-transparent" />
        <div className="page-container absolute bottom-0 left-0 right-0 pb-4 md:pb-6">
          <h1 className="text-display font-['Poppins',sans-serif] text-white font-bold mb-2">
            Mis Creaciones
          </h1>
          <p className="font-['Poppins',sans-serif] text-white/70 text-[16px]">
            {filteredCreations.length} {filteredCreations.length === 1 ? 'diseño guardado' : 'diseños guardados'}
          </p>
        </div>
      </div>

      {/* Filters & Actions Bar */}
      <div className="page-container border-b border-white/10 py-4 md:py-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Left - Filters */}
          <div className="flex flex-wrap items-center gap-2 md:gap-4">
            <button
              onClick={() => setSelectedFilter('all')}
              className={`font-['Poppins',sans-serif] px-4 py-2 rounded-lg transition-all ${
                selectedFilter === 'all'
                  ? 'bg-[#7865B8] text-white'
                  : 'bg-[#2a2a2e] text-white/70 hover:text-white'
              }`}
            >
              Todos ({creations.length})
            </button>
            <button
              onClick={() => setSelectedFilter('pin')}
              className={`font-['Poppins',sans-serif] px-4 py-2 rounded-lg transition-all ${
                selectedFilter === 'pin'
                  ? 'bg-[#7865B8] text-white'
                  : 'bg-[#2a2a2e] text-white/70 hover:text-white'
              }`}
            >
              Pins ({creations.filter(c => c.type === 'pin').length})
            </button>
            <button
              onClick={() => setSelectedFilter('llavero')}
              className={`font-['Poppins',sans-serif] px-4 py-2 rounded-lg transition-all ${
                selectedFilter === 'llavero'
                  ? 'bg-[#7865B8] text-white'
                  : 'bg-[#2a2a2e] text-white/70 hover:text-white'
              }`}
            >
              Llaveros ({creations.filter(c => c.type === 'llavero').length})
            </button>
            <button
              onClick={() => setSelectedFilter('acrilico')}
              className={`font-['Poppins',sans-serif] px-4 py-2 rounded-lg transition-all ${
                selectedFilter === 'acrilico'
                  ? 'bg-[#7865B8] text-white'
                  : 'bg-[#2a2a2e] text-white/70 hover:text-white'
              }`}
            >
              Acrílicos ({creations.filter(c => c.type === 'acrilico').length})
            </button>

            <div className="h-6 w-px bg-white/20" />

            <button
              onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
              className={`font-['Poppins',sans-serif] px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
                showFavoritesOnly
                  ? 'bg-[#7865B8] text-white'
                  : 'bg-[#2a2a2e] text-white/70 hover:text-white'
              }`}
            >
              <Heart className={`w-4 h-4 ${showFavoritesOnly ? 'fill-current' : ''}`} />
              Favoritos
            </button>
          </div>

          {/* Right - View Mode & Actions */}
          <div className="flex items-center gap-3">
            <div className="flex bg-[#2a2a2e] rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded transition-all ${
                  viewMode === 'grid' ? 'bg-[#7865B8] text-white' : 'text-white/60'
                }`}
                aria-label="Ver en cuadrícula"
                aria-pressed={viewMode === 'grid'}
              >
                <Grid3x3 className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded transition-all ${
                  viewMode === 'list' ? 'bg-[#7865B8] text-white' : 'text-white/60'
                }`}
                aria-label="Ver en lista"
                aria-pressed={viewMode === 'list'}
              >
                <List className="w-5 h-5" />
              </button>
            </div>

            <button
              onClick={onNavigateToCustomization}
              className="bg-[#7865B8] hover:bg-[#6554a8] text-white font-['Poppins',sans-serif] px-6 py-2 rounded-lg transition-all flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Nueva Creación
            </button>
          </div>
        </div>
      </div>

      {/* Creations Grid/List */}
      <div className="page-container py-6 md:py-8">
        {filteredCreations.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-24 h-24 bg-[#2a2a2e] rounded-full flex items-center justify-center mx-auto mb-6">
              <Plus className="w-12 h-12 text-white/30" />
            </div>
            <h2 className="font-['Poppins',sans-serif] text-white text-[24px] font-semibold mb-2">
              {showFavoritesOnly ? 'No tienes favoritos' : 'No tienes creaciones guardadas'}
            </h2>
            <p className="font-['Poppins',sans-serif] text-white/60 text-[16px] mb-8">
              Empieza a crear tus diseños personalizados
            </p>
            <button
              onClick={onNavigateToCustomization}
              className="bg-[#7865B8] hover:bg-[#6554a8] text-white font-['Poppins',sans-serif] px-8 py-3 rounded-lg transition-all"
            >
              Crear mi primer diseño
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {filteredCreations.map((creation) => (
              <div
                key={creation.id}
                className="bg-[#2a2a2e] rounded-lg overflow-hidden hover:bg-[#333337] transition-all group"
              >
                {/* Image */}
                <div className="relative aspect-square overflow-hidden bg-[#121212]">
                  <ImagenProducto src={creation.imageUrl} alt={creation.name} className="h-full w-full" />
                  {creation.customText && (
                    <p className="absolute font-['Poppins',sans-serif] text-[20px] font-bold text-black bg-white/80 px-4 py-2 rounded-lg">
                      {creation.customText}
                    </p>
                  )}

                  {/* Favorite Button */}
                  <button
                    onClick={() => toggleFavorite(creation.id)}
                    className="absolute top-3 right-3 w-10 h-10 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center transition-all"
                    aria-label={creation.favorite ? `Quitar ${creation.name} de favoritos` : `Agregar ${creation.name} a favoritos`}
                  >
                    <Heart
                      className={`w-5 h-5 transition-all ${
                        creation.favorite ? 'fill-[#7865B8] text-[#7865B8]' : 'text-white'
                      }`}
                    />
                  </button>

                  {/* Type Badge */}
                  <div className="absolute top-3 left-3">
                    <span className={`text-[11px] px-3 py-1 rounded-full font-['Poppins',sans-serif] font-semibold ${getTypeColor(creation.type)}`}>
                      {getTypeLabel(creation.type)}
                    </span>
                  </div>
                </div>

                {/* Info */}
                <div className="p-4">
                  <h2 className="font-['Poppins',sans-serif] text-white text-[16px] font-semibold mb-2 truncate">
                    {creation.name}
                  </h2>
                  <div className="flex items-center gap-2 text-white/60 text-[12px] font-['Poppins',sans-serif] mb-3">
                    <span>{creation.material}</span>
                    <span>•</span>
                    <span>{creation.size}</span>
                    <span>•</span>
                    <span>{creation.dateCreated}</span>
                  </div>

                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mb-4">
                    <p className="font-['Poppins',sans-serif] text-[#7865B8] text-[20px] font-bold">
                      {formatMonedaUsd(creation.price)}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => editarCreacion(creation)}
                      className="flex-1 bg-white/10 hover:bg-white/20 text-white font-['Poppins',sans-serif] py-2 rounded-lg transition-all flex items-center justify-center gap-2 text-[14px]"
                    >
                      <Edit2 className="w-4 h-4" />
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => addCreationToCart(creation)}
                      className="flex-1 bg-[#7865B8] hover:bg-[#6554a8] text-white font-['Poppins',sans-serif] py-2 rounded-lg transition-all flex items-center justify-center gap-2 text-[14px]"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      Agregar
                    </button>
                  </div>

                  <div className="mt-2 flex gap-2">
                    <button
                      onClick={() => duplicateCreation(creation.id)}
                      className="flex-1 bg-transparent border border-white/20 hover:border-white/40 text-white/70 hover:text-white font-['Poppins',sans-serif] py-2 rounded-lg transition-all flex items-center justify-center gap-2 text-[12px]"
                    >
                      <Copy className="w-3 h-3" />
                      Duplicar
                    </button>
                    <button
                      onClick={() => handleDeleteClick(creation.id)}
                      className="flex-1 bg-transparent border border-white/20 hover:border-red-500/50 text-white/70 hover:text-red-400 font-['Poppins',sans-serif] py-2 rounded-lg transition-all flex items-center justify-center gap-2 text-[12px]"
                    >
                      <Trash2 className="w-3 h-3" />
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredCreations.map((creation) => (
              <div
                key={creation.id}
                className="bg-[#2a2a2e] rounded-lg p-4 md:p-6 flex flex-col gap-4 md:flex-row md:gap-6 hover:bg-[#333337] transition-all"
              >
                {/* Image */}
                <div className="relative h-[160px] w-[160px] shrink-0 overflow-hidden rounded-lg bg-[#121212]">
                  <ImagenProducto
                    src={creation.imageUrl}
                    alt={creation.name}
                    fallbackSeed={creation.id}
                    className="h-full w-full object-cover"
                  />
                  {creation.customText && (
                    <p className="absolute bottom-2 left-1/2 z-10 max-w-[90%] -translate-x-1/2 rounded bg-white/90 px-2 py-1 text-center font-['Poppins',sans-serif] text-xs font-bold text-black">
                      {creation.customText}
                    </p>
                  )}
                  <div className="absolute left-2 top-2 z-10">
                    <span
                      className={`rounded-full px-2 py-1 font-['Poppins',sans-serif] text-[10px] font-semibold ${getTypeColor(creation.type)}`}
                    >
                      {getTypeLabel(creation.type)}
                    </span>
                  </div>
                </div>

                {/* Info */}
                <div className="flex-1 flex flex-col">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h2 className="font-['Poppins',sans-serif] text-white text-[20px] font-semibold mb-1">
                        {creation.name}
                      </h2>
                      <div className="flex items-center gap-2 text-white/60 text-[14px] font-['Poppins',sans-serif]">
                        <span>{creation.material}</span>
                        <span>•</span>
                        <span>{creation.size}</span>
                        <span>•</span>
                        <span>{creation.dateCreated}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleFavorite(creation.id)}
                      className="w-10 h-10 hover:bg-white/10 rounded-lg flex items-center justify-center transition-all"
                      aria-label={creation.favorite ? `Quitar ${creation.name} de favoritos` : `Agregar ${creation.name} a favoritos`}
                    >
                      <Heart
                        className={`w-5 h-5 transition-all ${
                          creation.favorite ? 'fill-[#7865B8] text-[#7865B8]' : 'text-white/60'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="mt-auto flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <p className="font-['Poppins',sans-serif] text-[#7865B8] text-[24px] font-bold">
                      {formatMonedaUsd(creation.price)}
                    </p>

                    <div className="flex gap-2">
                      <button
                        onClick={() => duplicateCreation(creation.id)}
                        className="px-4 py-2 bg-transparent border border-white/20 hover:border-white/40 text-white/70 hover:text-white font-['Poppins',sans-serif] rounded-lg transition-all flex items-center gap-2 text-[14px]"
                      >
                        <Copy className="w-4 h-4" />
                        Duplicar
                      </button>
                      <button
                        onClick={() => handleDeleteClick(creation.id)}
                        className="px-4 py-2 bg-transparent border border-white/20 hover:border-red-500/50 text-white/70 hover:text-red-400 font-['Poppins',sans-serif] rounded-lg transition-all flex items-center gap-2 text-[14px]"
                      >
                        <Trash2 className="w-4 h-4" />
                        Eliminar
                      </button>
                      <button
                        type="button"
                        onClick={() => editarCreacion(creation)}
                        className="flex items-center gap-2 rounded-lg bg-white/10 px-6 py-2 font-['Poppins',sans-serif] text-[14px] text-white transition-all hover:bg-white/20"
                      >
                        <Edit2 className="h-4 w-4" />
                        Editar
                      </button>
                      <button
                        onClick={() => addCreationToCart(creation)}
                        className="px-6 py-2 bg-[#7865B8] hover:bg-[#6554a8] text-white font-['Poppins',sans-serif] rounded-lg transition-all flex items-center gap-2 text-[14px]"
                      >
                        <ShoppingCart className="w-4 h-4" />
                        Agregar al carrito
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={showConfirmModal}
        title="¿Eliminar creación?"
        message={`¿Estás seguro de que deseas eliminar "${creations.find(c => c.id === creationToDelete)?.name}"?`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        onConfirm={confirmDeleteCreation}
        onCancel={() => {
          setShowConfirmModal(false);
          setCreationToDelete(null);
        }}
      />

      {/* Notification Modal */}
      <ModalNotificacion
        isOpen={showNotification}
        type={notification.type}
        title={notification.title}
        message={notification.message}
        onClose={() => setShowNotification(false)}
      />
    </div>
  );
}

