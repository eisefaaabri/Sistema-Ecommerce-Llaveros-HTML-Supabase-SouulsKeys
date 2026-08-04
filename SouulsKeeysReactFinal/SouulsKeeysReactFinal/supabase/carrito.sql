-- SouulsKeys — Carrito persistente por usuario
-- Ejecutar en: Panel Supabase → Editor SQL → Nueva consulta
--
-- El carrito se guarda en la base de datos cuando el usuario tiene sesión activa.
-- Cuando es invitado se usa localStorage (lado cliente).

CREATE TABLE IF NOT EXISTS carrito (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_usuario UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre TEXT NOT NULL,
  precio NUMERIC(10, 2) NOT NULL,
  cantidad INT NOT NULL DEFAULT 1,
  material TEXT NOT NULL DEFAULT '',
  tamano TEXT NOT NULL DEFAULT '',
  texto_personalizado TEXT,
  url_imagen TEXT,
  id_producto TEXT,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_carrito_usuario ON carrito(id_usuario);

-- Seguridad a nivel de fila
ALTER TABLE carrito ENABLE ROW LEVEL SECURITY;

-- Cada usuario solo puede ver y modificar su propio carrito
DROP POLICY IF EXISTS "carrito_gestion_propia" ON carrito;
CREATE POLICY "carrito_gestion_propia" ON carrito
  FOR ALL USING (auth.uid() = id_usuario)
  WITH CHECK (auth.uid() = id_usuario);
