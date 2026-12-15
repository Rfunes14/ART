-- ============================================================
-- ART PRO v4.21 — Tabla opcional para Chat Interno tipo Slack
-- ============================================================
create table if not exists public.art_chat_messages (
  id uuid primary key default gen_random_uuid(),
  thread_key text not null default 'channel:general',
  sender_name text not null,
  sender_role text not null default 'ART PRO',
  message_text text not null,
  created_at timestamptz not null default now()
);

alter table public.art_chat_messages enable row level security;

drop policy if exists "art_chat_messages_select_auth" on public.art_chat_messages;
create policy "art_chat_messages_select_auth"
  on public.art_chat_messages for select
  to authenticated using (true);

drop policy if exists "art_chat_messages_insert_auth" on public.art_chat_messages;
create policy "art_chat_messages_insert_auth"
  on public.art_chat_messages for insert
  to authenticated with check (true);
