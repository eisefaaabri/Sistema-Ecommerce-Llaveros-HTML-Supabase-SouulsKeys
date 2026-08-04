import { useState } from 'react';
import { Download, Mail, MessageCircle, CheckCircle2, RotateCcw } from 'lucide-react';
import ModalNotificacion from '@/components/ModalNotificacion';
import { generarTextoBrief } from '@/utils/texto';

export default function BriefResult({ idea, onClose, onVolverACrear, embedded = false }) {
  const [emailDestino, setEmailDestino] = useState('');
  const [mostrarFormCorreo, setMostrarFormCorreo] = useState(false);
  const [infoModal, setInfoModal] = useState({
    open: false,
    title: '',
    message: '',
    type: 'success',
  });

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

  const accesorioLabel = idea.accessoryType ? accesorioTexto[idea.accessoryType] : 'No indicado';

  const categoriaTexto = {
    pets: 'Mascotas 🐾',
    music: 'Música 🎵',
    sports: 'Deportes ⚽',
    events: 'Eventos 🎉',
    profession: 'Profesión 💼',
    other: 'Otro ✨',
  };

  const colorNombre = () => {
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
    return colores[idea.mainColor] || 'Personalizado';
  };

  const textoBrief = () => generarTextoBrief(idea);

  const generarIdReferencia = () => {
    const año = new Date().getFullYear();
    const numero = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, '0');
    return `BR-${año}-${numero}`;
  };

  const descargarPDF = () => {
    const ventana = window.open('', '_blank');
    if (!ventana) {
      setInfoModal({
        open: true,
        title: 'No se pudo abrir la ventana',
        message: 'Permite ventanas emergentes en tu navegador e inténtalo de nuevo.',
        type: 'warning',
      });
      return;
    }
    ventana.document.write(`
      <html><head><title>Brief SouulsKeys</title>
      <style>body{font-family:Arial,sans-serif;padding:24px;color:#222}</style></head>
      <body><pre style="white-space:pre-wrap;font-size:14px">${textoBrief().replace(/</g, '&lt;')}</pre>
      <script>window.onload=function(){window.print();}</script></body></html>
    `);
    ventana.document.close();
    setInfoModal({
      open: true,
      title: 'Listo para imprimir o guardar',
      message: 'Se abrió una vista con tu brief. Usa «Imprimir» o «Guardar como PDF» en el menú del navegador.',
      type: 'success',
    });
  };

  const enviarWhatsapp = () => {
    const mensaje = encodeURIComponent(textoBrief());
    window.open(`https://wa.me/?text=${mensaje}`, '_blank', 'noopener,noreferrer');
  };

  const enviarPorCorreo = () => {
    const correo = emailDestino.trim();
    if (!correo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      setInfoModal({
        open: true,
        title: 'Correo no válido',
        message: 'Escribe un correo electrónico válido para enviar el brief.',
        type: 'error',
      });
      return;
    }
    const asunto = encodeURIComponent('Brief de diseño — SouulsKeys');
    const cuerpo = encodeURIComponent(textoBrief());
    window.location.href = `mailto:${correo}?subject=${asunto}&body=${cuerpo}`;
    setMostrarFormCorreo(false);
    setInfoModal({
      open: true,
      title: 'Correo preparado',
      message: 'Se abrió tu aplicación de correo con el brief listo. Solo debes pulsar enviar.',
      type: 'success',
    });
  };

  const inner = (
    <div className={`w-full ${embedded ? '' : 'max-w-4xl'}`}>
      <div className="mb-8 text-center">
        <div className="mb-4 inline-flex size-16 items-center justify-center rounded-full bg-[#7865B8]/20">
          <CheckCircle2 className="size-8 text-[#7865B8]" />
        </div>
        <h2 className="mb-2 font-['Poppins',sans-serif] text-2xl font-bold text-white md:text-[32px]">
          ¡Idea capturada con éxito!
        </h2>
        <p className="font-['Poppins',sans-serif] text-base text-white/70">
          Elige cómo quieres guardar o compartir tu brief:
        </p>
      </div>

      <div id="brief-contenido" className="mb-8 rounded-2xl bg-white p-5 shadow-2xl md:p-10">
        <div className="mb-6 border-b-4 border-[#7865B8] pb-4">
          <h3 className="text-center font-['Poppins',sans-serif] text-[28px] font-bold text-[#2a2a2e]">
            BRIEF DE DISEÑO
          </h3>
          <p className="text-center font-['Poppins',sans-serif] text-sm text-[#7865B8]">
            {accesorioLabel} · {generarIdReferencia()}
          </p>
        </div>

        <div className="space-y-6">
          <div>
            <h4 className="mb-2 font-['Poppins',sans-serif] text-base font-semibold text-[#2a2a2e]">
              Descripción de la idea
            </h4>
            <p className="rounded-lg bg-gray-50 p-4 font-['Poppins',sans-serif] text-[15px] italic text-[#2a2a2e]">
              "{idea.description}"
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <h4 className="mb-1 font-['Poppins',sans-serif] text-sm font-semibold text-[#2a2a2e]">
                Tipo de accesorio
              </h4>
              <p className="font-['Poppins',sans-serif] text-[15px] text-[#2a2a2e]">{accesorioLabel}</p>
            </div>
            <div>
              <h4 className="mb-1 font-['Poppins',sans-serif] text-sm font-semibold text-[#2a2a2e]">
                Categoría
              </h4>
              <p className="font-['Poppins',sans-serif] text-[15px] text-[#2a2a2e]">
                {categoriaTexto[idea.category]}
              </p>
            </div>
            <div>
              <h4 className="mb-1 font-['Poppins',sans-serif] text-sm font-semibold text-[#2a2a2e]">
                Estilo
              </h4>
              <p className="font-['Poppins',sans-serif] text-[15px] text-[#2a2a2e]">
                {estiloTexto[idea.style]}
              </p>
            </div>
            <div>
              <h4 className="mb-1 font-['Poppins',sans-serif] text-sm font-semibold text-[#2a2a2e]">
                Color principal
              </h4>
              <div className="flex items-center gap-2">
                <div
                  className="size-6 rounded-full border-2 border-gray-300"
                  style={{ backgroundColor: idea.mainColor }}
                />
                <p className="font-['Poppins',sans-serif] text-[15px] text-[#2a2a2e]">
                  {colorNombre()}
                </p>
              </div>
            </div>
            <div className="sm:col-span-2">
              <h4 className="mb-1 font-['Poppins',sans-serif] text-sm font-semibold text-[#2a2a2e]">
                Texto incluido
              </h4>
              <p className="font-['Poppins',sans-serif] text-[15px] text-[#2a2a2e]">
                {idea.includeText ? `"${idea.customText}"` : 'Ninguno'}
              </p>
            </div>
          </div>

          <p className="border-t pt-4 text-center font-['Poppins',sans-serif] text-xs text-[#2a2a2e]/60">
            Generado el{' '}
            {new Date().toLocaleDateString('es-EC', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </p>
        </div>
      </div>

      {mostrarFormCorreo && (
        <div className="mb-6 rounded-xl border border-[#7865B8]/40 bg-[#1a1824] p-4">
          <label className="mb-2 block font-['Poppins',sans-serif] text-sm text-white">
            Correo de destino
          </label>
          <input
            type="email"
            value={emailDestino}
            onChange={(e) => setEmailDestino(e.target.value)}
            placeholder="ejemplo@correo.com"
            className="mb-3 h-11 w-full rounded-lg border border-white/20 bg-[#121212] px-4 text-white focus:border-[#7865B8] focus:outline-none"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={enviarPorCorreo}
              className="flex-1 rounded-lg bg-[#7865B8] py-2.5 font-['Poppins',sans-serif] text-sm font-medium text-white hover:bg-[#6554a8]"
            >
              Abrir correo
            </button>
            <button
              type="button"
              onClick={() => setMostrarFormCorreo(false)}
              className="rounded-lg border border-white/20 px-4 py-2.5 font-['Poppins',sans-serif] text-sm text-white hover:bg-white/10"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={descargarPDF}
          className="flex items-center justify-center gap-3 rounded-xl bg-[#7865B8] p-6 transition-all hover:bg-[#6554a8] hover:shadow-lg hover:shadow-[#7865B8]/20"
        >
          <Download className="size-5 shrink-0 text-white" />
          <div className="text-left">
            <p className="font-['Poppins',sans-serif] text-[15px] font-semibold text-white">
              Descargar PDF
            </p>
            <p className="font-['Poppins',sans-serif] text-xs text-white/80">Imprimir o guardar</p>
          </div>
        </button>

        <button
          type="button"
          onClick={enviarWhatsapp}
          className="flex items-center justify-center gap-3 rounded-xl border border-white/20 bg-white/10 p-6 transition-all hover:bg-white/20"
        >
          <MessageCircle className="size-5 shrink-0 text-white" />
          <div className="text-left">
            <p className="font-['Poppins',sans-serif] text-[15px] font-semibold text-white">
              Enviar por WhatsApp
            </p>
            <p className="font-['Poppins',sans-serif] text-xs text-white/60">Mensaje listo para enviar</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setMostrarFormCorreo(true)}
          className="flex items-center justify-center gap-3 rounded-xl border border-white/20 bg-white/10 p-6 transition-all hover:bg-white/20"
        >
          <Mail className="size-5 shrink-0 text-white" />
          <div className="text-left">
            <p className="font-['Poppins',sans-serif] text-[15px] font-semibold text-white">
              Enviar por correo
            </p>
            <p className="font-['Poppins',sans-serif] text-xs text-white/60">A ti o a tu diseñador</p>
          </div>
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={onVolverACrear}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#7865B8] px-6 py-3 font-['Poppins',sans-serif] text-sm font-medium text-white transition-all hover:bg-[#6554a8]"
        >
          <RotateCcw className="size-4" />
          Volver a crear
        </button>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-lg border border-white/20 px-6 py-3 font-['Poppins',sans-serif] text-sm text-white transition-all hover:bg-white/10"
          >
            Cerrar asistente
          </button>
        ) : null}
      </div>

      <ModalNotificacion
        isOpen={infoModal.open}
        type={infoModal.type}
        title={infoModal.title}
        message={infoModal.message}
        onClose={() => setInfoModal((m) => ({ ...m, open: false }))}
        autoClose={infoModal.type === 'success'}
      />
    </div>
  );

  if (embedded) {
    return (
      <div className="flex h-full min-h-0 flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 md:p-6">{inner}</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#121212] p-4 md:p-8">
      {inner}
    </div>
  );
}
