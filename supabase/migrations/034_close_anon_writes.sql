-- Registration, the contact form and the registration photos are now written by the server (service role),
-- after the bot check and validation. Visitors with only the public key can no longer write to these
-- tables or to the photo bucket directly.
-- Run this only after the site version that writes through the server is live.
drop policy if exists "anyone can register" on public.male_registrations;
drop policy if exists "anyone can register" on public.female_registrations;
drop policy if exists "anyone can send a message" on public.contact_messages;
drop policy if exists "anyone can upload registration photo" on storage.objects;
