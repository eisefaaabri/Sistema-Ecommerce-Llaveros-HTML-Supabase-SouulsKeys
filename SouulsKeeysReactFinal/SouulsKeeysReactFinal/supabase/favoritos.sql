-- Tabla para almacenar los productos favoritos de los usuarios (Wishlist)
CREATE TABLE IF NOT EXISTS favoritos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_usuario UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  id_producto UUID NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(id_usuario, id_producto)
);

-- Índices para mejorar rendimiento de búsquedas
CREATE INDEX IF NOT EXISTS idx_favoritos_usuario ON favoritos(id_usuario);
CREATE INDEX IF NOT EXISTS idx_favoritos_producto ON favoritos(id_producto);

-- Habilitar Seguridad a Nivel de Fila (RLS)
ALTER TABLE favoritos ENABLE ROW LEVEL SECURITY;

-- Políticas de Seguridad (RLS)

-- Los usuarios solo pueden ver sus propios favoritos
CREATE POLICY "Usuarios pueden ver sus propios favoritos"
  ON favoritos FOR SELECT
  USING (auth.uid() = id_usuario);

-- Los usuarios solo pueden insertar sus propios favoritos
CREATE POLICY "Usuarios pueden insertar sus propios favoritos"
  ON favoritos FOR INSERT
  WITH CHECK (auth.uid() = id_usuario);

-- Los usuarios solo pueden eliminar sus propios favoritos
CREATE POLICY "Usuarios pueden eliminar sus propios favoritos"
  ON favoritos FOR DELETE
  USING (auth.uid() = id_usuario);
