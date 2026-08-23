
-- ROLES
create type public.app_role as enum ('admin','moderator','user');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text not null,
  avatar_url text,
  bio text,
  interests text[] not null default '{}',
  skills text[] not null default '{}',
  location text,
  account_status text not null default 'active',
  personality_profile_id text,
  personality_linked boolean not null default false,
  personality_profile_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.profiles to anon;
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "profiles_public_read" on public.profiles for select using (true);
create policy "profiles_insert_own" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role);
$$;

create or replace function public.is_staff(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role in ('admin','moderator'));
$$;

create policy "roles_read_own" on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.is_staff(auth.uid()));
create policy "roles_admin_write" on public.user_roles for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create policy "profiles_admin_update" on public.profiles for update to authenticated
  using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

-- new user trigger
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    lower(coalesce(new.raw_user_meta_data->>'username', split_part(new.email,'@',1))) || '_' || substr(new.id::text,1,4),
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email,'@',1))
  )
  on conflict (id) do nothing;
  insert into public.user_roles (user_id, role) values (new.id, 'user') on conflict do nothing;
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- CATEGORIES
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  created_at timestamptz not null default now()
);
grant select on public.categories to anon;
grant select on public.categories to authenticated;
grant all on public.categories to service_role;
alter table public.categories enable row level security;
create policy "categories_read" on public.categories for select using (true);
create policy "categories_admin" on public.categories for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
grant insert, update, delete on public.categories to authenticated;

