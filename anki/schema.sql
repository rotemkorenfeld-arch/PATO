-- Tables for the flashcard app in PATO/anki. Run once in the Supabase SQL editor.
create table public.anki_docs(
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 k text not null check(k in('courses','boxes','meta')),
 id text not null check(id ~ '^[A-Za-z0-9_-]{1,64}$'),
 d jsonb not null default '{}'::jsonb check(jsonb_typeof(d)='object' and pg_column_size(d)<400000),
 del boolean not null default false,
 updated_at timestamptz not null default now(),
 primary key(user_id,k,id));
comment on table public.anki_docs is 'Flashcard app (PATO/anki): courses, boxes of cards and daily log. Only the learner can read or change their own rows.';
create index anki_docs_changed on public.anki_docs(user_id,updated_at);
alter table public.anki_docs enable row level security;
revoke all on public.anki_docs from anon,authenticated;
grant select,insert,update,delete on public.anki_docs to authenticated;
create policy "anki own: read" on public.anki_docs for select to authenticated using((select auth.uid())=user_id);
create policy "anki own: add" on public.anki_docs for insert to authenticated with check((select auth.uid())=user_id);
create policy "anki own: change" on public.anki_docs for update to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
create policy "anki own: remove" on public.anki_docs for delete to authenticated using((select auth.uid())=user_id);
create function public.anki_stamp() returns trigger language plpgsql set search_path='' as $$begin new.updated_at=clock_timestamp();return new;end$$;
revoke all on function public.anki_stamp() from public,anon,authenticated;
create trigger anki_stamp before insert or update on public.anki_docs for each row execute function public.anki_stamp();

-- pictures: a private bucket, each learner in a folder named after their id
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('anki-images','anki-images',false,4194304,array['image/jpeg','image/png','image/webp','image/gif']);
create policy "anki images own: read" on storage.objects for select to authenticated using(bucket_id='anki-images' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "anki images own: add" on storage.objects for insert to authenticated with check(bucket_id='anki-images' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "anki images own: remove" on storage.objects for delete to authenticated using(bucket_id='anki-images' and (storage.foldername(name))[1]=(select auth.uid())::text);
