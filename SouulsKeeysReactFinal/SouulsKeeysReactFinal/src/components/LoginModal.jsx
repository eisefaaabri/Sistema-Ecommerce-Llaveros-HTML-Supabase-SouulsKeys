import { useState, useEffect } from 'react';
import { X, Mail, Lock, UserIcon, Eye, EyeOff } from 'lucide-react';
import ModalNotificacion from '@/components/ModalNotificacion';
import { useAuth } from '@/context/AuthContext';

export default function LoginModal({
  isOpen,
  onClose,
  onLoginSuccess,
  initialMode = 'login',
}) {
  const { signIn, signUp, resetPassword, configured } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [mode, setMode] = useState('login');

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
    }
  }, [isOpen, initialMode]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notification, setNotification] = useState({
    type: 'success',
    title: '',
    message: ''
  });

  // Estados de error
  const [errors, setErrors] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (mode === 'login') {
      const newErrors = {
        name: '',
        email: !email ? 'Ingresa tu correo electrónico' : '',
        password: !password ? 'Ingresa tu contraseña' : '',
        confirmPassword: ''
      };
      setErrors(newErrors);

      if (!email || !password) {
        return;
      }
      setSubmitting(true);
      const { error } = await signIn(email, password);
      setSubmitting(false);
      if (error) {
        setNotification({ type: 'error', title: 'Error al iniciar sesión', message: error });
        setShowNotification(true);
        return;
      }
      onLoginSuccess();
    } else if (mode === 'register') {
      let passwordError = '';
      if (!password) {
        passwordError = 'Ingresa una contraseña';
      } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+=[\]{};':"\\|,.<>/?-]).{8,}$/.test(password)) {
        passwordError = 'Debe tener min. 8 caracteres, mayúscula, número y un carácter especial';
      }

      const newErrors = {
        name: !name ? 'Ingresa tu nombre completo' : '',
        email: !email ? 'Ingresa tu correo electrónico' : '',
        password: passwordError,
        confirmPassword: !confirmPassword ? 'Confirma tu contraseña' : confirmPassword !== password ? 'Las contraseñas no coinciden' : ''
      };
      setErrors(newErrors);

      if (!email || !password || !confirmPassword || !name || newErrors.confirmPassword || newErrors.password) {
        return;
      }
      setSubmitting(true);
      const result = await signUp(email.trim(), password, name.trim());
      setSubmitting(false);
      if (result.error) {
        setNotification({ type: 'error', title: 'Error al registrarse', message: result.error });
        setShowNotification(true);
        return;
      }
      if (result.sessionCreated) {
        setNotification({
          type: 'success',
          title: '¡Cuenta creada!',
          message: 'Ya puedes usar SouulsKeys con tu nueva cuenta.',
        });
        setShowNotification(true);
        onLoginSuccess();
        return;
      }
      if (result.needsEmailConfirmation || configured) {
        setNotification({
          type: 'success',
          title: 'Cuenta creada',
          message:
            'Revisa tu correo y pulsa el enlace de confirmación. Después podrás iniciar sesión.',
        });
        setShowNotification(true);
        setMode('login');
        return;
      }
      onLoginSuccess();
    } else if (mode === 'forgot') {
      const newErrors = {
        name: '',
        email: !email ? 'Ingresa tu correo electrónico' : '',
        password: '',
        confirmPassword: ''
      };
      setErrors(newErrors);

      if (!email) {
        return;
      }
      setSubmitting(true);
      const { error } = await resetPassword(email);
      setSubmitting(false);
      if (error) {
        setNotification({ type: 'error', title: 'No se pudo enviar', message: error });
        setShowNotification(true);
        return;
      }
      setNotification({
        type: 'success',
        title: 'Revisa tu correo',
        message: 'Te enviamos un enlace para restablecer tu contraseña. Revisa tu bandeja de entrada.',
      });
      setShowNotification(true);
      setTimeout(() => {
        setMode('login');
        setEmail('');
      }, 2500);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-[200] flex items-center justify-center p-4">
      <div className="bg-[#2a2a2e] rounded-2xl max-w-md w-full relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all group"
        >
          <X className="w-5 h-5 text-white group-hover:rotate-90 transition-transform" />
        </button>

        {/* Content */}
        <div className="p-8">
          {/* Logo/Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-[#7865B8] rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="font-['Poppins',sans-serif] text-white text-[24px] font-bold">P</span>
            </div>
            <h2 className="font-['Poppins',sans-serif] text-white text-[28px] font-bold mb-2">
              {mode === 'login' && 'Inicia Sesión'}
              {mode === 'register' && 'Crea tu Cuenta'}
              {mode === 'forgot' && 'Recuperar Contraseña'}
            </h2>
            <p className="font-['Poppins',sans-serif] text-white/60 text-[14px]">
              {mode === 'login' && 'Accede a tu cuenta para continuar'}
              {mode === 'register' && 'Únete para guardar tus diseños'}
              {mode === 'forgot' && 'Te enviaremos un enlace de recuperación'}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name Field - Only for Register */}
            {mode === 'register' && (
              <div>
                <label className="font-['Poppins',sans-serif] text-white text-[14px] mb-2 block">
                  Nombre completo
                </label>
                <div className="relative">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setErrors({ ...errors, name: '' });
                    }}
                    placeholder="Tu nombre completo"
                    className={`w-full bg-[#121212] border-2 ${errors.name ? 'border-red-500' : 'border-white/20'} focus:border-[#7865B8] text-white font-['Poppins',sans-serif] pl-12 pr-4 py-3 rounded-lg focus:outline-none transition-all`}
                  />
                </div>
                {errors.name && (
                  <p className="font-['Poppins',sans-serif] text-red-500 text-[12px] mt-1 ml-1">
                    {errors.name}
                  </p>
                )}
              </div>
            )}

            {/* Email Field */}
            <div>
              <label className="font-['Poppins',sans-serif] text-white text-[14px] mb-2 block">
                Correo electrónico
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors({ ...errors, email: '' });
                  }}
                  placeholder="tu@email.com"
                  className={`w-full bg-[#121212] border-2 ${errors.email ? 'border-red-500' : 'border-white/20'} focus:border-[#7865B8] text-white font-['Poppins',sans-serif] pl-12 pr-4 py-3 rounded-lg focus:outline-none transition-all`}
                />
              </div>
              {errors.email && (
                <p className="font-['Poppins',sans-serif] text-red-500 text-[12px] mt-1 ml-1">
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password Field - Not for Forgot */}
            {mode !== 'forgot' && (
              <div>
                <label className="font-['Poppins',sans-serif] text-white text-[14px] mb-2 block">
                  Contraseña
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrors({ ...errors, password: '' });
                    }}
                    placeholder="••••••••"
                    className={`w-full bg-[#121212] border-2 ${errors.password ? 'border-red-500' : 'border-white/20'} focus:border-[#7865B8] text-white font-['Poppins',sans-serif] pl-12 pr-12 py-3 rounded-lg focus:outline-none transition-all`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="font-['Poppins',sans-serif] text-red-500 text-[12px] mt-1 ml-1">
                    {errors.password}
                  </p>
                )}
              </div>
            )}

            {/* Confirm Password - Only for Register */}
            {mode === 'register' && (
              <div>
                <label className="font-['Poppins',sans-serif] text-white text-[14px] mb-2 block">
                  Confirmar contraseña
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setErrors({ ...errors, confirmPassword: '' });
                    }}
                    placeholder="••••••••"
                    className={`w-full bg-[#121212] border-2 ${errors.confirmPassword ? 'border-red-500' : 'border-white/20'} focus:border-[#7865B8] text-white font-['Poppins',sans-serif] pl-12 pr-12 py-3 rounded-lg focus:outline-none transition-all`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="font-['Poppins',sans-serif] text-red-500 text-[12px] mt-1 ml-1">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
            )}

            {/* Forgot Password Link - Only for Login */}
            {mode === 'login' && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setMode('forgot')}
                  className="font-['Poppins',sans-serif] text-[#7865B8] text-[14px] hover:text-[#6554a8] transition-colors"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#7865B8] hover:bg-[#6554a8] text-white font-['Poppins',sans-serif] text-[16px] font-medium py-4 rounded-lg transition-all disabled:opacity-60"
            >
              {mode === 'login' && 'Iniciar Sesión'}
              {mode === 'register' && 'Crear Cuenta'}
              {mode === 'forgot' && 'Enviar Enlace'}
            </button>
          </form>

          {/* Divider */}
          {mode !== 'forgot' && (
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-[#2a2a2e] font-['Poppins',sans-serif] text-white/60 text-[14px]">
                  o
                </span>
              </div>
            </div>
          )}

          {/* Switch Mode */}
          <div className="text-center">
            {mode === 'login' && (
              <p className="font-['Poppins',sans-serif] text-white/60 text-[14px]">
                ¿No tienes cuenta?{' '}
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="text-[#7865B8] hover:text-[#6554a8] font-medium transition-colors"
                >
                  Regístrate
                </button>
              </p>
            )}
            {mode === 'register' && (
              <p className="font-['Poppins',sans-serif] text-white/60 text-[14px]">
                ¿Ya tienes cuenta?{' '}
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="text-[#7865B8] hover:text-[#6554a8] font-medium transition-colors"
                >
                  Inicia sesión
                </button>
              </p>
            )}
            {mode === 'forgot' && (
              <p className="font-['Poppins',sans-serif] text-white/60 text-[14px]">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="text-[#7865B8] hover:text-[#6554a8] font-medium transition-colors"
                >
                  ← Volver al inicio de sesión
                </button>
              </p>
            )}
          </div>

          {/* Terms & Privacy */}
          {mode === 'register' && (
            <p className="mt-6 font-['Poppins',sans-serif] text-white/40 text-[12px] text-center leading-relaxed">
              Al crear una cuenta, aceptas nuestros{' '}
              <a href="#" className="text-[#7865B8] hover:text-[#6554a8] transition-colors">
                Términos de Servicio
              </a>{' '}
              y{' '}
              <a href="#" className="text-[#7865B8] hover:text-[#6554a8] transition-colors">
                Política de Privacidad
              </a>
            </p>
          )}
        </div>
      </div>

      {/* Notification Modal */}
      <ModalNotificacion
        isOpen={showNotification}
        type={notification.type}
        title={notification.title}
        message={notification.message}
        onClose={() => setShowNotification(false)}
        autoClose={notification.type === 'success'}
      />
    </div>
  );
}
