-- ART PRO — Habilitar Realtime (chat + sincronización en vivo)
-- Ejecutar en Supabase -> SQL Editor. Es seguro correrlo más de una vez.
do $$
declare t text;
begin
  foreach t in array array['ingresos','cirugias','controles_especialistas','medicos','pacientes_gatti','art_chat_messages']
  loop
    if to_regclass('public.'||t) is not null
       and not exists (select 1 from pg_publication_tables
                       where pubname='supabase_realtime' and schemaname='public' and tablename=t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
