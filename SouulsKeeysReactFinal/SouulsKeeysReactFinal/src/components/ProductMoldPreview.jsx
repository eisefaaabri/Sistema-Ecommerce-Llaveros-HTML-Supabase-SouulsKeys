import React from 'react';
import { Image as ImageIcon } from 'lucide-react';

export default function ProductMoldPreview({
  accessoryType,
  imagePreview,
  customText,
  textPos,
  moverTextoEnVista,
}) {
  // Cuando no se ha seleccionado tipo de accesorio, mostramos un lienzo general.
  const isDefaultView = accessoryType === '';

  // Renderizar el texto arrastrable que siempre va por encima de la imagen
  const renderDraggableText = () => {
    if (!customText) return null;
    return (
      <div
        className="absolute z-20 max-w-[85%] cursor-grab touch-none active:cursor-grabbing"
        style={{
          left: `${textPos.x}%`,
          top: `${textPos.y}%`,
          transform: 'translate(-50%, -50%)',
        }}
        onPointerDown={moverTextoEnVista}
        title="Arrastra para mover el texto"
      >
        <p className="rounded-lg bg-white/95 px-4 py-2 text-center text-lg font-bold text-[#121212] shadow-lg ring-2 ring-[#7865B8]/40">
          {customText}
        </p>
      </div>
    );
  };

  // 1. Vista por Defecto (Lienzo sin tipo de accesorio)
  if (isDefaultView) {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-[#1e1c29]">
        {/* Patrón de fondo (grid) sutil */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        />
        <div className="relative z-10 flex h-full min-h-0 w-full items-center justify-center p-4">
          {imagePreview ? (
            <img
              src={imagePreview}
              alt="Vista previa"
              className="max-h-[85%] max-w-[85%] object-contain"
            />
          ) : (
            <div className="flex flex-col items-center gap-3 text-white/30">
              <ImageIcon className="size-16" />
              <p className="font-['Poppins',sans-serif] text-sm">Selecciona un tipo de accesorio o sube tu imagen</p>
            </div>
          )}
        </div>
        {renderDraggableText()}
      </div>
    );
  }

  // 2. Si se seleccionó accesorio, renderizamos el molde:
  return (
    <div className="relative flex h-full w-full items-center justify-center bg-[#1e1c29]">
      {/* Patrón de fondo (grid) sutil para contexto de diseño */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      {/* Molde: PIN METÁLICO */}
      {accessoryType === 'pin' && (
        <div className="relative flex size-64 sm:size-80 items-center justify-center rounded-full bg-white shadow-[0_15px_35px_rgba(0,0,0,0.5),_inset_0_-5px_20px_rgba(0,0,0,0.2)] ring-[8px] ring-gray-300">
          {/* Sombra especular del metal */}
          <div className="pointer-events-none absolute inset-0 z-10 rounded-full bg-gradient-to-tr from-transparent via-transparent to-white/60" />
          
          <div className="relative flex size-full items-center justify-center overflow-hidden rounded-full p-2 bg-gray-100/50">
            {imagePreview ? (
              <img src={imagePreview} alt="Molde de Pin" className="size-full object-cover" />
            ) : (
              <ImageIcon className="size-12 text-black/20" />
            )}
            {renderDraggableText()}
          </div>
        </div>
      )}

      {/* Molde: LLAVERO */}
      {accessoryType === 'llavero' && (
        <div className="relative mt-8 flex h-72 w-56 sm:h-80 sm:w-64 flex-col items-center">
          {/* Argolla superior (cadena) */}
          <div className="absolute -top-10 z-0 size-12 rounded-full border-[6px] border-[#b0b3b8] shadow-[0_5px_10px_rgba(0,0,0,0.3)]" />
          <div className="absolute -top-3 z-0 h-6 w-3 bg-[#8e9094] shadow-sm" />

          {/* Cuerpo del llavero */}
          <div className="relative z-10 size-full overflow-hidden rounded-[2rem] bg-white shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
            {/* Capa de resina brillante */}
            <div className="pointer-events-none absolute inset-0 z-10 rounded-[2rem] bg-gradient-to-bl from-white/50 via-transparent to-black/10 shadow-[inset_0_2px_15px_rgba(255,255,255,0.8)]" />
            
            <div className="relative flex size-full items-center justify-center bg-gray-100/50">
              {imagePreview ? (
                <img src={imagePreview} alt="Molde de Llavero" className="size-full object-cover" />
              ) : (
                <ImageIcon className="size-12 text-black/20" />
              )}
              {renderDraggableText()}
            </div>
          </div>
        </div>
      )}

      {/* Molde: ACRÍLICO */}
      {accessoryType === 'acrilico' && (
        <div className="relative flex h-72 w-64 sm:h-80 sm:w-72 flex-col items-center justify-center">
          {/* Cuerpo de acrílico (translúcido con borde grande) */}
          <div className="relative flex size-full items-center justify-center rounded-[2rem] border-[12px] border-white/20 bg-white/10 p-2 shadow-[0_15px_40px_rgba(0,0,0,0.3),_inset_0_0_20px_rgba(255,255,255,0.2)] backdrop-blur-md">
            
            {/* Agujero superior */}
            <div className="absolute top-2 z-20 size-4 rounded-full bg-[#1e1c29] shadow-[inset_0_2px_5px_rgba(0,0,0,0.5)]" />
            
            {/* Capa brillante del acrílico */}
            <div className="pointer-events-none absolute inset-0 z-10 rounded-[1.5rem] bg-gradient-to-tr from-transparent via-white/10 to-white/40" />

            {/* Contenedor de la imagen */}
            <div className="relative mt-4 flex h-[85%] w-[90%] items-center justify-center overflow-hidden rounded-xl bg-transparent">
              {imagePreview ? (
                <img src={imagePreview} alt="Molde de Acrílico" className="size-full object-contain filter drop-shadow-[0_5px_15px_rgba(0,0,0,0.4)]" />
              ) : (
                <ImageIcon className="size-12 text-white/30" />
              )}
              {renderDraggableText()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
