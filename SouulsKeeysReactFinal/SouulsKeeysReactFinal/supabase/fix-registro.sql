-- Ejecutar en Supabase si el registro de usuarios falla
-- (falta columna es_admin, política INSERT en perfiles, o trigger desactualizado)

ALTER TABLE perfiles ADD COLUMN IF NOT EXISTS es_admin BOOLEAN NOT NULL DEFAULT FALSE;

DROP POLICY IF EXISTS "perfil_insertar_propio" ON perfiles;
CREATE POLICY "perfil_insertar_propio" ON perfiles
  FOR INSERT WITH CHECK (auth.uid() = id);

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
