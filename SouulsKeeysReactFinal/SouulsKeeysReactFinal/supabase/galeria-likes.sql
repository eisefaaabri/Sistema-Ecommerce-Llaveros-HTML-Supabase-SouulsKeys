-- Me gusta reales en galería (un like por usuario o por visitante anónimo)
-- Ejecutar en Supabase → SQL Editor (después de schema.sql)

CREATE TABLE IF NOT EXISTS galeria_me_gusta (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_galeria UUID NOT NULL REFERENCES galeria(id) ON DELETE CASCADE,
  id_usuario UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  id_visitante TEXT,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT galeria_like_actor CHECK (
    (id_usuario IS NOT NULL AND id_visitante IS NULL)
    OR (id_usuario IS NULL AND id_visitante IS NOT NULL AND char_length(id_visitante) >= 8)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_galeria_like_usuario
  ON galeria_me_gusta (id_galeria, id_usuario) WHERE id_usuario IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_galeria_like_visitante
  ON galeria_me_gusta (id_galeria, id_visitante) WHERE id_visitante IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_galeria_me_gusta_galeria ON galeria_me_gusta (id_galeria);

-- Mantener galeria.me_gusta sincronizado con el conteo real
CREATE OR REPLACE FUNCTION public.actualizar_conteo_me_gusta_galeria()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  gid UUID := COALESCE(NEW.id_galeria, OLD.id_galeria);
BEGIN
  UPDATE galeria
  SET me_gusta = (SELECT COUNT(*)::INT FROM galeria_me_gusta WHERE id_galeria = gid)
  WHERE id = gid;
  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trg_galeria_me_gusta_conteo ON galeria_me_gusta;
CREATE TRIGGER trg_galeria_me_gusta_conteo
  AFTER INSERT OR DELETE ON galeria_me_gusta
  FOR EACH ROW EXECUTE FUNCTION public.actualizar_conteo_me_gusta_galeria();

-- Sincronizar conteos actuales (por si ya había datos)
UPDATE galeria g
SET me_gusta = COALESCE((
  SELECT COUNT(*)::INT FROM galeria_me_gusta l WHERE l.id_galeria = g.id
), 0);

ALTER TABLE galeria_me_gusta ENABLE ROW LEVEL SECURITY;

-- Sin políticas directas: solo funciones SECURITY DEFINER

CREATE OR REPLACE FUNCTION public.toggle_galeria_me_gusta(
  p_id_galeria UUID,
  p_id_visitante TEXT DEFAULT NULL
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_liked BOOLEAN;
  v_count INT;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM galeria WHERE id = p_id_galeria) THEN
    RAISE EXCEPTION 'imagen_no_encontrada';
  END IF;

  IF v_uid IS NOT NULL THEN
    IF EXISTS (
      SELECT 1 FROM galeria_me_gusta
      WHERE id_galeria = p_id_galeria AND id_usuario = v_uid
    ) THEN
      DELETE FROM galeria_me_gusta
      WHERE id_galeria = p_id_galeria AND id_usuario = v_uid;
      v_liked := false;
    ELSE
      INSERT INTO galeria_me_gusta (id_galeria, id_usuario)
      VALUES (p_id_galeria, v_uid);
      v_liked := true;
    END IF;
  ELSIF p_id_visitante IS NOT NULL AND char_length(p_id_visitante) >= 8 THEN
    IF EXISTS (
      SELECT 1 FROM galeria_me_gusta
      WHERE id_galeria = p_id_galeria AND id_visitante = p_id_visitante
    ) THEN
      DELETE FROM galeria_me_gusta
      WHERE id_galeria = p_id_galeria AND id_visitante = p_id_visitante;
      v_liked := false;
    ELSE
      INSERT INTO galeria_me_gusta (id_galeria, id_visitante)
      VALUES (p_id_galeria, p_id_visitante);
      v_liked := true;
    END IF;
  ELSE
    RAISE EXCEPTION 'identidad_requerida';
  END IF;

  SELECT me_gusta INTO v_count FROM galeria WHERE id = p_id_galeria;
  RETURN json_build_object('liked', v_liked, 'likes', v_count);
END;
$$;

CREATE OR REPLACE FUNCTION public.mis_likes_galeria(p_id_visitante TEXT DEFAULT NULL)
RETURNS UUID[]
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
BEGIN
  IF v_uid IS NOT NULL THEN
    RETURN ARRAY(
      SELECT id_galeria FROM galeria_me_gusta WHERE id_usuario = v_uid
    );
  ELSIF p_id_visitante IS NOT NULL AND char_length(p_id_visitante) >= 8 THEN
    RETURN ARRAY(
      SELECT id_galeria FROM galeria_me_gusta WHERE id_visitante = p_id_visitante
    );
  END IF;
  RETURN ARRAY[]::UUID[];
END;
$$;

GRANT EXECUTE ON FUNCTION public.toggle_galeria_me_gusta(UUID, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mis_likes_galeria(TEXT) TO anon, authenticated;
