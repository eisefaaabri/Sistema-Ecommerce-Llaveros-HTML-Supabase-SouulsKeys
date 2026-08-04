const PLANTILLA = [
  {
    id: 1,
    status: 'Pedido confirmado',
    description: 'Tu pedido fue registrado y está en cola de preparación.',
    location: 'Centro de procesamiento',
  },
  {
    id: 2,
    status: 'En preparación',
    description: 'Estamos fabricando y empaquetando tu pedido.',
    location: 'Centro de producción',
  },
  {
    id: 3,
    status: 'Listo para envío',
    description: 'Tu pedido está listo para salir al punto de retiro.',
    location: 'Centro de distribución',
  },
  {
    id: 4,
    status: 'En camino',
    description: 'Tu pedido va en tránsito hacia el punto de retiro.',
    location: 'En tránsito',
  },
  {
    id: 5,
    status: 'Disponible para retiro',
    description: 'Ya puedes recoger tu pedido en el punto indicado.',
    location: 'Punto de retiro',
  },
];

/** Índice del paso activo según estado del pedido en la base de datos. */
function indiceActivo(estado) {
  switch (estado) {
    case 'pendiente':
      return 0;
    case 'procesando':
      return 1;
    case 'enviado':
      return 3;
    case 'entregado':
      return 4;
    default:
      return 0;
  }
}

function formatearFecha(iso, offsetDias = 0) {
  const d = new Date(iso);
  d.setDate(d.getDate() + offsetDias);
  return d.toLocaleDateString('es-EC', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatearHora(iso) {
  return new Date(iso).toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' });
}

export function pasosSeguimientoDesdeEstado(estado, creadoEn, puntoRetiro) {
  const activo = indiceActivo(estado);

  return PLANTILLA.map((paso, i) => {
    const completed = i < activo || (estado === 'entregado' && i === 4);
    const active = i === activo && estado !== 'entregado';

    let status = paso.status;
    let description = paso.description;
    if (i === 4 && estado === 'entregado') {
      status = 'Entregado';
      description = 'Tu pedido fue recogido o entregado correctamente.';
    }

    const location =
      i === 4 ? puntoRetiro : i === 3 ? `En tránsito a ${puntoRetiro}` : paso.location;

    return {
      ...paso,
      status,
      description,
      location,
      date: completed || active ? formatearFecha(creadoEn, i) : 'Pendiente',
      time: completed || active ? (i === 0 ? formatearHora(creadoEn) : '—') : '—',
      completed,
      active,
    };
  });
}

export function etiquetaEstadoPedido(estado) {
  const map = {
    pendiente: 'Pendiente',
    procesando: 'En preparación',
    enviado: 'En camino',
    entregado: 'Entregado',
  };
  return map[estado] ?? estado;
}

export function fechaEstimadaEntrega(creadoEn, estado) {
  const dias = estado === 'entregado' ? 0 : estado === 'enviado' ? 1 : estado === 'procesando' ? 3 : 4;
  return formatearFecha(creadoEn, dias);
}
