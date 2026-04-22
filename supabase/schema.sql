create extension if not exists "pgcrypto";

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'user' check (role in ('user', 'admin')),
  stripe_customer_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  plan_type text not null check (plan_type in ('monthly', 'yearly')),
  status text not null default 'inactive' check (status in ('active', 'inactive', 'cancelled')),
  renewal_date timestamptz,
  stripe_subscription_id text unique,
  stripe_customer_id text,
  amount_cents integer,
  currency text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  score integer not null check (score between 1 and 45),
  date date not null,
  created_at timestamptz not null default now()
);

create unique index if not exists scores_user_date_unique on public.scores (user_id, date);
create index if not exists scores_user_date_idx on public.scores (user_id, date desc);

create table if not exists public.draws (
  id uuid primary key default gen_random_uuid(),
  month date not null,
  numbers integer[] not null,
  type text not null check (type in ('random', 'algorithmic')),
  status text not null default 'draft' check (status in ('draft', 'published')),
  jackpot_rollover_cents integer not null default 0,
  created_at timestamptz not null default now()
);

create unique index if not exists draws_month_unique on public.draws (month);

create table if not exists public.draw_results (
  id uuid primary key default gen_random_uuid(),
  draw_id uuid not null references public.draws(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  match_count integer not null check (match_count in (3, 4, 5)),
  winnings_cents integer not null default 0,
  created_at timestamptz not null default now()
);

create unique index if not exists draw_results_unique on public.draw_results (draw_id, user_id);

create table if not exists public.charities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null,
  image text,
  is_featured boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists charities_featured_idx on public.charities (is_featured);

create table if not exists public.user_charity (
  user_id uuid primary key references public.users(id) on delete cascade,
  charity_id uuid not null references public.charities(id) on delete restrict,
  contribution_percentage integer not null check (contribution_percentage >= 10 and contribution_percentage <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.winners (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  draw_id uuid not null references public.draws(id) on delete cascade,
  proof_url text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  payout_status text not null default 'pending' check (payout_status in ('pending', 'paid')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists winners_unique on public.winners (user_id, draw_id);

create table if not exists public.charity_events (
  id uuid primary key default gen_random_uuid(),
  charity_id uuid not null references public.charities(id) on delete cascade,
  title text not null,
  description text,
  event_date date,
  location text,
  created_at timestamptz not null default now()
);

create index if not exists charity_events_charity_idx on public.charity_events (charity_id);

create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  charity_id uuid not null references public.charities(id) on delete cascade,
  amount_cents integer not null check (amount_cents > 0),
  currency text not null default 'usd',
  message text,
  created_at timestamptz not null default now()
);

create index if not exists donations_user_idx on public.donations (user_id);
create index if not exists donations_charity_idx on public.donations (charity_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists subscriptions_updated_at on public.subscriptions;
create trigger subscriptions_updated_at
before update on public.subscriptions
for each row execute function public.set_updated_at();

drop trigger if exists user_charity_updated_at on public.user_charity;
create trigger user_charity_updated_at
before update on public.user_charity
for each row execute function public.set_updated_at();

drop trigger if exists winners_updated_at on public.winners;
create trigger winners_updated_at
before update on public.winners
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.users (id, email)
  values (new.id, new.email)
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.enforce_score_limit()
returns trigger
language plpgsql
as $$
begin
  delete from public.scores
  where id in (
    select id from public.scores
    where user_id = new.user_id
    order by date desc
    offset 5
  );
  return new;
end;
$$;

drop trigger if exists scores_limit on public.scores;
create trigger scores_limit
after insert on public.scores
for each row execute function public.enforce_score_limit();

create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select exists (
    select 1 from public.users
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.is_active_subscriber()
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.subscriptions
    where user_id = auth.uid()
      and status = 'active'
  );
$$;

alter table public.users enable row level security;
alter table public.subscriptions enable row level security;
alter table public.scores enable row level security;
alter table public.draws enable row level security;
alter table public.draw_results enable row level security;
alter table public.charities enable row level security;
alter table public.user_charity enable row level security;
alter table public.winners enable row level security;
alter table public.charity_events enable row level security;
alter table public.donations enable row level security;

drop policy if exists "Users can view own profile" on public.users;
create policy "Users can view own profile" on public.users
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists "Users can update own profile" on public.users;
create policy "Users can update own profile" on public.users
  for update using (id = auth.uid() or public.is_admin());

drop policy if exists "Users can insert own profile" on public.users;
create policy "Users can insert own profile" on public.users
  for insert with check (id = auth.uid() or public.is_admin());

drop policy if exists "Users can manage subscriptions" on public.subscriptions;
create policy "Users can manage subscriptions" on public.subscriptions
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "Users can view own scores" on public.scores;
create policy "Users can view own scores" on public.scores
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists "Subscribers can insert scores" on public.scores;
create policy "Subscribers can insert scores" on public.scores
  for insert with check ((user_id = auth.uid() and public.is_active_subscriber()) or public.is_admin());

drop policy if exists "Subscribers can update scores" on public.scores;
create policy "Subscribers can update scores" on public.scores
  for update using ((user_id = auth.uid() and public.is_active_subscriber()) or public.is_admin());

drop policy if exists "Subscribers can delete scores" on public.scores;
create policy "Subscribers can delete scores" on public.scores
  for delete using ((user_id = auth.uid() and public.is_active_subscriber()) or public.is_admin());

drop policy if exists "Draws viewable when published" on public.draws;
create policy "Draws viewable when published" on public.draws
  for select using (status = 'published' or public.is_admin());

drop policy if exists "Admins manage draws" on public.draws;
create policy "Admins manage draws" on public.draws
  for insert with check (public.is_admin());

drop policy if exists "Admins update draws" on public.draws;
create policy "Admins update draws" on public.draws
  for update using (public.is_admin());

drop policy if exists "Admins delete draws" on public.draws;
create policy "Admins delete draws" on public.draws
  for delete using (public.is_admin());

drop policy if exists "Users view own results" on public.draw_results;
create policy "Users view own results" on public.draw_results
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists "Admins insert results" on public.draw_results;
create policy "Admins insert results" on public.draw_results
  for insert with check (public.is_admin());

drop policy if exists "Charities are public" on public.charities;
create policy "Charities are public" on public.charities
  for select using (true);

drop policy if exists "Admins manage charities" on public.charities;
create policy "Admins manage charities" on public.charities
  for all using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Users manage charity preference" on public.user_charity;
create policy "Users manage charity preference" on public.user_charity
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "Users view winners" on public.winners;
create policy "Users view winners" on public.winners
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists "Users update winners" on public.winners;
create policy "Users update winners" on public.winners
  for update using (user_id = auth.uid() or public.is_admin());

drop policy if exists "Charity events are public" on public.charity_events;
create policy "Charity events are public" on public.charity_events
  for select using (true);

drop policy if exists "Admins manage charity events" on public.charity_events;
create policy "Admins manage charity events" on public.charity_events
  for all using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Users view own donations" on public.donations;
create policy "Users view own donations" on public.donations
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists "Users create donations" on public.donations;
create policy "Users create donations" on public.donations
  for insert with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "Admins insert winners" on public.winners;
create policy "Admins insert winners" on public.winners
  for insert with check (public.is_admin());

insert into storage.buckets (id, name, public)
values ('winner-proofs', 'winner-proofs', false)
on conflict do nothing;

drop policy if exists "Winner proofs upload" on storage.objects;
create policy "Winner proofs upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'winner-proofs' and owner = auth.uid());

drop policy if exists "Winner proofs view" on storage.objects;
create policy "Winner proofs view" on storage.objects
  for select to authenticated
  using (bucket_id = 'winner-proofs' and (owner = auth.uid() or public.is_admin()));

drop policy if exists "Winner proofs update" on storage.objects;
create policy "Winner proofs update" on storage.objects
  for update to authenticated
  using (bucket_id = 'winner-proofs' and (owner = auth.uid() or public.is_admin()));
