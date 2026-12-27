-- ============================================================================
-- Assemblies Of God (Upper Room) — Ashalaja
-- Supabase PostgreSQL Schema, Row Level Security (RLS), and Storage Policies
-- Run this entire script in your Supabase project's SQL Editor.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Admin Users Table
-- ----------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

drop policy if exists "Users can check their own admin membership" on public.admin_users;
create policy "Users can check their own admin membership"
  on public.admin_users
  for select
  to authenticated
  using (user_id = auth.uid());

-- ----------------------------------------------------------------------------
-- 2. Gallery Items (Photos & Videos)
-- ----------------------------------------------------------------------------
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 140),
  description text not null default '' check (char_length(description) <= 500),
  media_type text not null check (media_type in ('image', 'video')),
  media_url text not null check (char_length(media_url) between 1 and 1000),
  storage_path text,
  thumbnail_url text check (thumbnail_url is null or char_length(thumbnail_url) <= 1000),
  category text not null default 'Worship' check (char_length(category) between 1 and 60),
  created_at timestamptz not null default now()
);

create index if not exists idx_gallery_items_created_at on public.gallery_items (created_at desc);

alter table public.gallery_items enable row level security;

drop policy if exists "Gallery items are publicly viewable" on public.gallery_items;
create policy "Gallery items are publicly viewable"
  on public.gallery_items
  for select
  using (true);

drop policy if exists "Admins can insert gallery items" on public.gallery_items;
create policy "Admins can insert gallery items"
  on public.gallery_items
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update gallery items" on public.gallery_items;
create policy "Admins can update gallery items"
  on public.gallery_items
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete gallery items" on public.gallery_items;
create policy "Admins can delete gallery items"
  on public.gallery_items
  for delete
  to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. Events
-- ----------------------------------------------------------------------------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  event_date date not null,
  event_time text not null check (char_length(event_time) between 1 and 60),
  location text not null check (char_length(location) between 1 and 200),
  description text not null default '' check (char_length(description) <= 1000),
  image_url text check (image_url is null or char_length(image_url) <= 1000),
  storage_path text,
  created_at timestamptz not null default now()
);

create index if not exists idx_events_date on public.events (event_date asc);

alter table public.events enable row level security;

drop policy if exists "Events are publicly viewable" on public.events;
create policy "Events are publicly viewable"
  on public.events
  for select
  using (true);

drop policy if exists "Admins can insert events" on public.events;
create policy "Admins can insert events"
  on public.events
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update events" on public.events;
create policy "Admins can update events"
  on public.events
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete events" on public.events;
create policy "Admins can delete events"
  on public.events
  for delete
  to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. Services (Editable schedule)
-- ----------------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  group_name text not null check (char_length(group_name) between 1 and 80),
  name text not null check (char_length(name) between 1 and 120),
  day_label text not null default '' check (char_length(day_label) <= 60),
  time_label text not null check (char_length(time_label) between 1 and 60),
  description text not null default '' check (char_length(description) <= 300),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_services_order on public.services (sort_order asc, created_at asc);

alter table public.services enable row level security;

drop policy if exists "Services are publicly viewable" on public.services;
create policy "Services are publicly viewable"
  on public.services
  for select
  using (true);

drop policy if exists "Admins can insert services" on public.services;
create policy "Admins can insert services"
  on public.services
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update services" on public.services;
create policy "Admins can update services"
  on public.services
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete services" on public.services;
create policy "Admins can delete services"
  on public.services
  for delete
  to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. Ministries
-- ----------------------------------------------------------------------------
create table if not exists public.ministries (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 100),
  description text not null default '' check (char_length(description) <= 300),
  icon_name text not null default 'heart' check (icon_name in ('heart', 'users', 'music', 'book', 'globe', 'sparkles')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.ministries enable row level security;

drop policy if exists "Ministries are publicly viewable" on public.ministries;
create policy "Ministries are publicly viewable"
  on public.ministries
  for select
  using (true);

drop policy if exists "Admins can insert ministries" on public.ministries;
create policy "Admins can insert ministries"
  on public.ministries
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update ministries" on public.ministries;
create policy "Admins can update ministries"
  on public.ministries
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete ministries" on public.ministries;
create policy "Admins can delete ministries"
  on public.ministries
  for delete
  to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. Contact Messages (Public submit, Admin read/manage)
-- ----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  first_name text not null check (char_length(first_name) between 1 and 80),
  last_name text not null check (char_length(last_name) between 1 and 80),
  email text not null check (char_length(email) between 3 and 160),
  message text not null check (char_length(message) between 5 and 2000),
  status text not null default 'unread' check (status in ('unread', 'read')),
  created_at timestamptz not null default now()
);

create index if not exists idx_contact_messages_created_at on public.contact_messages (created_at desc);

alter table public.contact_messages enable row level security;

drop policy if exists "Anyone can submit a contact message" on public.contact_messages;
create policy "Anyone can submit a contact message"
  on public.contact_messages
  for insert
  with check (status = 'unread');

drop policy if exists "Admins can read contact messages" on public.contact_messages;
create policy "Admins can read contact messages"
  on public.contact_messages
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can update contact messages" on public.contact_messages;
create policy "Admins can update contact messages"
  on public.contact_messages
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete contact messages" on public.contact_messages;
create policy "Admins can delete contact messages"
  on public.contact_messages
  for delete
  to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 7. Storage Bucket: church-media (Photos & Videos)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'church-media',
  'church-media',
  true,
  52428800, -- 50 MB max per file
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'video/mp4',
    'video/webm',
    'video/ogg',
    'video/quicktime'
  ]
)
on conflict (id) do nothing;

