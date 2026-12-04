-- ============================================================================
-- GEN Z FOR MK — OFFICIAL ORGANISATIONAL WEBSITE
-- PostgreSQL Schema, Role-Based Permissions, Row Level Security & Storage
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. ADMINISTRATIVE PROFILES & ROLES
-- ----------------------------------------------------------------------------
create table if not exists public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role text not null default 'viewer' check (role in ('super_admin', 'editor', 'coordinator', 'viewer')),
  assigned_region text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.admin_profiles enable row level security;

-- Security-definer helpers to avoid recursive RLS lookups
create or replace function public.is_active_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.admin_profiles
    where id = auth.uid()
      and is_active = true
  );
$$;

create or replace function public.has_admin_role(allowed_roles text[])
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.admin_profiles
    where id = auth.uid()
      and is_active = true
      and role = any(allowed_roles)
  );
$$;

-- Admin profile policies
create policy "Admins can view own profile or super_admin views all"
  on public.admin_profiles for select
  to authenticated
  using (id = auth.uid() or public.has_admin_role(array['super_admin']));

create policy "Only super_admin can insert admin profiles"
  on public.admin_profiles for insert
  to authenticated
  with check (public.has_admin_role(array['super_admin']));

create policy "Only super_admin can update admin profiles"
  on public.admin_profiles for update
  to authenticated
  using (public.has_admin_role(array['super_admin']))
  with check (public.has_admin_role(array['super_admin']));

create policy "Only super_admin can delete admin profiles"
  on public.admin_profiles for delete
  to authenticated
  using (public.has_admin_role(array['super_admin']));

-- ----------------------------------------------------------------------------
-- 2. ADMINISTRATIVE AUDIT LOGS
-- ----------------------------------------------------------------------------
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  actor_email text not null,
  action text not null,
  entity_type text not null,
  entity_label text not null,
  created_at timestamptz not null default now()
);

alter table public.admin_audit_logs enable row level security;

create policy "Active admins can view audit logs"
  on public.admin_audit_logs for select
  to authenticated
  using (public.is_active_admin());

create policy "Active admins can append audit logs"
  on public.admin_audit_logs for insert
  to authenticated
  with check (public.is_active_admin() and actor_id = auth.uid());

-- ----------------------------------------------------------------------------
-- 3. LEADERSHIP DIRECTORY
-- ----------------------------------------------------------------------------
create table if not exists public.leadership_profiles (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  position_title text not null,
  hierarchy_level text not null check (hierarchy_level in ('national', 'regional', 'district', 'structure')),
  structure_unit text not null default 'National Executive Structure',
  region text not null default 'National',
  district text,
  short_bio text not null,
  photo_url text,
  contact_email text,
  social_x text,
  social_linkedin text,
  show_contact boolean not null default false,
  display_order integer not null default 100,
  is_published boolean not null default true,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.leadership_profiles enable row level security;

create policy "Public can read published leadership profiles"
  on public.leadership_profiles for select
  to anon, authenticated
  using (is_published = true or public.is_active_admin());

create policy "Authorised admins can manage leadership profiles"
  on public.leadership_profiles for all
  to authenticated
  using (public.has_admin_role(array['super_admin', 'editor', 'coordinator']))
  with check (public.has_admin_role(array['super_admin', 'editor', 'coordinator']));

-- ----------------------------------------------------------------------------
-- 4. MEMBERSHIP REGISTRATIONS (PRIVATE PII — NEVER PUBLICLY READABLE)
-- ----------------------------------------------------------------------------
create table if not exists public.membership_registrations (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(trim(full_name)) >= 2),
  email text not null check (position('@' in email) > 1),
  phone text not null check (char_length(trim(phone)) >= 9),
  region text not null,
  district text not null,
  areas_of_interest text[] not null default '{}',
  participation_type text not null default 'member' check (participation_type in ('member', 'volunteer', 'campus_mobiliser', 'professional_network')),
  notes text,
  consent_granted boolean not null check (consent_granted = true),
  status text not null default 'pending' check (status in ('pending', 'verified', 'archived')),
  created_at timestamptz not null default now()
);

alter table public.membership_registrations enable row level security;

create policy "Public can submit membership registration with explicit consent"
  on public.membership_registrations for insert
  to anon, authenticated
  with check (consent_granted = true and status = 'pending');

