-- ULIST: cơ sở dữ liệu. Chạy một lần trong Supabase > SQL Editor.
-- Mọi bảng đều bật RLS. Trình duyệt chỉ đọc và ghi được những gì các quy tắc dưới đây cho phép.

-- ========== Cài đặt ==========
create table public.settings (key text primary key, val jsonb not null);
insert into public.settings values
  ('domains', '["vnu.edu.vn"]'),                                   -- đuôi email được đăng ký
  ('weights', '{"task":40,"qual":30,"help":15,"meet":15}'),         -- trọng số bốn tiêu chí
  ('shop', '{"scarf":18,"cap":40,"glass":24,"phone":30,"bow":16,"beanie":22,"bag":60,"bgsan":14,"bgchieu":14}');

-- ========== Bảng ==========
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null, name text not null check (length(name) between 1 and 80),
  kind text not null default 'sv' check (kind in ('sv','gv')),
  khoa text not null default '' check (length(khoa) <= 80), year text not null default '' check (length(year) <= 30),
  roles text[] not null default '{}' check (cardinality(roles) <= 8), style text not null default '' check (length(style) <= 80),
  free text[] not null default '{}' check (cardinality(free) <= 4), why jsonb not null default '{}',
  color text not null default 'grey' check (color in ('grey','purple','mint','pink','yellow','blue','peach')),
  wear jsonb not null default '{}', own text[] not null default '{}',
  xp int not null default 0, bread int not null default 20,
  race boolean not null default false, seeking boolean not null default true,
  consent_at timestamptz, created_at timestamptz not null default now()
);
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 3 and 100), about text not null default '' check (length(about) <= 1200),
  kind text not null check (kind in ('Học phần','Nghiên cứu','Cuộc thi','Ngoại khóa')), cls text not null default '' check (length(cls) <= 40),
  topic text not null default '' check (length(topic) <= 40), free text[] not null default '{}',
  lead uuid references public.profiles on delete set null, due date not null, close_on date,
  lv int not null default 2 check (lv between 1 and 5), graded boolean not null default false, open boolean not null default true,
  phase text not null default 'work' check (phase in ('work','remind','propose','done')), final jsonb, closed_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.members (project_id uuid references public.projects on delete cascade, user_id uuid references public.profiles on delete cascade, joined_at timestamptz not null default now(), primary key (project_id, user_id));
create table public.tasks (
  id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects on delete cascade,
  title text not null check (length(title) between 2 and 140), role text not null, pt numeric not null default 2 check (pt in (1,2,3)),
  who uuid references public.profiles on delete set null, buddy uuid references public.profiles on delete set null, reviewer uuid references public.profiles on delete set null,
  status text not null default 'todo' check (status in ('todo','doing','review','done')), due date not null, late boolean not null default false, newbie boolean not null default false,
  steps jsonb not null default '[]' check (jsonb_typeof(steps) = 'array' and pg_column_size(steps) < 6000), ev text not null default '' check (length(ev) <= 300),
  done_at timestamptz, created_at timestamptz not null default now()
);
create table public.applications (
  id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects on delete cascade, task_id uuid references public.tasks on delete set null,
  user_id uuid not null references public.profiles on delete cascade, from_id uuid not null references public.profiles on delete cascade,
  kind text not null check (kind in ('apply','invite')), msg text not null default '' check (length(msg) <= 800),
  status text not null default 'new' check (status in ('new','ok','no')), created_at timestamptz not null default now()
);
create unique index on public.applications (project_id, user_id) where status = 'new';
create table public.messages (id bigint generated always as identity primary key, project_id uuid not null references public.projects on delete cascade, user_id uuid references public.profiles on delete set null, kind text not null default 'text' check (kind in ('text','ai')), body text not null check (length(body) between 1 and 2000), data jsonb, created_at timestamptz not null default now());
create table public.dms (id bigint generated always as identity primary key, from_id uuid not null references public.profiles on delete cascade, to_id uuid not null references public.profiles on delete cascade, body text not null check (length(body) between 1 and 1000), seen boolean not null default false, created_at timestamptz not null default now());
create table public.sections (id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects on delete cascade, pos double precision not null default 1, title text not null default 'Mục mới' check (length(title) <= 160), who uuid references public.profiles on delete set null, status text not null default 'todo' check (status in ('todo','doing','done')), html text not null default '' check (length(html) <= 60000), updated_by uuid references public.profiles on delete set null, updated_at timestamptz not null default now());
create table public.comments (id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects on delete cascade, section_id uuid references public.sections on delete cascade, user_id uuid references public.profiles on delete set null, kind text not null default 'text' check (kind in ('text','ai')), body text not null check (length(body) between 1 and 1200), status text not null default 'new' check (status in ('new','ok','skip')), created_at timestamptz not null default now());
create table public.meetings (id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects on delete cascade, title text not null check (length(title) between 1 and 100), starts_at timestamptz not null, link text not null default '' check (link = '' or (link ~ '^https://' and length(link) <= 300)), note text not null default '' check (length(note) <= 4000), created_by uuid references public.profiles on delete set null, created_at timestamptz not null default now());
create table public.attendance (meeting_id uuid references public.meetings on delete cascade, user_id uuid references public.profiles on delete cascade, at timestamptz not null default now(), primary key (meeting_id, user_id));
create table public.files (id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects on delete cascade, user_id uuid references public.profiles on delete set null, name text not null check (length(name) between 1 and 120), url text not null check (url ~ '^https://' and length(url) <= 600), created_at timestamptz not null default now());
create table public.evidence (id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects on delete cascade, user_id uuid not null references public.profiles on delete cascade, added_by uuid references public.profiles on delete set null, confirmer uuid not null references public.profiles on delete cascade, title text not null check (length(title) between 3 and 140), link text not null check (length(link) between 2 and 300), crit text not null check (crit in ('task','help')), ok boolean not null default false, created_at timestamptz not null default now(), check (confirmer <> user_id));
create table public.peer (project_id uuid references public.projects on delete cascade, rater uuid references public.profiles on delete cascade, ratee uuid references public.profiles on delete cascade, score int not null check (score in (2,4,5)), primary key (project_id, rater, ratee), check (rater <> ratee));
create table public.adjusts (id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects on delete cascade, user_id uuid not null references public.profiles on delete cascade, to_pct int not null check (to_pct between 1 and 95), why text not null check (length(why) between 10 and 400), status text not null default 'open' check (status in ('open','ok','no')), decided_at timestamptz, created_at timestamptz not null default now());
create unique index on public.adjusts (project_id, user_id) where status = 'open';
create table public.adjust_votes (adjust_id uuid references public.adjusts on delete cascade, user_id uuid references public.profiles on delete cascade, ok boolean not null, primary key (adjust_id, user_id));
create table public.confirms (project_id uuid references public.projects on delete cascade, user_id uuid references public.profiles on delete cascade, at timestamptz not null default now(), primary key (project_id, user_id));
create table public.badges (id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles on delete cascade, project_id uuid references public.projects on delete set null, role text not null, title text not null, by_n int not null, created_at timestamptz not null default now());
create table public.ailog (id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects on delete cascade, user_id uuid references public.profiles on delete set null, body text not null check (length(body) between 1 and 300), created_at timestamptz not null default now());
create table public.reports (project_id uuid references public.projects on delete cascade, teacher_email text not null, sent_by uuid references public.profiles on delete set null, data jsonb not null, sent_at timestamptz not null default now(), primary key (project_id, teacher_email));
create index on public.members (user_id); create index on public.tasks (project_id); create index on public.messages (project_id, id); create index on public.dms (to_id, id); create index on public.dms (from_id, id); create index on public.sections (project_id); create index on public.applications (user_id);

