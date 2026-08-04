/** Agencias Servientrega disponibles para retiro de pedidos. */
export const AGENCIAS_SERVIENTREGA = [
  { id: 'amazonas', label: 'Servientrega Amazonas' },
  { id: 'cci', label: 'Servientrega CCI' },
];

export function etiquetaAgenciaServientrega(id) {
  return AGENCIAS_SERVIENTREGA.find((a) => a.id === id)?.label ?? id;
}

export function idAgenciaDesdeTexto(texto) {
  const t = texto.toLowerCase();
  const hallada = AGENCIAS_SERVIENTREGA.find(
    (a) => t.includes(a.id) || t.includes(a.label.toLowerCase()),
  );
  return hallada?.id ?? '';
}
