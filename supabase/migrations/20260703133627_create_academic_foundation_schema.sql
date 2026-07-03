-- ============================================================
-- Academic Foundation Schema
-- Tables: teachers, levels, subjects, academic_years, semesters,
--         classrooms, students, student_classrooms,
--         profiles, roles, user_roles
-- ============================================================

-- 1. teachers
CREATE TABLE teachers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nip text UNIQUE NOT NULL,
  full_name text NOT NULL,
  gender text CHECK (gender IN ('L', 'P')),
  status text NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'On Leave', 'Resigned')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. levels
CREATE TABLE levels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  code text UNIQUE NOT NULL,
  order_idx integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. subjects
CREATE TABLE subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  code text UNIQUE NOT NULL,
  status text NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 4. academic_years
CREATE TABLE academic_years (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  is_active boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 5. semesters
CREATE TABLE semesters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  is_active boolean NOT NULL DEFAULT false,
  academic_year_id uuid REFERENCES academic_years(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 6. classrooms
CREATE TABLE classrooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  capacity integer NOT NULL DEFAULT 30,
  status text NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
  academic_year_id uuid REFERENCES academic_years(id) ON DELETE SET NULL,
  level_id uuid REFERENCES levels(id) ON DELETE SET NULL,
  homeroom_teacher_id uuid REFERENCES teachers(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 7. students
CREATE TABLE students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nis text UNIQUE NOT NULL,
  nisn text,
  full_name text NOT NULL,
  gender text CHECK (gender IN ('L', 'P')),
  birth_place text,
  birth_date date,
  religion text,
  address text,
  status text NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'Graduated', 'Transferred')),
  current_classroom_id uuid REFERENCES classrooms(id) ON DELETE SET NULL,
  entry_date date,
  entry_academic_year_id uuid REFERENCES academic_years(id) ON DELETE SET NULL,
  student_status_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 8. student_classrooms (mapping table)
CREATE TABLE student_classrooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  classroom_id uuid NOT NULL REFERENCES classrooms(id) ON DELETE CASCADE,
  academic_year_id uuid REFERENCES academic_years(id) ON DELETE SET NULL,
  semester_id uuid REFERENCES semesters(id) ON DELETE SET NULL,
  start_date date,
  end_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(student_id, classroom_id, academic_year_id, semester_id)
);

-- 9. roles
CREATE TABLE roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role_name text UNIQUE NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 10. profiles
CREATE TABLE profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  login_identifier text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 11. user_roles
CREATE TABLE user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role_id uuid NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, role_id)
);

-- ============================================================
-- Indexes
-- ============================================================
CREATE INDEX idx_classrooms_academic_year ON classrooms(academic_year_id);
CREATE INDEX idx_classrooms_level ON classrooms(level_id);
CREATE INDEX idx_classrooms_homeroom_teacher ON classrooms(homeroom_teacher_id);
CREATE INDEX idx_students_current_classroom ON students(current_classroom_id);
CREATE INDEX idx_students_entry_ay ON students(entry_academic_year_id);
CREATE INDEX idx_student_classrooms_student ON student_classrooms(student_id);
CREATE INDEX idx_student_classrooms_classroom ON student_classrooms(classroom_id);
CREATE INDEX idx_user_roles_user ON user_roles(user_id);
CREATE INDEX idx_user_roles_role ON user_roles(role_id);

-- ============================================================
-- RLS: Enable on all tables
-- ============================================================
ALTER TABLE teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE academic_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE semesters ENABLE ROW LEVEL SECURITY;
ALTER TABLE classrooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_classrooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- RLS Policies
-- For this app, authenticated users manage all academic data.
-- profiles and user_roles are restricted to the owning user.
-- ============================================================

-- teachers: full CRUD for authenticated users
CREATE POLICY "select_teachers" ON teachers FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert_teachers" ON teachers FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_teachers" ON teachers FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "delete_teachers" ON teachers FOR DELETE TO authenticated USING (true);

-- levels: full CRUD for authenticated users
CREATE POLICY "select_levels" ON levels FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert_levels" ON levels FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_levels" ON levels FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "delete_levels" ON levels FOR DELETE TO authenticated USING (true);

-- subjects: full CRUD for authenticated users
CREATE POLICY "select_subjects" ON subjects FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert_subjects" ON subjects FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_subjects" ON subjects FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "delete_subjects" ON subjects FOR DELETE TO authenticated USING (true);

-- academic_years: full CRUD for authenticated users
CREATE POLICY "select_academic_years" ON academic_years FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert_academic_years" ON academic_years FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_academic_years" ON academic_years FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "delete_academic_years" ON academic_years FOR DELETE TO authenticated USING (true);

-- semesters: full CRUD for authenticated users
CREATE POLICY "select_semesters" ON semesters FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert_semesters" ON semesters FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_semesters" ON semesters FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "delete_semesters" ON semesters FOR DELETE TO authenticated USING (true);

-- classrooms: full CRUD for authenticated users
CREATE POLICY "select_classrooms" ON classrooms FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert_classrooms" ON classrooms FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_classrooms" ON classrooms FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "delete_classrooms" ON classrooms FOR DELETE TO authenticated USING (true);

-- students: full CRUD for authenticated users
CREATE POLICY "select_students" ON students FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert_students" ON students FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_students" ON students FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "delete_students" ON students FOR DELETE TO authenticated USING (true);

-- student_classrooms: full CRUD for authenticated users
CREATE POLICY "select_student_classrooms" ON student_classrooms FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert_student_classrooms" ON student_classrooms FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_student_classrooms" ON student_classrooms FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "delete_student_classrooms" ON student_classrooms FOR DELETE TO authenticated USING (true);

-- roles: read for authenticated, manage for authenticated
CREATE POLICY "select_roles" ON roles FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert_roles" ON roles FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_roles" ON roles FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "delete_roles" ON roles FOR DELETE TO authenticated USING (true);

-- profiles: user can only see/edit their own profile
CREATE POLICY "select_own_profile" ON profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "delete_own_profile" ON profiles FOR DELETE TO authenticated USING (auth.uid() = id);

-- user_roles: user can read their own role assignments
CREATE POLICY "select_own_user_roles" ON user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_user_roles" ON user_roles FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_user_roles" ON user_roles FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_user_roles" ON user_roles FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============================================================
-- Trigger: auto-create profile on new auth user
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- Seed: roles
-- ============================================================
INSERT INTO roles (role_name) VALUES
  ('System Admin'),
  ('Principal'),
  ('Teacher'),
  ('Homeroom Teacher'),
  ('Parent'),
  ('Student')
ON CONFLICT (role_name) DO NOTHING;

-- ============================================================
-- Seed: one active academic year + semester for testing
-- ============================================================
INSERT INTO academic_years (name, is_active) VALUES
  ('2024/2025', true)
ON CONFLICT DO NOTHING;

INSERT INTO semesters (name, is_active, academic_year_id) VALUES
  ('Semester 1', true, (SELECT id FROM academic_years WHERE is_active = true LIMIT 1))
ON CONFLICT DO NOTHING;