-- ========== Hàm kiểm tra quyền ==========
create function public.is_member(p uuid) returns boolean language sql stable security definer set search_path = '' as $$ select exists (select 1 from public.members where project_id = p and user_id = auth.uid()) $$;
create function public.is_lead(p uuid) returns boolean language sql stable security definer set search_path = '' as $$ select exists (select 1 from public.projects where id = p and lead = auth.uid()) $$;
create function public.can_see(p uuid) returns boolean language sql stable security definer set search_path = '' as $$ select exists (select 1 from public.projects x where x.id = p and ((x.open and x.phase = 'work') or exists (select 1 from public.members m where m.project_id = p and m.user_id = auth.uid()) or exists (select 1 from public.applications a where a.project_id = p and a.user_id = auth.uid()))) $$;
create function public.phase_of(p uuid) returns text language sql stable security definer set search_path = '' as $$ select phase from public.projects where id = p $$;
create function public.my_email() returns text language sql stable security definer set search_path = '' as $$ select lower(email) from public.profiles where id = auth.uid() $$;

-- ========== Đăng ký: chỉ nhận email trường ==========
create function public.on_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
declare d text := lower(split_part(new.email, '@', 2));
begin
  if not exists (select 1 from public.settings s where s.key = 'domains' and s.val ? d) then raise exception 'ULIST chỉ nhận email @vnu.edu.vn'; end if;
  insert into public.profiles (id, email, name) values (new.id, lower(new.email), left(coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), nullif(trim(new.raw_user_meta_data->>'name'), ''), split_part(new.email, '@', 1)), 80));
  return new;
end $$;
create trigger ulist_new_user after insert on auth.users for each row execute function public.on_new_user();
-- Không cho đổi sang email ngoài trường
create function public.on_user_email() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.settings s where s.key = 'domains' and s.val ? lower(split_part(new.email, '@', 2))) then raise exception 'ULIST chỉ nhận email @vnu.edu.vn'; end if;
  update public.profiles set email = lower(new.email) where id = new.id; return new;
end $$;
create trigger ulist_user_email after update of email on auth.users for each row when (old.email is distinct from new.email) execute function public.on_user_email();

-- ========== Chặn sửa việc sai quy tắc ==========
create function public.guard_task() returns trigger language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); lead_ boolean := public.is_lead(new.project_id);
begin
  if me is null or current_setting('ulist.rpc', true) = '1' then return new; end if;
  if public.phase_of(new.project_id) <> 'work' then raise exception 'Dự án đang chốt đóng góp nên bảng việc đã khóa.'; end if;
  if new.who is not null and not exists (select 1 from public.members where project_id = new.project_id and user_id = new.who) then raise exception 'Người này chưa ở trong nhóm.'; end if;
  if new.status in ('review','done') then raise exception 'Hãy bấm “Báo đã xong” để bạn khác xem trước.'; end if;
  if tg_op = 'INSERT' then new.late := false; new.done_at := null; new.reviewer := null; return new; end if;
  if new.project_id <> old.project_id then raise exception 'Không chuyển việc sang dự án khác được.'; end if;
  if old.status in ('review','done') then raise exception 'Việc này đã báo xong nên không sửa được.'; end if;
  if not lead_ and old.who is distinct from me and not (old.who is null and (new.who = me or new.who is null)) then raise exception 'Việc này của bạn khác. Chỉ người nhận việc hoặc trưởng nhóm sửa được.'; end if;
  if not lead_ and new.pt <> old.pt then raise exception 'Chỉ trưởng nhóm đổi được cỡ việc.'; end if;
  new.late := old.late; return new;
end $$;
create trigger guard_task before insert or update on public.tasks for each row execute function public.guard_task();
create function public.touch_section() returns trigger language plpgsql security definer set search_path = '' as $$
begin if auth.uid() is null or current_setting('ulist.rpc', true) = '1' then return new; end if; if public.phase_of(new.project_id) = 'done' then raise exception 'Dự án đã chốt nên tài liệu không sửa được nữa.'; end if; new.updated_at := now(); new.updated_by := auth.uid(); if tg_op = 'UPDATE' then new.project_id := old.project_id; end if; return new; end $$;
create trigger touch_section before insert or update on public.sections for each row execute function public.touch_section();

