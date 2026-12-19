-- Sprint Zero: чат «Написати нам» між студентом (або гостем) і автором.
-- Таблиці закриті для прямого доступу; усе йде через функції нижче.
-- Запускати один раз у Supabase → SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.chat_threads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  guest_key uuid unique,
  contact text,
  topic text,
  status text not null default 'open' check (status in ('open', 'closed')),
  unread_admin int not null default 0,
  unread_user int not null default 0,
  last_from text,
  last_text text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists chat_threads_user on public.chat_threads (user_id);
create index if not exists chat_threads_updated on public.chat_threads (updated_at desc);

create table if not exists public.chat_messages (
  id bigserial primary key,
  thread_id uuid not null references public.chat_threads (id) on delete cascade,
  author text not null check (author in ('user', 'admin')),
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index if not exists chat_messages_thread on public.chat_messages (thread_id, id);

alter table public.chat_threads enable row level security;
alter table public.chat_messages enable row level security;
-- Політик немає навмисно: читати й писати можна тільки через функції.

-- Знайти розмову поточного відвідувача: за акаунтом або за ключем гостя
create or replace function public.chat_find(p_guest uuid) returns public.chat_threads
language plpgsql security definer set search_path = public as $$
declare t public.chat_threads;
begin
  if auth.uid() is not null then
    select * into t from chat_threads where user_id = auth.uid() order by updated_at desc limit 1;
    if t.id is null and p_guest is not null then
      -- гість увійшов в акаунт: переносимо його розмову
      update chat_threads set user_id = auth.uid() where guest_key = p_guest and user_id is null returning * into t;
    end if;
  elsif p_guest is not null then
    select * into t from chat_threads where guest_key = p_guest and user_id is null;
  end if;
  return t;
end $$;

create or replace function public.chat_thread_json(t public.chat_threads) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'id', t.id, 'topic', t.topic, 'contact', t.contact, 'status', t.status, 'unread', t.unread_user,
    'messages', coalesce((select json_agg(json_build_object('id', m.id, 'author', m.author, 'body', m.body, 'at', m.created_at) order by m.id)
                          from chat_messages m where m.thread_id = t.id), '[]'::json));
$$;

-- Отримати свою розмову (і позначити відповіді прочитаними, якщо p_read)
create or replace function public.chat_get(p_guest uuid default null, p_read boolean default false) returns json
language plpgsql security definer set search_path = public as $$
declare t public.chat_threads;
begin
  t := chat_find(p_guest);
  if t.id is null then return null; end if;
  if p_read and t.unread_user > 0 then
    update chat_threads set unread_user = 0 where id = t.id returning * into t;
  end if;
  return chat_thread_json(t);
end $$;

-- Надіслати повідомлення автору. Створює розмову, якщо її ще немає.
create or replace function public.chat_send(p_body text, p_topic text default null, p_guest uuid default null) returns json
language plpgsql security definer set search_path = public as $$
declare t public.chat_threads; b text := btrim(coalesce(p_body, '')); n int;
begin
  if b = '' then raise exception 'empty'; end if;
  if char_length(b) > 4000 then raise exception 'too_long'; end if;
  if auth.uid() is null and p_guest is null then raise exception 'no_identity'; end if;
  t := chat_find(p_guest);
  if t.id is null then
    insert into chat_threads (user_id, guest_key, topic)
    values (auth.uid(), case when auth.uid() is null then p_guest end, left(p_topic, 60))
    returning * into t;
  end if;
  select count(*) into n from chat_messages where thread_id = t.id and author = 'user' and created_at > now() - interval '1 hour';
  if n >= 30 then raise exception 'rate_limit'; end if;
  insert into chat_messages (thread_id, author, body) values (t.id, 'user', b);
  update chat_threads set status = 'open', unread_admin = unread_admin + 1, last_from = 'user', last_text = left(b, 200),
    topic = coalesce(topic, left(p_topic, 60)), updated_at = now()
  where id = t.id returning * into t;
  return chat_thread_json(t);
end $$;

-- Гість залишає Telegram або email
create or replace function public.chat_set_contact(p_contact text, p_guest uuid default null) returns void
language plpgsql security definer set search_path = public as $$
declare t public.chat_threads;
begin
  t := chat_find(p_guest);
  if t.id is null then raise exception 'no_thread'; end if;
  update chat_threads set contact = left(btrim(p_contact), 120) where id = t.id;
end $$;

-- ---------- для автора ----------
create or replace function public.chat_admin_list() returns json
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'forbidden'; end if;
  return coalesce((select json_agg(x order by x.updated_at desc) from (
    select t.id, t.user_id, t.contact, t.topic, t.status, t.unread_admin, t.last_from, t.last_text, t.created_at, t.updated_at,
           p.full_name, p.email
    from chat_threads t left join profiles p on p.id = t.user_id) x), '[]'::json);
end $$;

create or replace function public.chat_admin_get(p_id uuid) returns json
language plpgsql security definer set search_path = public as $$
declare t public.chat_threads;
begin
  if not is_admin() then raise exception 'forbidden'; end if;
  update chat_threads set unread_admin = 0 where id = p_id returning * into t;
  return chat_thread_json(t);
end $$;

create or replace function public.chat_admin_reply(p_id uuid, p_body text, p_close boolean default false) returns json
language plpgsql security definer set search_path = public as $$
declare t public.chat_threads; b text := btrim(coalesce(p_body, ''));
begin
  if not is_admin() then raise exception 'forbidden'; end if;
  if b = '' then raise exception 'empty'; end if;
  insert into chat_messages (thread_id, author, body) values (p_id, 'admin', left(b, 4000));
  update chat_threads set unread_user = unread_user + 1, unread_admin = 0, last_from = 'admin', last_text = left(b, 200),
    status = case when p_close then 'closed' else 'open' end, updated_at = now()
  where id = p_id returning * into t;
  return chat_thread_json(t);
end $$;

create or replace function public.chat_admin_status(p_id uuid, p_status text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'forbidden'; end if;
  update chat_threads set status = p_status where id = p_id;
end $$;

revoke all on public.chat_threads, public.chat_messages from anon, authenticated;
revoke all on function public.chat_find(uuid), public.chat_thread_json(public.chat_threads) from public, anon, authenticated;
grant execute on function public.chat_get(uuid, boolean), public.chat_send(text, text, uuid), public.chat_set_contact(text, uuid) to anon, authenticated;
grant execute on function public.chat_admin_list(), public.chat_admin_get(uuid), public.chat_admin_reply(uuid, text, boolean), public.chat_admin_status(uuid, text) to authenticated;
revoke execute on function public.chat_admin_list(), public.chat_admin_get(uuid), public.chat_admin_reply(uuid, text, boolean), public.chat_admin_status(uuid, text) from public, anon;
