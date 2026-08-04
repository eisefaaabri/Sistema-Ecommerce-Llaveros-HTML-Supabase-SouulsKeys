import { AlertCircle, X } from 'lucide-react';

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  onConfirm,
  onCancel
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 z-[200] flex items-center justify-center p-4">
      <div className="bg-[#2a2a2e] rounded-2xl max-w-md w-full relative p-8">
        {/* Close Button */}
        <button
          onClick={onCancel}
          className="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all group"
        >
          <X className="w-5 h-5 text-white group-hover:rotate-90 transition-transform" />
        </button>

        {/* Icon */}
        <div className="w-16 h-16 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="w-8 h-8 text-yellow-400" />
        </div>

        {/* Title */}
        <h2 className="font-['Poppins',sans-serif] text-white text-[24px] font-bold text-center mb-4">
          {title}
        </h2>

        {/* Message */}
        <p className="font-['Poppins',sans-serif] text-white/70 text-[16px] text-center mb-8 leading-relaxed">
          {message}
        </p>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 bg-transparent border-2 border-white/20 hover:border-white/40 text-white font-['Poppins',sans-serif] text-[16px] py-3 rounded-lg transition-all"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white font-['Poppins',sans-serif] text-[16px] py-3 rounded-lg transition-all"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