create policy "Only authorised admins can view membership records"
  on public.membership_registrations for select
  to authenticated
  using (public.has_admin_role(array['super_admin', 'coordinator']));

create policy "Only authorised admins can update membership status"
  on public.membership_registrations for update
  to authenticated
  using (public.has_admin_role(array['super_admin', 'coordinator']))
  with check (public.has_admin_role(array['super_admin', 'coordinator']));

create policy "Only super_admin can delete membership records"
  on public.membership_registrations for delete
  to authenticated
  using (public.has_admin_role(array['super_admin']));

-- ----------------------------------------------------------------------------
-- 5. NEWS & ANNOUNCEMENTS
-- ----------------------------------------------------------------------------
create table if not exists public.news_articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  headline text not null,
  excerpt text not null,
  content text not null,
  category text not null check (category in ('News Article', 'Official Announcement', 'Press Release', 'Organisational Update')),
  author text not null default 'National Communications Desk',
  featured_image_url text,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  is_placeholder boolean not null default false,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.news_articles enable row level security;

create policy "Public can read published news articles"
  on public.news_articles for select
  to anon, authenticated
  using (is_published = true or public.is_active_admin());

create policy "Editors and super_admins can manage news"
  on public.news_articles for all
  to authenticated
  using (public.has_admin_role(array['super_admin', 'editor']))
  with check (public.has_admin_role(array['super_admin', 'editor']));

-- ----------------------------------------------------------------------------
-- 6. OUR ACTIVITIES & INITIATIVES
-- ----------------------------------------------------------------------------
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null,
  description text not null,
  activity_date date not null,
  location text not null,
  region text not null default 'National',
  category text not null check (category in ('Youth Mobilisation', 'Community Engagement', 'Projects & Campaigns', 'Civic Leadership', 'Campus Outreach')),
  status text not null check (status in ('Upcoming', 'Current Initiative', 'Past Activity')),
  cover_image_url text,
  gallery_urls text[] not null default '{}',
  is_published boolean not null default true,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.activities enable row level security;

create policy "Public can view published activities"
  on public.activities for select
  to anon, authenticated
  using (is_published = true or public.is_active_admin());

create policy "Authorised admins can manage activities"
  on public.activities for all
  to authenticated
  using (public.has_admin_role(array['super_admin', 'editor', 'coordinator']))
  with check (public.has_admin_role(array['super_admin', 'editor', 'coordinator']));

-- ----------------------------------------------------------------------------
-- 7. EVENTS & PRIVATE EVENT REGISTRATIONS
-- ----------------------------------------------------------------------------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null,
  description text not null,
  event_date timestamptz not null,
  end_date timestamptz,
  venue text not null,
  district text not null,
  region text not null default 'Central',
  image_url text,
  category text not null default 'Youth Assembly',
  registration_open boolean not null default true,
  capacity integer,
  is_published boolean not null default true,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.events enable row level security;

create policy "Public can view published events"
  on public.events for select
  to anon, authenticated
  using (is_published = true or public.is_active_admin());

create policy "Authorised admins can manage events"
  on public.events for all
  to authenticated
  using (public.has_admin_role(array['super_admin', 'editor', 'coordinator']))
  with check (public.has_admin_role(array['super_admin', 'editor', 'coordinator']));

create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) >= 2),
  email text not null check (position('@' in email) > 1),
  phone text not null check (char_length(trim(phone)) >= 9),
  district text not null,
  chapter_or_institution text,
  consent_granted boolean not null check (consent_granted = true),
  reference_code text not null,
  created_at timestamptz not null default now()
);

alter table public.event_registrations enable row level security;

create policy "Public can submit event registration for open published events"
  on public.event_registrations for insert
  to anon, authenticated
  with check (
    consent_granted = true
    and exists (
      select 1 from public.events e
      where e.id = event_id
        and e.is_published = true
        and e.registration_open = true
    )
  );

create policy "Only authorised admins can view event participants"
  on public.event_registrations for select
  to authenticated
  using (public.has_admin_role(array['super_admin', 'coordinator']));

create policy "Only super_admin can delete event registrations"
  on public.event_registrations for delete
  to authenticated
  using (public.has_admin_role(array['super_admin']));

