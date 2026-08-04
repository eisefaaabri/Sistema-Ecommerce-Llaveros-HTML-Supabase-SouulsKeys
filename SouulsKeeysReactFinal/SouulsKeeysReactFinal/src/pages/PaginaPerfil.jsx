import { useState, useEffect } from 'react';
import { User, Package, MapPin, CreditCard, Bell, LogOut, Edit2, Check, X, Palette, Plus, Trash2 } from 'lucide-react';
import ModalNotificacion from '@/components/ModalNotificacion';
import LoginModal from '@/components/LoginModal';
import ConfirmModal from '@/components/ConfirmModal';
import { useAuth } from '@/context/AuthContext';
import { obtenerPedidosUsuario, codigoSeguimientoPedido } from '@/servicios/pedidos';
import { formatMonedaUsd } from '@/utils/moneda';
import { obtenerCreaciones } from '@/servicios/creaciones';
import SiteImage from '@/components/SiteImage';
import { IMAGENES_SITIO } from '@/utils/data/siteImages';
import {
  leerTarjetas,
  guardarTarjetas,
  leerNotificaciones,
  guardarNotificaciones,
  crearTarjetaDesdeFormulario,
  leerHistorialNotificaciones,
  marcarTodasNotificacionesLeidas,
} from '@/utils/perfilLocal';
import { AGENCIAS_SERVIENTREGA, etiquetaAgenciaServientrega, idAgenciaDesdeTexto } from '@/utils/puntosRetiro';
import { solicitarPermisoNotificacionesNavegador } from '@/utils/notificacionesPedido';
import { validarTarjetaPago, tarjetaTieneErrores, etiquetaMarcaTarjeta } from '@/utils/tarjeta';
import CardPaymentForm from '@/components/CardPaymentForm';
import {
  obtenerDirecciones,
  guardarDireccion,
  eliminarDireccion,
} from '@/servicios/direcciones';

const LAST_TRACKING_KEY = 'soulkeys-last-tracking';

