# Database Schema

> **Source of truth:** Production Supabase (PostgreSQL). This document is generated from the live database dictionary.
> **Last updated:** 2026-07-04

---

## Table of Contents

1. [Overview](#overview)
2. [Academic Foundation Tables](#academic-foundation-tables)
   - [academic_years](#academic_years)
   - [semesters](#semesters)
   - [levels](#levels)
   - [teachers](#teachers)
   - [subjects](#subjects)
   - [classrooms](#classrooms)
   - [students](#students)
   - [student_classrooms](#student_classrooms)
3. [Authentication & Authorization Tables](#authentication--authorization-tables)
   - [roles](#roles)
   - [profiles](#profiles)
   - [user_roles](#user_roles)
4. [Entity-Relationship Diagram](#entity-relationship-diagram)
5. [Indexes](#indexes)
6. [Row-Level Security (RLS) Policies](#row-level-security-rls-policies)

---

## Overview

The Triple S (Smart School System) database for SD Presiden consists of 11 tables across two logical domains:

| Domain | Tables | Purpose |
|--------|--------|---------|
| Academic Foundation | `academic_years`, `semesters`, `levels`, `teachers`, `subjects`, `classrooms`, `students`, `student_classrooms` | Core school operations: enrollment, classroom assignment, academic period management |
| Authentication & Authorization | `roles`, `profiles`, `user_roles` | User identity, role-based access control, Supabase Auth integration |

All tables use UUID primary keys (`gen_random_uuid()`), have Row-Level Security (RLS) enabled, and include `created_at`/`updated_at` timestamp columns (with the exception of mapping/junction tables and `roles`/`user_roles` which only have `created_at`).

---

## Academic Foundation Tables

---

### academic_years

**Purpose:** Stores academic year periods (e.g., "2024/2025") that govern all time-bound school operations including classroom assignments, student enrollment, and semester scheduling.

#### Columns

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | uuid | NO | `gen_random_uuid()` | Primary key |
| `name` | text | NO | — | Display name of the academic year (e.g., "2024/2025") |
| `is_active` | boolean | NO | `false` | Whether this is the currently active academic year. Only one should be `true` at a time (enforced by application logic) |
| `created_at` | timestamptz | NO | `now()` | Record creation timestamp |
| `updated_at` | timestamptz | NO | `now()` | Record last-modified timestamp |

#### Primary Key

- `id` (uuid)

#### Foreign Keys

None. This is a root/reference table.

#### Relationships

| Direction | Table | Cardinality | Via | On Delete |
|-----------|-------|-------------|-----|-----------|
| Referenced by | `semesters` | 1-to-many | `semesters.academic_year_id` → `academic_years.id` | SET NULL |
| Referenced by | `classrooms` | 1-to-many | `classrooms.academic_year_id` → `academic_years.id` | SET NULL |
| Referenced by | `students` | 1-to-many | `students.entry_academic_year_id` → `academic_years.id` | SET NULL |
| Referenced by | `student_classrooms` | 1-to-many | `student_classrooms.academic_year_id` → `academic_years.id` | SET NULL |

#### Description

The `academic_years` table is the temporal anchor for the entire system. Each academic year can contain multiple semesters and multiple classroom configurations. Students are linked to an entry academic year when they enroll. The `is_active` flag determines which academic year is currently in session; the application is responsible for ensuring only one record has `is_active = true` at any given time.

---

### semesters

**Purpose:** Stores semester periods within an academic year (e.g., "Semester 1", "Semester 2") used for scheduling assessments, attendance periods, and classroom assignments.

#### Columns

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | uuid | NO | `gen_random_uuid()` | Primary key |
| `name` | text | NO | — | Display name (e.g., "Semester 1") |
| `is_active` | boolean | NO | `false` | Whether this is the currently active semester |
| `academic_year_id` | uuid | YES | — | FK to `academic_years.id`. Nullable to allow orphaned semesters if the parent year is deleted |
| `created_at` | timestamptz | NO | `now()` | Record creation timestamp |
| `updated_at` | timestamptz | NO | `now()` | Record last-modified timestamp |

#### Primary Key

- `id` (uuid)

#### Foreign Keys

| Column | References | On Delete |
|--------|------------|-----------|
| `academic_year_id` | `academic_years.id` | SET NULL |

#### Relationships

| Direction | Table | Cardinality | Via | On Delete |
|-----------|-------|-------------|-----|-----------|
| Belongs to | `academic_years` | many-to-1 | `academic_year_id` → `academic_years.id` | SET NULL |
| Referenced by | `student_classrooms` | 1-to-many | `student_classrooms.semester_id` → `semesters.id` | SET NULL |

#### Description

Each semester belongs to exactly one academic year (though the FK is nullable to survive parent deletion). The `student_classrooms` junction table uses `semester_id` to track which semester a student was assigned to a specific classroom. The `is_active` flag works in conjunction with `academic_years.is_active` to determine the current operational period.

---

### levels

**Purpose:** Stores academic grade levels (e.g., "Grade 1", "Grade 2") that represent the educational stages students progress through.

#### Columns

| Column | Type | Nullable | Default | Check Constraint | Description |
|--------|------|----------|---------|-------------------|-------------|
| `id` | uuid | NO | `gen_random_uuid()` | — | Primary key |
| `name` | text | NO | — | — | Display name (e.g., "Grade 1") |
| `code` | text | NO | — | — | Unique short code (e.g., "G1"). **UNIQUE constraint** |
| `order_idx` | integer | NO | `0` | — | Sort order for displaying levels in sequence |
| `status` | text | NO | `'Active'` | `status IN ('Active', 'Inactive')` | Whether this level is currently in use |
| `created_at` | timestamptz | NO | `now()` | — | Record creation timestamp |
| `updated_at` | timestamptz | NO | `now()` | — | Record last-modified timestamp |

#### Primary Key

- `id` (uuid)

#### Unique Constraints

- `code` — ensures no two levels share the same code

#### Foreign Keys

None. This is a root/reference table.

#### Relationships

| Direction | Table | Cardinality | Via | On Delete |
|-----------|-------|-------------|-----|-----------|
| Referenced by | `classrooms` | 1-to-many | `classrooms.level_id` → `levels.id` | SET NULL |

#### Description

The `levels` table defines the grade structure of the school. The `order_idx` field controls display ordering (e.g., Grade 1 = 1, Grade 2 = 2). The `code` field provides a short, human-readable identifier that is unique across all levels. Classrooms are associated with a level to indicate which grade they serve. The `status` field allows retiring levels without deleting them.

---

### teachers

**Purpose:** Stores teacher/staff records including their employment status and demographic information. Teachers can be assigned as homeroom teachers for classrooms.

#### Columns

| Column | Type | Nullable | Default | Check Constraint | Description |
|--------|------|----------|---------|-------------------|-------------|
| `id` | uuid | NO | `gen_random_uuid()` | — | Primary key |
| `nip` | text | NO | — | — | Nomor Induk Pegawai (employee ID number). **UNIQUE constraint** |
| `full_name` | text | NO | — | — | Teacher's full legal name |
| `gender` | text | YES | — | `gender IN ('L', 'P')` | Gender: 'L' = Laki-laki (Male), 'P' = Perempuan (Female) |
| `status` | text | NO | `'Active'` | `status IN ('Active', 'Inactive', 'On Leave', 'Resigned')` | Employment status |
| `created_at` | timestamptz | NO | `now()` | — | Record creation timestamp |
| `updated_at` | timestamptz | NO | `now()` | — | Record last-modified timestamp |

#### Primary Key

- `id` (uuid)

#### Unique Constraints

- `nip` — ensures no two teachers share the same employee ID

#### Foreign Keys

None. This is a root/reference table.

#### Relationships

| Direction | Table | Cardinality | Via | On Delete |
|-----------|-------|-------------|-----|-----------|
| Referenced by | `classrooms` | 1-to-many | `classrooms.homeroom_teacher_id` → `teachers.id` | SET NULL |

#### Description

The `teachers` table stores all teaching staff. The `nip` (Nomor Induk Pegawai) is the Indonesian employee identification number and is unique per teacher. The `gender` field uses Indonesian single-letter codes ('L' for male, 'P' for female). The `status` field tracks the employment lifecycle: Active, Inactive, On Leave, or Resigned. A teacher can serve as the homeroom teacher for zero or more classrooms (referenced via `classrooms.homeroom_teacher_id`).

---

### subjects

**Purpose:** Stores academic subjects (e.g., Mathematics, Science, English) that are taught across grade levels.

#### Columns

| Column | Type | Nullable | Default | Check Constraint | Description |
|--------|------|----------|---------|-------------------|-------------|
| `id` | uuid | NO | `gen_random_uuid()` | — | Primary key |
| `name` | text | NO | — | — | Full subject name (e.g., "Mathematics") |
| `code` | text | NO | — | — | Unique short code (e.g., "MAT"). **UNIQUE constraint** |
| `status` | text | NO | `'Active'` | `status IN ('Active', 'Inactive')` | Whether this subject is currently offered |
| `created_at` | timestamptz | NO | `now()` | — | Record creation timestamp |
| `updated_at` | timestamptz | NO | `now()` | — | Record last-modified timestamp |

#### Primary Key

- `id` (uuid)

#### Unique Constraints

- `code` — ensures no two subjects share the same code

#### Foreign Keys

None. This is a root/reference table.

#### Relationships

None currently. (Subjects are referenced by assessments and question banks in the application layer, but no FK constraints exist in the database at this time.)

#### Description

The `subjects` table defines the catalog of academic subjects available at the school. Each subject has a unique `code` for quick reference. The `status` field allows retiring subjects without deletion. Subjects are used by the assessments module and the MyExam question bank module in the application layer.

---

### classrooms

**Purpose:** Stores classroom/homeroom configurations that link a physical or logical class to an academic year, a grade level, and a homeroom teacher.

#### Columns

| Column | Type | Nullable | Default | Check Constraint | Description |
|--------|------|----------|---------|-------------------|-------------|
| `id` | uuid | NO | `gen_random_uuid()` | — | Primary key |
| `name` | text | NO | — | — | Display name (e.g., "1A", "5B") |
| `capacity` | integer | NO | `30` | — | Maximum number of students |
| `status` | text | NO | `'Active'` | `status IN ('Active', 'Inactive')` | Whether this classroom is currently in use |
| `academic_year_id` | uuid | YES | — | — | FK to `academic_years.id` |
| `level_id` | uuid | YES | — | — | FK to `levels.id` |
| `homeroom_teacher_id` | uuid | YES | — | — | FK to `teachers.id` |
| `created_at` | timestamptz | NO | `now()` | — | Record creation timestamp |
| `updated_at` | timestamptz | NO | `now()` | — | Record last-modified timestamp |

#### Primary Key

- `id` (uuid)

#### Foreign Keys

| Column | References | On Delete |
|--------|------------|-----------|
| `academic_year_id` | `academic_years.id` | SET NULL |
| `level_id` | `levels.id` | SET NULL |
| `homeroom_teacher_id` | `teachers.id` | SET NULL |

#### Relationships

| Direction | Table | Cardinality | Via | On Delete |
|-----------|-------|-------------|-----|-----------|
| Belongs to | `academic_years` | many-to-1 | `academic_year_id` → `academic_years.id` | SET NULL |
| Belongs to | `levels` | many-to-1 | `level_id` → `levels.id` | SET NULL |
| Belongs to | `teachers` | many-to-1 | `homeroom_teacher_id` → `teachers.id` | SET NULL |
| Referenced by | `students` | 1-to-many | `students.current_classroom_id` → `classrooms.id` | SET NULL |
| Referenced by | `student_classrooms` | 1-to-many | `student_classrooms.classroom_id` → `classrooms.id` | CASCADE |

#### Description

The `classrooms` table is the central organizational unit of the academic system. Each classroom represents a specific class (e.g., "Grade 1, Section A") within an academic year, at a specific grade level, with an assigned homeroom teacher. The `capacity` field defines the maximum student enrollment. All three foreign keys are nullable with `SET NULL` on delete, meaning deleting a referenced academic year, level, or teacher will not cascade — the classroom will remain but with a null reference. Students are linked to classrooms both directly (via `students.current_classroom_id` for the current placement) and historically (via the `student_classrooms` junction table for past placements).

---

### students

**Purpose:** Stores student records including demographic data, enrollment status, and classroom assignment history.

#### Columns

| Column | Type | Nullable | Default | Check Constraint | Description |
|--------|------|----------|---------|-------------------|-------------|
| `id` | uuid | NO | `gen_random_uuid()` | — | Primary key |
| `nis` | text | NO | — | — | Nomor Induk Siswa (school student ID). **UNIQUE constraint** |
| `nisn` | text | YES | — | — | National Student Identification Number (NISN) |
| `full_name` | text | NO | — | — | Student's full legal name |
| `gender` | text | YES | — | `gender IN ('L', 'P')` | Gender: 'L' = Laki-laki (Male), 'P' = Perempuan (Female) |
| `birth_place` | text | YES | — | — | City/place of birth |
| `birth_date` | date | YES | — | — | Date of birth |
| `religion` | text | YES | — | — | Religion (free text) |
| `address` | text | YES | — | — | Home address |
| `status` | text | NO | `'Active'` | `status IN ('Active', 'Inactive', 'Graduated', 'Transferred')` | Enrollment status |
| `current_classroom_id` | uuid | YES | — | — | FK to `classrooms.id`. The student's current classroom placement |
| `entry_date` | date | YES | — | — | Date the student first enrolled at the school |
| `entry_academic_year_id` | uuid | YES | — | — | FK to `academic_years.id`. The academic year the student entered |
| `student_status_date` | date | YES | — | — | Date when the current status was set (e.g., graduation date, transfer date) |
| `created_at` | timestamptz | NO | `now()` | — | Record creation timestamp |
| `updated_at` | timestamptz | NO | `now()` | — | Record last-modified timestamp |

#### Primary Key

- `id` (uuid)

#### Unique Constraints

- `nis` — ensures no two students share the same school student ID

#### Foreign Keys

| Column | References | On Delete |
|--------|------------|-----------|
| `current_classroom_id` | `classrooms.id` | SET NULL |
| `entry_academic_year_id` | `academic_years.id` | SET NULL |

#### Relationships

| Direction | Table | Cardinality | Via | On Delete |
|-----------|-------|-------------|-----|-----------|
| Belongs to | `classrooms` | many-to-1 | `current_classroom_id` → `classrooms.id` | SET NULL |
| Belongs to | `academic_years` | many-to-1 | `entry_academic_year_id` → `academic_years.id` | SET NULL |
| Referenced by | `student_classrooms` | 1-to-many | `student_classrooms.student_id` → `students.id` | CASCADE |

#### Description

The `students` table is the primary student registry. The `nis` (Nomor Induk Siswa) is the school-internal student number and is unique. The `nisn` is the national-level student identification number (Indonesia's NISN system) and is optional. The `status` field tracks the student lifecycle: Active (currently enrolled), Inactive (not currently attending), Graduated (completed the program), or Transferred (moved to another school). The `current_classroom_id` provides a direct link to the student's current classroom, while the `student_classrooms` junction table maintains a full history of all classroom assignments across academic years and semesters. The `student_status_date` records when the status last changed (e.g., the graduation date or transfer date).

---

### student_classrooms

**Purpose:** Junction/mapping table that records the full history of student-to-classroom assignments across academic years and semesters.

#### Columns

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | uuid | NO | `gen_random_uuid()` | Primary key |
| `student_id` | uuid | NO | — | FK to `students.id` |
| `classroom_id` | uuid | NO | — | FK to `classrooms.id` |
| `academic_year_id` | uuid | YES | — | FK to `academic_years.id` |
| `semester_id` | uuid | YES | — | FK to `semesters.id` |
| `start_date` | date | YES | — | When the student joined this classroom |
| `end_date` | date | YES | — | When the student left this classroom |
| `created_at` | timestamptz | NO | `now()` | Record creation timestamp |

#### Primary Key

- `id` (uuid)

#### Unique Constraints

- Composite: `(student_id, classroom_id, academic_year_id, semester_id)` — prevents duplicate assignment records for the same student/classroom/year/semester combination

#### Foreign Keys

| Column | References | On Delete |
|--------|------------|-----------|
| `student_id` | `students.id` | CASCADE |
| `classroom_id` | `classrooms.id` | CASCADE |
| `academic_year_id` | `academic_years.id` | SET NULL |
| `semester_id` | `semesters.id` | SET NULL |

#### Relationships

| Direction | Table | Cardinality | Via | On Delete |
|-----------|-------|-------------|-----|-----------|
| Belongs to | `students` | many-to-1 | `student_id` → `students.id` | CASCADE |
| Belongs to | `classrooms` | many-to-1 | `classroom_id` → `classrooms.id` | CASCADE |
| Belongs to | `academic_years` | many-to-1 | `academic_year_id` → `academic_years.id` | SET NULL |
| Belongs to | `semesters` | many-to-1 | `semester_id` → `semesters.id` | SET NULL |

#### Description

The `student_classrooms` table is a junction table that resolves the many-to-many relationship between students and classrooms over time. Unlike `students.current_classroom_id` (which only stores the current placement), this table maintains a complete historical record of every classroom a student has been assigned to, scoped by academic year and semester. The composite unique constraint ensures a student cannot be assigned to the same classroom twice within the same academic year and semester. Note that `student_id` and `classroom_id` both use `CASCADE` on delete — deleting a student or classroom will automatically remove all related assignment records. The `academic_year_id` and `semester_id` use `SET NULL` to preserve the assignment record even if the parent year or semester is deleted.

---

## Authentication & Authorization Tables

---

### roles

**Purpose:** Stores the catalog of user roles for role-based access control (RBAC).

#### Columns

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | uuid | NO | `gen_random_uuid()` | Primary key |
| `role_name` | text | NO | — | Unique role name. **UNIQUE constraint** |
| `created_at` | timestamptz | NO | `now()` | Record creation timestamp |

#### Primary Key

- `id` (uuid)

#### Unique Constraints

- `role_name` — ensures no duplicate role names

#### Foreign Keys

None. This is a root/reference table.

#### Relationships

| Direction | Table | Cardinality | Via | On Delete |
|-----------|-------|-------------|-----|-----------|
| Referenced by | `user_roles` | 1-to-many | `user_roles.role_id` → `roles.id` | CASCADE |

#### Description

The `roles` table defines the available roles in the system. Seeded roles include: System Admin, Principal, Teacher, Homeroom Teacher, Parent, and Student. Roles are assigned to users through the `user_roles` junction table. This table does not have an `updated_at` column as role definitions are effectively immutable once created.

---

### profiles

**Purpose:** Stores user profile information linked to Supabase Auth accounts. Each profile corresponds to exactly one `auth.users` record.

#### Columns

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | uuid | NO | — | Primary key. Also FK to `auth.users.id` |
| `full_name` | text | YES | — | User's display name |
| `login_identifier` | text | YES | — | Optional login identifier (e.g., email or username) |
| `created_at` | timestamptz | NO | `now()` | Record creation timestamp |
| `updated_at` | timestamptz | NO | `now()` | Record last-modified timestamp |

#### Primary Key

- `id` (uuid) — also serves as the foreign key to `auth.users.id`

#### Foreign Keys

| Column | References | On Delete |
|--------|------------|-----------|
| `id` | `auth.users.id` | CASCADE |

#### Relationships

| Direction | Table | Cardinality | Via | On Delete |
|-----------|-------|-------------|-----|-----------|
| Belongs to | `auth.users` | 1-to-1 | `id` → `auth.users.id` | CASCADE |

#### Description

The `profiles` table extends Supabase's built-in `auth.users` table with application-specific user data. The primary key `id` is also a foreign key to `auth.users.id` with `CASCADE` on delete, meaning deleting an auth user automatically deletes their profile. The `full_name` is populated automatically from the user's email metadata when the account is created (via a database trigger in the original migration). The `login_identifier` field is optional and can store an alternative login method.

---

### user_roles

**Purpose:** Junction table that maps users to roles, enabling many-to-many role assignments.

#### Columns

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | uuid | NO | `gen_random_uuid()` | Primary key |
| `user_id` | uuid | NO | — | FK to `auth.users.id` |
| `role_id` | uuid | NO | — | FK to `roles.id` |
| `created_at` | timestamptz | NO | `now()` | Record creation timestamp |

#### Primary Key

- `id` (uuid)

#### Unique Constraints

- Composite: `(user_id, role_id)` — prevents assigning the same role to the same user twice

#### Foreign Keys

| Column | References | On Delete |
|--------|------------|-----------|
| `user_id` | `auth.users.id` | CASCADE |
| `role_id` | `roles.id` | CASCADE |

#### Relationships

| Direction | Table | Cardinality | Via | On Delete |
|-----------|-------|-------------|-----|-----------|
| Belongs to | `auth.users` | many-to-1 | `user_id` → `auth.users.id` | CASCADE |
| Belongs to | `roles` | many-to-1 | `role_id` → `roles.id` | CASCADE |

#### Description

The `user_roles` table resolves the many-to-many relationship between Supabase Auth users and application roles. A user can have multiple roles (e.g., a teacher who is also a homeroom teacher), and a role can be assigned to many users. Both foreign keys use `CASCADE` on delete, so deleting either an auth user or a role automatically removes all associated role assignments. The composite unique constraint ensures no duplicate role assignments.

---

## Entity-Relationship Diagram

Below is a text-based ERD showing all tables and their relationships. Arrows point from the child (FK) table to the parent (referenced) table.

```
┌─────────────────┐
│  academic_years │
│─────────────────│
│ id          PK  │
│ name             │
│ is_active        │
│ created_at       │
│ updated_at       │
└──────┬──────────┘
       │
       │ 1
       │
       ├───┐
       │   │
       │   │ many
       ▼   ▼
┌──────────────┐         ┌──────────────────┐
│  semesters   │         │   classrooms     │
│──────────────│         │──────────────────│
│ id        PK │         │ id            PK  │
│ name          │         │ name              │
│ is_active     │         │ capacity          │
│ academic_year_id──┐    │ status            │
│ created_at   │  │    │ academic_year_id──┼──→ academic_years.id
│ updated_at   │  │    │ level_id──────────┼──→ levels.id
└──────────────┘  │    │ homeroom_teacher_id┼─→ teachers.id
                  │    │ created_at        │
                  │    │ updated_at        │
                  │    └──────┬───────────┘
                  │           │
                  │           │ 1
                  │           │
                  │           │ many
                  │           ▼
                  │    ┌──────────────────┐
                  │    │     students     │
                  │    │──────────────────│
                  │    │ id            PK │
                  │    │ nis           UQ  │
                  │    │ nisn              │
                  │    │ full_name         │
                  │    │ gender            │
                  │    │ birth_place       │
                  │    │ birth_date        │
                  │    │ religion          │
                  │    │ address           │
                  │    │ status            │
                  │    │ current_classroom_id┼─→ classrooms.id
                  │    │ entry_date        │
                  │    │ entry_academic_year_id─→ academic_years.id
                  │    │ student_status_date│
                  │    │ created_at        │
                  │    │ updated_at        │
                  │    └──────┬───────────┘
                  │           │
                  │           │ 1
                  │           │
                  │           │ many
                  │           ▼
                  │    ┌────────────────────────┐
                  │    │  student_classrooms    │
                  │    │────────────────────────│
                  │    │ id                  PK │
                  │    │ student_id──────────────┼─→ students.id (CASCADE)
                  │    │ classroom_id────────────┼─→ classrooms.id (CASCADE)
                  │    │ academic_year_id────────┼──→ academic_years.id (SET NULL)
                  │    │ semester_id─────────────┼──→ semesters.id (SET NULL)
                  │    │ start_date              │
                  │    │ end_date                │
                  │    │ created_at              │
                  │    └────────────────────────┘
                  │
                  │
┌──────────────┐         ┌──────────────────┐
│   levels     │         │    teachers      │
│──────────────│         │──────────────────│
│ id        PK │         │ id            PK │
│ name          │         │ nip           UQ │
│ code       UQ │         │ full_name         │
│ order_idx     │         │ gender            │
│ status        │         │ status            │
│ created_at    │         │ created_at        │
│ updated_at    │         │ updated_at        │
└──────────────┘         └──────────────────┘
       │                        │
       │                        │
       └──→ classrooms.level_id  └──→ classrooms.homeroom_teacher_id


┌──────────────┐         ┌──────────────────┐
│  subjects    │         │     roles        │
│──────────────│         │──────────────────│
│ id        PK │         │ id            PK │
│ name          │         │ role_name      UQ │
│ code       UQ │         │ created_at        │
│ status        │         └──────────────────┘
│ created_at    │                  │
│ updated_at    │                  │ 1
└──────────────┘                  │
                                  │ many
                                  ▼
                         ┌──────────────────┐
                         │   user_roles     │
                         │──────────────────│
                         │ id            PK │
                         │ user_id──────────┼──→ auth.users.id (CASCADE)
                         │ role_id──────────┼──→ roles.id (CASCADE)
                         │ created_at       │
                         └──────────────────┘
                                  ▲
                                  │ many
                                  │
                                  │ 1
                         ┌──────────────────┐
                         │    profiles      │
                         │──────────────────│
                         │ id            PK │──→ auth.users.id (CASCADE)
                         │ full_name        │
                         │ login_identifier │
                         │ created_at       │
                         │ updated_at       │
                         └──────────────────┘
```

### Relationship Summary (Text)

| Child Table | Child Column | Parent Table | Parent Column | Cardinality | On Delete |
|-------------|-------------|-------------|---------------|-------------|-----------|
| `semesters` | `academic_year_id` | `academic_years` | `id` | many-to-1 | SET NULL |
| `classrooms` | `academic_year_id` | `academic_years` | `id` | many-to-1 | SET NULL |
| `classrooms` | `level_id` | `levels` | `id` | many-to-1 | SET NULL |
| `classrooms` | `homeroom_teacher_id` | `teachers` | `id` | many-to-1 | SET NULL |
| `students` | `current_classroom_id` | `classrooms` | `id` | many-to-1 | SET NULL |
| `students` | `entry_academic_year_id` | `academic_years` | `id` | many-to-1 | SET NULL |
| `student_classrooms` | `student_id` | `students` | `id` | many-to-1 | CASCADE |
| `student_classrooms` | `classroom_id` | `classrooms` | `id` | many-to-1 | CASCADE |
| `student_classrooms` | `academic_year_id` | `academic_years` | `id` | many-to-1 | SET NULL |
| `student_classrooms` | `semester_id` | `semesters` | `id` | many-to-1 | SET NULL |
| `profiles` | `id` | `auth.users` | `id` | 1-to-1 | CASCADE |
| `user_roles` | `user_id` | `auth.users` | `id` | many-to-1 | CASCADE |
| `user_roles` | `role_id` | `roles` | `id` | many-to-1 | CASCADE |

---

## Indexes

| Table | Index Name | Type | Columns | Purpose |
|-------|-----------|------|---------|---------|
| `academic_years` | `academic_years_pkey` | UNIQUE btree | `id` | Primary key lookup |
| `classrooms` | `classrooms_pkey` | UNIQUE btree | `id` | Primary key lookup |
| `classrooms` | `idx_classrooms_academic_year` | btree | `academic_year_id` | FK join performance |
| `classrooms` | `idx_classrooms_homeroom_teacher` | btree | `homeroom_teacher_id` | FK join performance |
| `classrooms` | `idx_classrooms_level` | btree | `level_id` | FK join performance |
| `levels` | `levels_pkey` | UNIQUE btree | `id` | Primary key lookup |
| `levels` | `levels_code_key` | UNIQUE btree | `code` | Unique code enforcement |
| `profiles` | `profiles_pkey` | UNIQUE btree | `id` | Primary key lookup |
| `roles` | `roles_pkey` | UNIQUE btree | `id` | Primary key lookup |
| `roles` | `roles_role_name_key` | UNIQUE btree | `role_name` | Unique role name enforcement |
| `semesters` | `semesters_pkey` | UNIQUE btree | `id` | Primary key lookup |
| `student_classrooms` | `student_classrooms_pkey` | UNIQUE btree | `id` | Primary key lookup |
| `student_classrooms` | `student_classrooms_student_id_classroom_id_academic_year_id_key` | UNIQUE btree | `student_id, classroom_id, academic_year_id, semester_id` | Composite uniqueness enforcement |
| `student_classrooms` | `idx_student_classrooms_student` | btree | `student_id` | FK join performance |
| `student_classrooms` | `idx_student_classrooms_classroom` | btree | `classroom_id` | FK join performance |
| `students` | `students_pkey` | UNIQUE btree | `id` | Primary key lookup |
| `students` | `students_nis_key` | UNIQUE btree | `nis` | Unique NIS enforcement |
| `students` | `idx_students_current_classroom` | btree | `current_classroom_id` | FK join performance |
| `students` | `idx_students_entry_ay` | btree | `entry_academic_year_id` | FK join performance |
| `subjects` | `subjects_pkey` | UNIQUE btree | `id` | Primary key lookup |
| `subjects` | `subjects_code_key` | UNIQUE btree | `code` | Unique code enforcement |
| `teachers` | `teachers_pkey` | UNIQUE btree | `id` | Primary key lookup |
| `teachers` | `teachers_nip_key` | UNIQUE btree | `nip` | Unique NIP enforcement |
| `user_roles` | `user_roles_pkey` | UNIQUE btree | `id` | Primary key lookup |
| `user_roles` | `user_roles_user_id_role_id_key` | UNIQUE btree | `user_id, role_id` | Composite uniqueness enforcement |
| `user_roles` | `idx_user_roles_user` | btree | `user_id` | FK join performance |
| `user_roles` | `idx_user_roles_role` | btree | `role_id` | FK join performance |

---

## Row-Level Security (RLS) Policies

All tables have RLS enabled. Policies are grouped by access pattern:

### Academic Foundation Tables (shared by all authenticated users)

The following tables have identical CRUD policies allowing any authenticated user full access:

**Tables:** `academic_years`, `semesters`, `levels`, `teachers`, `subjects`, `classrooms`, `students`, `student_classrooms`

| Policy Pattern | Command | Role | USING | WITH CHECK |
|---------------|---------|------|-------|------------|
| `select_<table>` | SELECT | `authenticated` | `true` | — |
| `insert_<table>` | INSERT | `authenticated` | — | `true` |
| `update_<table>` | UPDATE | `authenticated` | `true` | `true` |
| `delete_<table>` | DELETE | `authenticated` | `true` | — |

### Authentication & Authorization Tables

#### roles

| Policy | Command | Role | USING | WITH CHECK |
|--------|---------|------|-------|------------|
| `select_roles` | SELECT | `authenticated` | `true` | — |
| `insert_roles` | INSERT | `authenticated` | — | `true` |
| `update_roles` | UPDATE | `authenticated` | `true` | `true` |
| `delete_roles` | DELETE | `authenticated` | `true` | — |

#### profiles (owner-restricted)

| Policy | Command | Role | USING | WITH CHECK |
|--------|---------|------|-------|------------|
| `select_own_profile` | SELECT | `authenticated` | `auth.uid() = id` | — |
| `insert_own_profile` | INSERT | `authenticated` | — | `auth.uid() = id` |
| `update_own_profile` | UPDATE | `authenticated` | `auth.uid() = id` | `auth.uid() = id` |
| `delete_own_profile` | DELETE | `authenticated` | `auth.uid() = id` | — |

#### user_roles (owner-restricted)

| Policy | Command | Role | USING | WITH CHECK |
|--------|---------|------|-------|------------|
| `select_own_user_roles` | SELECT | `authenticated` | `auth.uid() = user_id` | — |
| `insert_own_user_roles` | INSERT | `authenticated` | — | `auth.uid() = user_id` |
| `update_own_user_roles` | UPDATE | `authenticated` | `auth.uid() = user_id` | `auth.uid() = user_id` |
| `delete_own_user_roles` | DELETE | `authenticated` | `auth.uid() = user_id` | — |

> **Note:** The `profiles` and `user_roles` tables use `auth.uid()` ownership checks, meaning users can only read and modify their own profile and role assignments. All other tables allow any authenticated user full CRUD access, as the application enforces role-based authorization at the middleware/UI layer.
