-- TerraCity 004: schema inicial (Supabase / PostgreSQL)
-- Cada jogador só enxerga e altera os próprios dados (Row Level Security).
-- Senhas ficam no Supabase Auth (auth.users, com hash). Nenhuma tabela daqui guarda senha.

-- Perfil público mínimo, criado automaticamente no cadastro
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  username    text check (char_length(username) between 1 and 40),
  created_at  timestamptz not null default now()
);

-- Snapshot do progresso (o mesmo objeto que o jogo guarda no navegador)
create table public.progress (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  data        jsonb not null,
  xp          integer not null default 0 check (xp >= 0),
  city_level  integer not null default 0 check (city_level between 0 and 48),
  updated_at  timestamptz not null default now()
);

-- Log de evolução: cada resposta, obra, apply, simulado e conquista
create table public.events (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  type        text not null check (type in ('login','answer','round','lab','apply','sim','achievement','command')),
  payload     jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index events_user_created_idx on public.events (user_id, created_at desc);

-- Conquistas desbloqueadas
create table public.achievements (
  user_id     uuid not null references auth.users (id) on delete cascade,
  code        text not null check (char_length(code) <= 40),
  unlocked_at timestamptz not null default now(),
  primary key (user_id, code)
);

-- Row Level Security
alter table public.profiles     enable row level security;
alter table public.progress     enable row level security;
alter table public.events       enable row level security;
alter table public.achievements enable row level security;

create policy "profiles: ler o próprio"      on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "profiles: alterar o próprio"  on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "progress: ler o próprio"      on public.progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "progress: criar o próprio"    on public.progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "progress: alterar o próprio"  on public.progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Eventos são só de inclusão: o histórico não pode ser editado nem apagado pelo cliente
create policy "events: ler os próprios"      on public.events for select to authenticated using ((select auth.uid()) = user_id);
create policy "events: registrar os próprios" on public.events for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "achievements: ler as próprias"  on public.achievements for select to authenticated using ((select auth.uid()) = user_id);
create policy "achievements: criar as próprias" on public.achievements for insert to authenticated with check ((select auth.uid()) = user_id);

-- Cria o perfil quando alguém se cadastra
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, left(coalesce(nullif(new.raw_user_meta_data ->> 'username', ''), split_part(new.email, '@', 1)), 40));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Evolução diária (respeita o RLS de quem consulta)
create view public.daily_stats
with (security_invoker = true) as
select
  user_id,
  (created_at at time zone 'America/Sao_Paulo')::date                          as day,
  count(*) filter (where type = 'answer')                                       as answers,
  count(*) filter (where type = 'answer' and (payload ->> 'ok')::boolean)       as correct,
  count(*) filter (where type = 'lab')                                          as labs,
  max((payload ->> 'pct')::int) filter (where type = 'sim')                     as best_sim
from public.events
group by 1, 2;