-- TOPICS
create table public.topics (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null default '',
  category_id uuid references public.categories(id) on delete set null,
  cover_image_url text,
  status text not null default 'draft',
  featured boolean not null default false,
  publish_at timestamptz,
  archive_at timestamptz,
  view_count integer not null default 0,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index topics_status_idx on public.topics(status, publish_at desc);
grant select on public.topics to anon;
grant select, insert, update, delete on public.topics to authenticated;
grant all on public.topics to service_role;
alter table public.topics enable row level security;
create policy "topics_public_read" on public.topics for select using (status in ('published','archived') or public.is_staff(auth.uid()));
create policy "topics_admin_write" on public.topics for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- PERSPECTIVES
create table public.perspectives (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.topics(id) on delete cascade,
  title text not null,
  description text not null default '',
  content text not null default '',
  sources text[] not null default '{}',
  display_order integer not null default 0,
  status text not null default 'published',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index perspectives_topic_idx on public.perspectives(topic_id, display_order);
grant select on public.perspectives to anon;
grant select, insert, update, delete on public.perspectives to authenticated;
grant all on public.perspectives to service_role;
alter table public.perspectives enable row level security;
create policy "perspectives_public_read" on public.perspectives for select using (status = 'published' or public.is_staff(auth.uid()));
create policy "perspectives_admin_write" on public.perspectives for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.perspective_participants (
  perspective_id uuid not null references public.perspectives(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (perspective_id, user_id)
);
grant select on public.perspective_participants to anon;
grant select, insert, delete on public.perspective_participants to authenticated;
grant all on public.perspective_participants to service_role;
alter table public.perspective_participants enable row level security;
create policy "pp_read" on public.perspective_participants for select using (true);
create policy "pp_join" on public.perspective_participants for insert to authenticated with check (user_id = auth.uid());
create policy "pp_leave" on public.perspective_participants for delete to authenticated using (user_id = auth.uid());

create table public.perspective_messages (
  id uuid primary key default gen_random_uuid(),
  perspective_id uuid not null references public.perspectives(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null,
  reply_to uuid references public.perspective_messages(id) on delete set null,
  created_at timestamptz not null default now(),
  deleted_at timestamptz,
  deleted_by uuid references auth.users(id) on delete set null
);
create index pm_persp_idx on public.perspective_messages(perspective_id, created_at desc);
grant select, insert, update, delete on public.perspective_messages to authenticated;
grant all on public.perspective_messages to service_role;
alter table public.perspective_messages enable row level security;
create policy "pm_read" on public.perspective_messages for select to authenticated using (true);
create policy "pm_insert" on public.perspective_messages for insert to authenticated with check (
  user_id = auth.uid()
  and length(trim(body)) between 1 and 2000
  and (select coalesce(count(*),0) from public.perspective_messages m
       where m.user_id = auth.uid() and m.created_at > now() - interval '20 seconds') < 8
  and exists (select 1 from public.profiles p where p.id = auth.uid() and p.account_status = 'active')
);
create policy "pm_update_own" on public.perspective_messages for update to authenticated
  using (user_id = auth.uid() or public.is_staff(auth.uid()))
  with check (user_id = auth.uid() or public.is_staff(auth.uid()));
create policy "pm_delete" on public.perspective_messages for delete to authenticated
  using (user_id = auth.uid() or public.is_staff(auth.uid()));

-- DIRECT MESSAGING
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  last_message_at timestamptz not null default now()
);
create table public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  last_read_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);
create or replace function public.is_conversation_member(_conversation_id uuid, _user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.conversation_members where conversation_id = _conversation_id and user_id = _user_id);
$$;
grant select, insert, update on public.conversations to authenticated;
grant all on public.conversations to service_role;
grant select, insert, update, delete on public.conversation_members to authenticated;
grant all on public.conversation_members to service_role;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
create policy "conv_read" on public.conversations for select to authenticated using (public.is_conversation_member(id, auth.uid()));
create policy "conv_insert" on public.conversations for insert to authenticated with check (true);
create policy "conv_update" on public.conversations for update to authenticated using (public.is_conversation_member(id, auth.uid())) with check (true);
create policy "cm_read" on public.conversation_members for select to authenticated using (user_id = auth.uid() or public.is_conversation_member(conversation_id, auth.uid()));
create policy "cm_insert" on public.conversation_members for insert to authenticated with check (true);
create policy "cm_update" on public.conversation_members for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create table public.direct_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);
create index dm_conv_idx on public.direct_messages(conversation_id, created_at desc);
grant select, insert, delete on public.direct_messages to authenticated;
grant all on public.direct_messages to service_role;
alter table public.direct_messages enable row level security;
create policy "dm_read" on public.direct_messages for select to authenticated using (public.is_conversation_member(conversation_id, auth.uid()));
create policy "dm_insert" on public.direct_messages for insert to authenticated
  with check (sender_id = auth.uid() and public.is_conversation_member(conversation_id, auth.uid()) and length(trim(body)) between 1 and 2000);
create policy "dm_delete" on public.direct_messages for delete to authenticated using (sender_id = auth.uid() or public.is_staff(auth.uid()));

-- POSTS
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id) on delete cascade,
  type text not null default 'thought',
  title text,
  body text not null,
  image_url text,
  category_id uuid references public.categories(id) on delete set null,
  created_at timestamptz not null default now()
);
create index posts_created_idx on public.posts(created_at desc);
grant select on public.posts to anon;
grant select, insert, update, delete on public.posts to authenticated;
grant all on public.posts to service_role;
alter table public.posts enable row level security;
create policy "posts_read" on public.posts for select using (true);
create policy "posts_insert" on public.posts for insert to authenticated with check (
  author_id = auth.uid() and length(trim(body)) between 1 and 5000
  and exists (select 1 from public.profiles p where p.id = auth.uid() and p.account_status = 'active')
);
create policy "posts_update_own" on public.posts for update to authenticated using (author_id = auth.uid()) with check (author_id = auth.uid());
create policy "posts_delete" on public.posts for delete to authenticated using (author_id = auth.uid() or public.is_staff(auth.uid()));

create table public.post_replies (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);
create index post_replies_idx on public.post_replies(post_id, created_at);
grant select on public.post_replies to anon;
grant select, insert, delete on public.post_replies to authenticated;
grant all on public.post_replies to service_role;
alter table public.post_replies enable row level security;
create policy "replies_read" on public.post_replies for select using (true);
create policy "replies_insert" on public.post_replies for insert to authenticated with check (author_id = auth.uid() and length(trim(body)) between 1 and 2000);
create policy "replies_delete" on public.post_replies for delete to authenticated using (author_id = auth.uid() or public.is_staff(auth.uid()));

