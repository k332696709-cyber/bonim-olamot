-- A proposal that "came down" is now deleted for good: the match row, its fee and its conversation all go.
-- What stays is one small record per pair, so that when a matchmaker tries to open the same proposal
-- again the site can say "this proposal already existed between them and came down. Try again?".
-- Only the server reads and writes this table, so no policy is added: nobody gets direct access.
create table if not exists public.dropped_proposals (
  id          uuid primary key default gen_random_uuid(),
  female_id   uuid not null references public.profiles(id) on delete cascade,
  male_id     uuid not null references public.profiles(id) on delete cascade,
  dropped_by  uuid references public.matchmakers(id) on delete set null,
  stage       text,
  dropped_at  timestamptz not null default now(),
  constraint dropped_proposals_pair unique (female_id, male_id)
);

alter table public.dropped_proposals enable row level security;

-- Proposals that were taken down before this change (they were only marked and could be put back):
-- remember the pair, then delete them for real.
insert into public.dropped_proposals (female_id, male_id, dropped_by, stage, dropped_at)
select female_id, male_id, matchmaker_id, stage::text, coalesce(updated_at, now())
from public.matches
where status = 'rejected'
on conflict (female_id, male_id) do nothing;

delete from public.matches where status = 'rejected';
