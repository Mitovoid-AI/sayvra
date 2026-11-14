-- Sayvra Pro: one profile per signed-in user (trial and Pro dates) and monthly usage counts.
-- Users may read their own rows; only the server (service role) writes.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  -- The free trial runs 3 days from the first sign-in.
  trial_ends_at timestamptz not null default now() + interval '3 days',
  -- Set from Polar: the end of the paid period of the user's active subscription, else null.
  pro_until timestamptz,
  polar_customer_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  month text not null,  -- 'YYYY-MM' in UTC
  dictations integer not null default 0,
  cleanups integer not null default 0,
  words integer not null default 0,
  primary key (user_id, month)
);

alter table public.profiles enable row level security;
alter table public.usage enable row level security;

create policy "Users read their own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "Users read their own usage" on public.usage
  for select to authenticated using ((select auth.uid()) = user_id);

-- A profile (and with it the trial) is created at the first sign-in.
create function public.handle_new_user() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Adds to a user's usage for a month in one statement, so parallel requests can't lose a count.
create function public.bump_usage(p_user uuid, p_month text, p_dictations integer, p_cleanups integer,
                                  p_words integer) returns void
  language sql security definer set search_path = '' as $$
  insert into public.usage (user_id, month, dictations, cleanups, words)
  values (p_user, p_month, p_dictations, p_cleanups, p_words)
  on conflict (user_id, month) do update set
    dictations = public.usage.dictations + excluded.dictations,
    cleanups = public.usage.cleanups + excluded.cleanups,
    words = public.usage.words + excluded.words;
$$;

revoke execute on function public.bump_usage(uuid, text, integer, integer, integer) from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
