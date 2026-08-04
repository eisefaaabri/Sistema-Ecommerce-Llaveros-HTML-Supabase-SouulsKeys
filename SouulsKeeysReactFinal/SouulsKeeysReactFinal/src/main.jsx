import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import ToastStack from '@/components/ToastStack';
import NotificacionesListener from '@/components/NotificacionesListener';
import App from './App';
import './styles/index.css';

const root = document.getElementById('root');
if (!root) {
  throw new Error('No se encontró el elemento #root');
}

createRoot(root).render(
  <BrowserRouter>
    <AuthProvider>
      <ToastProvider>
        <App />
        <NotificacionesListener />
        <ToastStack />
      </ToastProvider>
    </AuthProvider>
  </BrowserRouter>,
);
