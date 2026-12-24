-- The King David Hotel was listed twice: "לובי מלון המלך דוד" (no address, no map link) and
-- "מלון המלך דוד" (address, map link, description). Keep the complete one, carry over the only
-- extra detail the old row had (the price level), and hide the old one (not deleted: it can be shown again).
update public.date_spots
   set price_range = (select price_range from public.date_spots where id = '15ebbd38-8a30-4cfd-963a-0d5cd47141a7')
 where id = '822d5a12-1600-4f98-94f4-a266bab86bc3'
   and price_range is null;

update public.date_spots
   set is_published = false
 where id = '15ebbd38-8a30-4cfd-963a-0d5cd47141a7';