drop policy if exists "Public read access for church-media" on storage.objects;
create policy "Public read access for church-media"
  on storage.objects
  for select
  using (bucket_id = 'church-media');

drop policy if exists "Admins can upload to church-media" on storage.objects;
create policy "Admins can upload to church-media"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'church-media' and public.is_admin());

drop policy if exists "Admins can update church-media" on storage.objects;
create policy "Admins can update church-media"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'church-media' and public.is_admin())
  with check (bucket_id = 'church-media' and public.is_admin());

drop policy if exists "Admins can delete from church-media" on storage.objects;
create policy "Admins can delete from church-media"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'church-media' and public.is_admin());

-- ----------------------------------------------------------------------------
-- 8. Initial Seed Data (runs only when tables are empty)
-- ----------------------------------------------------------------------------
insert into public.services (group_name, name, day_label, time_label, description, sort_order)
select * from (values
  ('Sunday Service', 'Morning Worship', 'Sunday', '10:00 AM', 'Main sanctuary worship, prayer, and the Word.', 1),
  ('Sunday Service', 'Evening Service', 'Sunday', '6:00 PM', 'Encounter service with extended praise and ministry.', 2),
  ('Midweek', 'Wednesday Bible Study', 'Wednesday', '7:00 PM', 'Verse-by-verse teaching and small group discussion.', 3),
  ('Midweek', 'Friday Prayer Night', 'Friday', '8:00 PM', 'Corporate intercession and waiting on the Holy Spirit.', 4)
) as v(group_name, name, day_label, time_label, description, sort_order)
where not exists (select 1 from public.services);

insert into public.ministries (title, description, icon_name, sort_order)
select * from (values
  ('Kids Ministry', 'Nurturing faith and biblical joy in the next generation.', 'heart', 1),
  ('Youth Group', 'Empowering teens and young adults to live boldly for Christ.', 'users', 2),
  ('Worship Team', 'Leading the congregation in heartfelt, Spirit-filled praise.', 'music', 3),
  ('Bible Study', 'Deepening our roots and understanding of Scripture together.', 'book', 4)
) as v(title, description, icon_name, sort_order)
where not exists (select 1 from public.ministries);

-- ----------------------------------------------------------------------------
-- 9. Set Sole Admin Access (run AFTER creating the user in Supabase Auth)
-- ----------------------------------------------------------------------------
-- Go to Authentication -> Users in your Supabase Dashboard, remove any old
-- users, and create upperroomashalaja@gmail.com with a strong password.
-- Then run these two statements to ensure only that account has admin access:
--
-- delete from public.admin_users;
-- insert into public.admin_users (user_id, email)
-- select id, email from auth.users
-- where email = 'upperroomashalaja@gmail.com';

-- ----------------------------------------------------------------------------
-- 10. Site Settings (Announcements Banner, Sunday Countdown & Watch Live)
-- ----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id text primary key default 'default' check (id = 'default'),
  announcement_enabled boolean not null default false,
  announcement_text text not null default '' check (char_length(announcement_text) <= 240),
  announcement_link_label text not null default '' check (char_length(announcement_link_label) <= 40),
  announcement_link_url text not null default '' check (char_length(announcement_link_url) <= 500),
  live_enabled boolean not null default false,
  live_title text not null default 'Sunday Worship Service' check (char_length(live_title) <= 120),
  live_stream_url text not null default '' check (char_length(live_stream_url) <= 500),
  countdown_enabled boolean not null default true,
  countdown_label text not null default 'Next Sunday Morning Worship' check (char_length(countdown_label) <= 100),
  countdown_day integer not null default 0 check (countdown_day between 0 and 6),
  countdown_time text not null default '10:00' check (countdown_time ~ '^([01]\d|2[0-3]):[0-5]\d$'),
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop policy if exists "Site settings are publicly viewable" on public.site_settings;
create policy "Site settings are publicly viewable"
  on public.site_settings
  for select
  using (true);

drop policy if exists "Admins can insert site settings" on public.site_settings;
create policy "Admins can insert site settings"
  on public.site_settings
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update site settings" on public.site_settings;
create policy "Admins can update site settings"
  on public.site_settings
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete site settings" on public.site_settings;
create policy "Admins can delete site settings"
  on public.site_settings
  for delete
  to authenticated
  using (public.is_admin());

insert into public.site_settings (id)
values ('default')
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 11. Church Leadership (Pastors, Elders & Ministry Heads)
-- ----------------------------------------------------------------------------
create table if not exists public.leaders (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  role text not null check (char_length(role) between 1 and 100),
  bio text not null default '' check (char_length(bio) <= 600),
  photo_url text check (photo_url is null or char_length(photo_url) <= 1000),
  storage_path text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_leaders_order on public.leaders (sort_order asc, created_at asc);

alter table public.leaders enable row level security;

drop policy if exists "Leaders are publicly viewable" on public.leaders;
create policy "Leaders are publicly viewable"
  on public.leaders
  for select
  using (true);

drop policy if exists "Admins can insert leaders" on public.leaders;
create policy "Admins can insert leaders"
  on public.leaders
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update leaders" on public.leaders;
create policy "Admins can update leaders"
  on public.leaders
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete leaders" on public.leaders;
create policy "Admins can delete leaders"
  on public.leaders
  for delete
  to authenticated
  using (public.is_admin());


