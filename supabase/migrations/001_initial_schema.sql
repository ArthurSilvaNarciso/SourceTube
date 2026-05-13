-- Enable necessary extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";

-- ============================================
-- PROFILES TABLE
-- ============================================
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  username text unique not null,
  display_name text,
  avatar_url text,
  bio text,
  subscriber_count integer not null default 0,
  video_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by everyone" on public.profiles
  for select using (true);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

-- ============================================
-- VIDEOS TABLE
-- ============================================
create table if not exists public.videos (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  description text,
  video_url text not null,
  thumbnail_url text,
  duration integer,
  views bigint not null default 0,
  likes_count integer not null default 0,
  comments_count integer not null default 0,
  tags text[] not null default '{}',
  keywords text[] not null default '{}',
  status text not null default 'published' check (status in ('processing', 'published', 'draft', 'removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.videos enable row level security;

create policy "Published videos are viewable by everyone" on public.videos
  for select using (status = 'published' or auth.uid() = user_id);

create policy "Authenticated users can insert videos" on public.videos
  for insert with check (auth.uid() = user_id);

create policy "Users can update own videos" on public.videos
  for update using (auth.uid() = user_id);

create policy "Users can delete own videos" on public.videos
  for delete using (auth.uid() = user_id);

-- Indexes
create index if not exists idx_videos_user_id on public.videos(user_id);
create index if not exists idx_videos_status on public.videos(status);
create index if not exists idx_videos_created_at on public.videos(created_at desc);
create index if not exists idx_videos_views on public.videos(views desc);
create index if not exists idx_videos_title_trgm on public.videos using gin(title gin_trgm_ops);
create index if not exists idx_videos_description_trgm on public.videos using gin(description gin_trgm_ops);
create index if not exists idx_videos_tags on public.videos using gin(tags);

-- ============================================
-- COMMENTS TABLE
-- ============================================
create table if not exists public.comments (
  id uuid default uuid_generate_v4() primary key,
  video_id uuid references public.videos(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  parent_id uuid references public.comments(id) on delete cascade,
  content text not null check (length(content) between 1 and 1000),
  likes_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.comments enable row level security;

create policy "Comments are viewable by everyone" on public.comments
  for select using (true);

create policy "Authenticated users can insert comments" on public.comments
  for insert with check (auth.uid() = user_id);

create policy "Users can update own comments" on public.comments
  for update using (auth.uid() = user_id);

create policy "Users can delete own comments" on public.comments
  for delete using (auth.uid() = user_id);

create index if not exists idx_comments_video_id on public.comments(video_id);
create index if not exists idx_comments_user_id on public.comments(user_id);
create index if not exists idx_comments_parent_id on public.comments(parent_id);

-- ============================================
-- LIKES TABLE
-- ============================================
create table if not exists public.likes (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  video_id uuid references public.videos(id) on delete cascade,
  comment_id uuid references public.comments(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint likes_target_check check (
    (video_id is not null and comment_id is null) or
    (video_id is null and comment_id is not null)
  ),
  unique(user_id, video_id),
  unique(user_id, comment_id)
);

alter table public.likes enable row level security;

create policy "Likes are viewable by everyone" on public.likes
  for select using (true);

create policy "Authenticated users can insert likes" on public.likes
  for insert with check (auth.uid() = user_id);

create policy "Users can delete own likes" on public.likes
  for delete using (auth.uid() = user_id);

create index if not exists idx_likes_user_id on public.likes(user_id);
create index if not exists idx_likes_video_id on public.likes(video_id);

-- ============================================
-- WATCH HISTORY TABLE
-- ============================================
create table if not exists public.watch_history (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  video_id uuid references public.videos(id) on delete cascade not null,
  progress integer not null default 0,
  watched_at timestamptz not null default now(),
  unique(user_id, video_id)
);

alter table public.watch_history enable row level security;

create policy "Users can view own history" on public.watch_history
  for select using (auth.uid() = user_id);

create policy "Users can insert own history" on public.watch_history
  for insert with check (auth.uid() = user_id);

create policy "Users can update own history" on public.watch_history
  for update using (auth.uid() = user_id);

create policy "Users can delete own history" on public.watch_history
  for delete using (auth.uid() = user_id);

-- ============================================
-- SUBSCRIPTIONS TABLE
-- ============================================
create table if not exists public.subscriptions (
  id uuid default uuid_generate_v4() primary key,
  subscriber_id uuid references public.profiles(id) on delete cascade not null,
  channel_id uuid references public.profiles(id) on delete cascade not null,
  created_at timestamptz not null default now(),
  unique(subscriber_id, channel_id)
);

alter table public.subscriptions enable row level security;

create policy "Subscriptions viewable by everyone" on public.subscriptions
  for select using (true);

create policy "Users can manage own subscriptions" on public.subscriptions
  for all using (auth.uid() = subscriber_id);

-- ============================================
-- NOTIFICATIONS TABLE
-- ============================================
create table if not exists public.notifications (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  type text not null check (type in ('like', 'comment', 'subscribe', 'upload')),
  data jsonb not null default '{}',
  read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.notifications enable row level security;

create policy "Users can view own notifications" on public.notifications
  for select using (auth.uid() = user_id);

create policy "System can insert notifications" on public.notifications
  for insert with check (true);

create policy "Users can update own notifications" on public.notifications
  for update using (auth.uid() = user_id);

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Increment views
create or replace function public.increment_views(video_id uuid)
returns void as $$
  update public.videos set views = views + 1 where id = video_id;
$$ language sql security definer;

-- Update likes_count on video when likes change
create or replace function public.update_video_likes_count()
returns trigger as $$
begin
  if TG_OP = 'INSERT' and NEW.video_id is not null then
    update public.videos set likes_count = likes_count + 1 where id = NEW.video_id;
  elsif TG_OP = 'DELETE' and OLD.video_id is not null then
    update public.videos set likes_count = greatest(0, likes_count - 1) where id = OLD.video_id;
  end if;
  return coalesce(NEW, OLD);
end;
$$ language plpgsql security definer;

create or replace trigger on_like_changed
  after insert or delete on public.likes
  for each row execute procedure public.update_video_likes_count();

-- Update comments_count
create or replace function public.update_video_comments_count()
returns trigger as $$
begin
  if TG_OP = 'INSERT' then
    update public.videos set comments_count = comments_count + 1 where id = NEW.video_id;
  elsif TG_OP = 'DELETE' then
    update public.videos set comments_count = greatest(0, comments_count - 1) where id = OLD.video_id;
  end if;
  return coalesce(NEW, OLD);
end;
$$ language plpgsql security definer;

create or replace trigger on_comment_changed
  after insert or delete on public.comments
  for each row execute procedure public.update_video_comments_count();

-- ============================================
-- STORAGE BUCKETS (run via Supabase dashboard or API)
-- ============================================
-- Create these buckets in Supabase Storage:
-- 1. "videos" (public: true)
-- 2. "thumbnails" (public: true)
-- 3. "avatars" (public: true)
