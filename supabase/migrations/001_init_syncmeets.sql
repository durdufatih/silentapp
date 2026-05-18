-- Enable required extensions
create extension if not exists "pgcrypto";

-- Rooms table
create table if not exists rooms (
  id uuid primary key default gen_random_uuid(),
  short_id text unique not null,
  topic text not null,
  description text,
  deadline timestamptz,
  creator_participant_id text not null, -- set after participant is created
  creator_email text,
  final_decision text,
  is_archived boolean not null default false,
  created_at timestamptz not null default now()
);

-- Room participants (auth users OR guests)
create table if not exists room_participants (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  nickname text not null,
  email text,
  is_creator boolean not null default false,
  joined_at timestamptz not null default now()
);

-- Idea cards
create table if not exists idea_cards (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms(id) on delete cascade,
  participant_id uuid not null references room_participants(id) on delete cascade,
  title text not null,
  description text,
  created_at timestamptz not null default now()
);

-- Card comments
create table if not exists card_comments (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references idea_cards(id) on delete cascade,
  participant_id uuid not null references room_participants(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists room_participants_room_id_idx on room_participants(room_id);
create index if not exists idea_cards_room_id_idx on idea_cards(room_id);
create index if not exists card_comments_card_id_idx on card_comments(card_id);

-- RLS policies
alter table rooms enable row level security;
alter table room_participants enable row level security;
alter table idea_cards enable row level security;
alter table card_comments enable row level security;

-- Rooms: anyone can read; insert done via service role (API routes)
create policy "rooms_select" on rooms for select using (true);
create policy "rooms_update" on rooms for update using (true);

-- Participants: anyone can read
create policy "participants_select" on room_participants for select using (true);

-- Cards: anyone can read
create policy "cards_select" on idea_cards for select using (true);

-- Comments: anyone can read
create policy "comments_select" on card_comments for select using (true);

-- Enable Realtime on key tables
alter publication supabase_realtime add table idea_cards;
alter publication supabase_realtime add table card_comments;
alter publication supabase_realtime add table rooms;
