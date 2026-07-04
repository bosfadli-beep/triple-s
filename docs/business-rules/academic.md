# Academic Business Rules

> **Document scope:** Rules governing the Academic Foundation modules of the Triple S (Smart School System) for SD Presiden.
> **Last updated:** 2026-07-04
> **Source of truth:** Production database schema (`docs/database/schema.md`) and application code under `src/app/academic/`.

---

## Table of Contents

1. [Academic Year](#1-academic-year)
2. [Semester](#2-semester)
3. [Levels](#3-levels)
4. [Subjects](#4-subjects)
5. [Teachers](#5-teachers)
6. [Classrooms](#6-classrooms)
7. [Students](#7-students)
8. [Student Classroom History](#8-student-classroom-history)
9. [Attendance](#9-attendance)
10. [Assessment](#10-assessment)
11. [Gradebook](#11-gradebook)
12. [Report Cards](#12-report-cards)
13. [Cross-Module Dependency Map](#cross-module-dependency-map)

---

## 1. Academic Year

### Purpose

The temporal anchor for the entire system. Every time-bound operation — classroom configuration, student enrollment, semester scheduling, attendance, and assessment — is scoped to an academic year.

### Actors

| Actor | Permissions |
|-------|-------------|
| System Admin | Create, edit, activate/deactivate academic years |
| Principal | View all academic years |
| Teacher | View the active academic year |
| Homeroom Teacher | View the active academic year |

### Preconditions

- At least one academic year must exist and be active before students can be enrolled, classrooms can be created, or attendance can be recorded.
- The system expects exactly one academic year to have `is_active = true` at any given time. This invariant is enforced by application logic, not by a database constraint.

### Workflow

```mermaid
flowchart TD
    A[Admin creates academic year] --> B{name available?}
    B -- No --> C[Show validation error] --> A
    B -- Yes --> D[Insert record with is_active=false]
    D --> E{Activate?}
    E -- Yes --> F[Set all other years is_active=false]
    F --> G[Set this year is_active=true]
    E -- No --> H[Year remains inactive]
    G --> I[Active academic year ready]
```

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| `name` is required | Application form validation |
| `name` should be unique | Recommended (not currently DB-enforced) |
| `is_active` defaults to `false` | Database default |
| Only one `is_active = true` at a time | Application logic (no DB unique partial index) |

### Business Rules

1. **BR-AY-01:** A new academic year is created with `is_active = false` by default. It must be explicitly activated.
2. **BR-AY-02:** Activating an academic year should deactivate all other academic years. The application is responsible for this transition.
3. **BR-AY-03:** The active academic year is a prerequisite for: student enrollment, classroom creation (auto-selected), attendance recording, and assessment creation.
4. **BR-AY-04:** Deleting an academic year sets referencing FK columns to `NULL` (SET NULL) in `semesters`, `classrooms`, `students`, and `student_classrooms`. It does not cascade-delete child records.
5. **BR-AY-05:** The academic year name format follows the pattern `YYYY/YYYY` (e.g., "2024/2025"), representing the span of two calendar years.

### Relationships with Other Modules

| Related Module | Relationship | Cardinality |
|---------------|-------------|-------------|
| Semester | An academic year contains semesters | 1-to-many |
| Classrooms | An academic year scopes classroom configurations | 1-to-many |
| Students | An academic year records student entry year | 1-to-many (via `entry_academic_year_id`) |
| Student Classroom History | An academic year scopes historical assignments | 1-to-many |
| Attendance | Attendance records reference the active academic year | many-to-1 |
| Assessment | Assessments reference an academic year | many-to-1 |

### Future AI Opportunities

- **Auto-rollover:** Automatically create the next academic year and migrate classroom configurations when the current year ends.
- **Predictive enrollment forecasting:** Use historical academic year data to project enrollment numbers for upcoming years.

---

## 2. Semester

### Purpose

Subdivides an academic year into grading periods (typically Semester 1 and Semester 2). Semesters scope attendance records, assessments, and student-classroom assignments.

### Actors

| Actor | Permissions |
|-------|-------------|
| System Admin | Create, edit, activate/deactivate semesters |
| Principal | View all semesters |
| Teacher | View the active semester |

### Preconditions

- An active academic year must exist before a semester can be meaningfully linked (though `academic_year_id` is nullable in the database).
- The system expects exactly one semester to have `is_active = true` at any given time.

### Workflow

```mermaid
flowchart TD
    A[Admin creates semester] --> B{name + academic_year_id provided?}
    B -- No --> C[Show validation error] --> A
    B -- Yes --> D[Insert with is_active=false]
    D --> E{Activate?}
    E -- Yes --> F[Set all other semesters is_active=false]
    F --> G[Set this semester is_active=true]
    E -- No --> H[Semester remains inactive]
    G --> I[Active semester ready]
```

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| `name` is required | Application form validation |
| `is_active` defaults to `false` | Database default |
| `academic_year_id` is optional (nullable) | Database constraint |
| Only one `is_active = true` at a time | Application logic |

### Business Rules

1. **BR-SEM-01:** A semester belongs to at most one academic year via `academic_year_id`.
2. **BR-SEM-02:** The active semester is a prerequisite for: attendance recording and student-classroom assignment creation.
3. **BR-SEM-03:** Deleting the parent academic year sets `academic_year_id` to `NULL` (SET NULL). The semester record survives.
4. **BR-SEM-04:** The combination of active academic year + active semester determines the current operational context for all time-bound operations.

### Relationships with Other Modules

| Related Module | Relationship | Cardinality |
|---------------|-------------|-------------|
| Academic Year | A semester belongs to an academic year | many-to-1 |
| Student Classroom History | A semester scopes assignment records | 1-to-many |
| Attendance | Attendance records reference the active semester | many-to-1 |
| Assessment | Assessments reference a semester | many-to-1 |

### Future AI Opportunities

- **Smart scheduling:** AI-assisted semester planning that balances assessment load across weeks.
- **Anomaly detection:** Flag unusual attendance or score patterns within a semester compared to historical baselines.

---

## 3. Levels

### Purpose

Defines the grade structure of the school (e.g., Grade 1 through Grade 6 for an elementary school). Levels provide the organizational hierarchy above classrooms.

### Actors

| Actor | Permissions |
|-------|-------------|
| System Admin | Create, edit levels |
| Principal | View all levels |
| Teacher | View levels (for reference in dropdowns) |

### Preconditions

- None. Levels are a root reference table with no dependencies.

### Workflow

```mermaid
flowchart TD
    A[Admin creates level] --> B{name + sort_order provided?}
    B -- No --> C[Show validation error] --> A
    B -- Yes --> D[Insert level record]
    D --> E[Level available for classroom assignment]
```

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| `name` is required | Application form validation |
| `sort_order` is required | Application form validation |
| `sort_order` defaults to `0` if parse fails | Application logic: `parseInt(value, 10) \|\| 0` |

### Business Rules

1. **BR-LVL-01:** Levels are ordered by `sort_order` (ascending) in all list views, not alphabetically by name.
2. **BR-LVL-02:** Levels have no status field — they are always considered available for classroom assignment.
3. **BR-LVL-03:** Deleting a level sets `level_id` to `NULL` in referencing classrooms (SET NULL). Classrooms survive but lose their level association.
4. **BR-LVL-04:** The `sort_order` value determines the display sequence in dropdowns and tables across the application.

### Relationships with Other Modules

| Related Module | Relationship | Cardinality |
|---------------|-------------|-------------|
| Classrooms | A level groups classrooms by grade | 1-to-many |
| Dashboard | Level count displayed as KPI | Aggregate |

### Future AI Opportunities

- **Curriculum mapping:** AI-suggested subject allocations per level based on national curriculum standards.
- **Progression analysis:** Track student performance trends across level transitions.

---

## 4. Subjects

### Purpose

Maintains the catalog of academic subjects taught at the school (e.g., Mathematics, Science, English). Subjects are referenced by assessments, the gradebook, and the MyExam question bank.

### Actors

| Actor | Permissions |
|-------|-------------|
| System Admin | Create, edit subjects |
| Principal | View all subjects |
| Teacher | View active subjects (for assessment creation) |

### Preconditions

- None. Subjects are a root reference table.

### Workflow

```mermaid
flowchart TD
    A[Admin creates subject] --> B{code + name provided?}
    B -- No --> C[Show validation error] --> A
    B -- Yes --> D{code unique?}
    D -- No --> E[Show duplicate code error] --> A
    D -- Yes --> F[Insert with status=Active]
    F --> G[Subject available for assessments]
```

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| `code` is required | Application form validation |
| `name` is required | Application form validation |
| `status` is required | Application form validation |
| `code` must be unique | Database UNIQUE constraint |
| `status` must be `Active` or `Inactive` | Database CHECK constraint |

### Business Rules

1. **BR-SUB-01:** Subject codes are unique across the entire system. The database enforces this with a UNIQUE constraint on `code`.
2. **BR-SUB-02:** Only subjects with `status = 'Active'` are displayed in dropdowns for assessment creation and gradebook filtering.
3. **BR-SUB-03:** Subjects have no direct foreign key to levels or classrooms — they are global across all grades. The association is indirect through assessments.
4. **BR-SUB-04:** Inactive subjects are excluded from new assessment creation but remain visible in the subjects list for reference.

### Relationships with Other Modules

| Related Module | Relationship | Cardinality |
|---------------|-------------|-------------|
| Assessment | A subject groups assessments | 1-to-many |
| Gradebook | Gradebook filters by subject | many-to-many (via assessments) |
| Scores | Score entry filters by subject (via assessments) | Indirect |
| MyExam | Question banks reference subjects | Application-level |
| Dashboard | Active subject count displayed as KPI | Aggregate |

### Future AI Opportunities

- **Subject affinity analysis:** Identify which subject combinations correlate with higher overall student performance.
- **Auto-tagging:** AI-generated subject codes based on subject names.

---

## 5. Teachers

### Purpose

Stores all teaching staff records. Teachers can be assigned as homeroom teachers for classrooms. The `nip` (Nomor Induk Pegawai) is the Indonesian employee identification number.

### Actors

| Actor | Permissions |
|-------|-------------|
| System Admin | Create, edit teacher records |
| Principal | View all teachers |
| Teacher | View own profile (limited) |

### Preconditions

- None. Teachers are a root reference table.

### Workflow

```mermaid
flowchart TD
    A[Admin creates teacher] --> B{nip + full_name + gender provided?}
    B -- No --> C[Show validation error] --> A
    B -- Yes --> D{nip unique?}
    D -- No --> E[Show duplicate NIP error] --> A
    D -- Yes --> F[Insert with status=Active]
    F --> G{Assign as homeroom teacher?}
    G -- Yes --> H[Set classrooms.homeroom_teacher_id]
    G -- No --> I[Teacher available for future assignment]
    H --> I
```

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| `nip` is required | Application form validation |
| `full_name` is required | Application form validation |
| `gender` is required | Application form validation |
| `status` is required | Application form validation |
| `nip` must be unique | Database UNIQUE constraint |
| `gender` must be `L` or `P` | Database CHECK constraint |
| `status` must be `Active`, `Inactive`, `On Leave`, or `Resigned` | Database CHECK constraint |

### Business Rules

1. **BR-TCH-01:** The `nip` (Nomor Induk Pegawai) is unique across all teachers. The database enforces this.
2. **BR-TCH-02:** Gender uses Indonesian single-letter codes: `L` (Laki-laki / Male) and `P` (Perempuan / Female).
3. **BR-TCH-03:** Only teachers with `status = 'Active'` are available for homeroom teacher assignment in the classroom form.
4. **BR-TCH-04:** Teacher status transitions have no enforced state machine — any status can be set to any other status at any time. The four valid statuses are: `Active`, `Inactive`, `On Leave`, `Resigned`.
5. **BR-TCH-05:** Deleting a teacher sets `homeroom_teacher_id` to `NULL` in referencing classrooms (SET NULL). Classrooms survive without a homeroom teacher.

### Relationships with Other Modules

| Related Module | Relationship | Cardinality |
|---------------|-------------|-------------|
| Classrooms | A teacher can be a homeroom teacher | 1-to-many |
| Dashboard | Active teacher count displayed as KPI | Aggregate |

### Future AI Opportunities

- **Workload balancing:** AI-recommended homeroom teacher assignments based on current workload and subject expertise.
- **Leave prediction:** Predict teacher leave patterns to proactively arrange substitutes.

---

## 6. Classrooms

### Purpose

The central organizational unit. Each classroom represents a specific class section (e.g., "1A", "5B") within an academic year, at a grade level, with an assigned homeroom teacher and maximum capacity.

### Actors

| Actor | Permissions |
|-------|-------------|
| System Admin | Create, edit classrooms |
| Principal | View all classrooms |
| Homeroom Teacher | View own classroom and enrolled students |
| Teacher | View classroom list (for attendance/assessment scope) |

### Preconditions

- An active academic year should exist (auto-selected on classroom creation form).
- At least one level should exist for level assignment.
- Homeroom teacher assignment is optional.

### Workflow

```mermaid
flowchart TD
    A[Admin creates classroom] --> B{name + capacity + level + academic_year provided?}
    B -- No --> C[Show validation error] --> A
    B -- Yes --> D[Auto-select active academic year]
    D --> E{Assign homeroom teacher?}
    E -- Yes --> F[Select from active teachers]
    E -- No --> G[Leave homeroom_teacher_id null]
    F --> H[Insert classroom record]
    G --> H
    H --> I[Classroom available for student enrollment]
```

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| `name` is required | Application form validation |
| `capacity` is required, defaults to 30 | Application default + DB default |
| `status` is required | Application form validation |
| `academic_year_id` is required in the form | Application form validation (nullable in DB) |
| `level_id` is required in the form | Application form validation (nullable in DB) |
| `homeroom_teacher_id` is optional | Application form validation |
| `status` must be `Active` or `Inactive` | Database CHECK constraint |

### Business Rules

1. **BR-CLS-01:** The classroom creation form auto-selects the currently active academic year.
2. **BR-CLS-02:** Only active teachers (`status = 'Active'`) appear in the homeroom teacher dropdown.
3. **BR-CLS-03:** Classroom capacity defines the maximum student enrollment. The application computes enrolled counts and available seats in JavaScript by grouping active students by `current_classroom_id`.
4. **BR-CLS-04:** A classroom is considered "full" when enrolled students >= capacity. The dashboard displays "full classes" and "available seats" as computed KPIs.
5. **BR-CLS-05:** Only classrooms with `status = 'Active'` are included in capacity/enrollment calculations.
6. **BR-CLS-06:** Deleting a classroom cascades to `student_classrooms` records (CASCADE) but sets `current_classroom_id` to `NULL` in `students` (SET NULL).
7. **BR-CLS-07:** All three foreign keys (`academic_year_id`, `level_id`, `homeroom_teacher_id`) use SET NULL on delete, meaning the classroom record survives parent deletion but loses the association.

### Relationships with Other Modules

| Related Module | Relationship | Cardinality |
|---------------|-------------|-------------|
| Academic Year | A classroom belongs to an academic year | many-to-1 |
| Levels | A classroom belongs to a level | many-to-1 |
| Teachers | A classroom has one homeroom teacher | many-to-1 |
| Students | A classroom enrolls students (current) | 1-to-many (via `current_classroom_id`) |
| Student Classroom History | A classroom appears in assignment history | 1-to-many |
| Attendance | Attendance is recorded per classroom | 1-to-many |
| Assessment | Assessments are scoped to a classroom | 1-to-many |
| Dashboard | Active classroom count displayed as KPI | Aggregate |

### Future AI Opportunities

- **Optimal classroom composition:** AI-suggested student groupings that balance academic ability, gender, and social factors.
- **Capacity forecasting:** Predict classroom capacity needs for the next academic year based on enrollment trends.

---

## 7. Students

### Purpose

The primary student registry. Stores demographic data, enrollment status, current classroom placement, and entry information. The `nis` (Nomor Induk Siswa) is the school-internal student number; `nisn` is the national student identification number.

### Actors

| Actor | Permissions |
|-------|-------------|
| System Admin | Create, edit, import students |
| Principal | View all students |
| Homeroom Teacher | View students in own classroom |
| Teacher | View students in assigned classrooms |

### Preconditions

- An active academic year and active semester must exist for student creation (used for `entry_academic_year_id` and `student_classrooms` mapping).
- Classrooms should exist before assigning a student to a classroom.

### Workflow

```mermaid
flowchart TD
    A[Admin creates student] --> B{Active academic year + semester?}
    B -- No --> C[Show error: no active year/semester]
    B -- Yes --> D[Fill student form]
    D --> E{Required fields valid?}
    E -- No --> F[Show validation errors] --> D
    E -- Yes --> G{NIS unique?}
    G -- No --> H[Show duplicate NIS error] --> D
    G -- Yes --> I[Insert student record]
    I --> J{Classroom selected?}
    J -- Yes --> K[Create student_classrooms mapping]
    J -- No --> L[Student created without classroom]
    K --> M[Set student.current_classroom_id]
    L --> N[Student record complete]
    M --> N
```

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| `nis` is required | Application form validation |
| `full_name` is required | Application form validation |
| `gender` is required | Application form validation |
| `entry_date` is required | Application form validation (defaults to today) |
| `status` is required | Application form validation |
| `nis` must be unique | Database UNIQUE constraint |
| `gender` must be `L` or `P` | Database CHECK constraint |
| `status` must be `Active`, `Inactive`, `Graduated`, or `Transferred` | Database CHECK constraint |
| `nisn`, `birth_place`, `birth_date`, `religion`, `address` are optional | Database nullable |
| `current_classroom_id` is optional | Database nullable |

### Business Rules

1. **BR-STD-01:** The `nis` (Nomor Induk Siswa) is unique across all students. The database enforces this.
2. **BR-STD-02:** On creation, `entry_academic_year_id` is automatically set to the active academic year's ID.
3. **BR-STD-03:** On creation, `student_status_date` is set to the entry date.
4. **BR-STD-04:** If a classroom is selected during creation, a `student_classrooms` mapping record is created with the active academic year, active semester, and `start_date` = entry date. The student's `current_classroom_id` is also set.
5. **BR-STD-05:** On edit, if `current_classroom_id` changes: the previous `student_classrooms` mapping is soft-closed (setting `end_date` to today where `end_date IS NULL`), and a new mapping is created with the active academic year and semester.
6. **BR-STD-06:** Student status has no enforced state machine. Any status can be set to any other status. The four valid statuses are: `Active`, `Inactive`, `Graduated`, `Transferred`.
7. **BR-STD-07:** Only students with `status = 'Active'` are included in attendance rosters, gradebook views, score entry, and report card generation.
8. **BR-STD-08:** The `student_status_date` field records when the current status was set (e.g., graduation date, transfer date).
9. **BR-STD-09:** Student list page displays four KPIs: Total (all students), Male (gender='L'), Female (gender='P'), Inactive (status != 'Active').

### Import (Bulk) Rules

1. **BR-STD-IMP-01:** Import accepts `.xlsx` and `.xls` files parsed with the `xlsx` library.
2. **BR-STD-IMP-02:** Expected Excel columns: `NIS`, `Full Name`, `Gender`, `Classroom`, `Status`.
3. **BR-STD-IMP-03:** Each row is validated for required `NIS` and `Full Name`. Rows missing these are flagged as errors.
4. **BR-STD-IMP-04:** Gender defaults to `L` if the value is not `L` or `P`.
5. **BR-STD-IMP-05:** Status defaults to `Active` if not provided.
6. **BR-STD-IMP-06:** Classroom is matched by name (case-insensitive) against the `classrooms` table.
7. **BR-STD-IMP-07:** Rows with duplicate NIS (already existing in the database) are skipped, not overwritten.
8. **BR-STD-IMP-08:** The import wizard follows a 5-step flow: Upload → Preview → Validate → Import → Report.

### Relationships with Other Modules

| Related Module | Relationship | Cardinality |
|---------------|-------------|-------------|
| Classrooms | A student has a current classroom | many-to-1 (via `current_classroom_id`) |
| Academic Year | A student has an entry academic year | many-to-1 (via `entry_academic_year_id`) |
| Student Classroom History | A student has assignment history | 1-to-many |
| Attendance | A student has attendance records | 1-to-many |
| Assessment | A student has assessment scores (via `scores`) | many-to-many |
| Dashboard | Active student count displayed as KPI | Aggregate |

### Future AI Opportunities

- **Enrollment risk prediction:** AI model that flags students at risk of transferring or dropping out based on attendance and score patterns.
- **Auto-population:** Pre-fill student demographic data from national Dapodik (Dapodiknas) databases using NISN lookup.
- **Smart import validation:** AI-assisted column mapping and data cleaning for Excel imports.

---

## 8. Student Classroom History

### Purpose

Junction/mapping table that maintains the full historical record of student-to-classroom assignments across academic years and semesters. Unlike `students.current_classroom_id` (which only stores the current placement), this table tracks all past and present placements.

### Actors

| Actor | Permissions |
|-------|-------------|
| System Admin | View all assignment history (implicit via student management) |
| Principal | View assignment history |
| Homeroom Teacher | View history for students in own classroom |

### Preconditions

- A student record must exist.
- A classroom record must exist.
- An active academic year and semester should exist for new mappings.

### Workflow

```mermaid
flowchart TD
    A[Student assigned to classroom] --> B{Existing open mapping?}
    B -- Yes --> C[Close existing mapping: set end_date = today]
    B -- No --> D[Create new mapping record]
    C --> D
    D --> E[Set student.current_classroom_id = new classroom]
    E --> F[Mapping active: end_date IS NULL]
```

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| `student_id` is required | Database NOT NULL |
| `classroom_id` is required | Database NOT NULL |
| `academic_year_id` is optional | Database nullable |
| `semester_id` is optional | Database nullable |
| Composite uniqueness: `(student_id, classroom_id, academic_year_id, semester_id)` | Database UNIQUE constraint |

### Business Rules

1. **BR-SCH-01:** A student cannot be assigned to the same classroom twice within the same academic year and semester. The database enforces this via a composite unique constraint.
2. **BR-SCH-02:** When a student's classroom changes, the previous open mapping (where `end_date IS NULL`) is soft-closed by setting `end_date` to the current date.
3. **BR-SCH-03:** A new mapping record is then created with `start_date` set to the assignment date, linked to the active academic year and semester.
4. **BR-SCH-04:** Deleting a student cascades to delete all their `student_classrooms` records (CASCADE).
5. **BR-SCH-05:** Deleting a classroom cascades to delete all related `student_classrooms` records (CASCADE).
6. **BR-SCH-06:** Deleting an academic year or semester sets the FK to `NULL` (SET NULL) in `student_classrooms` records. The mapping record survives but loses its temporal context.
7. **BR-SCH-07:** The `current_classroom_id` on the `students` table is a denormalized convenience field that always reflects the most recent open mapping (where `end_date IS NULL`).

### Relationships with Other Modules

| Related Module | Relationship | Cardinality |
|---------------|-------------|-------------|
| Students | Each mapping belongs to a student | many-to-1 |
| Classrooms | Each mapping belongs to a classroom | many-to-1 |
| Academic Year | Each mapping is scoped to an academic year | many-to-1 |
| Semester | Each mapping is scoped to a semester | many-to-1 |

### Future AI Opportunities

- **Mobility analysis:** Track classroom reassignment patterns to identify students who change classrooms frequently and may need additional support.
- **Historical roster reconstruction:** AI-assisted reconstruction of class rosters for past academic years for audit purposes.

---

## 9. Attendance

### Purpose

Records daily attendance per student per classroom. Supports five attendance statuses and provides both daily entry and monthly recap views.

### Actors

| Actor | Permissions |
|-------|-------------|
| System Admin | Record and view all attendance |
| Principal | View all attendance |
| Homeroom Teacher | Record and view attendance for own classroom |
| Teacher | Record attendance for assigned classrooms |

### Preconditions

- An active academic year must exist.
- An active semester must exist.
- A classroom must be selected.
- A date must be selected (defaults to today).
- Students must be enrolled in the selected classroom (`status = 'Active'` and `current_classroom_id` matches).

### Workflow

```mermaid
flowchart TD
    A[Select classroom + date] --> B{Active year + semester?}
    B -- No --> C[Show error message]
    B -- Yes --> D[Fetch active students in classroom]
    D --> E{Existing attendance for date?}
    E -- Yes --> F[Load existing statuses]
    E -- No --> G[Default all students to Present]
    F --> H[Admin reviews/edits statuses]
    G --> H
    H --> I{Save}
    I --> J[Delete all existing records for classroom+date+year+semester]
    J --> K[Insert new records for each student]
    K --> L[Attendance saved]
```

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| Classroom selection is required | Application UI |
| Date selection is required | Application UI (defaults to today) |
| Attendance status must be one of: `Present`, `Sick`, `Permission`, `Absent`, `Late` | Application enum |
| Only active students in the selected classroom are included | Application query filter |

### Business Rules

1. **BR-ATT-01:** Attendance requires both an active academic year and an active semester. If either is missing, the page displays an error and prevents recording.
2. **BR-ATT-02:** The attendance roster is automatically populated from students with `status = 'Active'` and `current_classroom_id` matching the selected classroom.
3. **BR-ATT-03:** If no existing attendance records are found for the selected date, all students default to `Present`.
4. **BR-ATT-04:** Saving attendance uses a delete-then-insert strategy: all existing records for the classroom+date+academic_year+semester combination are deleted, then new records are inserted. This is a full-replace pattern.
5. **BR-ATT-05:** Bulk actions allow marking all students as `Present` or `Absent` with a single click.
6. **BR-ATT-06:** The five valid attendance statuses are: `Present`, `Sick`, `Permission`, `Absent`, `Late`. These represent the Indonesian school attendance categories: Hadir, Sakit, Izin, Alpa, Terlambat.
7. **BR-ATT-07:** The monthly recap view computes per-student counts for each status type across all days in the selected month.
8. **BR-ATT-08:** Attendance records are scoped by academic year and semester, ensuring historical data is preserved when the academic period changes.

### Relationships with Other Modules

| Related Module | Relationship | Cardinality |
|---------------|-------------|-------------|
| Students | Each attendance record belongs to a student | many-to-1 |
| Classrooms | Each attendance record belongs to a classroom | many-to-1 |
| Academic Year | Each attendance record is scoped to an academic year | many-to-1 |
| Semester | Each attendance record is scoped to a semester | many-to-1 |
| Report Cards | Attendance summary is referenced in report cards | Aggregate |
| Dashboard | Attendance percentage displayed as KPI (currently hardcoded) | Aggregate |

### Future AI Opportunities

- **Attendance prediction:** Early warning system that flags students with emerging absenteeism patterns before they become chronic.
- **Auto-attendance:** Integration with RFID/face-recognition systems for automated attendance recording.
- **Pattern detection:** Identify seasonal or day-of-week attendance patterns at the classroom or school level.

---

## 10. Assessment

### Purpose

Defines assessments (assignments, quizzes, tests, exams) scoped to a subject and classroom within an academic year and semester. Each assessment has a weight, maximum score, and passing grade that govern score entry and gradebook calculations.

### Actors

| Actor | Permissions |
|-------|-------------|
| System Admin | Create, edit all assessments |
| Principal | View all assessments |
| Teacher | Create, edit assessments for assigned subjects/classrooms |

### Preconditions

- An active academic year and semester should exist.
- At least one active subject must exist.
- At least one active classroom must exist.

### Workflow

```mermaid
flowchart TD
    A[Teacher creates assessment] --> B{Active year + semester?}
    B -- No --> C[Show error]
    B -- Yes --> D[Select subject + classroom]
    D --> E[Fill assessment details]
    E --> F{All required fields valid?}
    F -- No --> G[Show validation errors] --> E
    F -- Yes --> H[Insert assessment record]
    H --> I[Assessment available for score entry]
```

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| `title` is required | Application form validation |
| `type` is required | Application form validation |
| `subject_id` is required | Application form validation |
| `classroom_id` is required | Application form validation |
| `date` is required | Application form validation |
| `weight` is required (numeric) | Application form validation |
| `max_score` is required (numeric) | Application form validation |
| `passing_grade` is required (numeric) | Application form validation |
| `type` must be one of: `Assignment`, `Quiz`, `Daily Test`, `Mid Semester`, `Final Semester`, `Practice` | Application enum |

### Business Rules

1. **BR-ASM-01:** Assessment types are: `Assignment`, `Quiz`, `Daily Test`, `Mid Semester`, `Final Semester`, `Practice`. These correspond to Indonesian assessment categories: Tugas, Kuis, Ulangan Harian, UTS, UAS, Praktik.
2. **BR-ASM-02:** An assessment is scoped to exactly one subject and one classroom.
3. **BR-ASM-03:** The `weight` field represents the assessment's contribution to the final grade. Weight distribution across assessments within a subject is not currently enforced (no validation that weights sum to 100%).
4. **BR-ASM-04:** The `max_score` field defines the maximum possible score for the assessment. Score entry is constrained to `0 <= score <= max_score`.
5. **BR-ASM-05:** The `passing_grade` field defines the minimum score to pass. The gradebook uses this to determine pass/fail status.
6. **BR-ASM-06:** Assessments have no status field — once created, they are immediately available for score entry.
7. **BR-ASM-07:** The assessment list page displays KPIs (total, upcoming, this week, average score) that are currently hardcoded and do not reflect real database values.

### Relationships with Other Modules

| Related Module | Relationship | Cardinality |
|---------------|-------------|-------------|
| Subjects | An assessment belongs to a subject | many-to-1 |
| Classrooms | An assessment belongs to a classroom | many-to-1 |
| Academic Year | An assessment is scoped to an academic year | many-to-1 |
| Semester | An assessment is scoped to a semester | many-to-1 |
| Scores | An assessment has student scores | 1-to-many |
| Gradebook | Gradebook aggregates scores by assessment | Aggregate |

### Future AI Opportunities

- **Weight optimization:** AI-suggested assessment weight distributions that best predict final exam performance.
- **Plagiarism detection:** Automated similarity checking for assignment-type assessments.
- **Question generation:** Auto-generate quiz questions from subject material using the MyExam question bank.

---

## 11. Gradebook

### Purpose

Aggregates individual assessment scores into a final grade per student per subject. Displays letter grades, predicates, pass/fail status, and class ranking.

### Actors

| Actor | Permissions |
|-------|-------------|
| System Admin | View all gradebooks |
| Principal | View all gradebooks |
| Teacher | View gradebooks for assigned subjects/classrooms |
| Homeroom Teacher | View gradebook for own classroom |

### Preconditions

- Students must be enrolled in the selected classroom (`status = 'Active'`).
- Assessments must exist for the selected subject and classroom.
- Scores must be entered for those assessments.

### Workflow

```mermaid
flowchart TD
    A[Select classroom + subject] --> B[Fetch active students in classroom]
    B --> C[Fetch assessments for subject + classroom]
    C --> D[Fetch scores for each assessment]
    D --> E{Scores available?}
    E -- No --> F[Display empty/placeholder state]
    E -- Yes --> G[Compute final score per student]
    G --> H[Assign letter grade + predicate]
    H --> I[Compute pass/fail status]
    I --> J[Rank students by final score]
    J --> K[Display gradebook table]
```

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| Classroom selection is required | Application UI |
| Subject selection is required | Application UI |
| Only active students are included | Application query filter |

### Business Rules

1. **BR-GRB-01:** The gradebook is filtered by classroom and subject. Both selections are required.
2. **BR-GRB-02:** Only students with `status = 'Active'` and `current_classroom_id` matching the selected classroom are included.
3. **BR-GRB-03:** Letter grade assignment follows this scale:

   | Score Range | Letter Grade | Predicate (Indonesian) |
   |-------------|-------------|----------------------|
   | >= 90 | A | Sangat Baik |
   | >= 80 | B | Baik |
   | >= 75 | C | Cukup |
   | < 75 | D | Kurang |

4. **BR-GRB-04:** A student is considered "Lulus" (Pass) if `finalScore >= 75`, otherwise "Remedial" (Remediation needed).
5. **BR-GRB-05:** Students are ranked by `finalScore` in descending order. After ranking, they are re-sorted alphabetically by name for display. The rank number is preserved from the score-based sort.
6. **BR-GRB-06:** The gradebook currently uses simulated/pseudo-random scores generated deterministically from student name length and NIS character codes. This is a placeholder for the real score aggregation logic that will compute weighted final scores from the `scores` table.

### Relationships with Other Modules

| Related Module | Relationship | Cardinality |
|---------------|-------------|-------------|
| Students | Gradebook displays per-student grades | many-to-1 |
| Classrooms | Gradebook is scoped to a classroom | many-to-1 |
| Subjects | Gradebook is scoped to a subject | many-to-1 |
| Assessment | Gradebook aggregates assessment scores | many-to-many (via scores) |
| Scores | Gradebook reads individual scores | Aggregate |
| Report Cards | Report cards pull gradebook results | Aggregate |

### Future AI Opportunities

- **Grade prediction:** Predict final grades from partial assessment results to enable early intervention.
- **Learning analytics:** Identify which assessments are the strongest predictors of final exam performance.
- **Automated remediation recommendations:** Suggest specific learning materials based on which assessments a student scored below passing grade.

---

## 12. Report Cards

### Purpose

Generates per-student report cards summarizing academic performance across all subjects, including grades, attendance summary, and teacher comments. Designed for PDF generation and distribution to parents.

### Actors

| Actor | Permissions |
|-------|-------------|
| System Admin | Generate and view all report cards |
| Principal | Generate and view all report cards |
| Homeroom Teacher | Generate report cards for own classroom |
| Parent | View child's report card (future) |

### Preconditions

- Students must be enrolled in a classroom (`status = 'Active'`).
- A classroom must be selected.
- Scores should be entered for assessments in the relevant academic period.

### Workflow

```mermaid
flowchart TD
    A[Select classroom] --> B[Fetch active students in classroom]
    B --> C{Student selected?}
    C -- No --> D[Display student list]
    C -- Yes --> E[Load student report card data]
    E --> F[Display grades per subject]
    F --> G[Display attendance summary]
    G --> H[Display teacher notes]
    H --> I{Generate PDF?}
    I -- Yes --> J[Trigger PDF generation]
    I -- No --> K[Review on screen]
    J --> L[PDF ready for download/print]
```

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| Classroom selection is required | Application UI |
| Only active students are included | Application query filter |

### Business Rules

1. **BR-RPT-01:** Report cards are scoped to a classroom. A classroom must be selected before viewing individual student report cards.
2. **BR-RPT-02:** Only students with `status = 'Active'` and `current_classroom_id` matching the selected classroom are included in the report card list.
3. **BR-RPT-03:** Each student's report card displays:
   - Grades per subject (score, letter grade, predicate)
   - Attendance summary (present count, absent count)
   - GPA (overall grade point average)
   - Teacher notes (editable text area)
4. **BR-RPT-04:** The report card currently uses simulated data:
   - GPA is generated as a random number between 80.0 and 99.9
   - Attendance counts are randomly generated (present: 35-44, absent: 0-3)
   - Subject grades are hardcoded (Mathematics: 88.5/A/Sangat Baik, Science: 78.0/B/Baik)
   - Teacher notes default to "Keep up the good work!" and are stored in local component state only (not persisted to the database)
5. **BR-RPT-05:** The "Generate All (PDF)" button currently displays a browser alert and does not produce an actual PDF. PDF generation is a future implementation.
6. **BR-RPT-06:** The letter grade and predicate scale matches the gradebook scale (see BR-GRB-03).

### Relationships with Other Modules

| Related Module | Relationship | Cardinality |
|---------------|-------------|-------------|
| Students | Each report card belongs to a student | many-to-1 |
| Classrooms | Report cards are scoped to a classroom | many-to-1 |
| Gradebook | Report cards pull gradebook results | Aggregate |
| Attendance | Report cards include attendance summary | Aggregate |
| Assessment | Report cards aggregate assessment scores | Aggregate (via gradebook) |

### Future AI Opportunities

- **AI-generated teacher comments:** Automatically draft personalized teacher comments based on the student's academic performance, attendance record, and improvement trends.
- **Predictive GPA:** Project the student's final GPA based on current trajectory and historical data.
- **Parent-friendly summaries:** Generate plain-language summaries of academic progress for parents who may not be familiar with the grading system.
- **Automated PDF generation:** Server-side PDF rendering with school branding, watermarks, and digital signatures.

---

## Cross-Module Dependency Map

```mermaid
flowchart TD
    AY[Academic Year] --> SEM[Semester]
    AY --> CLS[Classrooms]
    AY --> STD[Students]
    AY --> SCH[Student Classroom History]

    LVL[Levels] --> CLS
    TCH[Teachers] --> CLS

    CLS --> STD
    CLS --> SCH
    CLS --> ATT[Attendance]
    CLS --> ASM[Assessment]

    SUB[Subjects] --> ASM

    SEM --> ATT
    SEM --> ASM
    SEM --> SCH

    STD --> SCH
    STD --> ATT

    ASM --> SCR[Score Entry]
    STD --> SCR

    SCR --> GRB[Gradebook]
    ASM --> GRB

    GRB --> RPT[Report Cards]
    ATT --> RPT
    STD --> RPT
```

### Module Maturity Status

| Module | Database Table(s) | Data Source | Status |
|--------|-------------------|-------------|--------|
| Academic Year | `academic_years` | Real DB queries | Operational |
| Semester | `semesters` | Real DB queries | Operational |
| Levels | `levels` | Real DB queries | Operational |
| Subjects | `subjects` | Real DB queries | Operational |
| Teachers | `teachers` | Real DB queries | Operational |
| Classrooms | `classrooms` | Real DB queries | Operational |
| Students | `students`, `student_classrooms` | Real DB queries | Operational |
| Student Classroom History | `student_classrooms` | Real DB queries (implicit) | Operational |
| Attendance | `attendance` | Real DB queries | Operational |
| Assessment | `assessments` | Real DB queries | Operational |
| Score Entry | `scores` | Real DB queries | Operational |
| Gradebook | (reads `scores`, `assessments`) | **Simulated** (pseudo-random) | Placeholder |
| Report Cards | (reads `students`, `classrooms`) | **Simulated** (mock data) | Placeholder |

> **Note:** The Gradebook and Report Cards modules currently display simulated data. The Gradebook generates pseudo-random scores deterministically from student name/NIS, while Report Cards use random mock values. Both modules will need to be connected to real `scores` data in a future implementation phase.
