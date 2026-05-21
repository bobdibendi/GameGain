-- Profils utilisateurs
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  total_points integer default 0,
  streak integer default 0,
  last_played_at date,
  created_at timestamp default now()
);

-- Scores par partie
create table scores (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade,
  game text not null,
  score integer not null,
  created_at timestamp default now()
);

-- Classement global (vue)
create view leaderboard as
  select p.username, p.total_points, p.streak
  from profiles p
  order by p.total_points desc
  limit 100;

-- RLS
alter table profiles enable row level security;
alter table scores enable row level security;

create policy "Public profiles" on profiles for select using (true);
create policy "Own profile" on profiles for update using (auth.uid() = id);
create policy "Insert own profile" on profiles for insert with check (auth.uid() = id);

create policy "Public scores" on scores for select using (true);
create policy "Insert own score" on scores for insert with check (auth.uid() = user_id);

-- Fonction auto-create profile à l'inscription
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username)
  values (new.id, split_part(new.email, '@', 1));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();
