/** Formato MM/AA para fecha de vencimiento. */
export function formatearVencimientoTarjeta(valor) {
  const digitos = valor.replace(/\D/g, '').slice(0, 4);
  if (digitos.length <= 2) return digitos;
  return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
}

export function detectarMarcaTarjeta(numero) {
  const n = numero.replace(/\D/g, '');
  if (/^4/.test(n)) return 'visa';
  if (/^5[1-5]/.test(n) || /^2[2-7]/.test(n)) return 'mastercard';
  if (/^3[47]/.test(n)) return 'amex';
  return 'desconocida';
}

export function etiquetaMarcaTarjeta(marca) {
  switch (marca) {
    case 'visa':
      return 'Visa';
    case 'mastercard':
      return 'Mastercard';
    case 'amex':
      return 'American Express';
    default:
      return '';
  }
}

export function longitudNumeroTarjeta(marca) {
  return marca === 'amex' ? 15 : 16;
}

export function longitudCvv(marca) {
  return marca === 'amex' ? 4 : 3;
}

export function validarTarjetaPago(valores) {
  const digitos = valores.cardNumber.replace(/\s/g, '');
  const marca = detectarMarcaTarjeta(digitos);
  const maxDigitos = longitudNumeroTarjeta(marca);
  const maxCvv = longitudCvv(marca);

  return {
    cardNumber: !valores.cardNumber
      ? 'Ingresa el número de tarjeta'
      : digitos.length !== maxDigitos
        ? `Número de tarjeta inválido (${maxDigitos} dígitos)`
        : '',
    cardName: !valores.cardName.trim() ? 'Ingresa el nombre del titular' : '',
    cardExpiry: !valores.cardExpiry
      ? 'Ingresa la fecha de vencimiento'
      : !/^\d{2}\/\d{2}$/.test(valores.cardExpiry)
        ? 'Formato inválido (MM/AA)'
        : '',
    cardCVV: !valores.cardCVV
      ? 'Ingresa el CVV'
      : valores.cardCVV.length !== maxCvv
        ? `CVV inválido (${maxCvv} dígitos)`
        : '',
  };
}

export function tarjetaTieneErrores(errores) {
  return Object.values(errores).some(Boolean);
}

export function formatearNumeroTarjeta(valor, marca) {
  const cleaned = valor.replace(/\s/g, '');
  const m = marca ?? detectarMarcaTarjeta(cleaned);
  if (m === 'amex') {
    const p1 = cleaned.slice(0, 4);
    const p2 = cleaned.slice(4, 10);
    const p3 = cleaned.slice(10, 15);
    return [p1, p2, p3].filter(Boolean).join(' ');
  }
  const chunks = cleaned.match(/.{1,4}/g);
  return chunks ? chunks.join(' ') : cleaned;
}
