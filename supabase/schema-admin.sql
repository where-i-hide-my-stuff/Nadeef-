-- Run AFTER schema.sql. Adds: cancelled status, picked_at, price list, staff roles.
alter table public.orders drop constraint orders_status_check;
alter table public.orders add constraint orders_status_check
  check (status in ('received','cleaning','ready','picked','cancelled'));
alter table public.orders add column picked_at timestamptz;

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'staff' check (role in ('owner','staff'))
);
alter table public.profiles enable row level security;

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where user_id = auth.uid() and role = 'owner')
$$;

create policy "own row or owner reads all" on public.profiles for select to authenticated
  using (user_id = auth.uid() or public.is_owner());
create policy "owner sets roles" on public.profiles for update to authenticated
  using (public.is_owner()) with check (public.is_owner());

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (user_id, email) values (new.id, coalesce(new.email, '')) on conflict do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
insert into public.profiles (user_id, email) select id, coalesce(email, '') from auth.users on conflict do nothing;

create table public.prices (
  service text primary key check (service in ('wash','iron','dry')),
  price numeric not null check (price >= 0)
);
insert into public.prices values ('wash', 2), ('iron', 1), ('dry', 5);
alter table public.prices enable row level security;
create policy "staff read prices" on public.prices for select to authenticated using (true);
create policy "owner writes prices" on public.prices for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

-- Make yourself the first owner (use YOUR login email), then sign out and in again:
-- update public.profiles set role = 'owner' where email = 'you@example.com';
