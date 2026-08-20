-- VibeLearn AI school auth, access mode, and activity tracking schema.
create extension if not exists pgcrypto;
create extension if not exists pg_trgm;
create extension if not exists vector;

create type public.user_role as enum ('student', 'teacher');

create table if not exists public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.campuses (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  unique (school_id, name)
);

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  campus_id uuid not null references public.campuses(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  unique (school_id, campus_id, name)
);

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  firebase_uid text not null unique,
  email text not null unique,
  role public.user_role not null,
  school_id uuid references public.schools(id) on delete restrict,
  campus_id uuid references public.campuses(id) on delete restrict,
  class_id uuid references public.classes(id) on delete restrict,
  school_name text,
  campus text,
  class_name text,
  created_at timestamptz not null default now(),
  constraint users_student_class_required check (role <> 'student' or (campus is not null and class_name is not null))
);

create table if not exists public.teacher_assignments (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.users(id) on delete cascade,
  class_id uuid references public.classes(id) on delete cascade,
  campus_id uuid references public.campuses(id) on delete cascade,
  class_name text not null,
  campus text not null,
  created_at timestamptz not null default now(),
  unique (teacher_id, class_name, campus)
);

create table if not exists public.student_activity (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.users(id) on delete cascade,
  class_id uuid references public.classes(id) on delete set null,
  campus_id uuid references public.campuses(id) on delete set null,
  subject text not null,
  topic text not null,
  activity_type text not null,
  score numeric,
  time_spent integer,
  last_active timestamptz not null default now(),
  created_at timestamptz not null default now(),
  metadata jsonb default '{}'::jsonb
);

create table if not exists public.teacher_activity (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.users(id) on delete cascade,
  class_id uuid references public.classes(id) on delete set null,
  campus_id uuid references public.campuses(id) on delete set null,
  activity_type text not null,
  description text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.conversation_memory (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  question text not null,
  answer text not null,
  language text not null,
  personality text not null,
  search_text text not null,
  embedding vector(1536),
  created_at timestamptz not null default now()
);

create table if not exists public.notebook_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  content text not null,
  source_conversation_id uuid references public.conversation_memory(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_users_firebase_uid on public.users(firebase_uid);
create index if not exists idx_users_class_campus on public.users(role, class_name, campus);
create index if not exists idx_teacher_assignments_match on public.teacher_assignments(teacher_id, class_name, campus);
create index if not exists idx_student_activity_student on public.student_activity(student_id, created_at desc);
create index if not exists idx_conversation_memory_search on public.conversation_memory using gin (search_text gin_trgm_ops);

create or replace function public.current_firebase_uid()
returns text
language sql
stable
as $$
  select coalesce(current_setting('request.jwt.claims', true)::jsonb ->> 'user_id', current_setting('request.jwt.claims', true)::jsonb ->> 'sub')
$$;

create or replace function public.current_school_user_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.users where firebase_uid = public.current_firebase_uid() limit 1
$$;

create or replace function public.current_school_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.users where firebase_uid = public.current_firebase_uid() limit 1
$$;

create or replace function public.teacher_matches_student(target_student_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.users teacher
    join public.teacher_assignments ta on ta.teacher_id = teacher.id
    join public.users student on student.id = target_student_id
    where teacher.firebase_uid = public.current_firebase_uid()
      and teacher.role = 'teacher'
      and student.role = 'student'
      and ta.class_name = student.class_name
      and ta.campus = student.campus
  )
$$;

alter table public.schools enable row level security;
alter table public.campuses enable row level security;
alter table public.classes enable row level security;
alter table public.users enable row level security;
alter table public.teacher_assignments enable row level security;
alter table public.student_activity enable row level security;
alter table public.teacher_activity enable row level security;
alter table public.conversation_memory enable row level security;
alter table public.notebook_entries enable row level security;

create policy "authenticated school members can read school rows" on public.schools for select using (public.current_school_user_id() is not null);
create policy "authenticated school members can read campus rows" on public.campuses for select using (public.current_school_user_id() is not null);
create policy "authenticated school members can read class rows" on public.classes for select using (public.current_school_user_id() is not null);

create policy "users read own profile" on public.users for select using (firebase_uid = public.current_firebase_uid());
create policy "teachers read matched students" on public.users for select using (role = 'student' and public.teacher_matches_student(id));

create policy "teachers read own assignments" on public.teacher_assignments for select using (teacher_id = public.current_school_user_id());

create policy "students read own activity" on public.student_activity for select using (student_id = public.current_school_user_id());
create policy "students insert own activity" on public.student_activity for insert with check (student_id = public.current_school_user_id());
create policy "teachers read matched student activity" on public.student_activity for select using (public.teacher_matches_student(student_id));

create policy "teachers write own teacher activity" on public.teacher_activity for insert with check (teacher_id = public.current_school_user_id() and public.current_school_role() = 'teacher');
create policy "teachers read own teacher activity" on public.teacher_activity for select using (teacher_id = public.current_school_user_id());

create policy "users read own conversations" on public.conversation_memory for select using (user_id is null or user_id = public.current_school_user_id());
create policy "users insert own conversations" on public.conversation_memory for insert with check (user_id is null or user_id = public.current_school_user_id());

create policy "users manage own notebook" on public.notebook_entries for all using (user_id = public.current_school_user_id()) with check (user_id = public.current_school_user_id());
