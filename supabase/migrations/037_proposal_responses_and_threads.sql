-- 1) A candidate answers a proposal a matchmaker opened: interested, wants more information, or not interested.
--    One answer per side, with the time it was given. The matchmaker sees both on the dashboard.
alter table public.matches
  add column if not exists female_response    text check (female_response in ('interested', 'more_info', 'declined')),
  add column if not exists female_response_at timestamptz,
  add column if not exists male_response      text check (male_response in ('interested', 'more_info', 'declined')),
  add column if not exists male_response_at   timestamptz;

-- 2) Messages can belong to one proposal. Without match_id a message is a general one (from the site team).
--    When the proposal is deleted, its conversation goes with it.
alter table public.candidate_messages
  add column if not exists match_id uuid references public.matches(id) on delete cascade;

create index if not exists candidate_messages_match_idx
  on public.candidate_messages (match_id, created_at);

-- 3) The matchmaking fee has no range: the matchmaker decides per side. Only a positive amount is required.
alter table public.matches drop constraint if exists matches_fee_amount_check;
alter table public.matches add constraint matches_fee_amount_check check (fee_amount is null or fee_amount > 0);
