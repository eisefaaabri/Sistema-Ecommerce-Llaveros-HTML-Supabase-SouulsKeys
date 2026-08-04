-- =============================================================================
-- SouulsKeys — REINICIO TOTAL (solo si ya tenías tablas y quieres empezar de cero)
-- Ejecutar PRIMERO en: Supabase → SQL Editor → Nueva consulta → Run
-- =============================================================================
-- No borra usuarios de Auth ni el bucket «subidas» (solo datos de tablas public).

DROP TRIGGER IF EXISTS trg_galeria_me_gusta_conteo ON galeria_me_gusta;
DROP TRIGGER IF EXISTS al_crear_usuario_perfil ON auth.users;

DROP TABLE IF EXISTS galeria_me_gusta CASCADE;
DROP TABLE IF EXISTS detalle_pedido CASCADE;
DROP TABLE IF EXISTS pedidos CASCADE;
DROP TABLE IF EXISTS direcciones CASCADE;
DROP TABLE IF EXISTS creaciones CASCADE;
DROP TABLE IF EXISTS galeria CASCADE;
DROP TABLE IF EXISTS productos CASCADE;
DROP TABLE IF EXISTS perfiles CASCADE;

DROP FUNCTION IF EXISTS public.actualizar_conteo_me_gusta_galeria() CASCADE;
DROP FUNCTION IF EXISTS public.toggle_galeria_me_gusta(UUID, TEXT) CASCADE;
DROP FUNCTION IF EXISTS public.mis_likes_galeria(TEXT) CASCADE;
DROP FUNCTION IF EXISTS public.es_administrador() CASCADE;
DROP FUNCTION IF EXISTS public.crear_perfil_nuevo_usuario() CASCADE;