-- ========== Quyền trên bảng ==========
do $$ declare t text; begin
  foreach t in array array['settings','profiles','projects','members','tasks','applications','messages','dms','sections','comments','meetings','attendance','files','evidence','peer','adjusts','adjust_votes','confirms','badges','ailog','reports'] loop
    execute format('alter table public.%I enable row level security', t); execute format('revoke all on public.%I from anon, authenticated', t);
  end loop; end $$;

grant select (id, name, kind, khoa, year, roles, style, free, why, color, wear, race, seeking, created_at) on public.profiles to authenticated;
grant update (name, kind, khoa, year, roles, style, free, why, color, race, seeking, consent_at) on public.profiles to authenticated;
create policy r on public.profiles for select to authenticated using (true);
create policy u on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

grant select on public.projects to authenticated; grant update (title, about, cls, topic, free, due, lv, graded, open) on public.projects to authenticated;
create policy r on public.projects for select to authenticated using (public.can_see(id));
create policy u on public.projects for update to authenticated using (lead = auth.uid() and phase <> 'done') with check (lead = auth.uid());

grant select on public.members to authenticated; create policy r on public.members for select to authenticated using (public.can_see(project_id));

grant select, delete on public.tasks to authenticated; grant insert (project_id, title, role, pt, who, buddy, due, newbie, steps, status), update (title, role, pt, who, buddy, due, newbie, steps, status) on public.tasks to authenticated;
create policy r on public.tasks for select to authenticated using (public.is_member(project_id) or (who is null and public.can_see(project_id)));
create policy i on public.tasks for insert to authenticated with check (public.is_member(project_id));
create policy u on public.tasks for update to authenticated using (public.is_member(project_id)) with check (public.is_member(project_id));
create policy d on public.tasks for delete to authenticated using (public.is_lead(project_id) and status in ('todo','doing') and public.phase_of(project_id) = 'work');

grant select on public.applications to authenticated; create policy r on public.applications for select to authenticated using (user_id = auth.uid() or public.is_member(project_id));

grant select on public.messages to authenticated; grant insert (project_id, user_id, kind, body, data) on public.messages to authenticated;
create policy r on public.messages for select to authenticated using (public.is_member(project_id));
create policy i on public.messages for insert to authenticated with check (user_id = auth.uid() and public.is_member(project_id));

grant select on public.dms to authenticated; grant insert (from_id, to_id, body), update (seen) on public.dms to authenticated;
create policy r on public.dms for select to authenticated using (auth.uid() in (from_id, to_id));
create policy i on public.dms for insert to authenticated with check (from_id = auth.uid() and to_id <> auth.uid());
create policy u on public.dms for update to authenticated using (to_id = auth.uid()) with check (to_id = auth.uid());

grant select, delete on public.sections to authenticated; grant insert (project_id, pos, title, who, status, html), update (pos, title, who, status, html) on public.sections to authenticated;
create policy r on public.sections for select to authenticated using (public.is_member(project_id));
create policy i on public.sections for insert to authenticated with check (public.is_member(project_id));
create policy u on public.sections for update to authenticated using (public.is_member(project_id)) with check (public.is_member(project_id));
create policy d on public.sections for delete to authenticated using (public.is_member(project_id) and (who = auth.uid() or public.is_lead(project_id)) and public.phase_of(project_id) <> 'done');

grant select on public.comments to authenticated; grant insert (project_id, section_id, user_id, kind, body) on public.comments to authenticated;
create policy r on public.comments for select to authenticated using (public.is_member(project_id));
create policy i on public.comments for insert to authenticated with check (user_id = auth.uid() and public.is_member(project_id) and public.phase_of(project_id) <> 'done');

grant select on public.meetings to authenticated; grant insert (project_id, title, starts_at, link, created_by), update (title, link, note) on public.meetings to authenticated;
create policy r on public.meetings for select to authenticated using (public.is_member(project_id));
create policy i on public.meetings for insert to authenticated with check (created_by = auth.uid() and public.is_member(project_id) and public.phase_of(project_id) in ('work','remind'));
create policy u on public.meetings for update to authenticated using (public.is_member(project_id)) with check (public.is_member(project_id));
grant select on public.attendance to authenticated; create policy r on public.attendance for select to authenticated using (exists (select 1 from public.meetings m where m.id = meeting_id));

grant select, delete on public.files to authenticated; grant insert (project_id, user_id, name, url) on public.files to authenticated;
create policy r on public.files for select to authenticated using (public.is_member(project_id));
create policy i on public.files for insert to authenticated with check (user_id = auth.uid() and public.is_member(project_id));
create policy d on public.files for delete to authenticated using (user_id = auth.uid() and public.is_member(project_id));

grant select, delete on public.evidence to authenticated; grant insert (project_id, user_id, added_by, confirmer, title, link, crit) on public.evidence to authenticated;
create policy r on public.evidence for select to authenticated using (public.is_member(project_id));
create policy i on public.evidence for insert to authenticated with check (added_by = auth.uid() and public.is_member(project_id) and public.phase_of(project_id) in ('work','remind') and exists (select 1 from public.members m where m.project_id = evidence.project_id and m.user_id = evidence.user_id) and exists (select 1 from public.members m where m.project_id = evidence.project_id and m.user_id = evidence.confirmer));
create policy d on public.evidence for delete to authenticated using (added_by = auth.uid() and not ok);

