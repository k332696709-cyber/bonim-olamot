-- A candidate picks a package inside their own area. There is no payment yet, so choosing a paid package
-- (2, 3 or 4) is a request: the administrator approves it on the dashboard, and only then does the profile
-- get the package and its VIP label. One open request per candidate.
-- Only the server reads and writes this table, so no policy is added: nobody gets direct access.
create table if not exists public.package_requests (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  level      smallint not null check (level between 2 and 4),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.package_requests enable row level security;
