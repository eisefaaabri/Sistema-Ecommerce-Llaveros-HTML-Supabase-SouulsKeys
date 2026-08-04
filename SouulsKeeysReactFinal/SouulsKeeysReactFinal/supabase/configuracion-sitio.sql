-- Configuración global del sitio (logo, etc.) — visible en todos los dispositivos.
-- Ejecutar después de schema.sql y admin.sql

CREATE TABLE IF NOT EXISTS configuracion_sitio (
  clave TEXT PRIMARY KEY,
  valor TEXT NOT NULL DEFAULT '',
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO configuracion_sitio (clave, valor)
VALUES 
  ('logo_url', ''),
  ('img_inicio_hero', ''),
  ('img_cat_pin', ''),
  ('img_cat_llavero', ''),
  ('img_cat_acrilico', ''),
  ('img_cat_explorar', ''),
  ('img_popular1', ''),
  ('img_popular2', ''),
  ('img_popular3', ''),
  ('img_popular4', ''),
  ('img_galeria_banner', '')
ON CONFLICT (clave) DO NOTHING;

ALTER TABLE configuracion_sitio ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "config_sitio_lectura_publica" ON configuracion_sitio;
CREATE POLICY "config_sitio_lectura_publica" ON configuracion_sitio
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "config_sitio_escritura_admin" ON configuracion_sitio;
CREATE POLICY "config_sitio_escritura_admin" ON configuracion_sitio
  FOR ALL USING (public.es_administrador())
  WITH CHECK (public.es_administrador());
