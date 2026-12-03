-- Run once in Supabase: SQL Editor -> New query.
create table public.orders (
  code text primary key default 'N-' || upper(substr(md5(gen_random_uuid()::text), 1, 6)),
  name text not null,
  phone text not null,
  service text not null check (service in ('wash','iron','dry')),
  qty int not null check (qty > 0),
  note text not null default '',
  status text not null default 'received' check (status in ('received','cleaning','ready','picked')),
  due date not null,
  total numeric not null check (total >= 0),
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;

-- Only signed-in staff can read or change orders. Turn OFF public sign-ups in
-- Authentication -> Providers -> Email, and create staff users by hand.
create policy "staff read"   on public.orders for select to authenticated using (true);
create policy "staff insert" on public.orders for insert to authenticated with check (true);
create policy "staff update" on public.orders for update to authenticated using (true) with check (true);

-- Customers (not signed in) can look up ONE order's status by its code.
-- It returns the status only: no name, phone or notes.
create or replace function public.track_order(p_code text)
returns table(status text)
language sql security definer set search_path = public as $$
  select o.status from public.orders o where lower(o.code) = lower(p_code) limit 1
$$;
grant execute on function public.track_order(text) to anon, authenticated;
