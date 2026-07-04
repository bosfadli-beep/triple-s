# Teacher Workflow

> **Document scope:** The end-to-end daily workflow of a teacher using the Triple S (Smart School System) at SD Presiden — from morning login through to report card generation at the end of each semester.
> **Last updated:** 2026-07-04
> **Source of truth:** Application code under `src/app/` and `src/components/`, database schema in `docs/database/schema.md`.

---

## Table of Contents

1. [Overview](#overview)
2. [Workflow Architecture](#workflow-architecture)
3. [Step 1 — Login](#step-1--login)
4. [Step 2 — Dashboard & Homeroom Overview](#step-2--dashboard--homeroom-overview)
5. [Step 3 — Attendance](#step-3--attendance)
6. [Step 4 — Lesson Preparation](#step-4--lesson-preparation)
7. [Step 5 — Assignment Creation](#step-5--assignment-creation)
8. [Step 6 — MyExam Question Bank](#step-6--myexam-question-bank)
9. [Step 7 — Assessment Management](#step-7--assessment-management)
10. [Step 8 — Gradebook](#step-8--gradebook)
11. [Step 9 — Report Cards](#step-9--report-cards)
12. [Step 10 — AI Assistant](#step-10--ai-assistant)
13. [End-to-End Daily Flow](#end-to-end-daily-flow)
14. [End-of-Semester Flow](#end-of-semester-flow)

---

## Overview

A teacher at SD Presiden interacts with Triple S across two distinct time horizons:

- **Daily workflow** — Login, take attendance, prepare lessons, create assignments, manage assessments, and enter scores.
- **Semester workflow** — Aggregate scores in the gradebook, generate report cards, and write homeroom teacher notes.

The system supports five teacher-relevant modules, each accessible from the sidebar navigation:

| Module | Route | Purpose |
|--------|-------|---------|
| Attendance | `/academic/attendance` | Record and review daily student attendance |
| Assessment | `/academic/assessments` | Create and manage assignments, quizzes, and exams |
| Score Entry | `/academic/scores` | Enter student scores per assessment |
| Gradebook | `/academic/gradebook` | View aggregated grades, rankings, and predicates |
| Report Cards | `/academic/report-cards` | Prepare and generate semester report cards |
| MyExam | `/myexam/question-bank` | Build question banks for assessments |

### Actor Profile: Teacher

| Attribute | Value |
|-----------|-------|
| Auth method | Supabase email/password |
| Role name | `Teacher` (stored in `roles` table, checked via `user_roles`) |
| Homeroom assignment | Via `classrooms.homeroom_teacher_id` |
| Access scope | MyExam routes are role-guarded (`Admin`, `Teacher`, `Principal`); academic routes are accessible to all authenticated users |
| Sidebar visibility | All menu items visible (no role-based filtering in current implementation) |

---

## Workflow Architecture

```mermaid
flowchart TD
    LOGIN[Login] --> DASH[Dashboard]
    DASH --> HR[Homeroom Dashboard]
    HR --> ATT[Attendance]
    ATT --> LESSON[Lesson Prep]
    LESSON --> MYEXAM[MyExam Question Bank]
    MYEXAM --> ASSIGN[Assignment Creation]
    ASSIGN --> ASM[Assessment Management]
    ASM --> SCORES[Score Entry]
    SCORES --> GRB[Gradebook]
    GRB --> RPT[Report Cards]
    RPT --> AI[AI Assistant]

    style LOGIN fill:#dbeafe,stroke:#2563eb
    style DASH fill:#e0e7ff,stroke:#4f46d5
    style HR fill:#e0e7ff,stroke:#4f46d5
    style ATT fill:#dcfce7,stroke:#16a34a
    style LESSON fill:#fef3c7,stroke:#d97706
    style MYEXAM fill:#fef3c7,stroke:#d97706
    style ASSIGN fill:#fef3c7,stroke:#d97706
    style ASM fill:#fef3c7,stroke:#d97706
    style SCORES fill:#fee2e2,stroke:#dc2626
    style GRB fill:#f3e8ff,stroke:#9333ea
    style RPT fill:#f3e8ff,stroke:#9333ea
    style AI fill:#e0f2fe,stroke:#0284c7
```

---

## Step 1 — Login

### Purpose

Authenticate the teacher and establish a Supabase session. The session is validated by middleware on every protected route.

### Route

- **URL:** `/` (root)
- **File:** `src/app/page.tsx`

### UI Elements

| Element | Description |
|---------|-------------|
| Branding panel | Left column showing "Triple S" logo, "Smart School Management System" tagline, "SD Presiden" footer (hidden on mobile) |
| Email input | Placeholder: `name@sdpresiden.sch.id` |
| Password input | Masked text field |
| "Sign In" button | Submits credentials to Supabase Auth |
| "Forgot password?" link | Currently a dead link (`href="#"`) |
| "Contact IT Support" link | Currently a dead link (`href="#"`) |
| Error banner | Displays on failed authentication |

### Workflow

```mermaid
sequenceDiagram
    participant T as Teacher
    participant UI as Login Page
    participant SUPA as Supabase Auth
    participant MW as Middleware

    T->>UI: Enter email + password
    T->>UI: Click "Sign In"
    UI->>SUPA: signInWithPassword(email, password)
    SUPA-->>UI: Session created (or error)
    alt Success
        UI->>MW: Redirect to /dashboard
        MW->>SUPA: getUser()
        SUPA-->>MW: User authenticated
        MW-->>UI: Allow access to /dashboard
    else Failure
        UI-->>T: Show error banner
    end
```

### Detailed Steps

1. The teacher navigates to the root URL `/`.
2. The login page renders with a two-column layout: branding on the left, sign-in card on the right.
3. The teacher enters their school email (format: `name@sdpresiden.sch.id`) and password.
4. Clicking "Sign In" calls Supabase `signInWithPassword`. On success, the browser is redirected to `/dashboard`.
5. The middleware (`src/middleware.ts`) intercepts the request and calls `supabase.auth.getUser()`. If no user is found and the route is protected, the request is redirected back to `/`.
6. If authentication fails (wrong credentials), an error banner appears on the login card.

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| Email and password are required | HTML form validation |
| Email format should be valid | HTML input type |
| Credentials must match a Supabase Auth user | Supabase Auth |

### Notes

- There is no role selection at login. The teacher's role is determined by the `user_roles` table after authentication.
- Email confirmation is disabled — teachers can sign in immediately after their account is created.
- The "Forgot password?" and "Contact IT Support" links are currently non-functional placeholders.

---

## Step 2 — Dashboard & Homeroom Overview

### Purpose

After login, the teacher lands on the main dashboard. From here, they can navigate to the homeroom dashboard for a class-specific overview, or jump directly to operational modules via quick actions.

### Routes

| Route | File | Purpose |
|-------|------|---------|
| `/dashboard` | `src/app/dashboard/page.tsx` | School-wide overview with KPIs and quick actions |
| `/dashboard/homeroom` | `src/app/dashboard/homeroom/page.tsx` | Homeroom-specific overview (class KPIs, at-risk students) |

### Main Dashboard UI

| Element | Description |
|---------|-------------|
| Page heading | "Dashboard Overview" with subtitle "Here is what is happening at SD Presiden today." |
| User card | Displays the logged-in user's profile information |
| KPI cards (4) | Active Students, Active Teachers, Active Classes, Today's Attendance (94% — currently hardcoded) |
| Academic Calendar & Events | 3 hardcoded events (Mid-Term Exam, Parent-Teacher Meeting, School Board Evaluation) |
| Recent Activities | 3 hardcoded activity items |
| Quick Actions | 4 buttons: Add New Student (`/students/new`), Record Attendance (`#`), Create Invoice (`#`), Publish Announcement (`#`) |
| Pending Tasks | Review Admissions (12), Pending Payments (15) — hardcoded |
| Announcements | 2 hardcoded announcement cards |

### Homeroom Dashboard UI

| Element | Description |
|---------|-------------|
| Page heading | "Homeroom Dashboard" with subtitle "Class 5A Overview • Academic Year 2023/2024" (currently hardcoded) |
| KPI cards (4) | Total Students (32), Present Today (30), Absent Today (2), At Risk (3) — all hardcoded |
| Quick Actions | Record Daily Attendance (`/academic/attendance`), Input Scores (`/academic/scores`), Generate Report Cards (`/academic/gradebook`), Message Parents (`#`) |
| Students Needing Attention | 2 hardcoded students with alerts (absenteeism, failing grades) |
| Upcoming Assessments | 2 hardcoded assessments with dates |

### Workflow

```mermaid
flowchart TD
    A[Login success] --> B[Land on /dashboard]
    B --> C{Is homeroom teacher?}
    C -- Yes --> D[Navigate to /dashboard/homeroom]
    C -- No --> E[Use main dashboard quick actions]
    D --> F[Review class KPIs]
    F --> G[Check students needing attention]
    G --> H[Check upcoming assessments]
    H --> I[Click Quick Action]
    I --> J[Record Daily Attendance]
    I --> K[Input Scores]
    I --> L[Generate Report Cards]
    E --> I
```

### Detailed Steps

1. After successful login, the teacher is redirected to `/dashboard`.
2. The main dashboard displays school-wide KPIs (active student/teacher/classroom counts are real database queries; attendance percentage and payment counts are hardcoded).
3. If the teacher is a homeroom teacher, they navigate to `/dashboard/homeroom` (via direct URL — there is no sidebar link to this page in the current implementation).
4. The homeroom dashboard shows class-specific KPIs, students needing attention, and upcoming assessments. In the current implementation, all data on this page is hardcoded and not personalized to the logged-in teacher's actual homeroom assignment.
5. The teacher uses the Quick Actions card to jump to the operational modules:
   - **Record Daily Attendance** → `/academic/attendance`
   - **Input Scores** → `/academic/scores`
   - **Generate Report Cards** → `/academic/gradebook`

### Notes

- The homeroom dashboard is entirely static in the current implementation — all values (class name, student counts, at-risk students, upcoming assessments) are hardcoded.
- The topbar displays the active academic year and semester (fetched from the database), which provides temporal context for all operations.
- The topbar role label is hardcoded as "Administrator" for all users — a known cosmetic issue for teacher accounts.

---

## Step 3 — Attendance

### Purpose

Record daily attendance for each student in a classroom. The teacher selects a classroom and date, reviews the student roster, sets each student's status, and saves. The system also provides monthly recap and historical views.

### Routes

| Route | File | Purpose |
|-------|------|---------|
| `/academic/attendance` | `src/app/academic/attendance/page.tsx` | Record daily attendance |
| `/academic/attendance/monthly` | `src/app/academic/attendance/monthly/page.tsx` | Monthly attendance recap per student |
| `/academic/attendance/history` | `src/app/academic/attendance/history/page.tsx` | Historical attendance records by date range |

### Preconditions

- An active academic year must exist (`academic_years.is_active = true`).
- An active semester must exist (`semesters.is_active = true`).
- Students must be enrolled in the selected classroom (`students.status = 'Active'` and `students.current_classroom_id` matches).

### Daily Attendance UI

| Element | Description |
|---------|-------------|
| Page heading | "Daily Attendance" with description "Record and manage daily student attendance." |
| Breadcrumbs | Dashboard › Operations › Attendance |
| Classroom dropdown | Loads all classrooms from the database |
| Date picker | Defaults to today |
| "Mark All Present" button | Sets every student's status to Present |
| "Mark All Absent" button | Sets every student's status to Absent |
| Student table | Columns: #, Student (name), NIS, Status — one row per active student |
| Status buttons (per student) | Five color-coded options: Present, Sick, Permission, Absent, Late |
| "Save Attendance" button | Persists all attendance records for the selected classroom + date |

### Workflow

```mermaid
flowchart TD
    A[Navigate to /academic/attendance] --> B{Active academic year?}
    B -- No --> C[Show error: no active year/semester]
    C --> D[Contact admin to activate]
    B -- Yes --> E[Select classroom from dropdown]
    E --> F[Select date — defaults to today]
    F --> G[System fetches active students in classroom]
    G --> H{Existing attendance for this date?}
    H -- Yes --> I[Load existing statuses into dropdowns]
    H -- No --> J[Default all students to Present]
    I --> K[Teacher reviews/adjusts statuses]
    J --> K
    K --> L{Use bulk action?}
    L -- Yes --> M[Click Mark All Present or Mark All Absent]
    M --> K
    L -- No --> N[Set individual student statuses]
    N --> O[Click Save Attendance]
    O --> P[Delete existing records for classroom+date+year+semester]
    P --> Q[Insert new records for each student]
    Q --> R[Attendance saved successfully]
```

### Detailed Steps

1. The teacher navigates to `/academic/attendance` from the sidebar (Operations › Attendance) or via the homeroom dashboard Quick Action.
2. The system checks for an active academic year and active semester. If either is missing, an error message is displayed and recording is blocked.
3. The teacher selects a classroom from the dropdown (all classrooms are listed — there is no teacher-specific scoping in the current UI).
4. The teacher selects a date (defaults to today).
5. The system fetches all students with `status = 'Active'` and `current_classroom_id` matching the selected classroom.
6. The system checks for existing attendance records matching the classroom + date + active academic year + active semester.
   - If records exist, they are loaded into the per-student status selectors.
   - If no records exist, all students default to `Present`.
7. The teacher reviews each student's status and adjusts as needed using the five status buttons: Present, Sick, Permission, Absent, Late.
8. The teacher may use bulk actions:
   - **Mark All Present** — sets every student to Present.
   - **Mark All Absent** — sets every student to Absent.
9. The teacher clicks "Save Attendance".
10. The system executes a delete-then-insert strategy:
    - Deletes all existing attendance records for the classroom + date + academic year + semester combination.
    - Inserts new records for each student with their selected status.
11. A success indicator confirms the save.

### Attendance Statuses

| Status | Indonesian | Color | Description |
|--------|-----------|-------|-------------|
| Present | Hadir | Green | Student is in class |
| Sick | Sakit | Yellow | Student is ill (with/without medical note) |
| Permission | Izin | Blue | Student has prior approval to be absent |
| Absent | Alpa | Red | Student is absent without permission |
| Late | Terlambat | Orange | Student arrived after class started |

### Monthly Recap

The teacher can navigate to `/academic/attendance/monthly` to view a per-student attendance summary for any month:

1. Select a classroom and month (defaults to current month).
2. The system fetches all attendance records for that classroom + month.
3. The table displays per-student counts: Present, Late, Sick, Permission, Absent, and Total Recorded days.
4. Counts are color-coded for quick visual scanning.

### Attendance History

The teacher can navigate to `/academic/attendance/history` to view historical records:

1. Select a classroom and date range (defaults to the last 7 days).
2. The system fetches all attendance records within the range, sorted newest first.
3. The table displays: Date, Student name, NIS, Classroom, Status (color-coded pill badge).

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| Classroom selection is required | Application UI |
| Date selection is required | Application UI (defaults to today) |
| Active academic year required | Application check — blocks page if missing |
| Active semester required | Application check — blocks page if missing |
| Status must be one of 5 valid values | Application enum |
| Only active students appear in roster | Application query filter |

---

## Step 4 — Lesson Preparation

### Purpose

Before teaching a class, the teacher reviews the subjects they teach, checks the classroom roster, and prepares lesson materials. In the current implementation, lesson preparation is supported through the Subjects and Classrooms modules, which provide reference data (subject catalog, student roster, classroom details).

### Routes

| Route | File | Purpose |
|-------|------|---------|
| `/academic/subjects` | `src/app/academic/subjects/page.tsx` | View subject catalog |
| `/academic/classrooms/[id]` | `src/app/academic/classrooms/[id]/page.tsx` | View classroom details and enrolled students |

### Workflow

```mermaid
flowchart TD
    A[Teacher prepares for class] --> B[Navigate to Subjects]
    B --> C[Review subject catalog]
    C --> D[Identify subject to teach]
    D --> E[Navigate to Classrooms]
    E --> F[Select classroom]
    F --> G[View classroom details: level, capacity, homeroom teacher]
    G --> H[View enrolled student count]
    H --> I[Lesson preparation complete]
    I --> J[Proceed to MyExam or Assessment]
```

### Detailed Steps

1. The teacher navigates to `/academic/subjects` to review the subject catalog. The table displays subject code, name, and status. Only active subjects are relevant for teaching.
2. The teacher identifies the subject they will teach and notes its code for later use in assessment creation.
3. The teacher navigates to `/academic/classrooms` and clicks on a classroom to view its detail page.
4. The classroom detail page shows:
   - Classroom name, capacity, and status
   - Associated academic year and level
   - Assigned homeroom teacher
   - Count of actively enrolled students
5. The teacher uses this information to prepare for the lesson — knowing how many students to expect and which grade level they are in.

### Notes

- There is no dedicated "lesson plan" module in the current implementation. Lesson preparation is an informational step that leverages the Subjects and Classrooms reference data.
- The teacher may also use the MyExam Question Bank (Step 6) to prepare assessment materials as part of lesson planning.

---

## Step 5 — Assignment Creation

### Purpose

Create a new assessment (assignment, quiz, daily test, or exam) scoped to a specific subject and classroom. The assessment defines the weight, maximum score, and passing grade that govern subsequent score entry and gradebook calculations.

### Route

- **URL:** `/academic/assessments/new`
- **File:** `src/app/academic/assessments/new/page.tsx`

### Preconditions

- An active academic year and semester should exist (used to scope the assessment).
- At least one active subject must exist.
- At least one active classroom must exist.

### UI Elements

| Element | Description |
|---------|-------------|
| Page heading | "Create Assessment" with subtitle "Configure a new assignment or exam." |
| Back button | Returns to the previous page |
| Error banner | Displays validation or database errors |
| Title input | Text field, required |
| Subject dropdown | Loads active subjects from the database, required |
| Classroom dropdown | Loads active classrooms from the database, required |
| Type dropdown | Options: Assignment, Quiz, Daily Test, Mid Semester, Final Semester, Practice |
| Date picker | Assessment date, required |
| Weight (%) input | Numeric, defaults to 10 |
| Max Score input | Numeric, defaults to 100 |
| Passing Grade input | Numeric, defaults to 75 |
| "Cancel" button | Returns to previous page without saving |
| "Save Assessment" button | Inserts the assessment record |

### Workflow

```mermaid
flowchart TD
    A[Navigate to /academic/assessments] --> B[Click Add Assessment]
    B --> C[Fill assessment form]
    C --> D{All required fields valid?}
    D -- No --> E[Show validation errors]
    E --> C
    D -- Yes --> F[Click Save Assessment]
    F --> G[Insert into assessments table]
    G --> H{Insert successful?}
    H -- No --> I[Show error banner]
    I --> C
    H -- Yes --> J[Redirect to /academic/assessments]
    J --> K[Assessment appears in list]
    K --> L[Ready for score entry]
```

### Detailed Steps

1. The teacher navigates to `/academic/assessments` and clicks the "Add Assessment" button.
2. The create assessment form renders with fields for title, subject, classroom, type, date, weight, max score, and passing grade.
3. The teacher fills in the form:
   - **Title** — a descriptive name (e.g., "Math Mid-Term Exam").
   - **Subject** — selected from active subjects in the dropdown.
   - **Classroom** — selected from active classrooms in the dropdown.
   - **Type** — one of six assessment types (see table below).
   - **Date** — the date the assessment will be administered.
   - **Weight** — the percentage contribution to the final grade (defaults to 10).
   - **Max Score** — the maximum possible score (defaults to 100).
   - **Passing Grade** — the minimum score to pass (defaults to 75).
4. The teacher clicks "Save Assessment".
5. The system inserts a new record into the `assessments` table, automatically linking it to the active academic year and active semester.
6. On success, the teacher is redirected to the assessment list where the new assessment appears.

### Assessment Types

| Type | Indonesian | Typical Use |
|------|-----------|-------------|
| Assignment | Tugas | Homework or project submissions |
| Quiz | Kuis | Short formative assessments |
| Daily Test | Ulangan Harian | Regular summative checks |
| Mid Semester | UTS | Mid-term examination |
| Final Semester | UAS | End-of-semester examination |
| Practice | Praktik | Practical/lab assessments |

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| Title is required | Application form validation |
| Subject is required | Application form validation |
| Classroom is required | Application form validation |
| Type is required | Application form validation |
| Date is required | Application form validation |
| Weight is required (numeric) | Application form validation |
| Max Score is required (numeric) | Application form validation |
| Passing Grade is required (numeric) | Application form validation |

### Notes

- The weight distribution across assessments within a subject is not currently validated (no check that weights sum to 100%).
- Assessments have no status field — once created, they are immediately available for score entry.
- The assessment list page displays KPI cards (total, upcoming, completed, average passing grade) that are currently hardcoded and do not reflect real database values.

---

## Step 6 — MyExam Question Bank

### Purpose

Build and manage pools of questions for assessments. The teacher creates a question bank scoped to a subject and level, then adds individual questions using a rich text editor that supports formatting and images.

### Routes

| Route | File | Purpose |
|-------|------|---------|
| `/myexam/question-bank` | `src/app/myexam/question-bank/page.tsx` | List all question banks |
| `/myexam/question-bank/new` | `src/app/myexam/question-bank/new/page.tsx` | Create a new question bank |
| `/myexam/question-bank/[id]/edit` | `src/app/myexam/question-bank/[id]/edit/page.tsx` | Edit bank details and manage questions |

### Role Access

| Route | Allowed Roles |
|-------|---------------|
| `/myexam/question-bank` (list) | Admin, Teacher, Principal |
| `/myexam/question-bank/new` (create) | Admin, Teacher |
| `/myexam/question-bank/[id]/edit` (edit) | Admin, Teacher |

> The MyExam routes are the only routes in the application that use `<RoleGuard>` for role-based access control. Teachers are explicitly allowed.

### Question Bank List UI

| Element | Description |
|---------|-------------|
| Page heading | "Question Bank" with description "Manage pools of questions for various assessments." |
| Breadcrumbs | Dashboard › MyExam › Question Bank |
| "Add Question Bank" button | Navigates to `/myexam/question-bank/new` |
| KPI cards (2) | Total Banks (120), Active Banks (95) — currently hardcoded |
| Search input | Filter by title (case-insensitive) |
| Table | Columns: Title, Subject, Level, Status, Actions |
| Pagination | 10 items per page |
| Action dropdown | Edit link to `/myexam/question-bank/[id]/edit` |

### Create Question Bank UI

| Element | Description |
|---------|-------------|
| Page heading | "Create Question Bank" with subtitle "Setup a new pool of questions." |
| Back button | Returns to question bank list |
| Title input | Text field, required |
| Subject dropdown | Loads subjects from the database |
| Level dropdown | Loads levels from the database |
| Status dropdown | Active or Inactive |
| "Cancel" button | Returns to list |
| "Save Bank" button | Inserts the question bank record |

### Edit Question Bank UI

| Element | Description |
|---------|-------------|
| Page heading | "Edit Question Bank" with subtitle "Manage bank details and its questions." |
| Back button | Returns to question bank list |
| "Save All Changes" button | Persists bank metadata and all question changes |
| Left column (sticky) | "Bank Details" card — Title, Subject, Level, Status |
| Right column | "Questions (N)" header + "Add Question" button + question cards |
| Question card | Numbered badge, question type dropdown, points input, delete button, rich text editor |
| Rich text editor | TipTap-based: bold, italic, bullet list, ordered list, insert image |

### Workflow

```mermaid
flowchart TD
    A[Navigate to /myexam/question-bank] --> B[Click Add Question Bank]
    B --> C[Fill bank details: title, subject, level, status]
    C --> D[Click Save Bank]
    D --> E[Bank created — redirect to edit page]
    E --> F[Click Add Question]
    F --> G[Select question type: Multiple Choice, Essay, True/False]
    G --> H[Set points value]
    H --> I[Write question content in rich editor]
    I --> J{Add more questions?}
    J -- Yes --> F
    J -- No --> K[Click Save All Changes]
    K --> L[Question bank ready for assessment use]
```

### Detailed Steps

1. The teacher navigates to `/myexam/question-bank` from the sidebar (MyExam › Question Bank).
2. The RoleGuard component verifies the user's role is `Admin`, `Teacher`, or `Principal`. If not, the user is redirected to `/forbidden`.
3. The teacher clicks "Add Question Bank" to navigate to the create page.
4. The teacher fills in the bank details:
   - **Title** — a descriptive name for the question pool (e.g., "Grade 5 Mathematics Mid-Term").
   - **Subject** — selected from the subjects dropdown.
   - **Level** — selected from the levels dropdown.
   - **Status** — Active or Inactive (defaults to Active).
5. The teacher clicks "Save Bank" to create the question bank record.
6. The teacher is redirected to the edit page, where they can manage individual questions.
7. The teacher clicks "Add Question" to create a new question card.
8. For each question, the teacher:
   - Selects the **question type**: Multiple Choice, Essay, or True/False.
   - Sets the **points** value (numeric input).
   - Writes the **question content** using the rich text editor, which supports:
     - Bold and italic text formatting
     - Bullet lists and ordered lists
     - Image insertion (via URL or base64 data URI)
9. The teacher can add multiple questions and rearrange or delete them as needed.
10. The teacher clicks "Save All Changes" to persist all modifications.

### Question Types

| Type | Description |
|------|-------------|
| Multiple Choice | Standard MCQ format with options |
| Essay | Open-ended written response |
| True/False | Binary answer question |

### Rich Text Editor Capabilities

| Feature | Toolbar Button | Output |
|---------|---------------|--------|
| Bold | B toggle | `<strong>` HTML |
| Italic | I toggle | `<em>` HTML |
| Bullet list | • toggle | `<ul><li>` HTML |
| Ordered list | 1. toggle | `<ol><li>` HTML |
| Insert image | Image button | `<img>` with URL or base64 src |

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| Title is required | Application form validation |
| Subject is required | Application form validation |
| Level is required | Application form validation |
| Role must be Admin, Teacher, or Principal | RoleGuard component |

### Notes

- In the current implementation, the question save functionality only updates bank metadata. Individual question persistence is a planned feature — the edit page currently displays a hardcoded sample question.
- The KPI cards on the list page (Total Banks: 120, Active Banks: 95) are hardcoded and do not reflect real database values.

---

## Step 7 — Assessment Management

### Purpose

After creating an assessment and administering it to students, the teacher enters scores for each student. The score entry page provides an Excel-like grid for fast, keyboard-navigable input.

### Routes

| Route | File | Purpose |
|-------|------|---------|
| `/academic/assessments` | `src/app/academic/assessments/page.tsx` | List and manage all assessments |
| `/academic/assessments/[id]/edit` | `src/app/academic/assessments/[id]/edit/page.tsx` | Edit an existing assessment |
| `/academic/scores` | `src/app/academic/scores/page.tsx` | Enter scores for a specific assessment |

### Assessment List UI

| Element | Description |
|---------|-------------|
| Page heading | "Assessments" with description "Manage assignments, quizzes, and exams." |
| Breadcrumbs | Dashboard › Academic › Assessments |
| "Add Assessment" button | Navigates to `/academic/assessments/new` |
| KPI cards (4) | Total Assessments, Upcoming, Completed, Avg Passing Grade — all hardcoded |
| Assessments table | Columns: Title, Subject, Classroom, Type, Date, Actions |
| Action dropdown | Edit link to `/academic/assessments/[id]/edit` |

### Score Entry UI

| Element | Description |
|---------|-------------|
| Page heading | "Score Entry" with description "Excel-like grid for fast and efficient score input." |
| Breadcrumbs | Dashboard › Academic › Score Entry |
| Classroom dropdown | First filter — loads all classrooms |
| Subject dropdown | Second filter — loads all subjects |
| Assessment dropdown | Third filter — cascading: only loads assessments matching the selected classroom + subject |
| "Save Scores" button | Persists all entered scores |
| "Saved" indicator | Success confirmation |
| Score table | Columns: #, NIS, Student Name, Score (Max: X) — inline editable number input per student |
| Keyboard hint | "Use arrow keys or Enter to navigate between rows quickly" |

### Workflow

```mermaid
flowchart TD
    A[Navigate to /academic/assessments] --> B[Review assessment list]
    B --> C{Need to edit assessment?}
    C -- Yes --> D[Click Edit on assessment]
    D --> E[Modify details on edit page]
    E --> F[Click Save Changes]
    C -- No --> G[Navigate to /academic/scores]
    G --> H[Select classroom]
    H --> I[Select subject]
    I --> J[Select assessment — filtered by classroom + subject]
    J --> K{Assessment selected?}
    K -- No --> L[Show: Select an assessment]
    K -- Yes --> M[Fetch active students in classroom]
    M --> N[Fetch existing scores for assessment]
    N --> O[Teacher enters scores in grid]
    O --> P{Score within valid range?}
    P -- No --> Q[Input constrained by min=0, max=max_score]
    P -- Yes --> R[Continue entering scores]
    R --> S{Use keyboard navigation?}
    S -- Yes --> T[Arrow Up/Down or Enter to move between rows]
    T --> O
    S -- No --> U[Click Save Scores]
    U --> V[Delete existing scores for assessment]
    V --> W[Insert new scores for students with entered values]
    W --> X[Show Saved indicator]
```

### Detailed Steps

1. The teacher navigates to `/academic/assessments` to review the list of assessments. The table shows each assessment's title, subject, classroom, type, and date.
2. If an assessment needs modification, the teacher clicks "Edit" in the action dropdown to navigate to `/academic/assessments/[id]/edit`. The edit form is identical to the create form (see Step 5). The teacher modifies fields and clicks "Save Changes".
3. To enter scores, the teacher navigates to `/academic/scores`.
4. The teacher selects a **classroom** from the first dropdown.
5. The teacher selects a **subject** from the second dropdown.
6. The teacher selects an **assessment** from the third dropdown. This dropdown is cascading — it only displays assessments that match the selected classroom and subject. If no assessments exist for the combination, the message "No assessments found" is displayed.
7. The system fetches all active students in the selected classroom and any existing scores for the selected assessment.
8. The score entry grid renders with one row per student. Each row shows the student's NIS, name, and an inline number input for the score. The column header displays the maximum score for the assessment.
9. The teacher enters scores for each student:
   - The input is constrained to `min=0` and `max=assessment.max_score`.
   - Empty scores are filtered out on save — only students with an entered value are included.
10. The teacher can use keyboard navigation for speed:
    - **Arrow Up** — moves focus to the previous student's score input.
    - **Arrow Down** — moves focus to the next student's score input.
    - **Enter** — also moves focus to the next row.
11. The teacher clicks "Save Scores".
12. The system executes a delete-then-insert strategy:
    - Deletes all existing `scores` records for the selected assessment.
    - Inserts new records for each student with a non-empty score value.
13. A "Saved" indicator confirms the save.

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| Classroom selection is required | Application UI |
| Subject selection is required | Application UI |
| Assessment selection is required | Application UI |
| Score must be between 0 and max_score | HTML input min/max attributes |
| Only active students appear in grid | Application query filter |
| Empty scores are excluded from save | Application logic |

### Notes

- The score entry page uses a delete-then-insert save pattern, meaning the entire score set for an assessment is replaced on each save. There is no incremental update.
- The assessment dropdown on the score entry page is cascading — it only loads after both classroom and subject are selected, and it filters by that combination.

---

## Step 8 — Gradebook

### Purpose

View aggregated student grades per subject and classroom. The gradebook displays each student's final score, letter grade, predicate, pass/fail status, and class ranking. This is the teacher's primary tool for reviewing overall class performance before generating report cards.

### Route

- **URL:** `/academic/gradebook`
- **File:** `src/app/academic/gradebook/page.tsx`

### Preconditions

- Students must be enrolled in the selected classroom (`status = 'Active'`).
- Assessments must exist for the selected subject and classroom.
- Scores should be entered for those assessments.

### UI Elements

| Element | Description |
|---------|-------------|
| Page heading | "Gradebook" with description "View aggregated student scores, rankings, and predicates." |
| Breadcrumbs | Dashboard › Academic › Gradebook |
| Classroom dropdown | Loads all classrooms from the database |
| Subject dropdown | Loads all subjects from the database |
| "Print Ledger" button | Top-right (currently disabled during loading) |
| Gradebook table | Columns: Rank, NIS, Student Name, Average, Final Score, Grade, Predicate, Status |
| Top-3 highlight | Top 3 ranks highlighted with accent color |
| Empty states | "Select Classroom and Subject" / "No data available" |

### Grading Scale

| Score Range | Letter Grade | Predicate (Indonesian) | Status |
|-------------|-------------|----------------------|--------|
| >= 90 | A | Sangat Baik (Very Good) | Lulus (Pass) |
| >= 80 | B | Baik (Good) | Lulus (Pass) |
| >= 75 | C | Cukup (Adequate) | Lulus (Pass) |
| < 75 | D | Kurang (Insufficient) | Remedial (Remediation) |

### Workflow

```mermaid
flowchart TD
    A[Navigate to /academic/gradebook] --> B[Select classroom]
    B --> C[Select subject]
    C --> D[Fetch active students in classroom]
    D --> E[Fetch assessments for subject + classroom]
    E --> F[Fetch scores for each assessment]
    F --> G{Scores available?}
    G -- No --> H[Display: No data available]
    G -- Yes --> I[Compute final score per student]
    I --> J[Assign letter grade + predicate]
    J --> K[Determine pass/fail status]
    K --> L[Rank students by final score descending]
    L --> M[Re-sort alphabetically by name for display]
    M --> N[Render gradebook table with rank, grade, predicate, status]
    N --> O{Print ledger?}
    O -- Yes --> P[Click Print Ledger]
    O -- No --> Q[Review grades]
    Q --> R[Proceed to Report Cards]
```

### Detailed Steps

1. The teacher navigates to `/academic/gradebook` from the sidebar (Academic › Gradebook) or via the homeroom dashboard Quick Action ("Generate Report Cards" links here).
2. The teacher selects a **classroom** from the dropdown.
3. The teacher selects a **subject** from the dropdown.
4. The system fetches all active students in the selected classroom.
5. The system fetches all assessments for the selected subject + classroom combination, and the scores for each assessment.
6. For each student, the system computes a **final score**. In the current implementation, this is a simulated value generated deterministically from the student's name length and NIS character codes. In the production implementation, this will be a weighted average of assessment scores.
7. Each student's final score is mapped to a **letter grade** and **predicate** using the grading scale above.
8. The system determines **pass/fail status**: a final score >= 75 is "Lulus" (Pass); below 75 is "Remedial" (Remediation needed).
9. Students are **ranked** by final score in descending order. After ranking, they are re-sorted alphabetically by name for display, but the rank number from the score-based sort is preserved.
10. The gradebook table renders with columns: Rank, NIS, Student Name, Average, Final Score, Grade (letter), Predicate (Indonesian), Status (Pass/Fail badge).
11. The top 3 ranked students are highlighted with an accent color.
12. The teacher reviews the grades to identify students who may need remediation or additional support.

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| Classroom selection is required | Application UI |
| Subject selection is required | Application UI |
| Only active students are included | Application query filter |

### Notes

- The gradebook currently uses **simulated data** — final scores are pseudo-random values generated deterministically from student name length and NIS character codes. This is a placeholder for the real weighted score aggregation that will compute from the `scores` table.
- The "Print Ledger" button is present but its functionality is limited (disabled during loading state).
- The gradebook is a read-only view — no editing occurs here. Score entry happens in Step 7.

---

## Step 9 — Report Cards

### Purpose

Prepare and generate per-student semester report cards. The report card aggregates grades from the gradebook, attendance from daily records, and includes editable homeroom teacher notes. This is the final step in the semester workflow.

### Route

- **URL:** `/academic/report-cards`
- **File:** `src/app/academic/report-cards/page.tsx`

### Preconditions

- Students must be enrolled in a classroom (`status = 'Active'`).
- A classroom must be selected.
- Scores should be entered and the gradebook reviewed (Step 8).

### UI Elements

| Element | Description |
|---------|-------------|
| Page heading | "Report Cards Foundation" with description "Prepare and verify semester grades, attendance, and homeroom notes before final generation." |
| Breadcrumbs | Dashboard › Operations › Report Cards |
| Classroom dropdown | Loads all classrooms from the database |
| Info note | "Grades are automatically aggregated from the Gradebook. Attendance is pulled from daily records." |
| "Generate All (PDF)" button | Top-right — triggers PDF generation (currently shows a browser alert) |
| Report card table | Columns: Student (name + NIS), Sem. GPA, Attendance (Present/Absent), Homeroom Teacher Notes, Action |
| Notes input | Inline editable text field per student |
| Download button | Per-student PDF download icon (currently non-functional) |

### Workflow

```mermaid
flowchart TD
    A[Navigate to /academic/report-cards] --> B[Select classroom]
    B --> C[Fetch active students in classroom]
    C --> D[Load student report card data]
    D --> E[Review per-student GPA]
    E --> F[Review attendance summary]
    F --> G[Edit homeroom teacher notes per student]
    G --> H{Generate all PDFs?}
    H -- Yes --> I[Click Generate All PDF]
    I --> J[Trigger PDF generation for all students]
    H -- No --> K{Download individual?}
    K -- Yes --> L[Click download icon per student]
    K -- No --> M[Review on screen]
    M --> N[Report card preparation complete]
```

### Detailed Steps

1. The teacher navigates to `/academic/report-cards` from the sidebar (Operations › Report Cards).
2. The teacher selects a **classroom** from the dropdown.
3. The system fetches all active students in the selected classroom.
4. For each student, the report card table displays:
   - **Student name and NIS** — identifying information.
   - **Semester GPA** — the overall grade point average. In the current implementation, this is a simulated value (random between 80.0 and 99.9). In the production implementation, this will be computed from the gradebook.
   - **Attendance summary** — present count and absent count. In the current implementation, these are simulated values (present: 35-44, absent: 0-3). In the production implementation, these will be aggregated from the `attendance` table.
   - **Homeroom teacher notes** — an inline editable text field. The teacher can click and type personalized comments for each student. Notes default to "Keep up the good work!" In the current implementation, notes are stored in local component state only and are not persisted to the database.
5. The teacher reviews each student's GPA and attendance summary.
6. The teacher edits the homeroom teacher notes for each student as needed.
7. The teacher can either:
   - **Generate All (PDF)** — clicks the button to trigger PDF generation for all students in the classroom. Currently, this displays a browser alert ("Generating PDF report cards...") and does not produce actual PDF files.
   - **Download individual** — clicks the download icon next to a specific student. Currently non-functional.
8. The teacher reviews the report cards on screen to verify accuracy before the final generation.

### Report Card Data Fields

| Field | Source | Current Status |
|-------|--------|----------------|
| Student name + NIS | `students` table | Real data |
| Semester GPA | Gradebook aggregation | Simulated (random 80.0-99.9) |
| Present count | `attendance` table aggregation | Simulated (random 35-44) |
| Absent count | `attendance` table aggregation | Simulated (random 0-3) |
| Subject grades | Gradebook per-subject | Simulated (hardcoded Mathematics + Science) |
| Homeroom teacher notes | Teacher input | Local state only (not persisted) |

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| Classroom selection is required | Application UI |
| Only active students are included | Application query filter |

### Notes

- The report card module is currently in a **foundation/placeholder state**. All academic data (GPA, attendance, subject grades) is simulated, and the PDF generation is non-functional.
- The info note on the page states that grades are "automatically aggregated from the Gradebook" and attendance is "pulled from daily records," indicating the intended production behavior.
- Homeroom teacher notes are editable but not persisted — they exist only in the browser's React state for the current session.

---

## Step 10 — AI Assistant

### Purpose

The AI Assistant is a planned (future) module that will provide intelligent support across the teacher workflow — from generating question variants to drafting report card comments and flagging at-risk students. It is not yet implemented in the current codebase but is documented here as the intended future enhancement layer.

### Planned Capabilities

```mermaid
flowchart LR
    subgraph Inputs
        ATT[Attendance Data]
        SCR[Score Data]
        QB[Question Bank]
        GRB[Gradebook]
    end

    subgraph AI Assistant
        RISK[At-Risk Detection]
        QGEN[Question Generation]
        COMMENT[Comment Drafting]
        REMED[Remediation Suggestions]
        PRED[Grade Prediction]
    end

    subgraph Outputs
        ALERT[Early Warning Alerts]
        VARIANTS[Question Variants]
        NOTES[Report Card Notes]
        MATERIALS[Learning Materials]
        FORECAST[Performance Forecast]
    end

    ATT --> RISK --> ALERT
    SCR --> RISK
    SCR --> PRED --> FORECAST
    QB --> QGEN --> VARIANTS
    GRB --> COMMENT --> NOTES
    SCR --> REMED --> MATERIALS
```

### Planned Features by Workflow Step

| Workflow Step | AI Feature | Description |
|---------------|-----------|-------------|
| Attendance | At-Risk Detection | Analyze attendance patterns to flag students with emerging absenteeism before it becomes chronic |
| Attendance | Auto-Attendance | Integration with RFID/face-recognition for automated recording |
| MyExam | Question Generation | Auto-generate question variants from existing question bank items |
| MyExam | Difficulty Calibration | AI-suggested difficulty levels based on historical student performance |
| Assessment | Weight Optimization | AI-recommended assessment weight distributions that best predict final exam performance |
| Score Entry | Anomaly Detection | Flag scores that deviate significantly from a student's historical performance |
| Gradebook | Grade Prediction | Predict final grades from partial assessment results to enable early intervention |
| Gradebook | Learning Analytics | Identify which assessments are the strongest predictors of final exam performance |
| Report Cards | Comment Drafting | Auto-draft personalized teacher comments based on academic performance, attendance, and improvement trends |
| Report Cards | Parent-Friendly Summaries | Generate plain-language summaries of academic progress for parents |
| Report Cards | Predictive GPA | Project the student's final GPA based on current trajectory |
| Cross-Module | Remediation Recommendations | Suggest specific learning materials based on which assessments a student scored below passing grade |

### Interaction Model (Planned)

```mermaid
sequenceDiagram
    participant T as Teacher
    participant AI as AI Assistant
    participant DB as Database

    T->>AI: "Draft report card comments for Class 5A"
    AI->>DB: Fetch grades, attendance, trends for all students
    DB-->>AI: Student performance data
    AI-->>T: Drafted comments per student (editable)
    T->>T: Review and edit comments
    T->>AI: "Flag at-risk students in my homeroom"
    AI->>DB: Fetch attendance + score patterns
    DB-->>AI: Historical data
    AI-->>T: At-risk list with reasons and suggested interventions
```

### Notes

- The AI Assistant is entirely a future/planned feature. No AI-related code exists in the current codebase.
- The planned features are designed to augment (not replace) teacher judgment — all AI outputs are suggestions that the teacher reviews and edits before finalizing.
- The AI Assistant would draw on data from all preceding workflow steps: attendance records, assessment scores, gradebook computations, and question bank content.

---

## End-to-End Daily Flow

The following flowchart shows a complete daily teaching cycle — from morning login through end-of-day score entry:

```mermaid
flowchart TD
    MORNING[Morning: Login]
    MORNING --> DASH[Review Dashboard]
    DASH --> HR[Check Homeroom Dashboard]
    HR --> ATT_MORNING[Record Morning Attendance]
    ATT_MORNING --> ATT_SAVE[Save Attendance]
    ATT_SAVE --> LESSON[Review Lesson Plan]
    LESSON --> QB[Check/Update Question Bank]
    QB --> TEACH[Teach Class]
    TEACH --> ASSIGN[Create Assignment/Assessment]
    ASSIGN --> AFTERNOON[Afternoon]
    AFTERNOON --> SCORES[Enter Student Scores]
    SCORES --> SCORES_SAVE[Save Scores]
    SCORES_SAVE --> GRB_CHECK[Review Gradebook]
    GRB_CHECK --> ATT_REVIEW[Review Monthly Attendance Recap]
    ATT_REVIEW --> EOD[End of Day]

    style MORNING fill:#dbeafe,stroke:#2563eb
    style ATT_MORNING fill:#dcfce7,stroke:#16a34a
    style ATT_SAVE fill:#dcfce7,stroke:#16a34a
    style QB fill:#fef3c7,stroke:#d97706
    style ASSIGN fill:#fef3c7,stroke:#d97706
    style SCORES fill:#fee2e2,stroke:#dc2626
    style SCORES_SAVE fill:#fee2e2,stroke:#dc2626
    style GRB_CHECK fill:#f3e8ff,stroke:#9333ea
    style EOD fill:#e0e7ff,stroke:#4f46d5
```

### Daily Timeline

| Time | Activity | Module | Route |
|------|----------|--------|-------|
| 07:00 | Login and review dashboard | Login + Dashboard | `/` → `/dashboard` |
| 07:15 | Check homeroom dashboard for at-risk students | Homeroom Dashboard | `/dashboard/homeroom` |
| 07:30 | Record morning attendance | Attendance | `/academic/attendance` |
| 08:00 | Review lesson plan and question bank | Subjects + MyExam | `/academic/subjects` → `/myexam/question-bank` |
| 09:00 | Teach class (off-system) | — | — |
| 11:00 | Create assignment or assessment for the day | Assessment | `/academic/assessments/new` |
| 13:00 | Enter student scores from morning assessment | Score Entry | `/academic/scores` |
| 14:00 | Review gradebook for class performance | Gradebook | `/academic/gradebook` |
| 15:00 | Check monthly attendance recap | Attendance Monthly | `/academic/attendance/monthly` |
| 15:30 | End of day | — | — |

---

## End-of-Semester Flow

At the end of each semester, the teacher follows an extended workflow to finalize grades and generate report cards:

```mermaid
flowchart TD
    START[Semester End]
    START --> VERIFY[Verify all assessments have scores]
    VERIFY --> SCORES[Enter/complete missing scores]
    SCORES --> GRB[Review Gradebook for all subjects]
    GRB --> ATT_SUMM[Review attendance summary for semester]
    ATT_SUMM --> RPT[Open Report Cards]
    RPT --> NOTES[Write homeroom teacher notes per student]
    NOTES --> REVIEW[Review each student's report card]
    REVIEW --> GENERATE[Generate PDF report cards]
    GENERATE --> DISTRIBUTE[Distribute to parents]
    DISTRIBUTE --> DONE[Semester complete]

    style START fill:#dbeafe,stroke:#2563eb
    style VERIFY fill:#fef3c7,stroke:#d97706
    style GRB fill:#f3e8ff,stroke:#9333ea
    style RPT fill:#f3e8ff,stroke:#9333ea
    style GENERATE fill:#e0f2fe,stroke:#0284c7
    style DONE fill:#dcfce7,stroke:#16a34a
```

### Semester Timeline

| Phase | Activity | Module | Route |
|-------|----------|--------|-------|
| Pre-finalization | Verify all assessments are created and scored | Assessment + Score Entry | `/academic/assessments` → `/academic/scores` |
| Grade review | Review gradebook for each subject taught | Gradebook | `/academic/gradebook` |
| Attendance review | Review semester attendance patterns | Attendance Monthly | `/academic/attendance/monthly` |
| Report card prep | Write personalized homeroom teacher notes | Report Cards | `/academic/report-cards` |
| Report card review | Verify GPA, attendance, and notes for each student | Report Cards | `/academic/report-cards` |
| Generation | Generate PDF report cards for all students | Report Cards | `/academic/report-cards` |
| Distribution | Distribute report cards to parents | — | — |

---

## Module Maturity Reference

| Module | Route | Data Source | Status |
|--------|-------|-------------|--------|
| Login | `/` | Supabase Auth | Operational |
| Dashboard | `/dashboard` | Mixed (real KPIs + hardcoded events) | Partially operational |
| Homeroom Dashboard | `/dashboard/homeroom` | Hardcoded | Placeholder |
| Attendance (Daily) | `/academic/attendance` | Real DB queries | Operational |
| Attendance (Monthly) | `/academic/attendance/monthly` | Real DB queries | Operational |
| Attendance (History) | `/academic/attendance/history` | Real DB queries | Operational |
| Subjects | `/academic/subjects` | Real DB queries | Operational |
| Classrooms | `/academic/classrooms` | Real DB queries | Operational |
| Assessment (List) | `/academic/assessments` | Real DB queries (KPIs hardcoded) | Operational |
| Assessment (Create) | `/academic/assessments/new` | Real DB queries | Operational |
| Assessment (Edit) | `/academic/assessments/[id]/edit` | Real DB queries | Operational |
| Score Entry | `/academic/scores` | Real DB queries | Operational |
| Gradebook | `/academic/gradebook` | Simulated (pseudo-random) | Placeholder |
| Report Cards | `/academic/report-cards` | Simulated (mock data) | Placeholder |
| MyExam (List) | `/myexam/question-bank` | Real DB queries (KPIs hardcoded) | Operational |
| MyExam (Create) | `/myexam/question-bank/new` | Real DB queries | Operational |
| MyExam (Edit) | `/myexam/question-bank/[id]/edit` | Bank metadata real; questions mocked | Partially operational |
| AI Assistant | — | Not implemented | Future |
