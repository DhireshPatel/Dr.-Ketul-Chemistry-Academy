-- =====================================================================
--  Chemistry Academy – complete Supabase setup
--  Run this WHOLE file once in: Supabase Dashboard -> SQL Editor -> New query -> Run
--  It is safe to run again later (it is written to be re-runnable).
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0. Helper: keep updated_at fresh
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- 1. profiles  (one row per Supabase Auth user; role decides admin access)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text,
  full_name   text,
  role        text not null default 'user' check (role in ('admin', 'user')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

-- Every new auth user gets a profile with role 'user'. Nobody becomes admin automatically.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', ''), 'user')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Back-fill profiles for users that already exist
insert into public.profiles (id, email, role)
select u.id, u.email, 'user' from auth.users u
on conflict (id) do nothing;

-- Is the current logged-in user an admin?  (SECURITY DEFINER avoids RLS recursion)
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
  );
$$;

-- ---------------------------------------------------------------------
-- 2. website_settings  (a single row, id = 1)
-- ---------------------------------------------------------------------
create table if not exists public.website_settings (
  id                    int primary key default 1 check (id = 1),
  academy_name          text,
  tagline               text,
  logo_url              text,
  description           text,
  hero_title            text,
  hero_subtitle         text,
  hero_image_url        text,
  about_text            text,
  vision                text,
  mission               text,
  methodology           text,
  expertise_areas       text,   -- one item per line
  why_choose_text       text,
  faculty_name          text,
  faculty_title         text,
  faculty_photo_url     text,
  faculty_background    text,
  faculty_expertise     text,   -- one item per line
  faculty_bio           text,
  contact_email         text,
  whatsapp_number       text,
  phone_number          text,
  country_info          text,
  address               text,
  social_facebook       text,
  social_instagram      text,
  social_youtube        text,
  social_linkedin       text,
  social_x              text,
  footer_text           text,
  privacy_policy        text,
  terms_conditions      text,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

drop trigger if exists trg_settings_updated on public.website_settings;
create trigger trg_settings_updated before update on public.website_settings
  for each row execute function public.set_updated_at();

insert into public.website_settings (id, academy_name, faculty_name, faculty_title)
values (1, 'Chemistry Academy', 'Dr. Ketul Kumawat', 'Founder & Chemistry Faculty')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- 3. courses
-- ---------------------------------------------------------------------
create table if not exists public.courses (
  id                 uuid primary key default gen_random_uuid(),
  slug               text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title              text not null check (char_length(title) between 2 and 200),
  category           text,                 -- e.g. "School", "Entrance Exam"
  target_exam        text,                 -- e.g. "Grade 11", "JEE", "NEET"
  board_or_syllabus  text,                 -- e.g. "CBSE / IB / Cambridge" (configurable)
  short_description  text,
  description        text,
  who_should_join    text,
  topics             text,                 -- one topic per line
  syllabus           text,                 -- one syllabus item per line
  duration           text,
  schedule           text,
  teaching_format    text default 'Live online classes on Zoom',
  price              numeric(12, 2) check (price is null or price >= 0),
  currency           text not null default 'AED' check (currency ~ '^[A-Z]{3}$'),
  status             text not null default 'available' check (status in ('available', 'coming_soon')),
  is_published       boolean not null default false,
  is_featured        boolean not null default false,
  image_url          text,
  faqs               jsonb not null default '[]'::jsonb,   -- [{ "q": "...", "a": "..." }]
  sort_order         int not null default 0,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index if not exists idx_courses_published on public.courses (is_published, sort_order);
create index if not exists idx_courses_category on public.courses (category);

drop trigger if exists trg_courses_updated on public.courses;
create trigger trg_courses_updated before update on public.courses
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 4. enquiries
-- ---------------------------------------------------------------------
create table if not exists public.enquiries (
  id                uuid primary key default gen_random_uuid(),
  enquiry_code      text not null unique
                    default ('ENQ-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  full_name         text not null check (char_length(full_name) between 2 and 120),
  email             text not null check (char_length(email) between 5 and 200),
  country           text not null check (char_length(country) between 2 and 100),
  whatsapp          text not null check (char_length(whatsapp) between 7 and 20),
  course_id         uuid references public.courses (id) on delete set null,
  course_name       text,                  -- snapshot so the name survives course deletion
  grade             text,
  preferred_timing  text,
  message           text,
  status            text not null default 'new'
                    check (status in ('new', 'contacted', 'interested', 'payment_pending',
                                      'payment_verified', 'enrolled', 'not_interested')),
  is_read           boolean not null default false,
  admin_notes       text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists idx_enquiries_created on public.enquiries (created_at desc);
create index if not exists idx_enquiries_status on public.enquiries (status);
create index if not exists idx_enquiries_course on public.enquiries (course_id);
create index if not exists idx_enquiries_country on public.enquiries (country);
create index if not exists idx_enquiries_email on public.enquiries (lower(email));

drop trigger if exists trg_enquiries_updated on public.enquiries;
create trigger trg_enquiries_updated before update on public.enquiries
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 5. students  (administrative records – there is NO student login)
-- ---------------------------------------------------------------------
create table if not exists public.students (
  id               uuid primary key default gen_random_uuid(),
  enquiry_id       uuid references public.enquiries (id) on delete set null,
  full_name        text not null check (char_length(full_name) between 2 and 120),
  email            text,
  whatsapp         text,
  country          text,
  course_id        uuid references public.courses (id) on delete set null,
  enrollment_date  date not null default current_date,
  payment_status   text not null default 'pending'
                   check (payment_status in ('pending', 'partial', 'paid', 'refunded')),
  status           text not null default 'active'
                   check (status in ('active', 'inactive', 'completed', 'suspended')),
  notes            text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists idx_students_course on public.students (course_id);
create index if not exists idx_students_status on public.students (status);

drop trigger if exists trg_students_updated on public.students;
create trigger trg_students_updated before update on public.students
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 6. batches
-- ---------------------------------------------------------------------
create table if not exists public.batches (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 2 and 160),
  course_id   uuid references public.courses (id) on delete set null,
  class_days  text,                         -- e.g. "Mon, Wed, Fri"
  start_time  time,
  end_time    time,
  timezone    text not null default 'Asia/Dubai',
  start_date  date,
  end_date    date,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date)
);

create index if not exists idx_batches_course on public.batches (course_id);
create index if not exists idx_batches_active on public.batches (is_active);

drop trigger if exists trg_batches_updated on public.batches;
create trigger trg_batches_updated before update on public.batches
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 7. batch_students  (which student belongs to which batch)
-- ---------------------------------------------------------------------
create table if not exists public.batch_students (
  id          uuid primary key default gen_random_uuid(),
  batch_id    uuid not null references public.batches (id) on delete cascade,
  student_id  uuid not null references public.students (id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique (batch_id, student_id)
);

create index if not exists idx_batch_students_student on public.batch_students (student_id);

-- ---------------------------------------------------------------------
-- 8. zoom_classes  (PRIVATE – Zoom links/passcodes are admin-only)
-- ---------------------------------------------------------------------
create table if not exists public.zoom_classes (
  id                uuid primary key default gen_random_uuid(),
  title             text not null check (char_length(title) between 2 and 200),
  course_id         uuid references public.courses (id) on delete set null,
  batch_id          uuid references public.batches (id) on delete set null,
  class_date        date not null,
  start_time        time not null,
  duration_minutes  int not null default 60 check (duration_minutes between 5 and 600),
  timezone          text not null default 'Asia/Dubai',
  zoom_link         text,
  zoom_meeting_id   text,
  zoom_passcode     text,
  notes             text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists idx_zoom_classes_date on public.zoom_classes (class_date);
create index if not exists idx_zoom_classes_batch on public.zoom_classes (batch_id);

drop trigger if exists trg_zoom_updated on public.zoom_classes;
create trigger trg_zoom_updated before update on public.zoom_classes
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 9. study_materials
-- ---------------------------------------------------------------------
create table if not exists public.study_materials (
  id            uuid primary key default gen_random_uuid(),
  title         text not null check (char_length(title) between 2 and 200),
  description   text,
  course_id     uuid references public.courses (id) on delete set null,
  batch_id      uuid references public.batches (id) on delete set null,
  file_path     text not null unique,        -- path inside the private "study-materials" bucket
  file_name     text,
  file_size     bigint,
  visibility    text not null default 'enrolled' check (visibility in ('public', 'enrolled')),
  is_published  boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists idx_materials_course on public.study_materials (course_id);
create index if not exists idx_materials_public on public.study_materials (visibility, is_published);

drop trigger if exists trg_materials_updated on public.study_materials;
create trigger trg_materials_updated before update on public.study_materials
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 10. testimonials
-- ---------------------------------------------------------------------
create table if not exists public.testimonials (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (char_length(name) between 2 and 120),
  role_or_grade text,
  country       text,
  content       text not null check (char_length(content) between 5 and 2000),
  rating        int check (rating is null or rating between 1 and 5),
  is_published  boolean not null default false,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists idx_testimonials_published on public.testimonials (is_published, sort_order);

drop trigger if exists trg_testimonials_updated on public.testimonials;
create trigger trg_testimonials_updated before update on public.testimonials
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 11. Public enquiry submission (the ONLY way the public can write data)
--     Validates input again on the database side, blocks duplicates and spam.
-- ---------------------------------------------------------------------
create or replace function public.submit_enquiry(
  p_full_name  text,
  p_email      text,
  p_country    text,
  p_whatsapp   text,
  p_course_id  uuid default null,
  p_grade      text default null,
  p_timing     text default null,
  p_message    text default null
)
returns table (out_code text, is_duplicate boolean)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_course_name text;
  v_existing    text;
  v_code        text;
  v_recent      int;
begin
  if char_length(trim(coalesce(p_full_name, ''))) < 2 then raise exception 'invalid_name'; end if;
  if trim(coalesce(p_email, '')) !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'invalid_email'; end if;
  if char_length(trim(coalesce(p_country, ''))) < 2 then raise exception 'invalid_country'; end if;
  if trim(coalesce(p_whatsapp, '')) !~ '^\+[0-9]{7,15}$' then raise exception 'invalid_whatsapp'; end if;

  if p_course_id is not null then
    select c.title into v_course_name
    from public.courses c
    where c.id = p_course_id and c.is_published;
    if v_course_name is null then raise exception 'invalid_course'; end if;
  else
    v_course_name := 'General enquiry';
  end if;

  -- Same person + same course within 10 minutes = duplicate submission
  select e.enquiry_code into v_existing
  from public.enquiries e
  where lower(e.email) = lower(trim(p_email))
    and e.course_id is not distinct from p_course_id
    and e.created_at > now() - interval '10 minutes'
  order by e.created_at desc
  limit 1;

  if v_existing is not null then
    return query select v_existing, true;
    return;
  end if;

  -- Simple spam protection: max 5 enquiries per email per hour
  select count(*) into v_recent
  from public.enquiries e
  where lower(e.email) = lower(trim(p_email))
    and e.created_at > now() - interval '1 hour';
  if v_recent >= 5 then raise exception 'rate_limited'; end if;

  insert into public.enquiries
    (full_name, email, country, whatsapp, course_id, course_name, grade, preferred_timing, message)
  values (
    left(trim(p_full_name), 120),
    left(lower(trim(p_email)), 200),
    left(trim(p_country), 100),
    trim(p_whatsapp),
    p_course_id,
    v_course_name,
    nullif(left(trim(coalesce(p_grade, '')), 120), ''),
    nullif(left(trim(coalesce(p_timing, '')), 160), ''),
    nullif(left(trim(coalesce(p_message, '')), 2000), '')
  )
  returning enquiries.enquiry_code into v_code;

  return query select v_code, false;
end;
$$;

revoke all on function public.submit_enquiry(text, text, text, text, uuid, text, text, text) from public;
grant execute on function public.submit_enquiry(text, text, text, text, uuid, text, text, text)
  to anon, authenticated;

-- ---------------------------------------------------------------------
-- 12. ROW LEVEL SECURITY
-- ---------------------------------------------------------------------
alter table public.profiles          enable row level security;
alter table public.website_settings  enable row level security;
alter table public.courses           enable row level security;
alter table public.enquiries         enable row level security;
alter table public.students          enable row level security;
alter table public.batches           enable row level security;
alter table public.batch_students    enable row level security;
alter table public.zoom_classes      enable row level security;
alter table public.study_materials   enable row level security;
alter table public.testimonials      enable row level security;

-- profiles: users see only themselves; admins see everyone. Nobody can change a role from the website.
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated using (id = auth.uid());

drop policy if exists "profiles_admin_all" on public.profiles;
create policy "profiles_admin_all" on public.profiles
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- website_settings: public read, admin write
drop policy if exists "settings_public_read" on public.website_settings;
create policy "settings_public_read" on public.website_settings
  for select to anon, authenticated using (true);

drop policy if exists "settings_admin_all" on public.website_settings;
create policy "settings_admin_all" on public.website_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- courses: public sees published only; admin everything
drop policy if exists "courses_public_read" on public.courses;
create policy "courses_public_read" on public.courses
  for select to anon, authenticated using (is_published);

drop policy if exists "courses_admin_all" on public.courses;
create policy "courses_admin_all" on public.courses
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- testimonials: public sees published only; admin everything
drop policy if exists "testimonials_public_read" on public.testimonials;
create policy "testimonials_public_read" on public.testimonials
  for select to anon, authenticated using (is_published);

drop policy if exists "testimonials_admin_all" on public.testimonials;
create policy "testimonials_admin_all" on public.testimonials
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- batches: public may see ACTIVE batches of published courses (name + timing only, nothing private)
drop policy if exists "batches_public_read" on public.batches;
create policy "batches_public_read" on public.batches
  for select to anon, authenticated
  using (
    is_active
    and exists (select 1 from public.courses c where c.id = batches.course_id and c.is_published)
  );

drop policy if exists "batches_admin_all" on public.batches;
create policy "batches_admin_all" on public.batches
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- study_materials: public sees only published + public; admin everything
drop policy if exists "materials_public_read" on public.study_materials;
create policy "materials_public_read" on public.study_materials
  for select to anon, authenticated using (is_published and visibility = 'public');

drop policy if exists "materials_admin_all" on public.study_materials;
create policy "materials_admin_all" on public.study_materials
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ADMIN-ONLY tables (no public policy at all => the public can never read them)
drop policy if exists "enquiries_admin_all" on public.enquiries;
create policy "enquiries_admin_all" on public.enquiries
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "students_admin_all" on public.students;
create policy "students_admin_all" on public.students
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "batch_students_admin_all" on public.batch_students;
create policy "batch_students_admin_all" on public.batch_students
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "zoom_classes_admin_all" on public.zoom_classes;
create policy "zoom_classes_admin_all" on public.zoom_classes
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------
-- 12b. TABLE PERMISSIONS (GRANTs)
--      Newer Supabase projects do not give the API roles access to new tables automatically.
--      RLS (above) still decides which ROWS each person may see or change.
-- ---------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

-- Logged-in users: access is limited to admins by the RLS policies
grant select, insert, update, delete on all tables in schema public to authenticated;

-- Visitors: read-only access to the public tables (RLS limits it to published rows)
grant select on public.courses, public.testimonials, public.website_settings,
                public.batches, public.study_materials to anon;

grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.submit_enquiry(text, text, text, text, uuid, text, text, text)
  to anon, authenticated;

alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;

-- Make sure the anonymous role cannot touch private tables even by mistake
revoke all on public.enquiries, public.students, public.batch_students,
              public.zoom_classes, public.profiles from anon;

-- ---------------------------------------------------------------------
-- 13. STORAGE (file uploads)
--     site-assets      = PUBLIC bucket  (logo, faculty photo, course images)
--     study-materials  = PRIVATE bucket (PDFs, served only through signed URLs)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-assets', 'site-assets', true, 5242880,
        array['image/png', 'image/jpeg', 'image/webp', 'image/gif'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('study-materials', 'study-materials', false, 52428800, array['application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- site-assets: anyone can view, only admins can upload / change / delete
drop policy if exists "site_assets_public_read" on storage.objects;
create policy "site_assets_public_read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'site-assets');

drop policy if exists "site_assets_admin_insert" on storage.objects;
create policy "site_assets_admin_insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'site-assets' and public.is_admin());

drop policy if exists "site_assets_admin_update" on storage.objects;
create policy "site_assets_admin_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'site-assets' and public.is_admin())
  with check (bucket_id = 'site-assets' and public.is_admin());

drop policy if exists "site_assets_admin_delete" on storage.objects;
create policy "site_assets_admin_delete" on storage.objects
  for delete to authenticated using (bucket_id = 'site-assets' and public.is_admin());

-- study-materials: admins can do everything
drop policy if exists "materials_admin_select" on storage.objects;
create policy "materials_admin_select" on storage.objects
  for select to authenticated using (bucket_id = 'study-materials' and public.is_admin());

drop policy if exists "materials_admin_insert" on storage.objects;
create policy "materials_admin_insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'study-materials' and public.is_admin());

drop policy if exists "materials_admin_update" on storage.objects;
create policy "materials_admin_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'study-materials' and public.is_admin())
  with check (bucket_id = 'study-materials' and public.is_admin());

drop policy if exists "materials_admin_delete" on storage.objects;
create policy "materials_admin_delete" on storage.objects
  for delete to authenticated using (bucket_id = 'study-materials' and public.is_admin());

-- study-materials: the public may only get a signed URL for files the admin marked
-- as published AND public. Everything else stays private.
drop policy if exists "materials_public_signed_read" on storage.objects;
create policy "materials_public_signed_read" on storage.objects
  for select to anon, authenticated
  using (
    bucket_id = 'study-materials'
    and exists (
      select 1 from public.study_materials m
      where m.file_path = storage.objects.name
        and m.is_published
        and m.visibility = 'public'
    )
  );

-- =====================================================================
--  AFTER running this script, make yourself an admin (see README.md):
--
--    1. Supabase -> Authentication -> Users -> "Add user" (email + password)
--    2. Run this in the SQL editor with YOUR email:
--
--       update public.profiles set role = 'admin' where email = 'you@example.com';
--
--    3. Supabase -> Authentication -> Sign In / Providers -> turn OFF "Allow new users to sign up"
-- =====================================================================
