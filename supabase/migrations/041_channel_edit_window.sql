-- The matchmakers' channel works like a group chat:
--   * delete: the author deletes their own message; the site administrator can delete any message
--     (the existing "posts: own delete" policy, unchanged: a matchmaker can never delete someone else's);
--   * edit: only the author edits their own message, and only for 15 minutes after writing it.
--     Nobody edits someone else's message, the administrator included.
alter table public.social_posts add column if not exists edited_at timestamptz;

drop policy if exists "posts: own update/delete" on public.social_posts;
drop policy if exists "posts: author edits for 15 minutes" on public.social_posts;
create policy "posts: author edits for 15 minutes" on public.social_posts
  for update
  using (
    author_id = public.current_matchmaker_id()
    and not is_announcement
    and created_at > now() - interval '15 minutes'
  )
  with check (author_id = public.current_matchmaker_id());

-- Only the text (and its tags) may change, and the edit time is stamped by the database.
-- (Runs for signed-in users; the owner's SQL editor and the server key can still repair data.)
create or replace function public.social_posts_edit_guard() returns trigger
language plpgsql as $$
begin
  if auth.uid() is null then
    return new;
  end if;
  if new.author_id is distinct from old.author_id
     or new.created_at is distinct from old.created_at
     or new.is_announcement is distinct from old.is_announcement then
    raise exception 'only the text of a message can be edited';
  end if;
  if new.content is distinct from old.content then
    new.edited_at := now();
  else
    new.edited_at := old.edited_at;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_social_posts_edit_guard on public.social_posts;
create trigger trg_social_posts_edit_guard
  before update on public.social_posts
  for each row execute function public.social_posts_edit_guard();
