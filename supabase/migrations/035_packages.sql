-- Packages: every candidate is on one of four levels (1 = free, 2, 3, 4 = diamond).
-- 2 and 3 show a "VIP" label, 4 shows "VIP plus". The price of each package is not decided yet, so
-- nothing here is about payment: the level is set by the administrator for now.
--
-- last_care_at is the last time a matchmaker handled a VIP profile by hand ("handled" button on the
-- dashboard reminder). The two-week reminder also counts messages written to the candidate and matches
-- opened for them, so it does not depend on this column alone.
alter table public.profiles
  add column if not exists package smallint not null default 1 check (package between 1 and 4),
  add column if not exists package_changed_at timestamptz,
  add column if not exists last_care_at timestamptz;

create index if not exists profiles_package_idx on public.profiles (package) where package > 1;
