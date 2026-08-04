import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react';

export default function ModalNotificacion({
  isOpen,
  type,
  title,
  message,
  onClose,
  autoClose = true,
  duration = 2500
}) {
  if (!isOpen) return null;

  // Auto close después de duration
  if (autoClose) {
    setTimeout(() => {
      onClose();
    }, duration);
  }

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-12 h-12 text-[#7865B8]" />;
      case 'error':
        return <XCircle className="w-12 h-12 text-red-400" />;
      case 'warning':
        return <AlertCircle className="w-12 h-12 text-yellow-400" />;
    }
  };

  const getBgColor = () => {
    switch (type) {
      case 'success':
        return 'bg-[#7865B8]/20';
      case 'error':
        return 'bg-red-500/20';
      case 'warning':
        return 'bg-yellow-500/20';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-[200] flex items-center justify-center p-4">
      <div className="bg-[#2a2a2e] rounded-2xl max-w-md w-full relative p-8">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all group"
        >
          <X className="w-5 h-5 text-white group-hover:rotate-90 transition-transform" />
        </button>

        {/* Icon */}
        <div className={`w-20 h-20 ${getBgColor()} rounded-full flex items-center justify-center mx-auto mb-6`}>
          {getIcon()}
        </div>

        {/* Title */}
        <h2 className="font-['Poppins',sans-serif] text-white text-[28px] font-bold text-center mb-4">
          {title}
        </h2>

        {/* Message */}
        <p className="font-['Poppins',sans-serif] text-white/70 text-[16px] text-center leading-relaxed">
          {message}
        </p>
      </div>
    </div>
  );
}
