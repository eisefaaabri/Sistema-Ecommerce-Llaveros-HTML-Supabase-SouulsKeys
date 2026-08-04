const estiloTexto = {
  cartoon: 'Caricatura (divertido, colorido)',
  minimal: 'Minimalista (limpio, simple)',
  realistic: 'Realista (detallado, fotográfico)',
};

const accesorioTexto = {
  pin: 'Pin',
  llavero: 'Llavero',
  acrilico: 'Accesorio acrílico',
};

const categoriaTexto = {
  pets: 'Mascotas',
  music: 'Música',
  sports: 'Deportes',
  events: 'Eventos',
  profession: 'Profesión',
  other: 'Otro',
};

const colores = {
  '#ef4444': 'Rojo',
  '#3b82f6': 'Azul',
  '#10b981': 'Verde',
  '#f59e0b': 'Naranja',
  '#8b5cf6': 'Morado',
  '#ec4899': 'Rosa',
  '#14b8a6': 'Turquesa',
  '#4f46e5': 'Índigo',
  '#7865B8': 'Violeta',
  '#000000': 'Negro',
};

export function generarTextoBrief(idea) {
  const acc = idea.accessoryType ? accesorioTexto[idea.accessoryType] : 'No indicado';
  return `BRIEF DE DISEÑO — SouulsKeys
================================

Descripción: ${idea.description}
Accesorio: ${acc}
Categoría: ${categoriaTexto[idea.category] ?? idea.category}
Estilo: ${estiloTexto[idea.style] ?? idea.style}
Color: ${colores[idea.mainColor] ?? 'Personalizado'} (${idea.mainColor})
Texto: ${idea.includeText ? idea.customText : 'Ninguno'}

Fecha: ${new Date().toLocaleDateString('es-EC')}`;
}
