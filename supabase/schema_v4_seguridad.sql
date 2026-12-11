-- =====================================================================
-- ART PRO v4.0 — BLINDAJE DE SEGURIDAD (AUTH + PERFILES + RLS + AUDITORÍA)
-- Ejecutar en Supabase -> SQL Editor -> Run
-- =====================================================================

-- 1. REVOCAR ACCESO PÚBLICO (ANON) EN TODAS LAS TABLAS
REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM anon;
REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM anon;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon;

-- 2. TABLA DE PERFILES Y ROLES VINCULADA A SUPABASE AUTH
CREATE TABLE IF NOT EXISTS public.perfiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  nombre TEXT NOT NULL,
  rol TEXT NOT NULL CHECK (rol IN ('superadmin', 'admin', 'medico', 'stats')),
  medico_id UUID REFERENCES public.medicos(id) ON DELETE SET NULL,
  activo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. TABLA DE AUDITORÍA INMUTABLE
CREATE TABLE IF NOT EXISTS public.audit_log (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tabla TEXT NOT NULL,
  registro_id TEXT,
  accion TEXT NOT NULL,
  usuario_id UUID,
  usuario_email TEXT,
  datos_anteriores JSONB,
  datos_nuevos JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. COLUMNAS DE TRAZABILIDAD Y BORRADO LÓGICO
ALTER TABLE public.ingresos
  ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES auth.users(id),
  ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES auth.users(id),
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS deleted_by UUID REFERENCES auth.users(id);

ALTER TABLE public.cirugias
  ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES auth.users(id),
  ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES auth.users(id),
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS deleted_by UUID REFERENCES auth.users(id);

-- 5. FUNCIONES HELPER DE ROL (SECURITY DEFINER PARA EVITAR RECURSIÓN EN RLS)
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT rol FROM public.perfiles WHERE id = auth.uid() AND activo = true LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.get_my_medico_nombre()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT UPPER(TRIM(m.nombre_completo))
  FROM public.perfiles p
  JOIN public.medicos m ON m.id = p.medico_id
  WHERE p.id = auth.uid() AND p.activo = true
  LIMIT 1;
$$;

-- 6. TRIGGER DE AUDITORÍA AUTOMÁTICA PARA INGRESOS Y CIRUGÍAS
CREATE OR REPLACE FUNCTION public.fn_registrar_auditoria()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email TEXT;
BEGIN
  SELECT email INTO v_email FROM auth.users WHERE id = auth.uid();

  IF (TG_OP = 'INSERT') THEN
    NEW.created_by := COALESCE(NEW.created_by, auth.uid());
    NEW.updated_by := auth.uid();
    INSERT INTO public.audit_log (tabla, registro_id, accion, usuario_id, usuario_email, datos_nuevos)
    VALUES (TG_TABLE_NAME, NEW.id::TEXT, 'INSERT', auth.uid(), v_email, to_jsonb(NEW));
    RETURN NEW;
  ELSIF (TG_OP = 'UPDATE') THEN
    NEW.updated_by := auth.uid();
    IF (OLD.deleted_at IS NULL AND NEW.deleted_at IS NOT NULL) THEN
      NEW.deleted_by := auth.uid();
    END IF;
    INSERT INTO public.audit_log (tabla, registro_id, accion, usuario_id, usuario_email, datos_anteriores, datos_nuevos)
    VALUES (
      TG_TABLE_NAME,
      NEW.id::TEXT,
      CASE WHEN OLD.deleted_at IS NULL AND NEW.deleted_at IS NOT NULL THEN 'SOFT_DELETE' ELSE 'UPDATE' END,
      auth.uid(),
      v_email,
      to_jsonb(OLD),
      to_jsonb(NEW)
    );
    RETURN NEW;
  ELSIF (TG_OP = 'DELETE') THEN
    INSERT INTO public.audit_log (tabla, registro_id, accion, usuario_id, usuario_email, datos_anteriores)
    VALUES (TG_TABLE_NAME, OLD.id::TEXT, 'HARD_DELETE', auth.uid(), v_email, to_jsonb(OLD));
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_audit_ingresos ON public.ingresos;
CREATE TRIGGER trg_audit_ingresos
  BEFORE INSERT OR UPDATE OR DELETE ON public.ingresos
  FOR EACH ROW EXECUTE FUNCTION public.fn_registrar_auditoria();

DROP TRIGGER IF EXISTS trg_audit_cirugias ON public.cirugias;
CREATE TRIGGER trg_audit_cirugias
  BEFORE INSERT OR UPDATE OR DELETE ON public.cirugias
  FOR EACH ROW EXECUTE FUNCTION public.fn_registrar_auditoria();

-- 7. PERMISOS BASE PARA USUARIOS AUTENTICADOS (EL FILTRO REAL LO HACE RLS)
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
REVOKE UPDATE, DELETE ON TABLE public.audit_log FROM authenticated;


-- TABLAS OPERATIVAS COMPLEMENTARIAS (NOMENCLADOR OYT E INFORMES ECG)
CREATE TABLE IF NOT EXISTS public.nomenclador_oyt (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  codigo_oyt TEXT NOT NULL UNIQUE,
  codigo_sistema TEXT,
  descripcion TEXT NOT NULL,
  complejidad TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.informes_ecg (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  ingreso_id UUID REFERENCES public.ingresos(id) ON DELETE SET NULL,
  control_cardiologia_id UUID REFERENCES public.controles_especialistas(id) ON DELETE SET NULL,
  nro_siniestro TEXT NOT NULL,
  fecha_informe DATE,
  medico_tratante TEXT,
  practica_indicada TEXT,
  aspectos_tecnicos_satisfactorios BOOLEAN DEFAULT true,
  frecuencia TEXT,
  ritmo_sinusal BOOLEAN DEFAULT true,
  ritmo_otro TEXT,
  pr_seg TEXT,
  onda_p TEXT,
  qrs_seg TEXT,
  qt_seg TEXT,
  eje_qrs TEXT,
  observaciones TEXT,
  conclusion TEXT,
  cardiologo_id UUID REFERENCES public.medicos(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 8. ACTIVAR ROW LEVEL SECURITY (RLS) EN TODAS LAS TABLAS
ALTER TABLE public.perfiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ingresos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cirugias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.controles_especialistas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.informes_ecg ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medicos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nomenclador_oyt ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plantillas_protocolos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vademecum ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.configuracion ENABLE ROW LEVEL SECURITY;

-- 9. POLÍTICAS RLS POR TABLA Y ROL
DROP POLICY IF EXISTS "perfiles_select" ON public.perfiles;
CREATE POLICY "perfiles_select" ON public.perfiles
  FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.get_my_role() = 'superadmin');

DROP POLICY IF EXISTS "perfiles_admin_all" ON public.perfiles;
CREATE POLICY "perfiles_admin_all" ON public.perfiles
  FOR ALL TO authenticated
  USING (public.get_my_role() = 'superadmin')
  WITH CHECK (public.get_my_role() = 'superadmin');

DROP POLICY IF EXISTS "audit_select" ON public.audit_log;
CREATE POLICY "audit_select" ON public.audit_log
  FOR SELECT TO authenticated
  USING (public.get_my_role() IN ('superadmin', 'admin'));

DROP POLICY IF EXISTS "audit_insert" ON public.audit_log;
CREATE POLICY "audit_insert" ON public.audit_log
  FOR INSERT TO authenticated
  WITH CHECK (public.get_my_role() IS NOT NULL);

DROP POLICY IF EXISTS "ingresos_select" ON public.ingresos;
CREATE POLICY "ingresos_select" ON public.ingresos
  FOR SELECT TO authenticated
  USING (public.get_my_role() IS NOT NULL AND deleted_at IS NULL);

DROP POLICY IF EXISTS "ingresos_insert" ON public.ingresos;
CREATE POLICY "ingresos_insert" ON public.ingresos
  FOR INSERT TO authenticated
  WITH CHECK (public.get_my_role() IN ('superadmin', 'admin'));

DROP POLICY IF EXISTS "ingresos_update" ON public.ingresos;
CREATE POLICY "ingresos_update" ON public.ingresos
  FOR UPDATE TO authenticated
  USING (public.get_my_role() IN ('superadmin', 'admin'))
  WITH CHECK (public.get_my_role() IN ('superadmin', 'admin'));

DROP POLICY IF EXISTS "ingresos_delete" ON public.ingresos;
CREATE POLICY "ingresos_delete" ON public.ingresos
  FOR DELETE TO authenticated
  USING (public.get_my_role() = 'superadmin');

DROP POLICY IF EXISTS "cirugias_select" ON public.cirugias;
CREATE POLICY "cirugias_select" ON public.cirugias
  FOR SELECT TO authenticated
  USING (
    deleted_at IS NULL AND (
      public.get_my_role() IN ('superadmin', 'admin', 'stats')
      OR (public.get_my_role() = 'medico' AND UPPER(TRIM(profesional)) = public.get_my_medico_nombre())
    )
  );

DROP POLICY IF EXISTS "cirugias_insert" ON public.cirugias;
CREATE POLICY "cirugias_insert" ON public.cirugias
  FOR INSERT TO authenticated
  WITH CHECK (public.get_my_role() IN ('superadmin', 'admin'));

DROP POLICY IF EXISTS "cirugias_update" ON public.cirugias;
CREATE POLICY "cirugias_update" ON public.cirugias
  FOR UPDATE TO authenticated
  USING (public.get_my_role() IN ('superadmin', 'admin'))
  WITH CHECK (public.get_my_role() IN ('superadmin', 'admin'));

DROP POLICY IF EXISTS "cirugias_delete" ON public.cirugias;
CREATE POLICY "cirugias_delete" ON public.cirugias
  FOR DELETE TO authenticated
  USING (public.get_my_role() = 'superadmin');

DROP POLICY IF EXISTS "especialistas_select" ON public.controles_especialistas;
CREATE POLICY "especialistas_select" ON public.controles_especialistas
  FOR SELECT TO authenticated
  USING (public.get_my_role() IN ('superadmin', 'admin', 'stats'));

DROP POLICY IF EXISTS "especialistas_write" ON public.controles_especialistas;
CREATE POLICY "especialistas_write" ON public.controles_especialistas
  FOR ALL TO authenticated
  USING (public.get_my_role() IN ('superadmin', 'admin'))
  WITH CHECK (public.get_my_role() IN ('superadmin', 'admin'));

DROP POLICY IF EXISTS "ecg_select" ON public.informes_ecg;
CREATE POLICY "ecg_select" ON public.informes_ecg
  FOR SELECT TO authenticated
  USING (public.get_my_role() IN ('superadmin', 'admin'));

DROP POLICY IF EXISTS "ecg_write" ON public.informes_ecg;
CREATE POLICY "ecg_write" ON public.informes_ecg
  FOR ALL TO authenticated
  USING (public.get_my_role() IN ('superadmin', 'admin'))
  WITH CHECK (public.get_my_role() IN ('superadmin', 'admin'));

DROP POLICY IF EXISTS "medicos_select" ON public.medicos;
CREATE POLICY "medicos_select" ON public.medicos
  FOR SELECT TO authenticated
  USING (public.get_my_role() IS NOT NULL);

DROP POLICY IF EXISTS "medicos_write" ON public.medicos;
CREATE POLICY "medicos_write" ON public.medicos
  FOR ALL TO authenticated
  USING (public.get_my_role() IN ('superadmin', 'admin'))
  WITH CHECK (public.get_my_role() IN ('superadmin', 'admin'));

DROP POLICY IF EXISTS "oyt_select" ON public.nomenclador_oyt;
CREATE POLICY "oyt_select" ON public.nomenclador_oyt
  FOR SELECT TO authenticated
  USING (public.get_my_role() IS NOT NULL);

DROP POLICY IF EXISTS "oyt_write" ON public.nomenclador_oyt;
CREATE POLICY "oyt_write" ON public.nomenclador_oyt
  FOR ALL TO authenticated
  USING (public.get_my_role() IN ('superadmin', 'admin'))
  WITH CHECK (public.get_my_role() IN ('superadmin', 'admin'));

DROP POLICY IF EXISTS "pq_select" ON public.plantillas_protocolos;
CREATE POLICY "pq_select" ON public.plantillas_protocolos
  FOR SELECT TO authenticated
  USING (public.get_my_role() IS NOT NULL);

DROP POLICY IF EXISTS "pq_write" ON public.plantillas_protocolos;
CREATE POLICY "pq_write" ON public.plantillas_protocolos
  FOR ALL TO authenticated
  USING (public.get_my_role() IN ('superadmin', 'admin', 'medico'))
  WITH CHECK (public.get_my_role() IN ('superadmin', 'admin', 'medico'));

DROP POLICY IF EXISTS "vad_select" ON public.vademecum;
CREATE POLICY "vad_select" ON public.vademecum
  FOR SELECT TO authenticated
  USING (public.get_my_role() IS NOT NULL);

DROP POLICY IF EXISTS "vad_write" ON public.vademecum;
CREATE POLICY "vad_write" ON public.vademecum
  FOR ALL TO authenticated
  USING (public.get_my_role() IN ('superadmin', 'admin', 'medico'))
  WITH CHECK (public.get_my_role() IN ('superadmin', 'admin', 'medico'));

DROP POLICY IF EXISTS "cfg_select" ON public.configuracion;
CREATE POLICY "cfg_select" ON public.configuracion
  FOR SELECT TO authenticated
  USING (public.get_my_role() IS NOT NULL);

DROP POLICY IF EXISTS "cfg_write" ON public.configuracion;
CREATE POLICY "cfg_write" ON public.configuracion
  FOR ALL TO authenticated
  USING (
    public.get_my_role() IN ('superadmin', 'admin')
    OR (public.get_my_role() = 'medico' AND clave = 'gatti_prestadores')
  )
  WITH CHECK (
    public.get_my_role() IN ('superadmin', 'admin')
    OR (public.get_my_role() = 'medico' AND clave = 'gatti_prestadores')
  );
