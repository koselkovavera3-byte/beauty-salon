-- Private allowlist for salon administrators. No client-facing role can read this table.
create table if not exists public.salon_admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.salon_admin_users enable row level security;
revoke all on table public.salon_admin_users from public, anon, authenticated;
grant select on table public.salon_admin_users to service_role;