-- ----------------------------------------------------------------------------
-- 8. REPORTS LIBRARY
-- ----------------------------------------------------------------------------
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  category text not null check (category in ('Activity Reports', 'Annual Reports', 'Project Reports', 'Organisational Updates', 'Official Publications')),
  file_url text not null,
  file_size_label text not null default 'PDF Document',
  published_date date not null default current_date,
  is_public boolean not null default true,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.reports enable row level security;

create policy "Public can view authorised public reports"
  on public.reports for select
  to anon, authenticated
  using (is_public = true or public.is_active_admin());

create policy "Editors and super_admins can manage reports"
  on public.reports for all
  to authenticated
  using (public.has_admin_role(array['super_admin', 'editor']))
  with check (public.has_admin_role(array['super_admin', 'editor']));

-- ----------------------------------------------------------------------------
-- 9. DOCUMENTS & RESOURCES CENTRE
-- ----------------------------------------------------------------------------
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  category text not null check (category in ('Organisational Guidelines', 'Resolutions', 'Policies', 'Official Resources', 'Downloadable Forms')),
  file_url text not null,
  file_size_label text not null default 'PDF Document',
  version_label text not null default 'v1.0',
  published_date date not null default current_date,
  is_public boolean not null default true,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.documents enable row level security;

create policy "Public can view authorised public documents"
  on public.documents for select
  to anon, authenticated
  using (is_public = true or public.is_active_admin());

create policy "Editors and super_admins can manage documents"
  on public.documents for all
  to authenticated
  using (public.has_admin_role(array['super_admin', 'editor']))
  with check (public.has_admin_role(array['super_admin', 'editor']));

-- ----------------------------------------------------------------------------
-- 10. CONTACT INQUIRIES (PRIVATE — ADMIN ACCESS ONLY)
-- ----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(trim(full_name)) >= 2),
  email text not null check (position('@' in email) > 1),
  phone text,
  subject text not null,
  message text not null check (char_length(trim(message)) >= 10),
  status text not null default 'unread' check (status in ('unread', 'reviewed', 'archived')),
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

create policy "Public can submit contact messages"
  on public.contact_messages for insert
  to anon, authenticated
  with check (status = 'unread');

create policy "Active admins can read and update contact messages"
  on public.contact_messages for select
  to authenticated
  using (public.is_active_admin());

create policy "Authorised admins can update contact message status"
  on public.contact_messages for update
  to authenticated
  using (public.has_admin_role(array['super_admin', 'editor', 'coordinator']))
  with check (public.has_admin_role(array['super_admin', 'editor', 'coordinator']));

-- ----------------------------------------------------------------------------
-- 11. DASHBOARD OVERVIEW RPC (SAFE AGGREGATE COUNTS FOR ACTIVE ADMINS)
-- ----------------------------------------------------------------------------
create or replace function public.get_executive_dashboard_counts()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  if not public.is_active_admin() then
    raise exception 'Unauthorised access to executive metrics';
  end if;

  select jsonb_build_object(
    'total_members', (select count(*) from public.membership_registrations),
    'published_news', (select count(*) from public.news_articles where is_published = true),
    'upcoming_events', (select count(*) from public.events where event_date >= now() and is_published = true),
    'uploaded_reports', (select count(*) from public.reports),
    'uploaded_documents', (select count(*) from public.documents),
    'leadership_profiles', (select count(*) from public.leadership_profiles),
    'unread_messages', (select count(*) from public.contact_messages where status = 'unread')
  ) into result;

  return result;
end;
$$;

-- ----------------------------------------------------------------------------
-- 12. SUPABASE STORAGE BUCKETS & POLICIES
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values
  ('public-media', 'public-media', true),
  ('public-publications', 'public-publications', true)
on conflict (id) do nothing;

create policy "Public read access on public-media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'public-media');

create policy "Admins upload/manage public-media"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'public-media' and public.has_admin_role(array['super_admin', 'editor', 'coordinator']))
  with check (bucket_id = 'public-media' and public.has_admin_role(array['super_admin', 'editor', 'coordinator']));

create policy "Public read access on public-publications"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'public-publications');

create policy "Editors upload/manage public-publications"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'public-publications' and public.has_admin_role(array['super_admin', 'editor']))
  with check (bucket_id = 'public-publications' and public.has_admin_role(array['super_admin', 'editor']));
