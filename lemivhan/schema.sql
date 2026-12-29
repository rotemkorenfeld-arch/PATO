-- התקדמות הלומדים באתר "מדעי היסוד, למבחן" (lemivhan/). שורה לכל לומד ולכל קורס, וכל לומד רואה ומשנה רק את שלו.
create table public.study_progress(
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 course text not null check(course ~ '^[a-z0-9_-]{1,32}$'),
 data jsonb not null default '{}'::jsonb check(jsonb_typeof(data)='object' and pg_column_size(data)<200000),
 updated_at timestamptz not null default now(),
 primary key(user_id,course));
comment on table public.study_progress is 'Progress in the unified study site (PATO/lemivhan), one row per learner and course. Only the learner can read or change their own rows.';
alter table public.study_progress enable row level security;
revoke all on public.study_progress from anon,authenticated;
grant select,insert,update,delete on public.study_progress to authenticated;
create policy "study own: read" on public.study_progress for select to authenticated using((select auth.uid())=user_id);
create policy "study own: add" on public.study_progress for insert to authenticated with check((select auth.uid())=user_id);
create policy "study own: change" on public.study_progress for update to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
create policy "study own: remove" on public.study_progress for delete to authenticated using((select auth.uid())=user_id);