grant select on public.peer to authenticated; create policy r on public.peer for select to authenticated using (rater = auth.uid());   -- không ai xem được câu trả lời của người khác
grant select on public.adjusts, public.adjust_votes, public.confirms to authenticated;
create policy r on public.adjusts for select to authenticated using (public.is_member(project_id));
create policy r on public.adjust_votes for select to authenticated using (exists (select 1 from public.adjusts a where a.id = adjust_id));
create policy r on public.confirms for select to authenticated using (public.is_member(project_id));
grant select on public.badges to authenticated; create policy r on public.badges for select to authenticated using (true);
grant select on public.ailog to authenticated; grant insert (project_id, user_id, body) on public.ailog to authenticated;
create policy r on public.ailog for select to authenticated using (public.is_member(project_id));
create policy i on public.ailog for insert to authenticated with check (user_id = auth.uid() and public.is_member(project_id));
grant select on public.reports to authenticated; create policy r on public.reports for select to authenticated using (teacher_email = public.my_email() or public.is_member(project_id));

-- ========== Tính phần trăm đóng góp (chỉ chạy trên máy chủ) ==========
create function public._parts(p uuid) returns table (uid uuid, task numeric, qual numeric, help numeric, meet numeric) language sql stable security definer set search_path = '' as $$
  with w as (select (val->>'task')::numeric t, (val->>'qual')::numeric q, (val->>'help')::numeric h, (val->>'meet')::numeric m from public.settings where key = 'weights'),
  r as (select m.user_id uid,
      coalesce((select sum(t.pt * case when t.late then .8 else 1 end) from public.tasks t where t.project_id = p and t.who = m.user_id and t.status = 'done'), 0) + 1.5 * (select count(*) from public.evidence e where e.project_id = p and e.user_id = m.user_id and e.ok and e.crit = 'task') tk,
      coalesce((select avg(score) from public.peer where project_id = p and ratee = m.user_id), 4.2) q,
      (select count(*) from public.comments c where c.project_id = p and c.user_id = m.user_id and c.kind = 'text' and c.status = 'ok') + 2 * (select count(*) from public.evidence e where e.project_id = p and e.user_id = m.user_id and e.ok and e.crit = 'help') hp,
      (select count(*) from public.attendance a join public.meetings g on g.id = a.meeting_id where g.project_id = p and a.user_id = m.user_id) mt
    from public.members m where m.project_id = p),
  s as (select sum(tk) a, sum(tk * q) b, sum(hp) c, sum(mt) d, count(*) n from r)
  select r.uid, w.t * case when s.a > 0 then r.tk / s.a else 1.0 / s.n end, w.q * case when s.b > 0 then r.tk * r.q / s.b else 1.0 / s.n end, w.h * case when s.c > 0 then r.hp::numeric / s.c else 1.0 / s.n end, w.m * case when s.d > 0 then r.mt::numeric / s.d else 1.0 / s.n end from r, s, w $$;

create function public._round100(v jsonb, total int) returns jsonb language sql immutable set search_path = '' as $$
  with a as (select key k, value::text::numeric x from jsonb_each(v)), s as (select nullif(sum(x), 0) t, count(*) n from a),
  b as (select k, coalesce(x / s.t, 1.0 / s.n) * total e from a, s), f as (select k, floor(e + 1e-9) fl, e - floor(e + 1e-9) r from b),
  o as (select k, fl, row_number() over (order by r desc, k) rn from f)
  select jsonb_object_agg(k, (fl + case when rn <= total - (select sum(fl) from f) then 1 else 0 end)::int) from o $$;