create table public.reactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  target_type text not null,
  target_id uuid not null,
  kind text not null,
  created_at timestamptz not null default now(),
  unique (user_id, target_type, target_id, kind)
);
create index reactions_target_idx on public.reactions(target_type, target_id);
grant select on public.reactions to anon;
grant select, insert, delete on public.reactions to authenticated;
grant all on public.reactions to service_role;
alter table public.reactions enable row level security;
create policy "reactions_read" on public.reactions for select using (true);
create policy "reactions_write" on public.reactions for insert to authenticated with check (user_id = auth.uid());
create policy "reactions_delete" on public.reactions for delete to authenticated using (user_id = auth.uid());

create table public.follows (
  follower_id uuid not null references auth.users(id) on delete cascade,
  following_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id)
);
grant select on public.follows to anon;
grant select, insert, delete on public.follows to authenticated;
grant all on public.follows to service_role;
alter table public.follows enable row level security;
create policy "follows_read" on public.follows for select using (true);
create policy "follows_insert" on public.follows for insert to authenticated with check (follower_id = auth.uid() and follower_id <> following_id);
create policy "follows_delete" on public.follows for delete to authenticated using (follower_id = auth.uid());

create table public.saved_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_type text not null,
  item_id uuid not null,
  created_at timestamptz not null default now(),
  unique (user_id, item_type, item_id)
);
grant select, insert, delete on public.saved_items to authenticated;
grant all on public.saved_items to service_role;
alter table public.saved_items enable row level security;
create policy "saved_own" on public.saved_items for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  link text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications(user_id, created_at desc);
grant select, insert, update, delete on public.notifications to authenticated;
grant all on public.notifications to service_role;
alter table public.notifications enable row level security;
create policy "notif_read_own" on public.notifications for select to authenticated using (user_id = auth.uid());
create policy "notif_insert" on public.notifications for insert to authenticated with check (true);
create policy "notif_update_own" on public.notifications for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "notif_delete_own" on public.notifications for delete to authenticated using (user_id = auth.uid());

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  target_type text not null,
  target_id uuid not null,
  reason text not null,
  details text,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_by uuid references auth.users(id) on delete set null
);
grant select, insert, update on public.reports to authenticated;
grant all on public.reports to service_role;
alter table public.reports enable row level security;
create policy "reports_insert" on public.reports for insert to authenticated with check (reporter_id = auth.uid());
create policy "reports_staff_read" on public.reports for select to authenticated using (public.is_staff(auth.uid()));
create policy "reports_staff_update" on public.reports for update to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

create table public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references auth.users(id) on delete set null,
  target_user_id uuid references auth.users(id) on delete set null,
  action text not null,
  notes text,
  related_report_id uuid references public.reports(id) on delete set null,
  created_at timestamptz not null default now()
);
grant select, insert on public.moderation_actions to authenticated;
grant all on public.moderation_actions to service_role;
alter table public.moderation_actions enable row level security;
create policy "mod_staff_read" on public.moderation_actions for select to authenticated using (public.is_staff(auth.uid()));
create policy "mod_staff_insert" on public.moderation_actions for insert to authenticated with check (public.is_staff(auth.uid()) and actor_id = auth.uid());

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
grant select on public.announcements to anon;
grant select, insert, update, delete on public.announcements to authenticated;
grant all on public.announcements to service_role;
alter table public.announcements enable row level security;
create policy "ann_read" on public.announcements for select using (active or public.is_staff(auth.uid()));
create policy "ann_admin" on public.announcements for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- REALTIME
alter publication supabase_realtime add table public.perspective_messages;
alter publication supabase_realtime add table public.direct_messages;
alter publication supabase_realtime add table public.notifications;

-- DEMO CONTENT
insert into public.categories (name, slug, description) values
 ('Science','science','Research, discovery and the scientific method'),
 ('Technology','technology','Tools, systems and their effect on society'),
 ('Politics & Society','politics-society','Governance, rights and civic life'),
 ('Philosophy','philosophy','Ethics, meaning and reasoning'),
 ('Business','business','Markets, work and economics'),
 ('Creativity','creativity','Art, design and imagination'),
 ('Culture','culture','Traditions, media and identity'),
 ('Education','education','Learning and knowledge systems'),
 ('Environment','environment','Climate, ecology and sustainability'),
 ('AI','ai','Artificial intelligence and its implications'),
 ('Health & Humanity','health-humanity','Wellbeing, medicine and care'),
 ('Other','other','Everything else worth discussing');

