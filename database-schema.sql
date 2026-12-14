-- ============================================================
-- CAMILLE: структура базы данных и политики безопасности
-- Запускать в Supabase: SQL Editor → New query → вставить → Run.
--
-- ПЕРЕД ЗАПУСКОМ замените OWNER_EMAIL_HERE на почту владельца,
-- с которой вы создадите пользователя в Authentication → Users.
-- Также отключите публичную регистрацию:
-- Authentication → Sign In / Providers → выключить «Allow new users to sign up».
-- ============================================================

-- 1. Функция: является ли текущий пользователь владельцем сайта
create or replace function public.is_owner()
returns boolean
language sql
stable
as $$
    select coalesce(auth.jwt() ->> 'email', '') = 'OWNER_EMAIL_HERE';
$$;

-- 2. Таблица сообщений из формы обратной связи (конфиденциальная)
create table if not exists public.messages (
    id          bigint generated always as identity primary key,
    name        text    not null check (char_length(name) between 2 and 100),
    email       text    not null check (char_length(email) <= 200
                                        and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
    subject     text    not null check (char_length(subject) between 2 and 150),
    message     text    not null check (char_length(message) between 10 and 2000),
    extra       text    check (char_length(extra) <= 500),
    is_read     boolean not null default false,
    is_test     boolean not null default false,
    created_at  timestamptz not null default now()
);

-- 3. Таблица словаря терминов (публичная для чтения)
create table if not exists public.glossary_terms (
    id          bigint generated always as identity primary key,
    term        text not null unique check (char_length(term) between 1 and 80),
    category    text not null check (category in ('HTML', 'CSS', 'JavaScript', 'Дизайн', 'База данных')),
    description text not null check (char_length(description) between 10 and 600),
    created_at  timestamptz not null default now()
);

-- 4. Включаем Row Level Security: без политик доступ закрыт
alter table public.messages       enable row level security;
alter table public.glossary_terms enable row level security;

-- 5. Права на уровне ролей (двойная защита вместе с RLS)
revoke all on public.messages       from anon, authenticated;
revoke all on public.glossary_terms from anon, authenticated;

grant insert                         on public.messages       to anon;
grant select, update, delete         on public.messages       to authenticated;
grant select                         on public.glossary_terms to anon, authenticated;
grant insert, update, delete         on public.glossary_terms to authenticated;

-- 6. Политики для messages
-- Посетитель может ТОЛЬКО отправить новое сообщение (не тестовое и не «прочитанное»)
drop policy if exists "visitors can send messages" on public.messages;
create policy "visitors can send messages"
    on public.messages for insert
    to anon
    with check (is_read = false and is_test = false);

-- Читать, менять и удалять сообщения может только владелец
drop policy if exists "owner can read messages" on public.messages;
create policy "owner can read messages"
    on public.messages for select
    to authenticated
    using (public.is_owner());

drop policy if exists "owner can update messages" on public.messages;
create policy "owner can update messages"
    on public.messages for update
    to authenticated
    using (public.is_owner())
    with check (public.is_owner());

drop policy if exists "owner can delete messages" on public.messages;
create policy "owner can delete messages"
    on public.messages for delete
    to authenticated
    using (public.is_owner());

-- 7. Политики для glossary_terms
drop policy if exists "everyone can read terms" on public.glossary_terms;
create policy "everyone can read terms"
    on public.glossary_terms for select
    to anon, authenticated
    using (true);

drop policy if exists "owner can insert terms" on public.glossary_terms;
create policy "owner can insert terms"
    on public.glossary_terms for insert
    to authenticated
    with check (public.is_owner());

drop policy if exists "owner can update terms" on public.glossary_terms;
create policy "owner can update terms"
    on public.glossary_terms for update
    to authenticated
    using (public.is_owner())
    with check (public.is_owner());

drop policy if exists "owner can delete terms" on public.glossary_terms;
create policy "owner can delete terms"
    on public.glossary_terms for delete
    to authenticated
    using (public.is_owner());