create function public._shares(p uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v jsonb; a record; done_ jsonb := '{}'; rest jsonb;
begin
  select final into v from public.projects where id = p; if v is not null then return v; end if;
  select public._round100(jsonb_object_agg(uid, task + qual + help + meet), 100) into v from public._parts(p);
  for a in select user_id, to_pct from public.adjusts where project_id = p and status = 'ok' order by decided_at loop   -- tỉ lệ đã được cả nhóm đồng ý sửa
    if v ? a.user_id::text then
      done_ := done_ || jsonb_build_object(a.user_id::text, a.to_pct);
      select jsonb_object_agg(key, value) into rest from jsonb_each(v) where not done_ ? key;
      if rest is not null then v := done_ || public._round100(rest, greatest(0, 100 - (select sum(value::text::int)::int from jsonb_each(done_)))); end if;
    end if;
  end loop;
  return v;
end $$;

-- Đang làm: mỗi người chỉ xem được số của mình. Từ bước nhóm trao đổi: cả nhóm cùng xem.
create function public.my_share(p uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_member(p) then raise exception 'Bạn không ở trong nhóm này.'; end if;
  return (select jsonb_build_object('pct', (public._shares(p)->>auth.uid()::text)::int, 'task', round(task, 1), 'qual', round(qual, 1), 'help', round(help, 1), 'meet', round(meet, 1)) from public._parts(p) where uid = auth.uid());
end $$;
create function public.all_shares(p uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_member(p) then raise exception 'Bạn không ở trong nhóm này.'; end if;
  if public.phase_of(p) not in ('propose','done') then raise exception 'Chưa đến lúc xem tỉ lệ của cả nhóm.'; end if;
  return public._shares(p);
end $$;
-- Ai đã trả lời xong câu hỏi về đồng đội (không lộ câu trả lời)
create function public.peer_done(p uuid) returns setof uuid language sql stable security definer set search_path = '' as $$
  select rater from public.peer where project_id = p and public.is_member(p) group by rater having count(*) >= (select count(*) - 1 from public.members where project_id = p) $$;

-- ========== Thao tác ==========
create function public._say(p uuid, t text) returns void language sql security definer set search_path = '' as $$ insert into public.messages (project_id, user_id, kind, body) values (p, null, 'ai', t) $$;
create function public._name(u uuid) returns text language sql stable security definer set search_path = '' as $$ select name from public.profiles where id = u $$;

create function public.me() returns jsonb language sql stable security definer set search_path = '' as $$ select to_jsonb(x) from public.profiles x where id = auth.uid() $$;

create function public.create_project(j jsonb) returns uuid language plpgsql security definer set search_path = '' as $$
declare p uuid; t jsonb; n int := 0;
begin
  if auth.uid() is null then raise exception 'Bạn cần đăng nhập.'; end if;
  if (select count(*) from public.projects where lead = auth.uid() and phase <> 'done') >= 10 then raise exception 'Bạn đang dẫn 10 dự án chưa xong, hãy chốt bớt trước khi mở thêm.'; end if;
  if (j->>'due')::date < current_date then raise exception 'Hạn nộp phải từ hôm nay trở đi.'; end if;
  insert into public.projects (title, about, kind, cls, topic, free, lead, due, lv, graded, open)
    values (trim(j->>'title'), coalesce(j->>'about', ''), j->>'kind', coalesce(j->>'cls', ''), coalesce(j->>'topic', ''), coalesce(array(select jsonb_array_elements_text(j->'free')), '{}'), auth.uid(), (j->>'due')::date, coalesce((j->>'lv')::int, 2), j->>'kind' = 'Học phần', true) returning id into p;
  insert into public.members (project_id, user_id) values (p, auth.uid());
  perform set_config('ulist.rpc', '1', true);
  for t in select * from jsonb_array_elements(coalesce(j->'need', '[]')) loop n := n + 1; exit when n > 8;
    insert into public.tasks (project_id, title, role, pt, due, newbie, buddy) values (p, trim(t->>'title'), t->>'role', 2, least((j->>'due')::date, current_date + 7), coalesce((t->>'newbie')::boolean, false), case when (t->>'newbie')::boolean then auth.uid() end);
  end loop;
  perform set_config('ulist.rpc', '', true);
  insert into public.sections (project_id, pos, title, who, status) values (p, 1, '1. Ý tưởng', auth.uid(), 'doing');
  return p;
end $$;

create function public.apply_to(t uuid, m text) returns uuid language plpgsql security definer set search_path = '' as $$
declare k public.tasks; a uuid;
begin
  select * into k from public.tasks where id = t; if k.id is null or k.who is not null then raise exception 'Vị trí này đã có người nhận.'; end if;
  if not exists (select 1 from public.projects where id = k.project_id and open and phase = 'work') then raise exception 'Dự án này không nhận thêm người nữa.'; end if;
  if public.is_member(k.project_id) then raise exception 'Bạn đã ở trong nhóm này.'; end if;
  insert into public.applications (project_id, task_id, user_id, from_id, kind, msg) values (k.project_id, t, auth.uid(), auth.uid(), 'apply', trim(m)) returning id into a; return a;
exception when unique_violation then raise exception 'Bạn đã gửi lời xin vào nhóm này, đang chờ trả lời.';
end $$;
create function public.invite(p uuid, u uuid, t uuid, m text) returns uuid language plpgsql security definer set search_path = '' as $$
declare a uuid;
begin
  if not public.is_lead(p) then raise exception 'Chỉ trưởng nhóm gửi lời mời được.'; end if;
  if public.phase_of(p) <> 'work' then raise exception 'Dự án đang chốt đóng góp nên không thêm người.'; end if;
  if exists (select 1 from public.members where project_id = p and user_id = u) then raise exception 'Bạn ấy đã ở trong nhóm.'; end if;
  insert into public.applications (project_id, task_id, user_id, from_id, kind, msg) values (p, t, u, auth.uid(), 'invite', trim(m)) returning id into a; return a;
exception when unique_violation then raise exception 'Bạn ấy đang có một lời mời hoặc lời xin chưa trả lời.';
end $$;
create function public.answer(a uuid, yes boolean) returns uuid language plpgsql security definer set search_path = '' as $$
declare x public.applications; n int;
begin
  select * into x from public.applications where id = a for update; if x.id is null or x.status <> 'new' then raise exception 'Lời xin này đã được trả lời.'; end if;
  if x.kind = 'apply' and not public.is_lead(x.project_id) then raise exception 'Chỉ trưởng nhóm nhận người được.'; end if;
  if x.kind = 'invite' and x.user_id <> auth.uid() then raise exception 'Lời mời này không gửi cho bạn.'; end if;
  if not yes then update public.applications set status = 'no' where id = a; return x.project_id; end if;
  if public.phase_of(x.project_id) <> 'work' then raise exception 'Dự án đang chốt đóng góp nên không thêm người.'; end if;
  select count(*) into n from public.members where project_id = x.project_id; if n >= 15 then raise exception 'Nhóm đã đủ 15 người.'; end if;
  insert into public.members (project_id, user_id) values (x.project_id, x.user_id) on conflict do nothing; update public.applications set status = 'ok' where id = a;
  perform set_config('ulist.rpc', '1', true); update public.tasks set who = x.user_id, status = 'doing' where id = x.task_id and who is null; perform set_config('ulist.rpc', '', true);
  perform public._say(x.project_id, public._name(x.user_id) || ' đã vào nhóm' || coalesce(' và nhận việc “' || (select title from public.tasks where id = x.task_id and who = x.user_id) || '”', '') || '.');
  return x.project_id;
end $$;
create function public.withdraw(a uuid) returns void language sql security definer set search_path = '' as $$ delete from public.applications where id = a and from_id = auth.uid() and status = 'new' $$;
create function public.leave_project(p uuid, u uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  if u <> auth.uid() and not public.is_lead(p) then raise exception 'Chỉ trưởng nhóm bỏ thành viên được.'; end if;
  if public.phase_of(p) <> 'work' then raise exception 'Nhóm đang chốt đóng góp nên chưa rời được.'; end if;
  if (select lead from public.projects where id = p) = u then raise exception 'Trưởng nhóm không rời được. Bạn có thể xóa dự án.'; end if;
  perform set_config('ulist.rpc', '1', true); update public.tasks set who = null, status = 'todo', reviewer = null where project_id = p and who = u and status <> 'done'; perform set_config('ulist.rpc', '', true);
  delete from public.members where project_id = p and user_id = u; perform public._say(p, public._name(u) || ' đã rời nhóm.');
end $$;
create function public.delete_project(p uuid) returns void language plpgsql security definer set search_path = '' as $$
begin if not public.is_lead(p) then raise exception 'Chỉ trưởng nhóm xóa được dự án.'; end if; if public.phase_of(p) = 'done' then raise exception 'Dự án đã chốt nên được giữ lại làm minh chứng.'; end if; delete from public.projects where id = p; end $$;

create function public.submit_task(t uuid, e text) returns text language plpgsql security definer set search_path = '' as $$
declare k public.tasks; r uuid;
begin
  select * into k from public.tasks where id = t for update; if k.who is distinct from auth.uid() then raise exception 'Việc này không phải của bạn.'; end if;
  if k.status not in ('todo','doing') or public.phase_of(k.project_id) not in ('work','remind') then raise exception 'Việc này không báo xong được nữa.'; end if;
  if length(trim(coalesce(e, ''))) < 3 then raise exception 'Ghi lại phần bạn làm nằm ở đâu nhé.'; end if;
  select user_id into r from public.members m left join public.projects p on p.id = m.project_id where m.project_id = k.project_id and m.user_id <> auth.uid() order by (m.user_id = k.buddy) desc nulls last, (m.user_id = p.lead) desc, m.joined_at limit 1;
  perform set_config('ulist.rpc', '1', true);
  update public.tasks set ev = trim(e), late = current_date > due, status = case when r is null then 'done' else 'review' end, reviewer = r, done_at = now() where id = t;
  perform set_config('ulist.rpc', '', true); return public._name(r);
end $$;
create function public.review_task(t uuid, yes boolean, m text) returns void language plpgsql security definer set search_path = '' as $$
declare k public.tasks; first_ boolean;
begin
  select * into k from public.tasks where id = t for update; if k.status <> 'review' or not public.is_member(k.project_id) or k.who = auth.uid() then raise exception 'Bạn không xem được việc này.'; end if;
  if k.reviewer <> auth.uid() and not public.is_lead(k.project_id) then raise exception 'Việc này đang chờ % xem.', public._name(k.reviewer); end if;
  first_ := not exists (select 1 from public.tasks where who = k.who and status = 'done');
  perform set_config('ulist.rpc', '1', true); update public.tasks set status = case when yes then 'done' else 'doing' end, done_at = case when yes then done_at end where id = t; perform set_config('ulist.rpc', '', true);
  if yes then update public.profiles set xp = xp + case when first_ then 20 else 5 end, bread = bread + 2 where id = k.who; end if;
  if length(trim(coalesce(m, ''))) > 0 then insert into public.messages (project_id, user_id, kind, body) values (k.project_id, auth.uid(), 'text', left('Về việc “' || k.title || '”: ' || trim(m), 2000)); end if;
end $$;
create function public.comment_done(c uuid, yes boolean) returns void language plpgsql security definer set search_path = '' as $$
declare x public.comments; begin select * into x from public.comments where id = c;
  if not public.is_member(x.project_id) then raise exception 'Bạn không ở trong nhóm này.'; end if;
  if yes and x.user_id = auth.uid() and x.kind = 'text' then raise exception 'Bạn khác trong nhóm mới nhận góp ý của bạn được.'; end if;
  update public.comments set status = case when yes then 'ok' else 'skip' end where id = c and status = 'new'; end $$;
create function public.checkin(g uuid) returns void language plpgsql security definer set search_path = '' as $$
declare x public.meetings; begin select * into x from public.meetings where id = g; if x.id is null or not public.is_member(x.project_id) then raise exception 'Bạn không ở trong nhóm này.'; end if;
  if now() < x.starts_at - interval '20 minutes' then raise exception 'Chưa đến giờ họp.'; end if; if now() > x.starts_at + interval '4 hours' then raise exception 'Buổi họp đã qua nên không điểm danh được nữa.'; end if;
  insert into public.attendance (meeting_id, user_id) values (g, auth.uid()) on conflict do nothing; end $$;
create function public.ok_evidence(e uuid) returns void language plpgsql security definer set search_path = '' as $$
begin update public.evidence set ok = true where id = e and confirmer = auth.uid() and user_id <> auth.uid() and public.phase_of(project_id) in ('work','remind'); if not found then raise exception 'Bạn không xác nhận được minh chứng này.'; end if; end $$;

create function public.start_close(p uuid) returns void language plpgsql security definer set search_path = '' as $$
begin if not public.is_lead(p) then raise exception 'Chỉ trưởng nhóm bắt đầu chốt được.'; end if; if public.phase_of(p) <> 'work' then raise exception 'Nhóm đã bắt đầu chốt rồi.'; end if;
  update public.projects set phase = 'remind', close_on = current_date + 3, open = false where id = p;
  perform public._say(p, 'Còn ba ngày là chốt đóng góp. Các bạn vào mục Đóng góp để bổ sung minh chứng và trả lời câu hỏi về đồng đội nhé.'); end $$;
create function public.back_to_work(p uuid) returns void language plpgsql security definer set search_path = '' as $$
begin if not public.is_lead(p) or public.phase_of(p) <> 'remind' then raise exception 'Không quay lại được.'; end if; update public.projects set phase = 'work', close_on = null where id = p; end $$;
create function public.rate_peer(p uuid, u uuid, s int) returns void language plpgsql security definer set search_path = '' as $$
begin if not public.is_member(p) or public.phase_of(p) <> 'remind' or not exists (select 1 from public.members where project_id = p and user_id = u) then raise exception 'Chưa trả lời được câu này.'; end if;
  insert into public.peer values (p, auth.uid(), u, s) on conflict (project_id, rater, ratee) do update set score = excluded.score; end $$;
create function public.propose(p uuid) returns void language plpgsql security definer set search_path = '' as $$
declare n int; d int; c date;
begin
  if not public.is_member(p) or public.phase_of(p) <> 'remind' then raise exception 'Chưa đề xuất được lúc này.'; end if;
  select count(*) into n from public.members where project_id = p; select count(*) into d from public.peer_done(p); select close_on into c from public.projects where id = p;
  if n > 1 and d < n and current_date < c then raise exception 'Còn % bạn chưa trả lời câu hỏi về đồng đội. Đến ngày % thì vẫn đề xuất được.', n - d, to_char(c, 'DD/MM'); end if;
  perform set_config('ulist.rpc', '1', true); update public.tasks set status = 'done' where project_id = p and status = 'review'; perform set_config('ulist.rpc', '', true);
  update public.projects set phase = 'propose' where id = p; perform public._say(p, 'Đã có tỉ lệ đóng góp đề xuất. Cả nhóm vào xem, sửa nếu cần rồi cùng xác nhận nhé.');
  insert into public.ailog (project_id, user_id, body) values (p, auth.uid(), 'ULIST đề xuất tỉ lệ đóng góp cuối dự án theo bốn tiêu chí.');
end $$;
create function public.ask_adjust(p uuid, pct int, w text) returns void language plpgsql security definer set search_path = '' as $$
begin if not public.is_member(p) or public.phase_of(p) <> 'propose' then raise exception 'Chưa đề nghị sửa được lúc này.'; end if;
  if (select count(*) from public.members where project_id = p) < 2 then raise exception 'Nhóm một người thì luôn là 100%%.'; end if;
  insert into public.adjusts (project_id, user_id, to_pct, why) values (p, auth.uid(), pct, trim(w)); delete from public.confirms where project_id = p;
exception when unique_violation then raise exception 'Bạn đang có một đề nghị chưa được trả lời.'; end $$;
create function public.vote_adjust(a uuid, yes boolean) returns text language plpgsql security definer set search_path = '' as $$
declare x public.adjusts; n int; v int;
begin
  select * into x from public.adjusts where id = a for update; if x.id is null or not public.is_member(x.project_id) or x.status <> 'open' or x.user_id = auth.uid() then raise exception 'Bạn không trả lời được đề nghị này.'; end if;
  if not yes then update public.adjusts set status = 'no', decided_at = now() where id = a; return 'no'; end if;
  insert into public.adjust_votes values (a, auth.uid(), true) on conflict do nothing;
  select count(*) - 1 into n from public.members where project_id = x.project_id; select count(*) into v from public.adjust_votes where adjust_id = a;
  if v >= n then update public.adjusts set status = 'ok', decided_at = now() where id = a; delete from public.confirms where project_id = x.project_id; return 'ok'; end if; return 'wait';
end $$;
create function public.confirm_share(p uuid) returns boolean language plpgsql security definer set search_path = '' as $$
declare n int; c int; s jsonb; m record; r text; late_ boolean; ttl text;
begin
  perform 1 from public.projects where id = p for update;
  if not public.is_member(p) or public.phase_of(p) <> 'propose' then raise exception 'Chưa xác nhận được lúc này.'; end if;
  if exists (select 1 from public.adjusts where project_id = p and status = 'open') then raise exception 'Còn một đề nghị sửa chưa trả lời xong.'; end if;
  insert into public.confirms values (p, auth.uid()) on conflict do nothing;
  select count(*) into n from public.members where project_id = p; select count(*) into c from public.confirms where project_id = p; if c < n then return false; end if;
  s := public._shares(p); select title into ttl from public.projects where id = p; update public.projects set phase = 'done', final = s, closed_at = now(), open = false where id = p;
  for m in select user_id from public.members where project_id = p loop
    select role into r from public.tasks where project_id = p and who = m.user_id and status = 'done' group by role order by sum(pt) desc, role limit 1;
    select coalesce(bool_or(late or status <> 'done'), true) into late_ from public.tasks where project_id = p and who = m.user_id;
    update public.profiles set xp = xp + 180 + case when late_ then 0 else 40 end, bread = bread + 30 where id = m.user_id;
    if r is not null and n > 1 then insert into public.badges (user_id, project_id, role, title, by_n) values (m.user_id, p, r, ttl, n - 1); end if;
  end loop;
  perform public._say(p, 'Cả nhóm đã xác nhận. Dự án được chốt và huy hiệu đã vào hồ sơ từng bạn.'); return true;
end $$;
create function public.send_report(p uuid, mail text) returns void language plpgsql security definer set search_path = '' as $$
declare e text := lower(trim(mail)); d jsonb;
begin
  if not public.is_member(p) or public.phase_of(p) <> 'done' then raise exception 'Chỉ gửi được khi cả nhóm đã xác nhận.'; end if;
  if not exists (select 1 from public.settings s where s.key = 'domains' and s.val ? split_part(e, '@', 2)) then raise exception 'Hãy nhập email trường của giảng viên.'; end if;
  select jsonb_build_object('title', x.title, 'cls', x.cls, 'closed', x.closed_at, 'rows', (select jsonb_agg(jsonb_build_object('name', q.name, 'color', q.color, 'wear', q.wear, 'pct', (x.final->>q.id::text)::int,
      'done', (select count(*) from public.tasks t where t.project_id = p and t.who = q.id and t.status = 'done'), 'all', (select count(*) from public.tasks t where t.project_id = p and t.who = q.id), 'late', (select count(*) from public.tasks t where t.project_id = p and t.who = q.id and t.late),
      'meet', (select count(*) from public.attendance a join public.meetings g on g.id = a.meeting_id where g.project_id = p and a.user_id = q.id), 'meets', (select count(*) from public.meetings g where g.project_id = p),
      'ev', (select coalesce(jsonb_agg(v.title), '[]') from public.evidence v where v.project_id = p and v.user_id = q.id and v.ok)) order by (x.final->>q.id::text)::int desc) from public.members b join public.profiles q on q.id = b.user_id where b.project_id = p)) into d from public.projects x where x.id = p;
  insert into public.reports values (p, e, auth.uid(), d, now()) on conflict (project_id, teacher_email) do update set data = excluded.data, sent_at = now(), sent_by = excluded.sent_by;
end $$;

create function public.buy(i text) returns void language plpgsql security definer set search_path = '' as $$
declare c int; b int; o text[]; x int;
begin select (val->>i)::int into c from public.settings where key = 'shop'; if c is null then raise exception 'Không có món này.'; end if;
  select bread, own, xp into b, o, x from public.profiles where id = auth.uid() for update; if i = any(o) then raise exception 'Bạn đã có món này.'; end if; if i = 'bag' and x < 1500 then raise exception 'Món này mở ở cấp 8.'; end if;
  if b < c then raise exception 'Còn thiếu % Bánh Mì.', c - b; end if; update public.profiles set bread = bread - c, own = own || i where id = auth.uid(); end $$;
create function public.wear(j jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare k text; v text; o text[];
begin select own into o from public.profiles where id = auth.uid(); if jsonb_typeof(j) <> 'object' then raise exception 'Trang phục không hợp lệ.'; end if;
  for k, v in select * from jsonb_each_text(j) loop if k not in ('head','eyes','neck','back','bg') or not v = any(o) then raise exception 'Bạn chưa có món này.'; end if; end loop; update public.profiles set wear = j where id = auth.uid(); end $$;
create function public.board() returns table (id uuid, xp int) language sql stable security definer set search_path = '' as $$ select id, xp from public.profiles where race and auth.uid() is not null order by xp desc, created_at limit 50 $$;
create function public.delete_me() returns void language plpgsql security definer set search_path = '' as $$   -- xóa tài khoản và dữ liệu cá nhân
declare p record; n uuid;
begin
  for p in select id from public.projects where lead = auth.uid() loop
    select user_id into n from public.members where project_id = p.id and user_id <> auth.uid() order by joined_at limit 1;
    if n is null then delete from public.projects where id = p.id; else update public.projects set lead = n where id = p.id; end if;
  end loop;
  perform set_config('ulist.rpc', '1', true); delete from auth.users where id = auth.uid();
end $$;

-- ========== Ai được gọi hàm nào ==========
do $$ declare f record; begin
  for f in select p.oid::regprocedure s, p.proname n from pg_proc p where pronamespace = 'public'::regnamespace and prokind = 'f' and proowner = (select oid from pg_roles where rolname = current_user) loop
    execute format('revoke all on function %s from public, anon, authenticated', f.s);
    if f.n not like '\_%' and f.n not in ('on_new_user','on_user_email','guard_task','touch_section') then execute format('grant execute on function %s to authenticated', f.s); end if;
  end loop; end $$;

-- ========== Cập nhật theo thời gian thực ==========
do $$ declare t text; begin
  foreach t in array array['projects','members','tasks','applications','messages','dms','sections','comments','meetings','attendance','files','evidence','adjusts','adjust_votes','confirms','ailog','reports'] loop
    execute format('alter publication supabase_realtime add table public.%I', t);
  end loop; exception when undefined_object then raise notice 'Chưa có publication supabase_realtime'; end $$;

-- ULIST phần 4: tính ngày theo giờ Việt Nam. Máy chủ mặc định dùng giờ UTC, chậm hơn 7 tiếng,
-- nên nếu không có phần này thì báo xong việc lúc 0-7 giờ sáng hôm sau vẫn được tính là đúng hạn.
alter function public.create_project(jsonb) set timezone to 'Asia/Ho_Chi_Minh';
alter function public.submit_task(uuid, text) set timezone to 'Asia/Ho_Chi_Minh';
alter function public.start_close(uuid) set timezone to 'Asia/Ho_Chi_Minh';
alter function public.propose(uuid) set timezone to 'Asia/Ho_Chi_Minh';

-- ULIST phần 5: xác minh vai trò theo email VNU.
-- Email sinh viên bắt đầu bằng mã sinh viên (toàn số), email cán bộ, giảng viên bắt đầu bằng tên.
-- Tài khoản có email sinh viên không nhận vai giảng viên được, kể cả khi gọi thẳng API.
create function public.guard_kind() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.kind = 'gv' and split_part(new.email, '@', 1) ~ '^[0-9]{6,}' then raise exception 'Email này là email sinh viên nên không chọn được vai giảng viên.'; end if;
  return new;
end $$;
revoke all on function public.guard_kind() from public, anon, authenticated;
create trigger guard_kind before insert or update of kind, email on public.profiles for each row execute function public.guard_kind();

-- ULIST phần 6: chọn bao nhiêu vai trò cũng được, và bảng kết quả làm thử (chỉ chủ tài khoản đọc được).
alter table public.profiles drop constraint if exists profiles_roles_check;
alter table public.profiles add constraint profiles_roles_check check (cardinality(roles) <= 8);
create table public.tryouts (
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  part text not null check (part in ('soatloi','tailieu','noidung','thietke','khaosat','kehoach','tinhhuong')),
  score int not null check (score between 0 and max), max int not null check (max between 1 and 60),
  detail jsonb not null default '{}' check (length(detail::text) <= 4000), at timestamptz not null default now(),
  primary key (user_id, part)          -- chỉ giữ kết quả lần đầu, làm lại là để luyện
);
alter table public.tryouts enable row level security;
revoke all on public.tryouts from anon, authenticated;
grant select on public.tryouts to authenticated; grant insert (part, score, max, detail) on public.tryouts to authenticated;
create policy r on public.tryouts for select to authenticated using (user_id = (select auth.uid()));
create policy i on public.tryouts for insert to authenticated with check (user_id = (select auth.uid()));
