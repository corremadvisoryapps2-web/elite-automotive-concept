-- The owner's screen recording of their Google reviews, shown under Customer reviews on the homepage.
-- Safe to run more than once; a video chosen later in the admin panel is kept.
insert into public.media (id, kind, path, width, height, size_bytes, mime, poster_path, title) values
  ('00000000-0000-4000-a000-000000000123', 'video', '/video/google-reviews.mp4', 1100, 800, 2645844, 'video/mp4', '/video/google-reviews.webp', 'Our reviews on Google')
on conflict (id) do nothing;
update public.page_sections set media_id = '00000000-0000-4000-a000-000000000123' where page = 'home' and key = 'reviews' and media_id is null;
