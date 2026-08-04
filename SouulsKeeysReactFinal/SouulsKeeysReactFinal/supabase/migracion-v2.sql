-- SouulsKeys v2 — ejecutar en proyecto EXISTENTE (no borra datos)
-- Añade direcciones del cliente y dirección en pedidos.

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

ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS direccion_entrega TEXT;

ALTER TABLE direcciones ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "direcciones_gestion_propia" ON direcciones;
CREATE POLICY "direcciones_gestion_propia" ON direcciones
  FOR ALL USING (auth.uid() = id_usuario) WITH CHECK (auth.uid() = id_usuario);
