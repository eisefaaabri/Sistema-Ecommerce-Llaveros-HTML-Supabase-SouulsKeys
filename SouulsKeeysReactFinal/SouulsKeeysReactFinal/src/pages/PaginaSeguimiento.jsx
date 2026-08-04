import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Package,
  CheckCircle,
  Clock,
  Truck,
  MapPin,
  Home,
  Calendar,
  ArrowLeft,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { fetchPedidoSeguimiento } from '@/servicios/pedidos';
import {
  pasosSeguimientoDesdeEstado,
  etiquetaEstadoPedido,
  fechaEstimadaEntrega,
} from '@/utils/seguimientoPedido';
import { formatMonedaUsd } from '@/utils/moneda';
import { notificarPedidoSiActivo } from '@/utils/notificacionesPedido';
import ImagenProducto from '@/components/ImagenProducto';
import { getPagePath, getPagePathWithQuery } from '@/rutas';

const LAST_TRACKING_KEY = 'soulkeys-last-tracking';

export default function PaginaSeguimiento({ onNavigateToHome }) {
  const { user, loading: authLoading } = useAuth();
  const [orderNumber, setOrderNumber] = useState('—');
  const [pickupCode, setPickupCode] = useState(
    () => sessionStorage.getItem(LAST_TRACKING_KEY) ?? '—',
  );
  const [pickupPoint, setPickupPoint] = useState('—');
  const [estado, setEstado] = useState('procesando');
  const [creadoEn, setCreadoEn] = useState(new Date().toISOString());
  const [total, setTotal] = useState(0);
  const [items, setItems] = useState([]);
  const [trackingSteps, setTrackingSteps] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [sinPedido, setSinPedido] = useState(false);
  const [errorCarga, setErrorCarga] = useState(null);
  const estadoAnteriorRef = useRef(null);

  const aplicarPedido = useCallback(
    (data) => {
      const cod = data.order.codigo_seguimiento ?? '—';
      const nuevoEstado = data.order.estado;
      if (
        estadoAnteriorRef.current &&
        estadoAnteriorRef.current !== nuevoEstado &&
        estadoAnteriorRef.current !== 'entregado'
      ) {
        notificarPedidoSiActivo(
          'Actualización de pedido',
          `Tu pedido ${cod} ahora está: ${etiquetaEstadoPedido(nuevoEstado)}.`,
        );
      }
      estadoAnteriorRef.current = nuevoEstado;
      setEstado(nuevoEstado);
      setCreadoEn(data.order.creado_en);
      setPickupPoint(data.order.punto_retiro);
      setTotal(Number(data.order.total));
      setItems(data.items);
      setPickupCode(cod);
      setOrderNumber(cod);
      setTrackingSteps(
        pasosSeguimientoDesdeEstado(
          data.order.estado,
          data.order.creado_en,
          data.order.punto_retiro,
        ),
      );
      setSinPedido(false);
      setErrorCarga(null);
      if (cod && cod !== '—') sessionStorage.setItem(LAST_TRACKING_KEY, cod);
    },
    [],
  );

  const cargarPedido = useCallback(async () => {
    const codigo = sessionStorage.getItem(LAST_TRACKING_KEY);

    if (!user?.id) {
      setSinPedido(true);
      setErrorCarga(null);
      setItems([]);
      setTotal(0);
      setTrackingSteps([]);
      setCargando(false);
      return;
    }

    try {
      const data = await fetchPedidoSeguimiento(user.id, codigo);
      if (!data) {
        setSinPedido(true);
        setItems([]);
        setTotal(0);
        setTrackingSteps([]);
        setPickupCode(codigo ?? '—');
        setOrderNumber(codigo ?? '—');
        setErrorCarga(null);
        return;
      }
      aplicarPedido(data);
    } catch {
      setSinPedido(true);
      setErrorCarga('No pudimos cargar tu pedido. Intenta actualizar en unos segundos.');
      setItems([]);
      setTrackingSteps([]);
    } finally {
      setCargando(false);
    }
  }, [user?.id, aplicarPedido]);

  useEffect(() => {
    if (authLoading) return;
    setCargando(true);
    void cargarPedido();
  }, [authLoading, cargarPedido]);

  useEffect(() => {
    if (authLoading || !user?.id) return;
    const onVisible = () => {
      if (document.visibilityState === 'visible') void cargarPedido();
    };
    document.addEventListener('visibilitychange', onVisible);
    const interval = window.setInterval(() => void cargarPedido(), 45000);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.clearInterval(interval);
    };
  }, [authLoading, user?.id, cargarPedido]);

  const estimatedDate = fechaEstimadaEntrega(creadoEn, estado);

  const getStepIcon = (step) => {
    if (step.completed) return <CheckCircle className="h-6 w-6 text-white" />;
    if (step.active) return <Truck className="h-6 w-6 text-white" />;
    return <Clock className="h-6 w-6 text-white/30" />;
  };

  if (authLoading || cargando) {
    return (
      <div className="page-container max-w-[1000px] py-16 text-center text-white/60">
        Cargando seguimiento…
      </div>
    );
  }

  return (
    <div className="w-full bg-[#121212]">
      <div className="page-container max-w-[1000px] pt-6">
        <a
          href={getPagePathWithQuery('profile', { tab: 'orders' })}
          className="group mb-6 inline-flex items-center gap-2 text-white/70 transition-all hover:text-white"
        >
          <ArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
          <span className="font-['Poppins',sans-serif] text-[14px]">Volver a mis pedidos</span>
        </a>
      </div>

      <div className="page-container max-w-[1000px] pb-10 md:pb-12">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-['Poppins',sans-serif] text-2xl font-bold text-white md:text-3xl">
              Seguimiento de pedido
            </h1>
            <p className="mt-1 font-['Poppins',sans-serif] text-sm text-white/60">
              Estado actual:{' '}
              <span className="font-semibold text-[#c4b5fd]">{etiquetaEstadoPedido(estado)}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              setCargando(true);
              await cargarPedido();
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 px-4 py-2 text-sm text-white hover:bg-white/10"
          >
            <RefreshCw className={`h-4 w-4 ${cargando ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
        </div>

        {errorCarga ? (
          <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
            {errorCarga}
          </div>
        ) : sinPedido && user?.id ? (
          <div className="mb-6 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
            Aún no tienes pedidos en tu cuenta, o el código guardado ya no existe. Realiza una compra
            desde el{' '}
            <a href={getPagePath('catalog')} className="underline text-white">
              catálogo
            </a>
            .
          </div>
        ) : !user?.id ? (
          <div className="mb-6 rounded-lg border border-white/15 bg-[#2a2a2e] px-4 py-3 text-sm text-white/70">
            <a href={getPagePath('profile')} className="text-[#c4b5fd] underline">
              Inicia sesión
            </a>{' '}
            para ver el estado real de tus pedidos guardados en tu cuenta.
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
          <div className="space-y-6 lg:col-span-1">
            <div className="rounded-lg bg-[#2a2a2e] p-6">
              <div className="mb-4 flex items-center gap-3">
                <Package className="h-6 w-6 text-[#7865B8]" />
                <h3 className="font-['Poppins',sans-serif] text-[16px] font-semibold text-white md:text-[18px]">
                  Pedido {orderNumber}
                </h3>
              </div>
              <div className="space-y-3">
                <div>
                  <p className="mb-1 font-['Poppins',sans-serif] text-[12px] text-white/60">
                    Código de retiro
                  </p>
                  <p className="font-['Poppins',sans-serif] text-[24px] font-bold tracking-wider text-[#7865B8]">
                    {pickupCode}
                  </p>
                </div>
                <div className="h-px bg-white/10" />
                <div>
                  <p className="mb-1 font-['Poppins',sans-serif] text-[12px] text-white/60">
                    Fecha estimada de llegada
                  </p>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-[#7865B8]" />
                    <p className="font-['Poppins',sans-serif] text-[16px] font-semibold text-white">
                      {estimatedDate}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-lg bg-[#2a2a2e] p-6">
              <div className="mb-4 flex items-center gap-3">
                <MapPin className="h-6 w-6 text-[#7865B8]" />
                <h3 className="font-['Poppins',sans-serif] text-[16px] font-semibold text-white md:text-[18px]">
                  Punto de retiro
                </h3>
              </div>
              <p className="font-['Poppins',sans-serif] text-[16px] font-medium text-white">
                {pickupPoint}
              </p>
            </div>

            <div className="rounded-lg bg-[#2a2a2e] p-6">
              <h3 className="mb-4 font-['Poppins',sans-serif] text-[16px] font-semibold text-white">
                Resumen del pedido
              </h3>
              {items.length === 0 ? (
                <p className="text-sm text-white/50">Sin detalle de productos.</p>
              ) : (
                <div className="space-y-4">
                  {items.map((item, idx) => (
                    <div key={idx} className="flex gap-3">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                        <ImagenProducto
                          src={item.url_imagen ?? undefined}
                          alt={item.nombre_producto}
                          fallbackSeed={item.nombre_producto}
                          className="size-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-['Poppins',sans-serif] text-[14px] font-medium text-white">
                          {item.nombre_producto}
                        </p>
                        <p className="font-['Poppins',sans-serif] text-[12px] text-white/60">
                          {[item.material, item.tamano].filter(Boolean).join(' • ')}
                        </p>
                        <p className="font-['Poppins',sans-serif] text-[12px] text-white/60">
                          Cantidad: {item.cantidad} · {formatMonedaUsd(Number(item.precio))}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-4 flex justify-between border-t border-white/10 pt-3">
                <span className="font-['Poppins',sans-serif] text-[16px] font-semibold text-white">
                  Total
                </span>
                <span className="font-['Poppins',sans-serif] text-[18px] font-bold text-white">
                  {formatMonedaUsd(total)}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="rounded-lg bg-[#2a2a2e] p-5 md:p-8">
              <h2 className="mb-6 font-['Poppins',sans-serif] text-[22px] font-semibold text-white md:mb-8 md:text-[24px]">
                Estado de tu pedido
              </h2>
              {trackingSteps.length === 0 ? (
                <p className="text-white/60">No hay pasos de seguimiento para mostrar.</p>
              ) : (
                <div className="relative">
                  <div className="absolute bottom-8 left-[19px] top-8 w-[2px] bg-white/10" />
                  <div className="space-y-6 md:space-y-8">
                    {trackingSteps.map((step) => (
                      <div key={step.id} className="relative">
                        <div
                          className={`absolute left-0 z-10 flex h-10 w-10 items-center justify-center rounded-full ${
                            step.completed
                              ? 'bg-[#7865B8]'
                              : step.active
                                ? 'animate-pulse bg-[#7865B8]'
                                : 'border-2 border-white/20 bg-[#121212]'
                          }`}
                        >
                          {getStepIcon(step)}
                        </div>
                        <div className="ml-16 pb-2">
                          <div
                            className={`rounded-lg p-5 transition-all ${
                              step.active
                                ? 'border-2 border-[#7865B8] bg-[#7865B8]/10'
                                : step.completed
                                  ? 'bg-[#121212]'
                                  : 'bg-[#121212] opacity-60'
                            }`}
                          >
                            <div className="mb-2 flex items-start justify-between">
                              <h3
                                className={`font-['Poppins',sans-serif] text-[16px] font-semibold md:text-[18px] ${
                                  step.active || step.completed ? 'text-white' : 'text-white/60'
                                }`}
                              >
                                {step.status}
                              </h3>
                              {step.active ? (
                                <span className="rounded-full bg-[#7865B8] px-3 py-1 font-['Poppins',sans-serif] text-[11px] font-semibold text-white">
                                  ACTUAL
                                </span>
                              ) : null}
                            </div>
                            <p
                              className={`mb-3 font-['Poppins',sans-serif] text-[14px] ${
                                step.active || step.completed ? 'text-white/70' : 'text-white/40'
                              }`}
                            >
                              {step.description}
                            </p>
                            {step.location ? (
                              <div className="flex items-center gap-2">
                                <MapPin
                                  className={`h-4 w-4 ${
                                    step.active || step.completed ? 'text-[#7865B8]' : 'text-white/30'
                                  }`}
                                />
                                <span
                                  className={`font-['Poppins',sans-serif] text-[13px] ${
                                    step.active || step.completed ? 'text-white/70' : 'text-white/40'
                                  }`}
                                >
                                  {step.location}
                                </span>
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                if (onNavigateToHome) onNavigateToHome();
                else window.location.href = getPagePath('home');
              }}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg border-2 border-white/20 bg-transparent py-4 font-['Poppins',sans-serif] text-[16px] text-white transition-all hover:border-white/40"
            >
              <Home className="h-5 w-5" />
              Volver al inicio
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
