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

-- כניסות לאתר. שם מופיע רק למי שמחובר ולא ביקש להסתיר, ורק בעל האתר יכול לקרוא (use_stats).
create table public.site_use(
 id bigint generated always as identity primary key,
 uid uuid references auth.users(id) on delete cascade,
 visitor text check(visitor ~ '^[a-z0-9]{12,24}$'),
 started timestamptz not null default now(), seen timestamptz not null default now(),
 secs integer not null default 0, page text not null, device text not null, courses jsonb not null default '{}'::jsonb,
 check((uid is null) <> (visitor is null)));
comment on table public.site_use is 'Visits to PATO/lemivhan. uid only for signed-in learners who were told and did not opt out; otherwise a random browser number. Readable only through use_stats by the site owner.';
create index site_use_uid on public.site_use(uid,seen desc);
create index site_use_visitor on public.site_use(visitor,seen desc);
alter table public.site_use enable row level security;
revoke all on public.site_use from anon,authenticated;

create function public.use_owner() returns boolean language sql stable security definer set search_path to '' as
$$ select coalesce((select auth.uid())='40d7de18-db95-4f82-8f3a-e1cd7f81db09'::uuid,false) $$;

create function public.use_ping(v text,p text,d text,named boolean,back boolean) returns boolean language plpgsql security definer set search_path to '' as $$
declare s public.site_use; u uuid; g int;
begin
 if public.use_owner() then return true; end if;
 if v is null or v !~ '^[a-z0-9]{12,24}$' or d is null or d not in('phone','computer') or p is null or p not in('home','gen','phys','pharma','patho','mix','cards') then return false; end if;
 u := case when named then auth.uid() end;
 perform pg_advisory_xact_lock(hashtext(coalesce(u::text,v)));
 select * into s from public.site_use x where (case when u is null then x.visitor=v else x.uid=u end) and x.seen>now()-interval '30 minutes' order by x.seen desc limit 1;
 if found then
  g := round(extract(epoch from now()-s.seen))::int;
  if g>90 or back then g:=0; end if;
  update public.site_use set seen=now(),page=p,secs=secs+g,courses=jsonb_set(courses,array[s.page],to_jsonb(coalesce((courses->>s.page)::int,0)+g)) where id=s.id;
 else insert into public.site_use(uid,visitor,page,device) values(u,case when u is null then v end,p,d); end if;
 return false;
end $$;

create function public.use_forget() returns void language sql security definer set search_path to '' as
$$ delete from public.site_use where uid=(select auth.uid()) $$;

create function public.use_stats() returns jsonb language plpgsql stable security definer set search_path to '' as $$
begin
 if not public.use_owner() then return null; end if;
 return(with s as(select *,coalesce(uid::text,visitor) who,(started at time zone 'Asia/Jerusalem')::date as day from public.site_use),
  t as(select (now() at time zone 'Asia/Jerusalem')::date d),
  p as(select who,(array_agg(uid))[1] uid,count(*) n,sum(secs) secs,max(seen) last,(array_agg(device order by seen desc))[1] device from s group by who),
  c as(select who,e.key k,sum(e.value::int) secs from s,jsonb_each_text(s.courses) e group by 1,2)
 select jsonb_build_object(
  'live',(select count(distinct who) from s where seen>now()-interval '100 seconds'),
  'now',(select coalesce(jsonb_agg(jsonb_build_array(case when l.uid is not null then coalesce(a.raw_user_meta_data->>'full_name',a.raw_user_meta_data->>'name',split_part(a.email,'@',1)) end,l.device,l.page) order by l.started),'[]') from(select distinct on(who) * from s where seen>now()-interval '100 seconds' order by who,seen desc) l left join auth.users a on a.id=l.uid),
  'today',(select jsonb_build_array(count(*),count(distinct who),coalesce(sum(secs),0)) from s,t where day=t.d),
  'week',(select jsonb_build_array(count(*),count(distinct who),coalesce(sum(secs),0)) from s,t where day>t.d-7),
  'all',(select jsonb_build_array(count(*),count(distinct who),coalesce(sum(secs),0)) from s),
  'since',(select min(started) from s),
  'days',(select jsonb_agg(jsonb_build_array(g::date,(select count(*) from s where day=g::date),(select count(distinct who) from s where day=g::date)) order by g) from t,generate_series(t.d-13,t.d,interval '1 day') g),
  'courses',(select coalesce(jsonb_object_agg(k,x),'{}') from(select k,jsonb_build_array(count(*),sum(secs)) x from c where secs>0 group by k) q),
  'people',(select coalesce(jsonb_agg(jsonb_build_array(case when q.uid is not null then coalesce(a.raw_user_meta_data->>'full_name',a.raw_user_meta_data->>'name',split_part(a.email,'@',1)) end,q.device,q.n,q.secs,q.last,(select coalesce(jsonb_object_agg(c.k,c.secs),'{}') from c where c.who=q.who and c.secs>0)) order by q.last desc),'[]') from(select * from p order by last desc limit 200) q left join auth.users a on a.id=q.uid)));
end $$;
revoke all on function public.use_owner(),public.use_ping(text,text,text,boolean,boolean),public.use_forget(),public.use_stats() from public,anon,authenticated;
grant execute on function public.use_ping(text,text,text,boolean,boolean) to anon,authenticated;
grant execute on function public.use_forget(),public.use_stats() to authenticated;
