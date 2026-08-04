import { useState, useMemo, useEffect } from 'react';
import { Check, CreditCard, Package } from 'lucide-react';
import { loadCart, cargarCarrito, clearCartSmart } from '@/utils/cartStorage';
import { useAuth } from '@/context/AuthContext';
import { crearPedido } from '@/servicios/pedidos';
import { obtenerDirecciones } from '@/servicios/direcciones';
import { enviarReciboCorreo } from '@/servicios/correo';
import { formatMonedaUsd } from '@/utils/moneda';
import ImagenProducto from '@/components/ImagenProducto';
import {
  detectarMarcaTarjeta,
  etiquetaMarcaTarjeta,
  longitudCvv,
  tarjetaTieneErrores,
  validarTarjetaPago,
} from '@/utils/tarjeta';
import { AGENCIAS_SERVIENTREGA } from '@/utils/puntosRetiro';
import {
  crearTarjetaDesdeFormulario,
  guardarTarjetas,
  leerTarjetas,
} from '@/utils/perfilLocal';
import { notificarPedidoSiActivo } from '@/utils/notificacionesPedido';
import CardPaymentForm from '@/components/CardPaymentForm';

const LAST_TRACKING_KEY = 'soulkeys-last-tracking';

export default function PaginaPago({ onNavigateToHome, onNavigateToTracking }) {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [trackingCode, setTrackingCode] = useState('#PIKN-2026');
  const [processing, setProcessing] = useState(false);
  const [selectedPickupPoint, setSelectedPickupPoint] = useState('');
  const [puntosGuardados, setPuntosGuardados] = useState([]);
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');
  const [tarjetasGuardadas, setTarjetasGuardadas] = useState([]);
  const [modoPago, setModoPago] = useState('nueva');
  const [tarjetaSeleccionadaId, setTarjetaSeleccionadaId] = useState(null);
  const [guardarTarjetaNueva, setGuardarTarjetaNueva] = useState(true);

  const tarjetaSeleccionada = useMemo(
    () => tarjetasGuardadas.find((t) => t.id === tarjetaSeleccionadaId) ?? null,
    [tarjetasGuardadas, tarjetaSeleccionadaId],
  );
  const maxCvvGuardada = longitudCvv(
    (tarjetaSeleccionada?.marca) || detectarMarcaTarjeta(''),
  );

  const [errors, setErrors] = useState({
    pickupPoint: '',
    cardNumber: '',
    cardName: '',
    cardExpiry: '',
    cardCVV: '',
  });

  useEffect(() => {
    if (!user?.id) {
      setPuntosGuardados([]);
      return;
    }
    obtenerDirecciones(user.id).then(setPuntosGuardados);
  }, [user?.id]);

  const [cartItems, setCartItems] = useState(() => loadCart());

  // Cargar carrito según sesión
  useEffect(() => {
    let cancelled = false;
    cargarCarrito(user?.id).then((items) => {
      if (!cancelled) setCartItems(items);
    });
    return () => { cancelled = true; };
  }, [user?.id]);

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = 0;
  const total = subtotal + shipping;

  const pickupPoints = AGENCIAS_SERVIENTREGA;

  useEffect(() => {
    if (currentStep !== 2) return;
    const lista = leerTarjetas();
    setTarjetasGuardadas(lista);
    if (lista.length > 0) {
      setModoPago('guardada');
      setTarjetaSeleccionadaId(lista[0].id);
      setCardCVV('');
    } else {
      setModoPago('nueva');
      setTarjetaSeleccionadaId(null);
    }
  }, [currentStep]);

  const aplicarPuntoGuardado = (punto) => {
    const match = pickupPoints.find(
      (p) =>
        punto.address.toLowerCase().includes(p.label.toLowerCase()) ||
        p.label.toLowerCase().includes(punto.address.toLowerCase()),
    );
    if (match) setSelectedPickupPoint(match.id);
  };

  const handleContinueToPayment = () => {
    const newErrors = {
      pickupPoint: !selectedPickupPoint ? 'Selecciona un punto de retiro' : '',
      cardNumber: '',
      cardName: '',
      cardExpiry: '',
      cardCVV: '',
    };

    setErrors(newErrors);

    if (!selectedPickupPoint) {
      return;
    }
    setCurrentStep(2);
  };

  const handleProcessPayment = async () => {
    if (modoPago === 'guardada' && tarjetaSeleccionada) {
      const cvvError =
        !cardCVV
          ? 'Ingresa el CVV de tu tarjeta'
          : cardCVV.length !== maxCvvGuardada
            ? `CVV inválido (${maxCvvGuardada} dígitos)`
            : '';
      setErrors({
        pickupPoint: '',
        cardNumber: '',
        cardName: '',
        cardExpiry: '',
        cardCVV: cvvError,
      });
      if (cvvError) return;
    } else {
      const erroresTarjeta = validarTarjetaPago({
        cardNumber,
        cardName,
        cardExpiry,
        cardCVV,
      });
      setErrors({ pickupPoint: '', ...erroresTarjeta });
      if (tarjetaTieneErrores(erroresTarjeta)) return;

      if (guardarTarjetaNueva) {
        const nueva = crearTarjetaDesdeFormulario(cardNumber, cardName);
        if (nueva && !tarjetasGuardadas.some((t) => t.ultimos4 === nueva.ultimos4)) {
          const lista = [...tarjetasGuardadas, nueva];
          guardarTarjetas(lista);
          setTarjetasGuardadas(lista);
        }
      }
    }

    setProcessing(true);
    const pickupLabel =
      pickupPoints.find((p) => p.id === selectedPickupPoint)?.label ?? selectedPickupPoint;

    let codigoFinal = trackingCode;

    if (user?.id) {
      const result = await crearPedido(user.id, cartItems, pickupLabel, total);
      if (result.trackingCode) {
        codigoFinal = result.trackingCode;
        setTrackingCode(result.trackingCode);
        sessionStorage.setItem(LAST_TRACKING_KEY, result.trackingCode);
      }
      if (result.error) {
        console.warn(result.error);
      }
    } else {
      const demo = `SK-${Date.now().toString(36).toUpperCase().slice(-8)}`;
      codigoFinal = demo;
      setTrackingCode(demo);
      sessionStorage.setItem(LAST_TRACKING_KEY, demo);
    }

    notificarPedidoSiActivo(
      'Pedido confirmado',
      `Código ${codigoFinal}. Retira en ${pickupLabel} cuando esté listo.`,
    );

    // Enviar recibo por correo si el usuario está logueado y tiene email
    if (user?.email) {
      const userName = user?.user_metadata?.nombre_visible || cardName || 'Cliente';
      await enviarReciboCorreo({
        userEmail: user.email,
        userName,
        orderId: codigoFinal,
        total,
        cartItems
      });
    }

    await clearCartSmart(user?.id);
    setProcessing(false);
    setCurrentStep(3);
  };

  const cambiarCampoTarjeta = (field, value) => {
    if (field === 'cardNumber') setCardNumber(value);
    if (field === 'cardName') setCardName(value);
    if (field === 'cardExpiry') setCardExpiry(value);
    if (field === 'cardCVV') setCardCVV(value);
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  return (
    <div className="w-full bg-[#121212]">
      {/* Progress Steps */}
      <div className="page-container max-w-[1200px] py-8">
        <div className="mb-10 flex items-center justify-center gap-3 md:mb-12 md:gap-8">
          {/* Step 1 */}
          <div className="flex flex-col items-center">
            <div className={`h-[44px] w-[44px] md:h-[60px] md:w-[60px] rounded-full flex items-center justify-center text-base md:text-[20px] font-['Poppins',sans-serif] font-semibold transition-all ${
              currentStep >= 1 ? 'bg-[#7865B8] text-white' : 'bg-[#d9d9d9] text-black'
            }`}>
              1
            </div>
            <p className="font-['Poppins',sans-serif] text-white text-[14px] mt-2">Resumen</p>
          </div>

          <div className={`h-[2px] w-[34px] md:w-[80px] ${currentStep >= 2 ? 'bg-[#7865B8]' : 'bg-[#d9d9d9]'}`} />

          {/* Step 2 */}
          <div className="flex flex-col items-center">
            <div className={`h-[44px] w-[44px] md:h-[60px] md:w-[60px] rounded-full flex items-center justify-center text-base md:text-[20px] font-['Poppins',sans-serif] font-semibold transition-all ${
              currentStep >= 2 ? 'bg-[#7865B8] text-white' : 'bg-[#d9d9d9] text-black'
            }`}>
              2
            </div>
            <p className="font-['Poppins',sans-serif] text-white text-[14px] mt-2">Pago</p>
          </div>

          <div className={`h-[2px] w-[34px] md:w-[80px] ${currentStep >= 3 ? 'bg-[#7865B8]' : 'bg-[#d9d9d9]'}`} />

          {/* Step 3 */}
          <div className="flex flex-col items-center">
            <div className={`h-[44px] w-[44px] md:h-[60px] md:w-[60px] rounded-full flex items-center justify-center text-base md:text-[20px] font-['Poppins',sans-serif] font-semibold transition-all ${
              currentStep >= 3 ? 'bg-[#7865B8] text-white' : 'bg-[#d9d9d9] text-black'
            }`}>
              3
            </div>
            <p className="font-['Poppins',sans-serif] text-white text-[14px] mt-2">Confirmación</p>
          </div>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
          {/* Left Column */}
          <div className="bg-[#2a2a2e] rounded-lg p-5 md:p-8">
            {currentStep === 1 && (
              <div>
                <h2 className="mb-2 font-['Poppins',sans-serif] text-[24px] font-semibold text-white">
                  Agencia Servientrega
                </h2>
                <p className="mb-6 font-['Poppins',sans-serif] text-[14px] text-white/60">
                  Elige la agencia donde retirarás tu pedido (por ahora solo Servientrega).
                </p>

                {puntosGuardados.length > 0 ? (
                  <div className="mb-4">
                    <p className="mb-2 font-['Poppins',sans-serif] text-[14px] text-white/70">
                      Etiquetas guardadas (opcional)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {puntosGuardados.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            aplicarPuntoGuardado(p);
                            setErrors({ ...errors, pickupPoint: '' });
                          }}
                          className="rounded-lg border border-white/20 bg-[#121212] px-3 py-2 font-['Poppins',sans-serif] text-[13px] text-white hover:border-[#7865B8]"
                        >
                          {p.name} — {p.address}
                        </button>
                      ))}
                    </div>
                    <p className="mt-2 font-['Poppins',sans-serif] text-[12px] text-white/50">
                      Administra etiquetas en Mi perfil → Configuración.
                    </p>
                  </div>
                ) : null}

                <div className="mb-6">
                  <label htmlFor="pickup-point-select" className="mb-3 block font-['Poppins',sans-serif] text-[16px] text-white">
                    Agencia de retiro
                  </label>
                  <select
                    id="pickup-point-select"
                    value={selectedPickupPoint}
                    onChange={(e) => {
                      setSelectedPickupPoint(e.target.value);
                      setErrors({ ...errors, pickupPoint: '' });
                    }}
                    className={`w-full bg-[#121212] border-2 ${errors.pickupPoint ? 'border-red-500' : 'border-white/20'} text-white font-['Poppins',sans-serif] px-4 py-3 rounded-lg focus:border-[#7865B8] focus:outline-none`}
                  >
                    <option value="">Selecciona tu punto...</option>
                    {pickupPoints.map((point) => (
                      <option key={point.id} value={point.id}>
                        {point.label}
                      </option>
                    ))}
                  </select>
                  {errors.pickupPoint && (
                    <p className="font-['Poppins',sans-serif] text-red-500 text-[12px] mt-1">
                      {errors.pickupPoint}
                    </p>
                  )}
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div>
                <h2 className="mb-2 font-['Poppins',sans-serif] text-[24px] font-semibold text-white">
                  Método de pago
                </h2>
                <p className="mb-6 font-['Poppins',sans-serif] text-[14px] text-white/60">
                  {tarjetasGuardadas.length > 0
                    ? 'Selecciona una tarjeta guardada o ingresa una nueva.'
                    : 'Ingresa los datos de tu tarjeta como en un proceso de pago real.'}
                </p>

                {tarjetasGuardadas.length > 0 && (
                  <div className="mb-6 space-y-3">
                    {tarjetasGuardadas.map((t) => {
                      const marcaLabel =
                        etiquetaMarcaTarjeta(t.marca) || String(t.marca);
                      const activa = modoPago === 'guardada' && tarjetaSeleccionadaId === t.id;
                      return (
                        <label
                          key={t.id}
                          className={`flex cursor-pointer items-center gap-3 rounded-lg border-2 p-4 transition-all ${
                            activa ? 'border-[#7865B8] bg-[#7865B8]/10' : 'border-white/20 bg-[#121212]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="tarjeta-pago"
                            checked={activa}
                            onChange={() => {
                              setModoPago('guardada');
                              setTarjetaSeleccionadaId(t.id);
                              setCardCVV('');
                              setErrors({
                                pickupPoint: '',
                                cardNumber: '',
                                cardName: '',
                                cardExpiry: '',
                                cardCVV: '',
                              });
                            }}
                            className="accent-[#7865B8]"
                          />
                          <CreditCard className="h-5 w-5 shrink-0 text-[#7865B8]" />
                          <div>
                            <p className="font-['Poppins',sans-serif] text-[15px] font-medium text-white">
                              {marcaLabel} •••• {t.ultimos4}
                            </p>
                            <p className="font-['Poppins',sans-serif] text-[12px] text-white/60">
                              {t.titular}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => {
                        setModoPago('nueva');
                        setTarjetaSeleccionadaId(null);
                        setCardNumber('');
                        setCardName('');
                        setCardExpiry('');
                        setCardCVV('');
                      }}
                      className={`w-full rounded-lg border-2 px-4 py-3 text-left font-['Poppins',sans-serif] text-[14px] transition-all ${
                        modoPago === 'nueva'
                          ? 'border-[#7865B8] bg-[#7865B8]/10 text-white'
                          : 'border-dashed border-white/25 text-white/70 hover:border-white/40'
                      }`}
                    >
                      + Usar otra tarjeta
                    </button>
                  </div>
                )}

                {modoPago === 'guardada' && tarjetaSeleccionada ? (
                  <div>
                    <label className="mb-2 block font-['Poppins',sans-serif] text-[14px] text-white">
                      CVV de la tarjeta seleccionada
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      value={cardCVV}
                      onChange={(e) =>
                        cambiarCampoTarjeta('cardCVV', e.target.value.replace(/\D/g, '').slice(0, maxCvvGuardada))
                      }
                      placeholder={maxCvvGuardada === 4 ? '1234' : '123'}
                      className={`w-full rounded-lg border-2 bg-[#121212] px-4 py-3 font-['Poppins',sans-serif] text-white focus:border-[#7865B8] focus:outline-none ${errors.cardCVV ? 'border-red-500' : 'border-white/20'}`}
                    />
                    {errors.cardCVV ? (
                      <p className="mt-1 font-['Poppins',sans-serif] text-[12px] text-red-500">{errors.cardCVV}</p>
                    ) : null}
                  </div>
                ) : modoPago === 'nueva' ? (
                  <div className="mt-4">
                    <CardPaymentForm
                      idPrefix="checkout"
                      values={{ cardNumber, cardName, cardExpiry, cardCVV }}
                      errors={{
                        cardNumber: errors.cardNumber,
                        cardName: errors.cardName,
                        cardExpiry: errors.cardExpiry,
                        cardCVV: errors.cardCVV,
                      }}
                      onChange={cambiarCampoTarjeta}
                    />
                    <label className="mt-4 flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={guardarTarjetaNueva}
                        onChange={(e) => setGuardarTarjetaNueva(e.target.checked)}
                        className="accent-[#7865B8]"
                      />
                      <span className="font-['Poppins',sans-serif] text-[13px] text-white/70">
                        Guardar esta tarjeta para próximos pagos
                      </span>
                    </label>
                  </div>
                ) : null}
              </div>
            )}

            {currentStep === 3 && (
              <div className="text-center py-8">
                {/* Success Icon */}
                <div className="h-[88px] w-[88px] md:h-[120px] md:w-[120px] bg-[#7865B8] rounded-full flex items-center justify-center mx-auto mb-6">
                  <Check className="h-10 w-10 md:h-16 md:w-16 text-white" />
                </div>

                <h2 className="font-['Poppins',sans-serif] text-white text-[26px] md:text-[32px] font-bold mb-4">
                  ¡Pago Exitoso!
                </h2>

                <p className="font-['Poppins',sans-serif] text-white/70 text-[16px] mb-8 max-w-md mx-auto">
                  Tu pedido está siendo procesado. Recibirás una notificación cuando esté listo.
                </p>

                {/* Código de retiro */}
                <div className="bg-[#121212] border-2 border-[#7865B8] rounded-lg p-6 mb-8">
                  <p className="font-['Poppins',sans-serif] text-white/70 text-[14px] mb-2">
                    Tu código de retiro
                  </p>
                  <p className="font-['Poppins',sans-serif] text-white text-[30px] md:text-[40px] font-bold tracking-wider">
                    {trackingCode}
                  </p>
                  <p className="font-['Poppins',sans-serif] text-white/60 text-[12px] mt-4">
                    Muéstralo en tu punto de retiro • válido 5 días hábiles
                  </p>
                </div>

                <div className="space-y-3">
                  <button
                    onClick={onNavigateToTracking}
                    className="w-full bg-[#7865B8] hover:bg-[#6554a8] text-white font-['Poppins',sans-serif] py-4 rounded-lg transition-all"
                  >
                    Ver seguimiento del pedido
                  </button>
                  <button
                    onClick={onNavigateToHome}
                    className="w-full bg-transparent border-2 border-white/20 hover:border-white/40 text-white font-['Poppins',sans-serif] py-4 rounded-lg transition-all"
                  >
                    Volver al Inicio
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Order Summary */}
          <div className="bg-[#2a2a2e] rounded-lg p-5 md:p-8">
            <h2 className="font-['Poppins',sans-serif] text-white text-[24px] font-semibold mb-6">
              {currentStep === 3 ? 'Resumen de tu compra' : 'Tu pedido'}
            </h2>

            {/* Products */}
            <div className="mb-6">
              {cartItems.map((item) => (
                <div key={item.id} className="flex flex-col gap-3 mb-6 sm:flex-row sm:gap-4">
                  {/* Product Image */}
                  <div className="h-[90px] w-[90px] shrink-0 overflow-hidden rounded-lg sm:h-[100px] sm:w-[100px]">
                    <ImagenProducto src={item.imageUrl} alt={item.name} className="h-full w-full" />
                  </div>

                  {/* Product Info */}
                  <div>
                    <h3 className="font-['Poppins',sans-serif] text-white text-[18px] font-semibold mb-1">
                      {item.name}
                    </h3>
                    <p className="font-['Poppins',sans-serif] text-white/60 text-[14px] mb-2">
                      {item.material} • {item.size}
                      {item.customText && ` • "${item.customText}"`}
                    </p>
                    <p className="font-['Poppins',sans-serif] text-white/60 text-[14px]">
                      Cantidad: {item.quantity}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="h-px bg-white/10 mb-4" />

            {/* Summary Details */}
            {currentStep === 3 && (
              <>
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between">
                    <span className="font-['Poppins',sans-serif] text-white/70 text-[16px]">
                      Pedido
                    </span>
                    <span className="font-['Poppins',sans-serif] text-white text-[16px]">
                      {trackingCode}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-['Poppins',sans-serif] text-white/70 text-[16px]">
                      Fecha
                    </span>
                    <span className="font-['Poppins',sans-serif] text-white text-[16px]">
                      {new Date().toLocaleDateString('es-EC', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </div>
                <div className="h-px bg-white/10 mb-4" />
              </>
            )}

            <div className="space-y-3 mb-4">
              {currentStep === 1 && (
                <div className="flex justify-between">
                  <span className="font-['Poppins',sans-serif] text-white/70 text-[16px]">
                    Subtotal
                  </span>
                  <span className="font-['Poppins',sans-serif] text-white text-[16px]">
                    {formatMonedaUsd(subtotal)}
                  </span>
                </div>
              )}

              <div className="flex justify-between">
                <span className="font-['Poppins',sans-serif] text-white/70 text-[16px]">
                  {currentStep === 1 ? 'Retiro en Servientrega' : currentStep === 2 ? 'Total a Pagar' : 'Total Pagado'}
                </span>
                <span className="font-['Poppins',sans-serif] text-white text-[16px]">
                  {currentStep === 1 ? formatMonedaUsd(0) : formatMonedaUsd(total)}
                </span>
              </div>
            </div>

            {currentStep < 3 && (
              <>
                <div className="h-px bg-white/10 mb-4" />
                <div className="flex justify-between mb-6">
                  <span className="font-['Poppins',sans-serif] text-white text-[18px] font-semibold">
                    Total:
                  </span>
                  <span className="font-['Poppins',sans-serif] text-white text-base md:text-[20px] font-bold">
                    {formatMonedaUsd(total)}
                  </span>
                </div>
              </>
            )}

            {currentStep === 3 && (
              <>
                <div className="h-px bg-white/10 mb-4" />
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between">
                    <span className="font-['Poppins',sans-serif] text-white/70 text-[16px]">
                      Método
                    </span>
                    <span className="font-['Poppins',sans-serif] text-white text-[16px]">
                      {modoPago === 'guardada' && tarjetaSeleccionada
                        ? `${etiquetaMarcaTarjeta(tarjetaSeleccionada.marca) || tarjetaSeleccionada.marca} •••• ${tarjetaSeleccionada.ultimos4}`
                        : 'Tarjeta'}
                    </span>
                  </div>
                </div>
                <div className="h-px bg-white/10 mb-4" />
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="font-['Poppins',sans-serif] text-white/70 text-[16px]">
                      Punto de retiro
                    </span>
                    <span className="font-['Poppins',sans-serif] text-white text-[16px] text-right">
                      {pickupPoints.find((p) => p.id === selectedPickupPoint)?.label ?? '—'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-['Poppins',sans-serif] text-white/70 text-[16px]">
                      Tiempo estimado
                    </span>
                    <span className="font-['Poppins',sans-serif] text-white text-[16px]">
                      2-3 días hábiles
                    </span>
                  </div>
                </div>
              </>
            )}

            {/* Action Buttons */}
            {currentStep === 1 && (
              <button
                onClick={handleContinueToPayment}
                className="w-full bg-[#7865B8] hover:bg-[#6554a8] text-white font-['Poppins',sans-serif] py-4 rounded-lg transition-all flex items-center justify-center gap-2"
              >
                <CreditCard className="w-5 h-5" />
                Continuar con el Pago
              </button>
            )}

            {currentStep === 2 && (
              <button
                onClick={handleProcessPayment}
                disabled={processing}
                className="w-full bg-[#7865B8] hover:bg-[#6554a8] text-white font-['Poppins',sans-serif] py-4 rounded-lg transition-all flex items-center justify-center gap-2"
              >
                <Check className="w-5 h-5" />
                Realizar Pago
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

