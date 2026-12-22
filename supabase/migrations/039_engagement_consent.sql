-- An engagement announcement goes public only with the couple's agreement, with the sender's details on
-- record, after a staff member checked it with the couple, and after an administrator approved it.
--
-- The sender's details are private, so they live in a table of their own that nobody can read directly
-- (the announcements table is readable by the public for published rows).
create table if not exists public.engagement_submitters (
  engagement_id uuid primary key references public.engagements(id) on delete cascade,
  name          text not null,
  contact       text not null,
  relation      text not null,
  created_at    timestamptz not null default now()
);
alter table public.engagement_submitters enable row level security;

alter table public.engagements
  add column if not exists consent_confirmed_at timestamptz,
  add column if not exists verified_at          timestamptz,
  add column if not exists verified_by          uuid references public.matchmakers(id) on delete set null;

-- Last line of defence (the server checks too): nothing is public without a recorded check,
-- and an engagement cannot be dated in the future (a day of slack for the time difference).
alter table public.engagements drop constraint if exists engagements_published_verified;
alter table public.engagements
  add constraint engagements_published_verified check (status <> 'published' or verified_at is not null);

alter table public.engagements drop constraint if exists engagements_not_future;
alter table public.engagements
  add constraint engagements_not_future check (engaged_on <= current_date + 1) not valid;
