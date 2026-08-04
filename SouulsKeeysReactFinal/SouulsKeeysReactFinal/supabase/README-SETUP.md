# SouulsKeys — Base de datos Supabase (desde cero)

Proyecto nuevo en [supabase.com](https://supabase.com) → **New project** → espera a que esté listo.

Luego en **SQL Editor** ejecuta **cada archivo en este orden** (copiar/pegar todo el archivo → **Run**).

| Orden | Archivo | Qué hace |
|------|---------|----------|
| **0** *(opcional)* | `00-reset-desde-cero.sql` | Solo si **ya** tenías tablas y quieres borrarlas antes de recrear |
| **1** | `schema.sql` | Tablas, trigger de registro, RLS básico |
| **2** | `admin.sql` | Panel admin (productos, galería, pedidos) |
| **3** | `galeria-likes.sql` | Me gusta reales en galería |
| **4** | `storage.sql` | Bucket `subidas` + políticas de subida |
| **5** | `configuracion-sitio.sql` | Logo y ajustes globales (todos los dispositivos) |
| **6** | `seed.sql` | Productos y galería de ejemplo *(opcional)* |

### No hace falta en instalación nueva

| Archivo | Motivo |
|---------|--------|
| `migracion-v2.sql` | Ya está incluido en `schema.sql` (`direcciones`, `direccion_entrega`) |
| `fix-registro.sql` | Ya está incluido en `schema.sql` (trigger + `es_admin`) |
| `storage-fix.sql` | Solo un recordatorio; usa `storage.sql` |

---

## Después del SQL

### 1. Variables en la app (`.env` en la raíz del proyecto)

```env
VITE_SUPABASE_URL=https://TU_PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=tu_anon_key
```

En Supabase: **Project Settings → API** → Project URL y `anon` `public` key.

### 2. Auth (registro / login)

**Authentication → Providers → Email** → activado.

Si quieres probar sin confirmar correo: **Authentication → Providers → Email** → desactiva *Confirm email* (solo desarrollo).

### 3. Tu usuario administrador

1. Regístrate en la web con tu correo.
2. En SQL Editor:

```sql
UPDATE perfiles SET es_admin = true WHERE correo = 'tu@correo.com';
```

### 4. Storage (bucket `subidas`)

`storage.sql` crea el bucket **público** `subidas`. Carpetas que usa la app:

- `productos/` — admin catálogo  
- `sitio/` — logo e imágenes del sitio  
- `galeria/` — admin galería  
- `personalizaciones/{userId}/` — diseños del usuario  
- `creaciones/{userId}/` — mis creaciones  

### 5. Verificar

- Catálogo con productos (si corriste `seed.sql`).  
- Registro → perfil con nombre.  
- Checkout → pedido → seguimiento.  
- Admin con tu correo `es_admin = true`.

---

## Resumen de tablas

| Tabla | Uso |
|-------|-----|
| `perfiles` | Usuario (enlazado a `auth.users`) |
| `productos` | Catálogo |
| `galeria` | Inspiración |
| `galeria_me_gusta` | Likes por usuario/visitante |
| `direcciones` | Etiquetas de agencias Servientrega guardadas |
| `pedidos` | Pedidos (`punto_retiro`, `codigo_seguimiento`, `estado`) |
| `detalle_pedido` | Líneas del pedido |
| `creaciones` | Mis creaciones |

**Agencias de retiro en la app:** Servientrega Amazonas, Servientrega CCI (no se guardan en BD aparte; van en `pedidos.punto_retiro` y `direcciones.direccion_completa`).
