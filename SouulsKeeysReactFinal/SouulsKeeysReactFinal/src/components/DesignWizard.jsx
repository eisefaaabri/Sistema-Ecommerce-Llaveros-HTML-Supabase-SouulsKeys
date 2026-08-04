import { useState } from 'react';
import { ArrowRight, ArrowLeft, Sparkles, CheckCircle2 } from 'lucide-react';
import BriefResult from '@/components/BriefResult';

const WIZARD_ACCESSORY = [
  { id: 'pin', label: 'Pin', hint: 'Pin metálico u homologable' },
  { id: 'llavero', label: 'Llavero', hint: 'Llavero con tu diseño' },
  { id: 'acrilico', label: 'Otro accesorio (acrílico)', hint: 'Charm u accesorio en acrílico' },
];

export default function DesignWizard({ onClose, embedded = false }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [idea, setIdea] = useState({
    description: '',
    accessoryType: '',
    style: '',
    mainColor: '#4f46e5',
    includeText: false,
    customText: '',
    category: ''
  });

  const totalSteps = 6;
  const progress = (currentStep / totalSteps) * 100;

  const canProceed = () => {
    switch (currentStep) {
      case 1: return idea.description.length >= 10;
      case 2: return idea.accessoryType !== '';
      case 3: return idea.category !== '';
      case 4: return idea.style !== '';
      case 5: return true; // Color tiene default
      case 6: return !idea.includeText || idea.customText.length > 0;
      default: return false;
    }
  };

  const handleNext = () => {
    if (canProceed() && currentStep < 6) {
      setCurrentStep((currentStep + 1));
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((currentStep - 1));
    }
  };

  const handleFinish = () => {
    setCurrentStep('result');
  };

  const reiniciarAsistente = () => {
    setCurrentStep(1);
    setIdea({
      description: '',
      accessoryType: '',
      style: '',
      mainColor: '#4f46e5',
      includeText: false,
      customText: '',
      category: '',
    });
  };

  if (currentStep === 'result') {
    return (
      <BriefResult
        idea={idea}
        onVolverACrear={reiniciarAsistente}
        onClose={onClose}
        embedded={embedded}
      />
    );
  }

  const progressBlock = (
    <div className={embedded ? 'shrink-0 px-4 pb-3 pt-4 md:px-6' : 'mb-8'}>
          <div className="flex items-center justify-between mb-2">
            <span className="font-['Poppins',sans-serif] text-white/70 text-[14px]">
              Paso {currentStep} de {totalSteps}
            </span>
            <span className="font-['Poppins',sans-serif] text-white/70 text-[14px]">
              {Math.round(progress)}% completado
            </span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#7865B8] transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
  );

  const stepContent = (
        <div className={`bg-[#2a2a2e] rounded-2xl shadow-2xl ${embedded ? 'p-4 md:p-6' : 'p-5 md:p-10'}`}>
          {/* Step 1: Descripción de la idea */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-4">
                <Sparkles className="w-8 h-8 text-[#7865B8]" />
                <h2 className="font-['Poppins',sans-serif] font-semibold text-white text-[28px]">
                  Cuéntanos tu idea
                </h2>
              </div>

              <p className="font-['Poppins',sans-serif] text-white/70 text-[16px] leading-relaxed">
                No necesitas saber diseñar. En el siguiente paso elegirás el tipo de accesorio; aquí solo cuéntanos tu idea.
              </p>

              <div>
                <label className="font-['Poppins',sans-serif] text-white text-[14px] mb-2 block">
                  ¿Qué quieres en tu diseño?
                </label>
                <textarea
                  value={idea.description}
                  onChange={(e) => setIdea({ ...idea, description: e.target.value })}
                  placeholder="Ejemplo: Un gato astronauta flotando en el espacio..."
                  className="
                    w-full h-[150px] px-4 py-3 rounded-lg
                    bg-white/10 border border-white/20
                    text-white font-['Poppins',sans-serif] text-[15px]
                    placeholder:text-white/40
                    focus:outline-none focus:border-[#7865B8] focus:ring-2 focus:ring-[#7865B8]/30
                    transition-all duration-200
                    resize-none
                  "
                />
                <p className="font-['Poppins',sans-serif] text-white/50 text-[12px] mt-2">
                  {idea.description.length}/200 caracteres (mínimo 10)
                </p>
              </div>

              {idea.description.length >= 10 && (
                <div className="bg-[#7865B8]/10 border border-[#7865B8]/30 rounded-lg p-4 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#7865B8] flex-shrink-0 mt-0.5" />
                  <p className="font-['Poppins',sans-serif] text-[#7865B8] text-[14px]">
                    ¡Excelente! Ahora vamos a refinar tu idea con algunas preguntas.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Step 2: Tipo de accesorio */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <h2 className="font-['Poppins',sans-serif] font-semibold text-white text-[28px]">
                ¿Qué tipo de accesorio quieres?
              </h2>
              <p className="font-['Poppins',sans-serif] text-white/70 text-[16px]">
                Elige si tu diseño será un pin, un llavero u otro accesorio en acrílico.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                {WIZARD_ACCESSORY.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={idea.accessoryType === opt.id}
                    onClick={() => setIdea({ ...idea, accessoryType: opt.id })}
                    className={`
                      flex flex-1 flex-col rounded-xl border-2 p-4 text-left transition-all duration-200
                      ${idea.accessoryType === opt.id
                        ? 'border-[#7865B8] bg-[#7865B8]/25 ring-2 ring-[#7865B8]/40'
                        : 'border-white/15 bg-white/5 hover:border-white/30'
                      }
                    `}
                  >
                    <span className="font-['Poppins',sans-serif] font-semibold text-white text-[16px]">{opt.label}</span>
                    <span className="mt-1 font-['Poppins',sans-serif] text-[13px] text-white/55">{opt.hint}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Categoría */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <h2 className="font-['Poppins',sans-serif] font-semibold text-white text-[28px]">
                ¿En qué categoría encaja mejor?
              </h2>

              <p className="font-['Poppins',sans-serif] text-white/70 text-[16px]">
                Esto nos ayuda a sugerirte elementos complementarios
              </p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  { id: 'pets', label: 'Mascotas', emoji: '🐾' },
                  { id: 'music', label: 'Música', emoji: '🎵' },
                  { id: 'sports', label: 'Deportes', emoji: '⚽' },
                  { id: 'events', label: 'Eventos', emoji: '🎉' },
                  { id: 'profession', label: 'Profesión', emoji: '💼' },
                  { id: 'other', label: 'Otro', emoji: '✨' }
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setIdea({ ...idea, category: cat.id['category'] })}
                    className={`
                      p-6 rounded-xl text-left
                      transition-all duration-200
                      ${idea.category === cat.id
                        ? 'bg-[#7865B8] ring-2 ring-[#7865B8] shadow-lg'
                        : 'bg-white/5 hover:bg-white/10 border border-white/10'
                      }
                    `}
                  >
                    <div className="text-4xl mb-2">{cat.emoji}</div>
                    <p className={`font-['Poppins',sans-serif] font-medium text-[16px]
                      ${idea.category === cat.id ? 'text-white' : 'text-white/80'}
                    `}>
                      {cat.label}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 4: Estilo */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <h2 className="font-['Poppins',sans-serif] font-semibold text-white text-[28px]">
                ¿Qué estilo prefieres?
              </h2>

              <div className="grid grid-cols-1 gap-4">
                {[
                  {
                    id: 'cartoon',
                    label: 'Caricatura / Cartoon',
                    desc: 'Divertido, colorido, estilo infantil o cómico'
                  },
                  {
                    id: 'minimal',
                    label: 'Minimalista',
                    desc: 'Limpio, simple, líneas elegantes'
                  },
                  {
                    id: 'realistic',
                    label: 'Realista',
                    desc: 'Detallado, como una fotografía o ilustración detallada'
                  }
                ].map((style) => (
                  <button
                    key={style.id}
                    onClick={() => setIdea({ ...idea, style: style.id['style'] })}
                    className={`
                      p-6 rounded-xl text-left
                      transition-all duration-200
                      ${idea.style === style.id
                        ? 'bg-[#7865B8] ring-2 ring-[#7865B8] shadow-lg'
                        : 'bg-white/5 hover:bg-white/10 border border-white/10'
                      }
                    `}
                  >
                    <p className={`font-['Poppins',sans-serif] font-semibold text-[18px] mb-1
                      ${idea.style === style.id ? 'text-white' : 'text-white/90'}
                    `}>
                      {style.label}
                    </p>
                    <p className={`font-['Poppins',sans-serif] text-[14px]
                      ${idea.style === style.id ? 'text-white/90' : 'text-white/60'}
                    `}>
                      {style.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 5: Color */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <h2 className="font-['Poppins',sans-serif] font-semibold text-white text-[28px]">
                ¿Qué color predominante?
              </h2>

              <p className="font-['Poppins',sans-serif] text-white/70 text-[16px]">
                Elige el color principal de tu diseño
              </p>

              <div className="grid grid-cols-4 gap-4">
                {[
                  { color: '#ef4444', name: 'Rojo' },
                  { color: '#3b82f6', name: 'Azul' },
                  { color: '#10b981', name: 'Verde' },
                  { color: '#f59e0b', name: 'Naranja' },
                  { color: '#8b5cf6', name: 'Morado' },
                  { color: '#ec4899', name: 'Rosa' },
                  { color: '#14b8a6', name: 'Turquesa' },
                  { color: '#4f46e5', name: 'Índigo' },
                  { color: '#000000', name: 'Negro' }
                ].map((c) => (
                  <button
                    key={c.color}
                    onClick={() => setIdea({ ...idea, mainColor: c.color })}
                    className={`
                      p-4 rounded-xl flex flex-col items-center gap-3
                      transition-all duration-200
                      ${idea.mainColor === c.color
                        ? 'ring-4 ring-white shadow-lg scale-105'
                        : 'ring-2 ring-white/20 hover:ring-white/40'
                      }
                    `}
                  >
                    <div
                      className="w-16 h-16 rounded-full"
                      style={{ backgroundColor: c.color }}
                    />
                    <p className="font-['Poppins',sans-serif] text-white text-[13px]">
                      {c.name}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 6: Texto */}
          {currentStep === 6 && (
            <div className="space-y-6">
              <h2 className="font-['Poppins',sans-serif] font-semibold text-white text-[28px]">
                ¿Quieres agregar texto?
              </h2>

              <div className="space-y-4">
                <div className="flex gap-4">
                  <button
                    onClick={() => setIdea({ ...idea, includeText: false, customText: '' })}
                    className={`
                      flex-1 p-6 rounded-xl
                      transition-all duration-200
                      ${!idea.includeText
                        ? 'bg-[#7865B8] ring-2 ring-[#7865B8]'
                        : 'bg-white/5 hover:bg-white/10 border border-white/10'
                      }
                    `}
                  >
                    <p className="font-['Poppins',sans-serif] font-medium text-white text-[16px]">
                      No, solo imagen
                    </p>
                  </button>

                  <button
                    onClick={() => setIdea({ ...idea, includeText: true })}
                    className={`
                      flex-1 p-6 rounded-xl
                      transition-all duration-200
                      ${idea.includeText
                        ? 'bg-[#7865B8] ring-2 ring-[#7865B8]'
                        : 'bg-white/5 hover:bg-white/10 border border-white/10'
                      }
                    `}
                  >
                    <p className="font-['Poppins',sans-serif] font-medium text-white text-[16px]">
                      Sí, agregar texto
                    </p>
                  </button>
                </div>

                {idea.includeText && (
                  <div className="mt-6">
                    <label className="font-['Poppins',sans-serif] text-white text-[14px] mb-2 block">
                      ¿Qué texto quieres?
                    </label>
                    <input
                      type="text"
                      value={idea.customText}
                      onChange={(e) => setIdea({ ...idea, customText: e.target.value })}
                      placeholder="Ej: Mi nombre, frase favorita..."
                      maxLength={30}
                      className="
                        w-full h-[50px] px-4 rounded-lg
                        bg-white/10 border border-white/20
                        text-white font-['Poppins',sans-serif] text-[15px]
                        placeholder:text-white/40
                        focus:outline-none focus:border-[#7865B8] focus:ring-2 focus:ring-[#7865B8]/30
                        transition-all duration-200
                      "
                    />
                    <p className="font-['Poppins',sans-serif] text-white/50 text-[12px] mt-2">
                      {idea.customText.length}/30 caracteres
                    </p>
                  </div>
                )}
              </div>

              {/* Summary */}
              <div className="bg-white/5 rounded-xl p-6 border border-white/10 mt-8">
                <h3 className="font-['Poppins',sans-serif] font-medium text-white text-[16px] mb-4">
                  Resumen de tu idea:
                </h3>
                <div className="space-y-2 text-[14px]">
                  <p className="font-['Poppins',sans-serif] text-white/80">
                    <span className="text-[#7865B8]">Accesorio:</span>{' '}
                    {WIZARD_ACCESSORY.find((a) => a.id === idea.accessoryType)?.label ?? '—'}
                  </p>
                  <p className="font-['Poppins',sans-serif] text-white/80">
                    <span className="text-[#7865B8]">Descripción:</span> {idea.description}
                  </p>
                  <p className="font-['Poppins',sans-serif] text-white/80">
                    <span className="text-[#7865B8]">Estilo:</span> {
                      idea.style === 'cartoon' ? 'Caricatura' :
                      idea.style === 'minimal' ? 'Minimalista' : 'Realista'
                    }
                  </p>
                  <p className="font-['Poppins',sans-serif] text-white/80 flex items-center gap-2">
                    <span className="text-[#7865B8]">Color:</span>
                    <span
                      className="w-4 h-4 rounded-full inline-block"
                      style={{ backgroundColor: idea.mainColor }}
                    />
                  </p>
                  {idea.includeText && (
                    <p className="font-['Poppins',sans-serif] text-white/80">
                      <span className="text-[#7865B8]">Texto:</span> "{idea.customText}"
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Navigation — en modal va fuera del scroll (navBlock) */}
          {!embedded ? (
          <div className="flex items-center justify-between mt-10 pt-6 border-t border-white/10">
            <button
              type="button"
              onClick={handleBack}
              disabled={currentStep === 1}
              className={`
                flex items-center gap-2 px-6 h-[48px] rounded-lg
                font-['Poppins',sans-serif] text-[15px] font-medium
                transition-all duration-200
                ${currentStep === 1
                  ? 'bg-white/5 text-white/30 cursor-not-allowed'
                  : 'bg-white/10 text-white hover:bg-white/20'
                }
              `}
            >
              <ArrowLeft className="w-4 h-4" />
              Anterior
            </button>

            {currentStep < 6 ? (
              <button
                type="button"
                onClick={handleNext}
                disabled={!canProceed()}
                className={`
                  flex items-center gap-2 px-8 h-[48px] rounded-lg
                  font-['Poppins',sans-serif] text-[15px] font-medium
                  transition-all duration-200
                  ${canProceed()
                    ? 'bg-[#7865B8] text-white hover:bg-[#6554a8] hover:shadow-lg'
                    : 'bg-white/10 text-white/30 cursor-not-allowed'
                  }
                `}
              >
                Siguiente
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                disabled={!canProceed()}
                className={`
                  flex items-center gap-2 px-8 h-[48px] rounded-lg
                  font-['Poppins',sans-serif] text-[15px] font-medium
                  transition-all duration-200
                  ${canProceed()
                    ? 'bg-[#7865B8] text-white hover:bg-[#6554a8] hover:shadow-lg'
                    : 'bg-white/10 text-white/30 cursor-not-allowed'
                  }
                `}
              >
                Generar Brief
                <CheckCircle2 className="w-4 h-4" />
              </button>
            )}
          </div>
          ) : null}
        </div>
  );

  const navBlock = (
    <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-[#121212] px-4 py-3 md:px-6 md:py-4">
            <button
              type="button"
              onClick={handleBack}
              disabled={currentStep === 1}
              className={`
                flex items-center gap-2 px-4 md:px-6 h-11 md:h-12 rounded-lg
                font-['Poppins',sans-serif] text-sm md:text-[15px] font-medium
                transition-all duration-200
                ${currentStep === 1
                  ? 'bg-white/5 text-white/30 cursor-not-allowed'
                  : 'bg-white/10 text-white hover:bg-white/20'
                }
              `}
            >
              <ArrowLeft className="w-4 h-4" />
              Anterior
            </button>

            {currentStep < 6 ? (
              <button
                type="button"
                onClick={handleNext}
                disabled={!canProceed()}
                className={`
                  flex items-center gap-2 px-6 md:px-8 h-11 md:h-12 rounded-lg
                  font-['Poppins',sans-serif] text-sm md:text-[15px] font-medium
                  transition-all duration-200
                  ${canProceed()
                    ? 'bg-[#7865B8] text-white hover:bg-[#6554a8] hover:shadow-lg'
                    : 'bg-white/10 text-white/30 cursor-not-allowed'
                  }
                `}
              >
                Siguiente
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                disabled={!canProceed()}
                className={`
                  flex items-center gap-2 px-6 md:px-8 h-11 md:h-12 rounded-lg
                  font-['Poppins',sans-serif] text-sm md:text-[15px] font-medium
                  transition-all duration-200
                  ${canProceed()
                    ? 'bg-[#7865B8] text-white hover:bg-[#6554a8] hover:shadow-lg'
                    : 'bg-white/10 text-white/30 cursor-not-allowed'
                  }
                `}
              >
                Generar Brief
                <CheckCircle2 className="w-4 h-4" />
              </button>
            )}
    </div>
  );

  if (embedded) {
    return (
      <div className="flex h-full min-h-0 flex-col">
        {progressBlock}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 md:px-6">
          {stepContent}
        </div>
        {navBlock}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#121212] flex items-center justify-center p-4 md:p-8">
      <div className="max-w-3xl w-full">
        {progressBlock}
        {stepContent}
      </div>
    </div>
  );
}

