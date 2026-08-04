<p align="center">
  <img src="https://img.shields.io/badge/React_18-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React"/>
  <img src="https://img.shields.io/badge/Vite_5-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite"/>
  <img src="https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase"/>
  <img src="https://img.shields.io/badge/TailwindCSS_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="TailwindCSS"/>
  <img src="https://img.shields.io/badge/Netlify-00C7B7?style=for-the-badge&logo=netlify&logoColor=white" alt="Netlify"/>
</p>

# 🔑 SouulsKeys — E-Commerce de Llaveros Personalizados

> **Proyecto Académico — PUCE**  
> Tienda online de llaveros artesanales y personalizados, construida con React + Vite y Supabase como backend (BaaS).

🌐 **Demo en vivo:** [https://souulskeys.netlify.app/](https://souulskeys.netlify.app/)

---

## 📋 Descripción

SouulsKeys es una plataforma e-commerce completa para la venta de llaveros personalizados. Los usuarios pueden explorar un catálogo, personalizar productos, agregar al carrito, realizar compras y dar seguimiento a sus pedidos. Incluye panel de administración y sistema de autenticación.

---

## ✨ Funcionalidades

- **Catálogo de Productos:** Exploración de llaveros con filtros y categorías.
- **Personalización:** Herramienta para que el usuario personalice su llavero (Mis Creaciones).
- **Carrito de Compras:** Gestión completa del carrito con cantidades y totales.
- **Proceso de Pago:** Flujo de checkout con datos de envío y confirmación.
- **Seguimiento de Pedidos:** Los usuarios pueden rastrear el estado de sus pedidos.
- **Perfil de Usuario:** Gestión de cuenta, direcciones y datos personales.
- **Panel de Administración:** CRUD de productos, gestión de pedidos y usuarios.
- **Galería:** Showcase visual de productos y creaciones.
- **Notificaciones:** Sistema de notificaciones con Sonner (toast notifications).

---

## 🏗️ Estructura del Proyecto

```
src/
├── components/     → Componentes reutilizables de UI
├── context/        → Context API para estado global
├── pages/          → Páginas principales de la aplicación
│   ├── PaginaInicio.jsx
│   ├── PaginaCatalogo.jsx
│   ├── PaginaCarrito.jsx
│   ├── PaginaPago.jsx
│   ├── PaginaPerfil.jsx
│   ├── PaginaPersonalizacion.jsx
│   ├── PaginaMisCreaciones.jsx
│   ├── PaginaSeguimiento.jsx
│   ├── PaginaGaleria.jsx
│   └── PaginaAdmin.jsx
├── servicios/      → Servicios de conexión a Supabase
├── lib/            → Utilidades y helpers
├── styles/         → Estilos CSS / Tailwind
├── utils/          → Funciones utilitarias
└── rutas.js        → Configuración de rutas (React Router)
```

---

## 🛠️ Stack Tecnológico

| Componente | Tecnología |
|-----------|-----------|
| Frontend | React 18 + Vite 5 |
| Estilos | TailwindCSS 4 + Radix UI + MUI |
| Backend (BaaS) | Supabase (Auth + Database + Storage) |
| Routing | React Router v7 |
| Animaciones | Motion (Framer Motion) |
| Emails | EmailJS |
| PDF | jsPDF + html2canvas |
| Deploy | Netlify |

---

## ⚙️ Configuración Local

1. Clonar el repositorio y navegar a la carpeta del proyecto:
   ```bash
   cd SouulsKeeysReactFinal/SouulsKeeysReactFinal
   ```

2. Instalar dependencias:
   ```bash
   npm install
   ```

3. Configurar las variables de entorno. Crear un archivo `.env` basado en `.env.example`:
   ```env
   VITE_SUPABASE_URL=tu_url_de_supabase
   VITE_SUPABASE_ANON_KEY=tu_anon_key
   ```

4. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```

---

## 📄 Documentación

| Documento | Descripción |
|-----------|-------------|
| [`SouulsKeys_Informe_Tecnico_Final.pdf`](./SouulsKeys_Informe_Tecnico_Final.pdf) | Informe técnico completo del proyecto |
| [`SouulsKeys_Diseño_IHC.pdf`](./SouulsKeys_Diseño_IHC.pdf) | Diseño de Interacción Humano-Computador |
| [`SouulsKeys_Levantamiento_Requerimientos.pdf`](./SouulsKeys_Levantamiento_Requerimientos.pdf) | Documento de requerimientos |
| [`SouulsKeys_Optimizacion_IHC.pdf`](./SouulsKeys_Optimizacion_IHC.pdf) | Optimización de la interfaz |
| [`SouulsKeys_Presentacion_Prototipo_AF.pdf`](./SouulsKeys_Presentacion_Prototipo_AF.pdf) | Presentación del prototipo de alta fidelidad |
