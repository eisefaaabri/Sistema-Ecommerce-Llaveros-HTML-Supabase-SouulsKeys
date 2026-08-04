-- Administración SouulsKeys: ejecutar después de schema.sql
-- Marca un usuario como admin: UPDATE perfiles SET es_admin = true WHERE correo = 'tu@correo.com';

ALTER TABLE perfiles ADD COLUMN IF NOT EXISTS es_admin BOOLEAN NOT NULL DEFAULT FALSE;

CREATE OR REPLACE FUNCTION public.es_administrador()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT es_admin FROM perfiles WHERE id = auth.uid()),
    false
  );
$$;

DROP POLICY IF EXISTS "admin_gestion_productos" ON productos;
CREATE POLICY "admin_gestion_productos" ON productos
  FOR ALL USING (public.es_administrador()) WITH CHECK (public.es_administrador());

DROP POLICY IF EXISTS "admin_gestion_galeria" ON galeria;
CREATE POLICY "admin_gestion_galeria" ON galeria
  FOR ALL USING (public.es_administrador()) WITH CHECK (public.es_administrador());

DROP POLICY IF EXISTS "admin_leer_pedidos" ON pedidos;
CREATE POLICY "admin_leer_pedidos" ON pedidos
  FOR SELECT USING (public.es_administrador());

DROP POLICY IF EXISTS "admin_actualizar_pedidos" ON pedidos;
CREATE POLICY "admin_actualizar_pedidos" ON pedidos
  FOR UPDATE USING (public.es_administrador());

DROP POLICY IF EXISTS "admin_leer_detalle" ON detalle_pedido;
CREATE POLICY "admin_leer_detalle" ON detalle_pedido
  FOR SELECT USING (public.es_administrador());

DROP POLICY IF EXISTS "admin_leer_perfiles" ON perfiles;
CREATE POLICY "admin_leer_perfiles" ON perfiles
  FOR SELECT USING (public.es_administrador());
