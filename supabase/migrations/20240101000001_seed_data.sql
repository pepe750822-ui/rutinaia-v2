-- RutinaIA — datos de ejemplo
-- Ejecutar tras la migración inicial para tener datos de demo.
-- Reemplaza TODO ID de usuario de demo por uno real de auth.users.

-- Usuario de ejemplo (ajústalo a un id de auth.users existente)
-- select id from auth.users limit 1;  -- cópialo aquí:
do $$
declare
  v_demo_user uuid := gen_random_uuid();
begin
  raise notice 'El usuario demo no se inserta automáticamente en auth.users.';
end $$;

-- Si ya tienes un usuario autenticado, reemplaza la constante inferior:
-- insert into public.profiles (id, email, username, full_name, goal, experience_level, training_days_per_week, available_equipment, daily_calorie_goal, daily_protein_goal, daily_carbs_goal, daily_fat_goal, unit_system)
-- values ('REEMPLAZA-POR-TU-UUID', 'tu@email.com', 'tu_usuario', 'Tu Nombre', 'muscle_gain', 'intermediate', 4, array['barbell','dumbbell'], 2400, 170, 250, 70, 'kg')
-- on conflict (id) do nothing;

-- Ejemplo: semana PPL (Push/Pull/Legs)
-- insert into public.workouts (user_id, name, day_of_week, estimated_duration)
-- values
--   ('REEMPLAZA-POR-TU-UUID', 'Push A — Pecho/Hombros/Tríceps', 1, 60),
--   ('REEMPLAZA-POR-TU-UUID', 'Pull A — Espalda/Bíceps', 2, 55),
--   ('REEMPLAZA-POR-TU-UUID', 'Legs A — Pierna', 3, 70);

-- Ejemplos de alimentos (base de datos local en la app, no requiere seed).