export default function PaginaPerfil({ onNavigateToTracking, onNavigateToCreations }) {
  const { isLoggedIn, user, profile, signOut, updateDisplayName, updateEmail, configured } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [userName, setUserName] = useState(profile?.nombre_visible ?? 'Usuario');
  const [tempName, setTempName] = useState(userName);
  const [userEmail, setUserEmail] = useState(profile?.correo ?? user?.email ?? '');
  const [tempEmail, setTempEmail] = useState(userEmail);
  const [editingEmail, setEditingEmail] = useState(false);
  const [creationsCount, setCreationsCount] = useState(0);
  const [direcciones, setDirecciones] = useState([]);
  const [tarjetas, setTarjetas] = useState(() => leerTarjetas());
  const [notificaciones, setNotificaciones] = useState(() => leerNotificaciones());
  const [modalPagos, setModalPagos] = useState(false);
  const [formTarjetaAbierto, setFormTarjetaAbierto] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');
  const [erroresTarjeta, setErroresTarjeta] = useState({
    cardNumber: '',
    cardName: '',
    cardExpiry: '',
    cardCVV: '',
  });
  const [modalDireccion, setModalDireccion] = useState(false);
  const [dirEditId, setDirEditId] = useState(null);
  const [dirNombre, setDirNombre] = useState('');
  const [dirAgenciaId, setDirAgenciaId] = useState('');
  const [historialNotif, setHistorialNotif] = useState(() =>
    leerHistorialNotificaciones(),
  );
  const [showNotification, setShowNotification] = useState(false);
  const [notification, setNotification] = useState({ type: 'success', title: '', message: '' });
  const [orders, setOrders] = useState([]);

  const mostrarAviso = (type, title, message) => {
    setNotification({ type, title, message });
    setShowNotification(true);
  };

  const abrirAuth = (modo = 'login') => {
    setAuthModalMode(modo);
    setAuthModalOpen(true);
  };

  const pedirSesion = () => {
    if (isLoggedIn) return true;
    abrirAuth('login');
    return false;
  };

  useEffect(() => {
    setUserName(profile?.nombre_visible ?? 'Usuario');
    setTempName(profile?.nombre_visible ?? 'Usuario');
    const correo = profile?.correo ?? user?.email ?? '';
    setUserEmail(correo);
    setTempEmail(correo);
  }, [profile?.nombre_visible, profile?.correo, user?.email]);

  useEffect(() => {
    if (!user?.id) {
      setOrders([]);
      return;
    }
    obtenerPedidosUsuario(user.id).then((rows) => {
      setOrders(
        rows.map((o) => {
          const trackingCode = codigoSeguimientoPedido(o.id, o.codigo_seguimiento);
          return {
          id: trackingCode,
          trackingCode,
          date: new Date(o.creado_en).toLocaleDateString('es-EC', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          }),
          status: o.estado,
          total: Number(o.total),
          items: o.items,
        };
        }),
      );
    });
  }, [user?.id]);

  useEffect(() => {
    const tab = new URLSearchParams(window.location.search).get('tab');
    if (tab === 'orders' || tab === 'settings' || tab === 'overview') {
      setActiveTab(tab);
    }
  }, []);

  const refrescarHistorialNotif = () => setHistorialNotif(leerHistorialNotificaciones());

  useEffect(() => {
    if (activeTab === 'settings') refrescarHistorialNotif();
  }, [activeTab]);

  useEffect(() => {
    if (!isLoggedIn) {
      setIsEditingName(false);
      setEditingEmail(false);
      setDirecciones([]);
      setCreationsCount(0);
      setActiveTab('overview');
      return;
    }
    obtenerDirecciones(user?.id ?? null).then(setDirecciones);
    obtenerCreaciones(user?.id ?? null).then((list) => setCreationsCount(list.length));
  }, [user?.id, isLoggedIn]);

  const abrirModalDireccion = (id) => {
    if (!pedirSesion()) return;
    if (id) {
      const d = direcciones.find((x) => x.id === id);
      if (d) {
        setDirEditId(id);
        setDirNombre(d.name);
        setDirAgenciaId(idAgenciaDesdeTexto(d.address) || AGENCIAS_SERVIENTREGA[0].id);
      }
    } else {
      setDirEditId(null);
      setDirNombre('');
      setDirAgenciaId('');
    }
    setModalDireccion(true);
  };

  const guardarDireccionModal = async () => {
    if (!dirNombre.trim() || !dirAgenciaId) {
      mostrarAviso('error', 'Datos incompletos', 'Escribe una etiqueta y elige la agencia Servientrega.');
      return;
    }
    const address = etiquetaAgenciaServientrega(dirAgenciaId);
    const { list, error } = await guardarDireccion(
      user?.id ?? null,
      { name: dirNombre.trim(), address, isDefault: direcciones.length === 0 },
      dirEditId ?? undefined,
    );
    setDirecciones(list);
    setModalDireccion(false);
    if (error) mostrarAviso('error', 'No se guardó', error);
    else mostrarAviso('success', 'Punto guardado', 'Quedó registrado en tu cuenta.');
  };

  const eliminarDireccion = async (id) => {
    if (!pedirSesion()) return;
    const { list, error } = await eliminarDireccion(user?.id ?? null, id);
    setDirecciones(list);
    if (error) mostrarAviso('error', 'Error', error);
    else mostrarAviso('success', 'Punto eliminado', 'Se quitó de tu lista.');
  };

  const limpiarFormularioTarjeta = () => {
    setCardNumber('');
    setCardName('');
    setCardExpiry('');
    setCardCVV('');
    setErroresTarjeta({ cardNumber: '', cardName: '', cardExpiry: '', cardCVV: '' });
  };

  const agregarTarjeta = () => {
    if (!pedirSesion()) return;
    const errores = validarTarjetaPago({ cardNumber, cardName, cardExpiry, cardCVV });
    setErroresTarjeta(errores);
    if (tarjetaTieneErrores(errores)) return;

    const nueva = crearTarjetaDesdeFormulario(cardNumber, cardName);
    if (!nueva) {
      mostrarAviso('error', 'Tarjeta no válida', 'Revisa los datos e intenta de nuevo.');
      return;
    }
    if (tarjetas.some((t) => t.ultimos4 === nueva.ultimos4)) {
      mostrarAviso('warning', 'Ya guardada', 'Esa tarjeta ya está en tus métodos de pago.');
      return;
    }
    const lista = [...tarjetas, nueva];
    setTarjetas(lista);
    guardarTarjetas(lista);
    limpiarFormularioTarjeta();
    setFormTarjetaAbierto(false);
    mostrarAviso(
      'success',
      'Tarjeta agregada',
      `${etiquetaMarcaTarjeta(nueva.marca) || nueva.marca} •••• ${nueva.ultimos4}`,
    );
  };

  const quitarTarjeta = (id) => {
    const lista = tarjetas.filter((t) => t.id !== id);
    setTarjetas(lista);
    guardarTarjetas(lista);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'entregado': return 'text-[#7865B8]';
      case 'enviado': return 'text-blue-400';
      case 'procesando': return 'text-yellow-400';
      default: return 'text-white/60';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'entregado': return 'Entregado';
      case 'enviado': return 'En camino';
      case 'procesando': return 'Procesando';
      case 'pendiente': return 'Pendiente';
      default: return status;
    }
  };

  const handleSaveName = async () => {
    if (!pedirSesion()) return;
    if (!tempName.trim()) {
      mostrarAviso('error', 'Nombre vacío', 'Escribe un nombre para guardar.');
      return;
    }
    const { error } = await updateDisplayName(tempName.trim());
    if (error) {
      mostrarAviso('error', 'No se guardó', error);
      return;
    }
    setUserName(tempName.trim());
    setIsEditingName(false);
    mostrarAviso('success', 'Nombre actualizado', 'Tu nombre se actualizó correctamente.');
  };

  const handleSaveEmail = async () => {
    if (!pedirSesion()) return;
    if (!tempEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tempEmail)) {
      mostrarAviso('error', 'Correo no válido', 'Escribe un correo electrónico válido.');
      return;
    }
    if (!configured) {
      const correo = tempEmail.trim();
      setUserEmail(correo);
      localStorage.setItem('soulkeys-correo', correo);
      setEditingEmail(false);
      mostrarAviso('success', 'Correo guardado', 'Tu correo quedó registrado en este dispositivo.');
      return;
    }
    const { error } = await updateEmail(tempEmail.trim());
    if (error) {
      mostrarAviso('error', 'No se guardó', error);
      return;
    }
    setUserEmail(tempEmail.trim());
    setEditingEmail(false);
    mostrarAviso(
      'success',
      'Correo actualizado',
      'Si cambiaste el correo, revisa tu bandeja para confirmar el nuevo email.',
    );
  };

  const handleCancelEdit = () => {
    setTempName(userName);
    setIsEditingName(false);
  };

  return (
    <div className="w-full bg-[#121212]">
      {/* Hero Section - Perfil */}
      <div className="relative">
        {/* Gradient Background */}
        <div className="relative h-[280px] overflow-hidden">
          <SiteImage
            src={IMAGENES_SITIO.perfil}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#7865B8]/30 to-[#121212]" />
        </div>

        {/* Profile Content */}
        <div className="page-container absolute bottom-0 left-0 right-0 pb-4 md:pb-6">
          <div className="flex flex-col items-start gap-4 md:flex-row md:items-end md:gap-6">
            <div className="flex h-[110px] w-[110px] items-center justify-center rounded-full bg-gradient-to-br from-[#7865B8] to-[#6554a8] shadow-2xl md:h-[180px] md:w-[180px]">
              <User className="h-14 w-14 text-white md:h-24 md:w-24" />
            </div>

            {/* User Info */}
            <div className="flex-1 pb-4">
              <p className="font-['Poppins',sans-serif] text-white/70 text-[14px] mb-2">Perfil</p>

              {isLoggedIn && isEditingName ? (
                <div className="flex items-center gap-3 mb-4">
                  <input
                    type="text"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    className="text-display bg-[#2a2a2e] border-2 border-[#7865B8] text-white font-['Poppins',sans-serif] font-bold px-4 py-2 rounded-lg focus:outline-none"
                    autoFocus
                  />
                  <button
                    onClick={handleSaveName}
                    className="p-3 bg-[#7865B8] hover:bg-[#6554a8] rounded-lg transition-all"
                  >
                    <Check className="w-6 h-6 text-white" />
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    className="p-3 bg-white/10 hover:bg-white/20 rounded-lg transition-all"
                  >
                    <X className="w-6 h-6 text-white" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-4 mb-4">
                  <h1 className="text-display font-['Poppins',sans-serif] text-white font-bold">
                    {isLoggedIn ? userName : 'Invitado'}
                  </h1>
                  {isLoggedIn ? (
                    <button
                      type="button"
                      onClick={() => setIsEditingName(true)}
                      className="rounded-lg p-2 transition-all hover:bg-white/10"
                    >
                      <Edit2 className="h-5 w-5 text-white/70" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => abrirAuth('login')}
                      className="rounded-lg bg-[#7865B8] px-4 py-2 font-['Poppins',sans-serif] text-sm font-medium text-white transition-colors hover:bg-[#6554a8]"
                    >
                      Iniciar sesión
                    </button>
                  )}
                </div>
              )}

              <div className="flex items-center gap-6 font-['Poppins',sans-serif] text-[14px] text-white/70">
                <span>{isLoggedIn ? `${orders.length} pedidos` : 'Sin sesión iniciada'}</span>
                {isLoggedIn ? (
                  <>
                    <span>•</span>
                    <span>Miembro desde Mar 2026</span>
                  </>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="page-container mt-6 border-b border-white/10">
        <div className="flex gap-4 overflow-x-auto md:gap-8">
          <button
            onClick={() => setActiveTab('overview')}
            className={`font-['Poppins',sans-serif] text-[16px] pb-4 border-b-2 transition-all ${
              activeTab === 'overview'
                ? 'text-white border-[#7865B8]'
                : 'text-white/60 border-transparent hover:text-white'
            }`}
          >
            Resumen
          </button>
          {isLoggedIn ? (
            <>
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className={`font-['Poppins',sans-serif] text-[16px] pb-4 border-b-2 transition-all ${
                  activeTab === 'orders'
                    ? 'text-white border-[#7865B8]'
                    : 'text-white/60 border-transparent hover:text-white'
                }`}
              >
                Mis Pedidos
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className={`font-['Poppins',sans-serif] text-[16px] pb-4 border-b-2 transition-all ${
                  activeTab === 'settings'
                    ? 'text-white border-[#7865B8]'
                    : 'text-white/60 border-transparent hover:text-white'
                }`}
              >
                Configuración
              </button>
            </>
          ) : null}
        </div>
      </div>

      {/* Content */}
      <div className="page-container py-6 md:py-8">
        {activeTab === 'overview' && !isLoggedIn && (
          <div className="mx-auto max-w-xl rounded-2xl bg-[#2a2a2e] p-8 text-center md:p-10">
            <User className="mx-auto mb-4 h-12 w-12 text-[#7865B8]" />
            <h2 className="mb-2 font-['Poppins',sans-serif] text-2xl font-semibold text-white">
              Estás como invitado
            </h2>
            <p className="mb-8 font-['Poppins',sans-serif] text-[15px] leading-relaxed text-white/70">
              Inicia sesión para ver pedidos, administrar tu cuenta y sincronizar tus creaciones. La galería de
              inspiración está disponible para todos sin cuenta.
            </p>
            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => abrirAuth('login')}
                className="rounded-lg bg-[#7865B8] px-8 py-3 font-['Poppins',sans-serif] font-medium text-white hover:bg-[#6554a8]"
              >
                Iniciar sesión
              </button>
              <button
                type="button"
                onClick={() => abrirAuth('register')}
                className="rounded-lg border border-white/20 px-8 py-3 font-['Poppins',sans-serif] text-white hover:bg-white/10"
              >
                Crear cuenta
              </button>
            </div>
          </div>
        )}

        {activeTab === 'overview' && isLoggedIn && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
            {/* Quick Stats */}
            <div className="bg-[#2a2a2e] rounded-lg p-6 hover:bg-[#333337] transition-all">
              <Package className="w-8 h-8 text-[#7865B8] mb-4" />
              <h3 className="font-['Poppins',sans-serif] text-white text-[32px] font-bold mb-2">
                {orders.length}
              </h3>
              <p className="font-['Poppins',sans-serif] text-white/60 text-[14px]">
                Pedidos totales
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigateToCreations?.()}
              className="bg-[#2a2a2e] rounded-lg p-6 hover:bg-[#333337] transition-all text-left"
            >
              <Palette className="w-8 h-8 text-[#7865B8] mb-4" />
              <h3 className="font-['Poppins',sans-serif] text-white text-[32px] font-bold mb-2">
                {creationsCount}
              </h3>
              <p className="font-['Poppins',sans-serif] text-white/60 text-[14px]">
                Mis Creaciones →
              </p>
            </button>

            <div className="bg-[#2a2a2e] rounded-lg p-6 hover:bg-[#333337] transition-all">
              <MapPin className="w-8 h-8 text-[#7865B8] mb-4" />
              <h3 className="font-['Poppins',sans-serif] text-white text-[32px] font-bold mb-2">
                {direcciones.length}
              </h3>
              <p className="font-['Poppins',sans-serif] text-white/60 text-[14px]">
                Puntos de retiro guardados
              </p>
            </div>

            {/* Recent Orders */}
            <div className="rounded-lg bg-[#2a2a2e] p-5 md:col-span-2 md:p-6">
              <h3 className="font-['Poppins',sans-serif] text-white text-[20px] font-semibold mb-6">
                Pedidos Recientes
              </h3>
              <div className="space-y-4">
                {orders.length === 0 ? (
                  <p className="rounded-lg bg-[#121212] p-6 text-center font-['Poppins',sans-serif] text-sm text-white/60">
                    Aún no tienes pedidos.
                  </p>
                ) : (
                  orders.slice(0, 3).map((order) => (
                    <div
                      key={order.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        sessionStorage.setItem(LAST_TRACKING_KEY, order.trackingCode);
                        onNavigateToTracking?.();
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          sessionStorage.setItem(LAST_TRACKING_KEY, order.trackingCode);
                          onNavigateToTracking?.();
                        }
                      }}
                      className="flex cursor-pointer flex-col items-start gap-3 rounded-lg bg-[#121212] p-4 transition-all hover:bg-[#1a1a1a] md:flex-row md:items-center md:justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#7865B8]/20">
                          <Package className="h-6 w-6 text-[#7865B8]" />
                        </div>
                        <div>
                          <p className="font-['Poppins',sans-serif] text-[16px] font-medium text-white">Pedido {order.id}</p>
                          <p className="font-['Poppins',sans-serif] text-[14px] text-white/60">
                            {order.date} • {order.items} {order.items === 1 ? 'producto' : 'productos'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`mb-1 font-['Poppins',sans-serif] text-[14px] font-medium ${getStatusColor(order.status)}`}>
                          {getStatusText(order.status)}
                        </p>
                        <p className="font-['Poppins',sans-serif] text-[16px] font-semibold text-white">
                          {formatMonedaUsd(order.total)}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Saved Addresses */}
            <div className="bg-[#2a2a2e] rounded-lg p-6">
              <h3 className="font-['Poppins',sans-serif] text-white text-[20px] font-semibold mb-6">
                Agencias Servientrega guardadas
              </h3>
              <p className="mb-4 font-['Poppins',sans-serif] text-[13px] text-white/50">
                Etiquetas para retirar en Servientrega Amazonas o Servientrega CCI.
              </p>
              <div className="space-y-4">
                {direcciones.map((address) => (
                  <div
                    key={address.id}
                    className="flex items-start justify-between gap-2 rounded-lg bg-[#121212] p-4 transition-all hover:bg-[#1a1a1a]"
                  >
                    <div className="flex items-start gap-3">
                      <MapPin className="mt-1 h-5 w-5 text-[#7865B8]" />
                      <div>
                        <p className="mb-1 font-['Poppins',sans-serif] text-[14px] font-semibold text-white">
                          {address.name}
                        </p>
                        <p className="font-['Poppins',sans-serif] text-[12px] text-white/60">
                          {address.address}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        onClick={() => abrirModalDireccion(address.id)}
                        className="rounded p-1.5 text-[#7865B8] hover:bg-white/10"
                        aria-label="Editar dirección"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => eliminarDireccion(address.id)}
                        className="rounded p-1.5 text-red-400 hover:bg-white/10"
                        aria-label="Eliminar dirección"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => abrirModalDireccion()}
                  className="w-full rounded-lg border-2 border-dashed border-white/20 p-4 font-['Poppins',sans-serif] text-[14px] text-white/60 transition-all hover:border-white/40 hover:text-white"
                >
                  + Agregar agencia Servientrega
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="max-w-4xl">
            <h2 className="font-['Poppins',sans-serif] text-white text-[24px] font-semibold mb-6">
              Todos mis pedidos
            </h2>
            {!isLoggedIn ? (
              <div className="rounded-lg bg-[#2a2a2e] p-10 text-center">
                <p className="mb-6 font-['Poppins',sans-serif] text-white/70">
                  Inicia sesión para ver el historial de pedidos.
                </p>
                <button
                  type="button"
                  onClick={() => abrirAuth('login')}
                  className="rounded-lg bg-[#7865B8] px-8 py-3 font-['Poppins',sans-serif] font-medium text-white hover:bg-[#6554a8]"
                >
                  Iniciar sesión
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order.id} className="rounded-lg bg-[#2a2a2e] p-6 transition-all hover:bg-[#333337]">
                    <div className="mb-4 flex items-center justify-between">
                      <div>
                        <h3 className="mb-1 font-['Poppins',sans-serif] text-[18px] font-semibold text-white">Pedido {order.id}</h3>
                        <p className="font-['Poppins',sans-serif] text-[14px] text-white/60">{order.date}</p>
                      </div>
                      <div className="text-right">
                        <p className={`mb-1 font-['Poppins',sans-serif] text-[16px] font-semibold ${getStatusColor(order.status)}`}>
                          {getStatusText(order.status)}
                        </p>
                        <p className="font-['Poppins',sans-serif] text-[20px] font-bold text-white">
                          {formatMonedaUsd(order.total)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        sessionStorage.setItem(LAST_TRACKING_KEY, order.trackingCode);
                        onNavigateToTracking?.();
                      }}
                      className="w-full rounded-lg bg-[#7865B8] py-3 font-['Poppins',sans-serif] text-white transition-all hover:bg-[#6554a8]"
                    >
                      Ver seguimiento
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-4xl space-y-6">
            {!isLoggedIn ? (
              <div className="rounded-lg bg-[#2a2a2e] p-10 text-center">
                <p className="mb-6 font-['Poppins',sans-serif] text-white/70">
                  Inicia sesión para editar tu cuenta y preferencias.
                </p>
                <button
                  type="button"
                  onClick={() => abrirAuth('login')}
                  className="rounded-lg bg-[#7865B8] px-8 py-3 font-['Poppins',sans-serif] font-medium text-white hover:bg-[#6554a8]"
                >
                  Iniciar sesión
                </button>
              </div>
            ) : (
              <>
                <div className="rounded-lg bg-[#2a2a2e] p-6">
                  <h3 className="mb-6 font-['Poppins',sans-serif] text-[20px] font-semibold text-white">
                    Información de la cuenta
                  </h3>
                  <div className="space-y-4">
                    <div className="flex flex-col gap-3 rounded-lg bg-[#121212] p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-4">
                        <User className="h-5 w-5 text-[#7865B8]" />
                        <div>
                          <p className="font-['Poppins',sans-serif] text-[12px] text-white/60">Nombre</p>
                          {isEditingName ? (
                            <input
                              value={tempName}
                              onChange={(e) => setTempName(e.target.value)}
                              className="mt-1 w-full rounded border border-[#7865B8] bg-[#2a2a2e] px-3 py-2 font-['Poppins',sans-serif] text-[16px] text-white focus:outline-none"
                            />
                          ) : (
                            <p className="font-['Poppins',sans-serif] text-[16px] text-white">{userName}</p>
                          )}
                        </div>
                      </div>
                      {isEditingName ? (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={handleSaveName}
                            className="rounded-lg bg-[#7865B8] px-4 py-2 font-['Poppins',sans-serif] text-[14px] text-white"
                          >
                            Guardar
                          </button>
                          <button
                            type="button"
                            onClick={handleCancelEdit}
                            className="rounded-lg border border-white/20 px-4 py-2 font-['Poppins',sans-serif] text-[14px] text-white"
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setTempName(userName);
                            setIsEditingName(true);
                          }}
                          className="font-['Poppins',sans-serif] text-[14px] text-[#7865B8] hover:text-[#6554a8]"
                        >
                          Editar
                        </button>
                      )}
                    </div>

                    <div className="flex flex-col gap-3 rounded-lg bg-[#121212] p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-4">
                        <Bell className="h-5 w-5 text-[#7865B8]" />
                        <div className="min-w-0 flex-1">
                          <p className="font-['Poppins',sans-serif] text-[12px] text-white/60">Correo</p>
                          {editingEmail ? (
                            <input
                              type="email"
                              value={tempEmail}
                              onChange={(e) => setTempEmail(e.target.value)}
                              className="mt-1 w-full rounded border border-[#7865B8] bg-[#2a2a2e] px-3 py-2 font-['Poppins',sans-serif] text-[16px] text-white focus:outline-none"
                            />
                          ) : (
                            <p className="truncate font-['Poppins',sans-serif] text-[16px] text-white">
                              {userEmail || 'Sin correo'}
                            </p>
                          )}
                        </div>
                      </div>
                      {editingEmail ? (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={handleSaveEmail}
                            className="rounded-lg bg-[#7865B8] px-4 py-2 font-['Poppins',sans-serif] text-[14px] text-white"
                          >
                            Guardar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setTempEmail(userEmail);
                              setEditingEmail(false);
                            }}
                            className="rounded-lg border border-white/20 px-4 py-2 font-['Poppins',sans-serif] text-[14px] text-white"
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setTempEmail(userEmail);
                            setEditingEmail(true);
                          }}
                          className="font-['Poppins',sans-serif] text-[14px] text-[#7865B8] hover:text-[#6554a8]"
                        >
                          Editar
                        </button>
                      )}
                    </div>

                    <div className="flex items-center justify-between rounded-lg bg-[#121212] p-4">
                      <div className="flex items-center gap-4">
                        <CreditCard className="h-5 w-5 text-[#7865B8]" />
                        <div>
                          <p className="font-['Poppins',sans-serif] text-[12px] text-white/60">Métodos de pago</p>
                          <p className="font-['Poppins',sans-serif] text-[16px] text-white">
                            {tarjetas.length === 0
                              ? 'Sin tarjetas guardadas'
                              : `${tarjetas.length} tarjeta${tarjetas.length === 1 ? '' : 's'} guardada${tarjetas.length === 1 ? '' : 's'}`}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setModalPagos(true)}
                        className="font-['Poppins',sans-serif] text-[14px] text-[#7865B8] hover:text-[#6554a8]"
                      >
                        Gestionar
                      </button>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg bg-[#2a2a2e] p-6">
                  <h3 className="mb-6 font-['Poppins',sans-serif] text-[20px] font-semibold text-white">
                    Preferencias
                  </h3>
                  <div className="flex items-center justify-between rounded-lg bg-[#121212] p-4">
                    <div className="flex items-center gap-4">
                      <Bell className="h-5 w-5 text-[#7865B8]" />
                      <div>
                        <p className="font-['Poppins',sans-serif] text-[16px] text-white">Notificaciones</p>
                        <p className="font-['Poppins',sans-serif] text-[12px] text-white/60">
                          Avisos en pantalla y del navegador al confirmar o cambiar pedidos
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={notificaciones}
                      onClick={async () => {
                        const next = !notificaciones;
                        setNotificaciones(next);
                        guardarNotificaciones(next);
                        if (next) {
                          const permiso = await solicitarPermisoNotificacionesNavegador();
                          refrescarHistorialNotif();
                          mostrarAviso(
                            'success',
                            'Notificaciones activadas',
                            permiso === 'granted'
                              ? 'Recibirás avisos del navegador y en la app cuando haya novedades de tu pedido.'
                              : 'Recibirás avisos en la app. Si quieres del navegador, permite notificaciones en la barra de direcciones.',
                          );
                        } else {
                          mostrarAviso(
                            'success',
                            'Notificaciones desactivadas',
                            'Ya no recibirás avisos de pedidos en este dispositivo.',
                          );
                        }
                      }}
                      className={`relative h-6 w-12 rounded-full transition-colors ${notificaciones ? 'bg-[#7865B8]' : 'bg-white/20'}`}
                    >
                      <span
                        className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${notificaciones ? 'right-1' : 'left-1'}`}
                      />
                    </button>
                  </div>
                  {notificaciones ? (
                    <div className="mt-4 rounded-lg bg-[#121212] p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <p className="font-['Poppins',sans-serif] text-[14px] font-medium text-white">
                          Recientes
                        </p>
                        {historialNotif.length > 0 ? (
                          <button
                            type="button"
                            onClick={() => {
                              marcarTodasNotificacionesLeidas();
                              refrescarHistorialNotif();
                            }}
                            className="font-['Poppins',sans-serif] text-[12px] text-[#7865B8] hover:underline"
                          >
                            Marcar leídas
                          </button>
                        ) : null}
                      </div>
                      {historialNotif.length === 0 ? (
                        <p className="font-['Poppins',sans-serif] text-[13px] text-white/50">
                          Cuando confirmes un pedido o cambie su estado, verás el aviso aquí y como
                          notificación en pantalla.
                        </p>
                      ) : (
                        <ul className="max-h-48 space-y-2 overflow-y-auto">
                          {historialNotif.slice(0, 8).map((n) => (
                            <li
                              key={n.id}
                              className={`rounded-lg px-3 py-2 ${n.leida ? 'bg-[#2a2a2e]' : 'bg-[#7865B8]/15'}`}
                            >
                              <p className="font-['Poppins',sans-serif] text-[13px] font-semibold text-white">
                                {n.titulo}
                              </p>
                              <p className="font-['Poppins',sans-serif] text-[12px] text-white/60">
                                {n.mensaje}
                              </p>
                              <p className="mt-1 font-['Poppins',sans-serif] text-[11px] text-white/40">
                                {new Date(n.creadoEn).toLocaleString('es-EC', {
                                  day: 'numeric',
                                  month: 'short',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </p>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={() => setLogoutConfirmOpen(true)}
                  className="flex items-center gap-3 font-['Poppins',sans-serif] text-[16px] text-red-400 transition-all hover:text-red-300"
                >
                  <LogOut className="h-5 w-5" />
                  Cerrar sesión
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <LoginModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={() => {
          setAuthModalOpen(false);
        }}
      />

      <ConfirmModal
        isOpen={logoutConfirmOpen}
        title="¿Cerrar sesión?"
        message="¿Estás seguro de que quieres cerrar sesión? Dejarás de ver tu historial de pedidos hasta volver a entrar."
        confirmText="Sí, cerrar sesión"
        cancelText="Cancelar"
        onConfirm={async () => {
          await signOut();
          setIsEditingName(false);
          setLogoutConfirmOpen(false);
        }}
        onCancel={() => setLogoutConfirmOpen(false)}
      />

      {modalDireccion && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#2a2a2e] p-6">
            <h3 className="mb-4 font-['Poppins',sans-serif] text-xl font-semibold text-white">
              {dirEditId ? 'Editar agencia Servientrega' : 'Nueva agencia Servientrega'}
            </h3>
            <label className="mb-2 block font-['Poppins',sans-serif] text-sm text-white/70">
              Etiqueta (ej. Casa, Trabajo)
            </label>
            <input
              value={dirNombre}
              onChange={(e) => setDirNombre(e.target.value)}
              placeholder="Ej. Casa, Oficina"
              className="mb-4 h-11 w-full rounded-lg border border-white/20 bg-[#121212] px-4 text-white focus:border-[#7865B8] focus:outline-none"
            />
            <label className="mb-2 block font-['Poppins',sans-serif] text-sm text-white/70">
              Agencia Servientrega
            </label>
            <select
              value={dirAgenciaId}
              onChange={(e) => setDirAgenciaId(e.target.value)}
              className="mb-6 h-11 w-full rounded-lg border border-white/20 bg-[#121212] px-4 font-['Poppins',sans-serif] text-white focus:border-[#7865B8] focus:outline-none"
            >
              <option value="">Selecciona agencia…</option>
              {AGENCIAS_SERVIENTREGA.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={guardarDireccionModal}
                className="flex-1 rounded-lg bg-[#7865B8] py-3 font-['Poppins',sans-serif] text-white hover:bg-[#6554a8]"
              >
                Guardar
              </button>
              <button
                type="button"
                onClick={() => setModalDireccion(false)}
                className="rounded-lg border border-white/20 px-6 py-3 font-['Poppins',sans-serif] text-white"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {modalPagos && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/80 p-4">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-[#2a2a2e] p-6">
            <h3 className="mb-2 font-['Poppins',sans-serif] text-xl font-semibold text-white">
              Métodos de pago
            </h3>
            <p className="mb-4 font-['Poppins',sans-serif] text-sm text-white/60">
              Mismo formulario que en el checkout. Solo guardamos marca, titular y últimos 4 dígitos.
            </p>
            {tarjetas.length === 0 ? (
              <p className="mb-4 font-['Poppins',sans-serif] text-sm text-white/60">
                Aún no tienes tarjetas guardadas en este dispositivo.
              </p>
            ) : (
              <ul className="mb-4 space-y-2">
                {tarjetas.map((t) => (
                  <li
                    key={t.id}
                    className="flex items-center justify-between rounded-lg bg-[#121212] px-4 py-3"
                  >
                    <div>
                      <span className="font-['Poppins',sans-serif] text-white">
                        {etiquetaMarcaTarjeta(t.marca) || t.marca} •••• {t.ultimos4}
                      </span>
                      <p className="font-['Poppins',sans-serif] text-[12px] text-white/50">{t.titular}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => quitarTarjeta(t.id)}
                      className="text-red-400 hover:text-red-300"
                      aria-label="Quitar tarjeta"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {formTarjetaAbierto ? (
              <div className="mb-4 rounded-lg border border-white/15 bg-[#121212] p-4">
                <CardPaymentForm
                  idPrefix="perfil"
                  values={{ cardNumber, cardName, cardExpiry, cardCVV }}
                  errors={erroresTarjeta}
                  onChange={(field, value) => {
                    if (field === 'cardNumber') setCardNumber(value);
                    if (field === 'cardName') setCardName(value);
                    if (field === 'cardExpiry') setCardExpiry(value);
                    if (field === 'cardCVV') setCardCVV(value);
                    setErroresTarjeta((prev) => ({ ...prev, [field]: '' }));
                  }}
                />
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={agregarTarjeta}
                    className="flex-1 rounded-lg bg-[#7865B8] py-2.5 font-['Poppins',sans-serif] text-sm text-white hover:bg-[#6554a8]"
                  >
                    Guardar tarjeta
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFormTarjetaAbierto(false);
                      limpiarFormularioTarjeta();
                    }}
                    className="rounded-lg border border-white/20 px-4 py-2.5 font-['Poppins',sans-serif] text-sm text-white"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setFormTarjetaAbierto(true)}
                className="mb-4 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-white/30 py-3 font-['Poppins',sans-serif] text-sm text-white/80 hover:border-white/50"
              >
                <Plus className="h-4 w-4" />
                Agregar tarjeta
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setModalPagos(false);
                setFormTarjetaAbierto(false);
                limpiarFormularioTarjeta();
              }}
              className="w-full rounded-lg bg-[#7865B8] py-3 font-['Poppins',sans-serif] text-white hover:bg-[#6554a8]"
            >
              Listo
            </button>
          </div>
        </div>
      )}

      <ModalNotificacion
        isOpen={showNotification}
        type={notification.type}
        title={notification.title}
        message={notification.message}
        onClose={() => setShowNotification(false)}
        autoClose={notification.type === 'success'}
      />
    </div>
  );
}

