import {
  detectarMarcaTarjeta,
  etiquetaMarcaTarjeta,
  formatearNumeroTarjeta,
  formatearVencimientoTarjeta,
  longitudCvv,
  longitudNumeroTarjeta,
} from '@/utils/tarjeta';

export default function CardPaymentForm({
  values,
  errors,
  onChange,
  idPrefix = 'card',
}) {
  const marca = detectarMarcaTarjeta(values.cardNumber);
  const maxDigitos = longitudNumeroTarjeta(marca);
  const maxCvv = longitudCvv(marca);

  return (
    <div className="space-y-4">
      <div>
        <label
          htmlFor={`${idPrefix}-number`}
          className="mb-2 block font-['Poppins',sans-serif] text-[14px] text-white"
        >
          Número de tarjeta
        </label>
        <input
          id={`${idPrefix}-number`}
          type="text"
          inputMode="numeric"
          autoComplete="cc-number"
          value={formatearNumeroTarjeta(values.cardNumber, marca)}
          onChange={(e) =>
            onChange('cardNumber', e.target.value.replace(/\s/g, '').slice(0, maxDigitos))
          }
          placeholder={maxDigitos === 15 ? '3782 822463 10005' : '1234 5678 9012 3456'}
          className={`w-full rounded-lg border-2 bg-[#121212] px-4 py-3 font-['Poppins',sans-serif] text-white focus:border-[#7865B8] focus:outline-none ${errors.cardNumber ? 'border-red-500' : 'border-white/20'}`}
        />
        {etiquetaMarcaTarjeta(marca) ? (
          <p className="mt-1 font-['Poppins',sans-serif] text-[12px] text-[#7865B8]">
            {etiquetaMarcaTarjeta(marca)}
          </p>
        ) : errors.cardNumber ? (
          <p className="mt-1 font-['Poppins',sans-serif] text-[12px] text-red-500">{errors.cardNumber}</p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-name`}
          className="mb-2 block font-['Poppins',sans-serif] text-[14px] text-white"
        >
          Nombre en la tarjeta
        </label>
        <input
          id={`${idPrefix}-name`}
          type="text"
          autoComplete="cc-name"
          value={values.cardName}
          onChange={(e) => onChange('cardName', e.target.value)}
          placeholder="Nombre del titular"
          className={`w-full rounded-lg border-2 bg-[#121212] px-4 py-3 font-['Poppins',sans-serif] text-white focus:border-[#7865B8] focus:outline-none ${errors.cardName ? 'border-red-500' : 'border-white/20'}`}
        />
        {errors.cardName ? (
          <p className="mt-1 font-['Poppins',sans-serif] text-[12px] text-red-500">{errors.cardName}</p>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${idPrefix}-exp`}
            className="mb-2 block font-['Poppins',sans-serif] text-[14px] text-white"
          >
            Vence (MM/AA)
          </label>
          <input
            id={`${idPrefix}-exp`}
            type="text"
            inputMode="numeric"
            autoComplete="cc-exp"
            value={values.cardExpiry}
            onChange={(e) => onChange('cardExpiry', formatearVencimientoTarjeta(e.target.value))}
            placeholder="12/26"
            maxLength={5}
            className={`w-full rounded-lg border-2 bg-[#121212] px-4 py-3 font-['Poppins',sans-serif] text-white focus:border-[#7865B8] focus:outline-none ${errors.cardExpiry ? 'border-red-500' : 'border-white/20'}`}
          />
          {errors.cardExpiry ? (
            <p className="mt-1 font-['Poppins',sans-serif] text-[12px] text-red-500">{errors.cardExpiry}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-cvv`}
            className="mb-2 block font-['Poppins',sans-serif] text-[14px] text-white"
          >
            CVV
          </label>
          <input
            id={`${idPrefix}-cvv`}
            type="password"
            inputMode="numeric"
            autoComplete="cc-csc"
            value={values.cardCVV}
            onChange={(e) => onChange('cardCVV', e.target.value.replace(/\D/g, '').slice(0, maxCvv))}
            placeholder={maxCvv === 4 ? '1234' : '123'}
            className={`w-full rounded-lg border-2 bg-[#121212] px-4 py-3 font-['Poppins',sans-serif] text-white focus:border-[#7865B8] focus:outline-none ${errors.cardCVV ? 'border-red-500' : 'border-white/20'}`}
          />
          {errors.cardCVV ? (
            <p className="mt-1 font-['Poppins',sans-serif] text-[12px] text-red-500">{errors.cardCVV}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
