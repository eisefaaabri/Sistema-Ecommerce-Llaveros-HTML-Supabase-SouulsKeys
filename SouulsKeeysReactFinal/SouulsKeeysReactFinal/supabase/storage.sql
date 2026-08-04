-- Bucket «subidas» (público). Ejecutar en Supabase → SQL Editor.
-- Requiere admin.sql si usas políticas con es_administrador().

INSERT INTO storage.buckets (id, name, public)
VALUES ('subidas', 'subidas', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Carpeta raíz del objeto (primer segmento de la ruta)
-- Ejemplos: sitio/logo.png → sitio | productos/uuid.jpg → productos

DROP POLICY IF EXISTS "subidas_lectura_publica" ON storage.objects;
DROP POLICY IF EXISTS "subidas_subir_autenticado" ON storage.objects;
DROP POLICY IF EXISTS "subidas_actualizar_autenticado" ON storage.objects;
DROP POLICY IF EXISTS "subidas_select_authenticated" ON storage.objects;
DROP POLICY IF EXISTS "subidas_insert_authenticated" ON storage.objects;
DROP POLICY IF EXISTS "subidas_update_authenticated" ON storage.objects;
DROP POLICY IF EXISTS "subidas_delete_authenticated" ON storage.objects;
DROP POLICY IF EXISTS "subidas_insert_admin" ON storage.objects;
DROP POLICY IF EXISTS "subidas_select_admin" ON storage.objects;

-- SELECT: necesario para upsert/reemplazo (logo, imágenes de producto)
CREATE POLICY "subidas_select_authenticated" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'subidas'
    AND (
      split_part(name, '/', 1) IN ('productos', 'sitio', 'galeria')
      OR (
        split_part(name, '/', 1) IN ('personalizaciones', 'creaciones')
        AND split_part(name, '/', 2) = auth.uid()::text
      )
    )
  );

-- INSERT: carpetas de admin (cualquier usuario autenticado; el panel admin ya restringe acceso)
CREATE POLICY "subidas_insert_authenticated" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'subidas'
    AND (
      split_part(name, '/', 1) IN ('productos', 'sitio', 'galeria', 'personalizaciones', 'creaciones')
    )
    AND (
      split_part(name, '/', 1) IN ('productos', 'sitio', 'galeria')
      OR (
        split_part(name, '/', 1) IN ('personalizaciones', 'creaciones')
        AND split_part(name, '/', 2) = auth.uid()::text
      )
    )
  );

-- UPDATE: reemplazar archivos existentes
CREATE POLICY "subidas_update_authenticated" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'subidas'
    AND (
      split_part(name, '/', 1) IN ('productos', 'sitio', 'galeria')
      OR (
        split_part(name, '/', 1) IN ('personalizaciones', 'creaciones')
        AND split_part(name, '/', 2) = auth.uid()::text
      )
    )
  )
  WITH CHECK (
    bucket_id = 'subidas'
    AND (
      split_part(name, '/', 1) IN ('productos', 'sitio', 'galeria')
      OR (
        split_part(name, '/', 1) IN ('personalizaciones', 'creaciones')
        AND split_part(name, '/', 2) = auth.uid()::text
      )
    )
  );

-- DELETE: borrar antes de reemplazar
CREATE POLICY "subidas_delete_authenticated" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'subidas'
    AND (
      split_part(name, '/', 1) IN ('productos', 'sitio', 'galeria')
      OR (
        split_part(name, '/', 1) IN ('personalizaciones', 'creaciones')
        AND split_part(name, '/', 2) = auth.uid()::text
      )
    )
  );