insert into public.topics (title, slug, description, category_id, status, featured, publish_at)
select 'CJP Protest','cjp-protest','Explore different perspectives surrounding the ongoing discussion.', id,'published', true, now() - interval '2 days'
from public.categories where slug = 'politics-society';

insert into public.topics (title, slug, description, category_id, status, featured, publish_at)
select 'Should AI Systems Have Legal Accountability?','ai-legal-accountability','When an autonomous system causes harm, who answers for it?', id,'published', false, now() - interval '5 days'
from public.categories where slug = 'ai';

insert into public.topics (title, slug, description, category_id, status, publish_at)
select 'The Four-Day Work Week','four-day-work-week','Productivity, wellbeing and economics of a shorter week.', id,'published', now() - interval '9 days'
from public.categories where slug = 'business';

insert into public.perspectives (topic_id, title, description, content, sources, display_order)
select t.id, v.title, v.description, v.content, v.sources, v.ord
from public.topics t,
(values
 ('Human Rights Perspective','Frames the events primarily through civil liberties and due process.','This perspective centres the rights of individuals: freedom of assembly, protection from arbitrary detention, and the right to due process. Observers in this camp argue that the measure of any society is how it treats dissent, and that procedural safeguards matter most precisely when tensions run high.', array['https://www.un.org/en/about-us/universal-declaration-of-human-rights'], 1),
 ('Supportersّ Perspective','Argues the protest addresses a legitimate and unresolved grievance.','Supporters hold that the demonstrations respond to a real and long-standing grievance that formal channels failed to resolve. From this view, public assembly is not disorder but participation, and the scale of turnout is itself evidence that the underlying issue deserves institutional attention.', array[]::text[], 2),
 ('Counter Perspective','Emphasises institutional stability and rule of law.','This perspective stresses that institutions depend on predictable processes, and that contested questions are best settled through courts and legislatures rather than street pressure. Its proponents are not necessarily opposed to the grievance, but to the mechanism used to press it.', array[]::text[], 3),
 ('Critique Perspective','Questions how the debate itself has been framed by media and actors.','A critical reading looks past the two dominant camps and asks who benefits from the framing. It examines media incentives, political timing and the way complex disputes are compressed into binary positions, arguing that the framing itself shapes what conclusions feel available.', array[]::text[], 4)
) as v(title, description, content, sources, ord)
where t.slug = 'cjp-protest';

insert into public.perspectives (topic_id, title, description, content, display_order)
select t.id, v.title, v.description, v.content, v.ord
from public.topics t,
(values
 ('Developer Responsibility','Accountability should follow the people who build and deploy.','Those who design, train and deploy a system make the choices that determine its behaviour. This perspective argues existing product-liability reasoning extends naturally to software agents.',1),
 ('Operator Responsibility','The deploying organisation carries the duty of care.','Systems behave differently in different contexts. The party that chooses the context, sets the guardrails and profits from the deployment is best placed to bear responsibility.',2),
 ('Shared Liability Frameworks','Responsibility is distributed across the supply chain.','Modern systems are assembled from many components. A proportional framework allocates liability across model providers, integrators and operators according to control and foreseeability.',3)
) as v(title, description, content, ord)
where t.slug = 'ai-legal-accountability';

insert into public.perspectives (topic_id, title, description, content, display_order)
select t.id, v.title, v.description, v.content, v.ord
from public.topics t,
(values
 ('Wellbeing First','Shorter weeks reduce burnout and improve retention.','Trials in several countries report improved wellbeing scores and stable or higher output, suggesting hours worked and value created are only loosely coupled.',1),
 ('Economic Caution','Not every sector can compress hours without cost.','Service, care and manufacturing contexts often scale linearly with hours. This perspective asks who absorbs the shortfall when compression is not possible.',2)
) as v(title, description, content, ord)
where t.slug = 'four-day-work-week';
