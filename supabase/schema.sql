create table public.courses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  code text not null,
  name text not null,
  attended_classes integer not null default 0 check (attended_classes >= 0),
  total_classes integer not null default 0 check (total_classes >= 0),
  min_attendance_pct integer not null default 75
    check (min_attendance_pct between 1 and 100),
  color text not null default '#397e69',
  constraint courses_attended_not_over_total
    check (attended_classes <= total_classes),
  constraint courses_user_id_id_key unique (user_id, id)
);

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id uuid not null,
  title text not null,
  due_date date not null,
  priority text not null check (priority in ('Low', 'Medium', 'High')),
  status text not null
    check (status in ('Not started', 'In progress', 'Completed')),
  constraint assignments_course_owner_fkey
    foreign key (user_id, course_id)
    references public.courses (user_id, id)
    on delete cascade
);

alter table public.courses enable row level security;
alter table public.assignments enable row level security;

revoke all privileges on table public.courses, public.assignments
  from anon, authenticated;
grant select, insert, update, delete
  on table public.courses, public.assignments
  to authenticated;

create policy "Users can select their courses"
  on public.courses for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users can insert their courses"
  on public.courses for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Users can update their courses"
  on public.courses for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Users can delete their courses"
  on public.courses for delete to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can select their assignments"
  on public.assignments for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users can insert their assignments"
  on public.assignments for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Users can update their assignments"
  on public.assignments for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Users can delete their assignments"
  on public.assignments for delete to authenticated
  using ((select auth.uid()) = user_id);
