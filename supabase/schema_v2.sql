-- Schema base v2 ART PRO
CREATE TABLE IF NOT EXISTS public.perfiles (
  id uuid PRIMARY KEY,
  email text,
  nombre text,
  rol text DEFAULT 'operador',
  medico_id text,
  activo boolean DEFAULT true
);
