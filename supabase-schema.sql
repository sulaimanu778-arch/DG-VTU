-- DG Travel database schema (Phase 2)
-- Run in Supabase Dashboard -> SQL Editor for a NEW development project.
-- This starter intentionally does not implement payments or seat locking.
-- Trips are public to read only when active. Bookings require a signed-in user.
-- Never put a Supabase service_role/secret key in browser JavaScript.

create extension if not exists pgcrypto;

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  origin text not null default 'Katsina metropolis',
  destination text not null,
  operator_name text not null,
  pickup_point text not null,
  departure_at timestamptz not null,
  arrival_estimate text,
  fare_ngn integer not null check (fare_ngn > 0),
  seat_capacity integer not null check (seat_capacity > 0),
  seats_available integer not null check (seats_available >= 0 and seats_available <= seat_capacity),
  status text not null default 'draft' check (status in ('draft', 'active', 'cancelled', 'completed')),
  created_at timestamptz not null default now()
);

create index if not exists trips_search_idx
  on public.trips (origin, destination, departure_at)
  where status = 'active';

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_reference text not null unique default ('DG-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))),
  trip_id uuid not null references public.trips(id),
  user_id uuid not null references auth.users(id) on delete cascade,
  passenger_name text not null check (char_length(passenger_name) between 2 and 100),
  passenger_phone text not null check (char_length(passenger_phone) between 7 and 20),
  passenger_count integer not null default 1 check (passenger_count between 1 and 8),
  total_fare_ngn integer not null check (total_fare_ngn > 0),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled', 'completed')),
  created_at timestamptz not null default now()
);

create index if not exists bookings_user_created_idx
  on public.bookings (user_id, created_at desc);

alter table public.trips enable row level security;
alter table public.bookings enable row level security;

-- Remove default broad access before granting the minimum needed.
revoke all on table public.trips from anon, authenticated;
revoke all on table public.bookings from anon, authenticated;

grant select on table public.trips to anon, authenticated;
grant select, insert on table public.bookings to authenticated;

drop policy if exists "Anyone can view active trips" on public.trips;
create policy "Anyone can view active trips"
  on public.trips for select
  to anon, authenticated
  using (status = 'active' and departure_at > now());

drop policy if exists "Signed-in users create their own bookings" on public.bookings;
create policy "Signed-in users create their own bookings"
  on public.bookings for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.trips t
      where t.id = trip_id
        and t.status = 'active'
        and t.departure_at > now()
        and passenger_count <= t.seats_available
        and total_fare_ngn = t.fare_ngn * passenger_count
    )
  );

drop policy if exists "Users view their own bookings" on public.bookings;
create policy "Users view their own bookings"
  on public.bookings for select
  to authenticated
  using (user_id = (select auth.uid()));

-- Intentionally no browser permissions to update trips or change booking status.
-- Add operator/admin roles and server-side booking/seat-allocation logic before launch.
