-- SouulsKeys — esquema en español (Supabase / PostgreSQL)
-- Ejecutar en: Panel Supabase → Editor SQL → Nueva consulta
--
-- Claves primarias: UUID (gen_random_uuid()), NO autoincrementales (SERIAL).
-- Ventajas: ids no predecibles, mejor para APIs y varios entornos (dev/prod).

-- Perfiles (vinculados a auth.users; el id viene de Supabase Auth)
CREATE TABLE IF NOT EXISTS perfiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre_visible TEXT NOT NULL DEFAULT 'Usuario',
  correo TEXT,
  es_admin BOOLEAN NOT NULL DEFAULT FALSE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Catálogo de productos
CREATE TABLE IF NOT EXISTS productos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  precio NUMERIC(10, 2) NOT NULL,
  categoria TEXT NOT NULL,
  material TEXT NOT NULL,
  descripcion TEXT NOT NULL,
  tamano TEXT NOT NULL,
  popular BOOLEAN NOT NULL DEFAULT FALSE,
  es_nuevo BOOLEAN NOT NULL DEFAULT FALSE,
  url_imagen TEXT NOT NULL,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_productos_categoria ON productos(categoria);

-- Galería de inspiración
CREATE TABLE IF NOT EXISTS galeria (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo TEXT NOT NULL,
  url_imagen TEXT NOT NULL,
  me_gusta INT NOT NULL DEFAULT 0,
  orden INT NOT NULL DEFAULT 0,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Etiquetas de puntos de retiro favoritos (Servientrega)
CREATE TABLE IF NOT EXISTS direcciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_usuario UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre TEXT NOT NULL,
  direccion_completa TEXT NOT NULL,
  es_principal BOOLEAN NOT NULL DEFAULT FALSE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_direcciones_usuario ON direcciones(id_usuario);

-- Pedidos
CREATE TABLE IF NOT EXISTS pedidos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_usuario UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  estado TEXT NOT NULL DEFAULT 'procesando'
    CHECK (estado IN ('pendiente', 'procesando', 'enviado', 'entregado')),
  total NUMERIC(10, 2) NOT NULL,
  punto_retiro TEXT NOT NULL,
  direccion_entrega TEXT,
  codigo_seguimiento TEXT,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pedidos_usuario ON pedidos(id_usuario);

-- Líneas de cada pedido
CREATE TABLE IF NOT EXISTS detalle_pedido (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_pedido UUID NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  nombre_producto TEXT NOT NULL,
  precio NUMERIC(10, 2) NOT NULL,
  cantidad INT NOT NULL DEFAULT 1,
  material TEXT,
  tamano TEXT,
  texto_personalizado TEXT,
  url_imagen TEXT
);

-- Diseños guardados por el usuario
CREATE TABLE IF NOT EXISTS creaciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_usuario UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('pin', 'llavero', 'acrilico')),
  material TEXT NOT NULL,
  tamano TEXT NOT NULL,
  texto_personalizado TEXT,
  url_imagen TEXT,
  precio NUMERIC(10, 2) NOT NULL DEFAULT 0,
  favorito BOOLEAN NOT NULL DEFAULT FALSE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_creaciones_usuario ON creaciones(id_usuario);

-- Crear perfil al registrarse
CREATE OR REPLACE FUNCTION public.crear_perfil_nuevo_usuario()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.perfiles (id, nombre_visible, correo, es_admin)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'nombre_visible', split_part(NEW.email, '@', 1)),
    NEW.email,
    false
  )
  ON CONFLICT (id) DO UPDATE SET
    correo = EXCLUDED.correo,
    actualizado_en = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS al_crear_usuario_perfil ON auth.users;
CREATE TRIGGER al_crear_usuario_perfil
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.crear_perfil_nuevo_usuario();

-- Seguridad a nivel de fila (RLS)
ALTER TABLE perfiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE productos ENABLE ROW LEVEL SECURITY;
ALTER TABLE galeria ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE detalle_pedido ENABLE ROW LEVEL SECURITY;
ALTER TABLE creaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE direcciones ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "lectura_publica_productos" ON productos;
CREATE POLICY "lectura_publica_productos" ON productos FOR SELECT USING (true);

DROP POLICY IF EXISTS "lectura_publica_galeria" ON galeria;
CREATE POLICY "lectura_publica_galeria" ON galeria FOR SELECT USING (true);

DROP POLICY IF EXISTS "perfil_leer_propio" ON perfiles;
CREATE POLICY "perfil_leer_propio" ON perfiles FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "perfil_insertar_propio" ON perfiles;
CREATE POLICY "perfil_insertar_propio" ON perfiles
  FOR INSERT WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "perfil_actualizar_propio" ON perfiles;
CREATE POLICY "perfil_actualizar_propio" ON perfiles FOR UPDATE USING (auth.uid() = id);

DROP POLICY IF EXISTS "pedidos_leer_propios" ON pedidos;
CREATE POLICY "pedidos_leer_propios" ON pedidos FOR SELECT USING (auth.uid() = id_usuario);

DROP POLICY IF EXISTS "pedidos_insertar_propios" ON pedidos;
CREATE POLICY "pedidos_insertar_propios" ON pedidos FOR INSERT WITH CHECK (auth.uid() = id_usuario);

DROP POLICY IF EXISTS "detalle_leer_propios" ON detalle_pedido;
CREATE POLICY "detalle_leer_propios" ON detalle_pedido FOR SELECT
  USING (EXISTS (SELECT 1 FROM pedidos p WHERE p.id = id_pedido AND p.id_usuario = auth.uid()));

DROP POLICY IF EXISTS "detalle_insertar_propios" ON detalle_pedido;
CREATE POLICY "detalle_insertar_propios" ON detalle_pedido FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM pedidos p WHERE p.id = id_pedido AND p.id_usuario = auth.uid()));

DROP POLICY IF EXISTS "creaciones_gestion_propia" ON creaciones;
CREATE POLICY "creaciones_gestion_propia" ON creaciones
  FOR ALL USING (auth.uid() = id_usuario) WITH CHECK (auth.uid() = id_usuario);

DROP POLICY IF EXISTS "direcciones_gestion_propia" ON direcciones;
CREATE POLICY "direcciones_gestion_propia" ON direcciones
  FOR ALL USING (auth.uid() = id_usuario) WITH CHECK (auth.uid() = id_usuario);

-- Me gusta en galería — ver galeria-likes.sql

-- Logo / config global — ver configuracion-sitio.sql (después de admin.sql)

-- Almacenamiento: bucket "subidas" (público) — ver storage.sql

-- Favoritos / Wishlist — ver favoritos.sql
