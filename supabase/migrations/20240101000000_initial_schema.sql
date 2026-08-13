-- RutinaIA — esquema inicial
-- Ejecutar en el SQL Editor de Supabase (o con supabase db push)

-- ============================================================================
-- 1. EXTENSIONES
-- ============================================================================
create extension if not exists "uuid-ossp";

-- ============================================================================
-- 2. TABLA PROFILES (extiende auth.users)
-- ============================================================================
create table if not exists public.profiles (
  id uuid references auth.users (id) on delete cascade primary key,
  username text unique,
  full_name text,
  avatar_url text,
  age integer,
  weight numeric(5, 2),
  height numeric(5, 2),
  goal text check (goal in ('fat_loss', 'muscle_gain', 'maintenance')),
  experience_level text check (experience_level in ('beginner', 'intermediate', 'advanced')),
  training_days_per_week integer,
  available_equipment text[],
  injuries text,
  daily_calorie_goal integer,
  daily_protein_goal integer,
  daily_carbs_goal integer,
  daily_fat_goal integer,
  unit_system text not null default 'kg' check (unit_system in ('kg', 'lbs')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- 3. TABLA WORKOUTS (días de rutina del usuario)
-- ============================================================================
create table if not exists public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete cascade not null,
  name text not null,
  day_of_week integer check (day_of_week between 1 and 7),
  estimated_duration integer, -- en minutos
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- 4. TABLA EXERCISES (ejercicios de una rutina)
-- ============================================================================
create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  workout_id uuid references public.workouts (id) on delete cascade not null,
  name text not null,
  muscle_group text,
  sets integer not null default 3,
  reps integer,
  weight numeric(5, 2),
  notes text,
  video_url text,
  order_index integer default 0,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 5. TABLA WORKOUT_LOGS (sesiones registradas)
-- ============================================================================
create table if not exists public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete cascade not null,
  workout_id uuid references public.workouts (id) on delete set null,
  date date not null,
  duration integer, -- en minutos
  calories_estimated integer,
  completed boolean not null default false,
  notes text,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 6. TABLA SET_LOGS (series registradas)
-- ============================================================================
create table if not exists public.set_logs (
  id uuid primary key default gen_random_uuid(),
  workout_log_id uuid references public.workout_logs (id) on delete cascade not null,
  exercise_id uuid references public.exercises (id) on delete set null,
  set_number integer not null,
  weight numeric(5, 2),
  reps integer,
  rpe integer check (rpe between 1 and 10),
  notes text,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 7. TABLA MEALS (comidas registradas)
-- ============================================================================
create table if not exists public.meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete cascade not null,
  date date not null,
  meal_type text check (meal_type in ('breakfast', 'lunch', 'dinner', 'snack')),
  name text not null,
  calories integer,
  protein numeric(5, 2),
  carbs numeric(5, 2),
  fat numeric(5, 2),
  image_url text,
  notes text,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 8. TABLA PROGRESS_MEASUREMENTS (mediciones corporales y peso)
-- ============================================================================
create table if not exists public.progress_measurements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete cascade not null,
  date date not null,
  weight numeric(5, 2),
  waist numeric(5, 2),
  chest numeric(5, 2),
  arms numeric(5, 2),
  legs numeric(5, 2),
  notes text,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 9. TABLA CHAT_MESSAGES (conversaciones con Coach IA)
-- ============================================================================
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete cascade not null,
  role text check (role in ('user', 'assistant', 'system')),
  content text not null,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 10. ÍNDICES
-- ============================================================================
create index if not exists idx_workouts_user on public.workouts (user_id);
create index if not exists idx_exercises_workout on public.exercises (workout_id, order_index);
create index if not exists idx_workout_logs_user_date on public.workout_logs (user_id, date desc);
create index if not exists idx_set_logs_workout_log on public.set_logs (workout_log_id);
create index if not exists idx_meals_user_date on public.meals (user_id, date desc);
create index if not exists idx_progress_user_date on public.progress_measurements (user_id, date desc);
create index if not exists idx_chat_user_created on public.chat_messages (user_id, created_at desc);

-- ============================================================================
-- 11. FUNCIÓN Y TRIGGERS PARA updated_at
-- ============================================================================
create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists update_profiles_updated_at on public.profiles;
create trigger update_profiles_updated_at
  before update on public.profiles
  for each row execute function public.update_updated_at_column();

drop trigger if exists update_workouts_updated_at on public.workouts;
create trigger update_workouts_updated_at
  before update on public.workouts
  for each row execute function public.update_updated_at_column();

-- ============================================================================
-- 12. TRIGGER QUE CREA EL PERFIL AUTOMÁTICAMENTE AL REGISTRARSE
-- ============================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url, username)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', 'Atleta'),
    new.raw_user_meta_data ->> 'avatar_url',
    coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- 13. ROW LEVEL SECURITY: cada usuario solo ve/modifica sus propios datos
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.workouts enable row level security;
alter table public.exercises enable row level security;
alter table public.workout_logs enable row level security;
alter table public.set_logs enable row level security;
alter table public.meals enable row level security;
alter table public.progress_measurements enable row level security;
alter table public.chat_messages enable row level security;

-- Profiles
create policy "Profiles son visibles para su dueño"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Los usuarios actualizan su propio perfil"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Los usuarios insertan su propio perfil"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Workouts
create policy "Trabajos visibles para su dueño"
  on public.workouts for select
  using (auth.uid() = user_id);

create policy "Los usuarios crean sus workouts"
  on public.workouts for insert
  with check (auth.uid() = user_id);

create policy "Los usuarios actualizan sus workouts"
  on public.workouts for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Los usuarios eliminan sus workouts"
  on public.workouts for delete
  using (auth.uid() = user_id);

-- Exercises (heredan el workout del dueño)
create policy "Ejercicios visibles para el dueño del workout"
  on public.exercises for select
  using (
    exists (
      select 1 from public.workouts w
      where w.id = exercises.workout_id and w.user_id = auth.uid()
    )
  );

create policy "Los usuarios insertan ejercicios en sus workouts"
  on public.exercises for insert
  with check (
    exists (
      select 1 from public.workouts w
      where w.id = exercises.workout_id and w.user_id = auth.uid()
    )
  );

create policy "Los usuarios actualizan sus ejercicios"
  on public.exercises for update
  using (
    exists (
      select 1 from public.workouts w
      where w.id = exercises.workout_id and w.user_id = auth.uid()
    )
  );

create policy "Los usuarios eliminan sus ejercicios"
  on public.exercises for delete
  using (
    exists (
      select 1 from public.workouts w
      where w.id = exercises.workout_id and w.user_id = auth.uid()
    )
  );

-- Workout logs
create policy "Logs visibles para su dueño"
  on public.workout_logs for select
  using (auth.uid() = user_id);

create policy "Los usuarios crean sus logs"
  on public.workout_logs for insert
  with check (auth.uid() = user_id);

create policy "Los usuarios actualizan sus logs"
  on public.workout_logs for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Los usuarios eliminan sus logs"
  on public.workout_logs for delete
  using (auth.uid() = user_id);

-- Set logs (heredan el workout log del dueño)
create policy "Set logs visibles para su dueño"
  on public.set_logs for select
  using (
    exists (
      select 1 from public.workout_logs l
      where l.id = set_logs.workout_log_id and l.user_id = auth.uid()
    )
  );

create policy "Los usuarios insertan sus set logs"
  on public.set_logs for insert
  with check (
    exists (
      select 1 from public.workout_logs l
      where l.id = set_logs.workout_log_id and l.user_id = auth.uid()
    )
  );

create policy "Los usuarios actualizan sus set logs"
  on public.set_logs for update
  using (
    exists (
      select 1 from public.workout_logs l
      where l.id = set_logs.workout_log_id and l.user_id = auth.uid()
    )
  );

create policy "Los usuarios eliminan sus set logs"
  on public.set_logs for delete
  using (
    exists (
      select 1 from public.workout_logs l
      where l.id = set_logs.workout_log_id and l.user_id = auth.uid()
    )
  );

-- Meals
create policy "Comidas visibles para su dueño"
  on public.meals for select
  using (auth.uid() = user_id);

create policy "Los usuarios crean sus comidas"
  on public.meals for insert
  with check (auth.uid() = user_id);

create policy "Los usuarios actualizan sus comidas"
  on public.meals for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Los usuarios eliminan sus comidas"
  on public.meals for delete
  using (auth.uid() = user_id);

-- Progress measurements
create policy "Mediciones visibles para su dueño"
  on public.progress_measurements for select
  using (auth.uid() = user_id);

create policy "Los usuarios crean sus mediciones"
  on public.progress_measurements for insert
  with check (auth.uid() = user_id);

create policy "Los usuarios actualizan sus mediciones"
  on public.progress_measurements for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Los usuarios eliminan sus mediciones"
  on public.progress_measurements for delete
  using (auth.uid() = user_id);

-- Chat messages
create policy "Chat visible para su dueño"
  on public.chat_messages for select
  using (auth.uid() = user_id);

create policy "Los usuarios crean mensajes"
  on public.chat_messages for insert
  with check (auth.uid() = user_id);

create policy "Los usuarios eliminan sus mensajes"
  on public.chat_messages for delete
  using (auth.uid() = user_id);

-- ============================================================================
-- 14. ALMACENAMIENTO (buckets de imágenes)
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('meals', 'meals', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('progress-photos', 'progress-photos', false)
on conflict (id) do nothing;

create policy "Avatares públicos para lectura"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "Los usuarios suben su propio avatar"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Fotos de progreso privadas del dueño"
  on storage.objects for select
  using (
    bucket_id = 'progress-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Los usuarios suben sus fotos de progreso"
  on storage.objects for insert
  with check (
    bucket_id = 'progress-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Los usuarios eliminan sus fotos de progreso"
  on storage.objects for delete
  using (
    bucket_id = 'progress-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );