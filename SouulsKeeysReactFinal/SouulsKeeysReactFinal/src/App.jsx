import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { PAGE_PATHS } from '@/rutas';
import EncabezadoSitio from '@/components/EncabezadoSitio';
import PieDePagina from '@/components/PieDePagina';
import NavegacionMovil from '@/components/NavegacionMovil';
import PaginaInicio from '@/pages/PaginaInicio';
import PaginaPersonalizacion from '@/pages/PaginaPersonalizacion';
import PaginaCatalogo from '@/pages/PaginaCatalogo';
import PaginaCarrito from '@/pages/PaginaCarrito';
import PaginaPerfil from '@/pages/PaginaPerfil';
import PaginaPago from '@/pages/PaginaPago';
import PaginaSeguimiento from '@/pages/PaginaSeguimiento';
import PaginaMisCreaciones from '@/pages/PaginaMisCreaciones';
import PaginaGaleria from '@/pages/PaginaGaleria';
import PaginaAdmin from '@/pages/PaginaAdmin';

/** Obtiene la AppPage activa a partir del pathname actual. */
function useActivePage() {
  const { pathname } = useLocation();
  for (const [page, path] of Object.entries(PAGE_PATHS)) {
    if (path === pathname) return page;
  }
  return 'home';
}

function headerSubtitle(page) {
  switch (page) {
    case 'customization': return 'MARCA TU MOMENTO';
    case 'gallery': return 'GALERÍA DE INSPIRACIÓN';
    case 'checkout': return 'REALIZA TU PAGO';
    case 'tracking': return 'SEGUIMIENTO DE PEDIDO';
    case 'profile': return 'MI PERFIL';
    case 'creations': return 'MIS CREACIONES';
    case 'admin': return 'ADMINISTRACIÓN';
    default: return undefined;
  }
}

export default function App() {
  const active = useActivePage();
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[#121212] font-['Poppins',sans-serif] text-white">
      <a href="#contenido-principal" className="sr-only">
        Saltar al contenido principal
      </a>
      <EncabezadoSitio active={active} subtitle={headerSubtitle(active)} />
      <main id="contenido-principal" className="flex-1 pb-20 lg:pb-0" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<PaginaInicio />} />
          <Route path="/catalogo" element={<PaginaCatalogo />} />
          <Route path="/personalizar" element={<PaginaPersonalizacion />} />
          <Route path="/carrito" element={<PaginaCarrito onNavigateToCheckout={() => navigate('/checkout')} onNavigateToCatalog={() => navigate('/catalogo')} />} />
          <Route path="/perfil" element={<PaginaPerfil onNavigateToTracking={() => navigate('/seguimiento')} onNavigateToCreations={() => navigate('/mis-creaciones')} />} />
          <Route path="/checkout" element={<PaginaPago onNavigateToHome={() => navigate('/')} onNavigateToTracking={() => navigate('/seguimiento')} />} />
          <Route path="/seguimiento" element={<PaginaSeguimiento onNavigateToHome={() => navigate('/')} />} />
          <Route path="/mis-creaciones" element={<PaginaMisCreaciones onNavigateToCustomization={() => navigate('/personalizar')} />} />
          <Route path="/galeria" element={<PaginaGaleria onNavigateToHome={() => navigate('/')} />} />
          <Route path="/admin" element={<PaginaAdmin />} />
        </Routes>
      </main>
      <PieDePagina />
      <NavegacionMovil active={active} />
    </div>
  );
}
