-- Kashrut of a date place is shown as "kosher" only with the name of the certifying body and the date it
-- was last checked. Without both, the card says to check on site. (Existing "kosher = true" rows keep the
-- flag but show no badge until a body and a date are filled in.)
alter table public.date_spots
  add column if not exists kashrut_body       text,
  add column if not exists kashrut_checked_on date;

-- The same park was entered twice (one entry without a map link): keep the complete one, hide the other.
update public.date_spots
   set is_published = false, updated_at = now()
 where name = 'פארק הירקון' and city = 'תל אביב' and google_maps_url is null
   and exists (select 1 from public.date_spots o where o.name = 'פארק הירקון' and o.id <> date_spots.id and o.google_maps_url is not null);
