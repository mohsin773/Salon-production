-- ============================================================
-- SalonPro — Supabase schema (Tier 2 cloud)
-- Run this once in your Supabase project: SQL Editor → paste → Run.
-- Creates 3 tables with Row-Level Security (RLS):
--   salon_state      full app data (staff-only, drives multi-device sync)
--   booking_config   public-safe subset the online booking page reads
--   booking_requests customer bookings (anyone can submit, staff can read)
-- ============================================================

-- 1) Full salon state (private) --------------------------------------------
create table if not exists public.salon_state (
  id          text primary key,        -- your Salon ID (e.g. "luxe-hair")
  state       jsonb not null,           -- the entire SalonPro DB object
  updated_at  timestamptz default now()
);
alter table public.salon_state enable row level security;

-- Only signed-in staff can read/write the full state.
create policy "staff read state"   on public.salon_state for select to authenticated using (true);
create policy "staff insert state" on public.salon_state for insert to authenticated with check (true);
create policy "staff update state" on public.salon_state for update to authenticated using (true);

-- 2) Public booking config (safe subset) -----------------------------------
-- Contains ONLY what a customer needs (salon name, logo, hours, services,
-- staff first names). No clients, no revenue, no personal data.
create table if not exists public.booking_config (
  salon_id    text primary key,
  config      jsonb not null,
  updated_at  timestamptz default now()
);
alter table public.booking_config enable row level security;

-- Anyone (anonymous) may READ the booking config; only staff may write it.
create policy "public read config"  on public.booking_config for select to anon, authenticated using (true);
create policy "staff write config"  on public.booking_config for insert to authenticated with check (true);
create policy "staff update config" on public.booking_config for update to authenticated using (true);

-- 3) Booking requests (customer submissions) --------------------------------
create table if not exists public.booking_requests (
  id          uuid primary key default gen_random_uuid(),
  salon_id    text not null,
  payload     jsonb not null,           -- {name,phone,email,serviceId,staffId,date,time,...}
  status      text default 'pending',   -- pending | accepted | declined
  created_at  timestamptz default now()
);
alter table public.booking_requests enable row level security;

-- Anonymous customers may INSERT a request but may NOT read anyone's data.
create policy "anon insert request" on public.booking_requests for insert to anon, authenticated with check (true);
-- Only signed-in staff can read and update requests.
create policy "staff read requests"  on public.booking_requests for select to authenticated using (true);
create policy "staff update request" on public.booking_requests for update to authenticated using (true);

-- 3b) Reviews (customer ratings) --------------------------------------------
create table if not exists public.reviews (
  id          uuid primary key default gen_random_uuid(),
  salon_id    text not null,
  name        text,
  rating      int,
  text        text,
  created_at  timestamptz default now()
);
alter table public.reviews enable row level security;
-- Anyone can submit a review; anyone can read them (they're public social proof).
create policy "anon insert review" on public.reviews for insert to anon, authenticated with check (true);
create policy "public read reviews" on public.reviews for select to anon, authenticated using (true);

-- 4) Realtime: let the app live-sync salon_state across devices --------------
alter publication supabase_realtime add table public.salon_state;
alter publication supabase_realtime add table public.booking_requests;

-- ============================================================
-- NOTE ON MULTI-TENANCY
-- These policies treat every authenticated user as trusted staff of the
-- single salon in this project. That's the right model when each salon gets
-- its own Supabase project (recommended). If you later run MANY salons in one
-- project, tighten the policies to check ownership, e.g. add an `owner`
-- column and `using (owner = auth.uid())`. Ask me and I'll generate it.
-- ============================================================
