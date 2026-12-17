-- Optional Migration: Student Cosmetics & Shop Purchases synced across family devices
-- Stores purchased avatars, themes, avatar frames, and titles per student.
-- Note: Local IndexedDB fallback works immediately even before running this SQL.

create table if not exists public.student_cosmetics (
  student_id uuid primary key references public.student_profiles(id) on delete cascade,
  family_id uuid not null references public.family_settings(family_id) on delete cascade,
  owned_items text[] not null default '{}',
  equipped_theme text not null default 'sky',
  equipped_frame text not null default 'classic',
  equipped_title text,
  updated_at timestamptz not null default now()
);

create index if not exists idx_student_cosmetics_family
  on public.student_cosmetics (family_id);

alter table public.student_cosmetics enable row level security;

drop policy if exists "student_cosmetics_family_select" on public.student_cosmetics;
create policy "student_cosmetics_family_select"
  on public.student_cosmetics for select
  using (family_id = auth.uid());

drop policy if exists "student_cosmetics_family_insert" on public.student_cosmetics;
create policy "student_cosmetics_family_insert"
  on public.student_cosmetics for insert
  with check (family_id = auth.uid());

drop policy if exists "student_cosmetics_family_update" on public.student_cosmetics;
create policy "student_cosmetics_family_update"
  on public.student_cosmetics for update
  using (family_id = auth.uid())
  with check (family_id = auth.uid());

drop policy if exists "student_cosmetics_family_delete" on public.student_cosmetics;
create policy "student_cosmetics_family_delete"
  on public.student_cosmetics for delete
  using (family_id = auth.uid());

grant select, insert, update, delete on public.student_cosmetics to authenticated;
