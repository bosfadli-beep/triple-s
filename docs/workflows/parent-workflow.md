# Parent Workflow

> **Document scope:** How parents interact with the Triple S (Smart School System) at SD Presiden — from login through monitoring their child's attendance, announcements, finances, report cards, homework, and exam results, plus AI-driven notifications.
> **Last updated:** 2026-07-04
> **Source of truth:** Application code under `src/app/` and `src/components/`, production database schema (CSV export `docs/database/database-schema-2026-07-04.csv.csv`), and business rules under `docs/business-rules/`.

---

## Table of Contents

1. [Overview](#overview)
2. [Implementation Status](#implementation-status)
3. [Workflow Architecture](#workflow-architecture)
4. [Step 1 — Login](#step-1--login)
5. [Step 2 — Parent Dashboard](#step-2--parent-dashboard)
6. [Step 3 — Attendance Monitoring](#step-3--attendance-monitoring)
7. [Step 4 — Announcements](#step-4--announcements)
8. [Step 5 — Finance](#step-5--finance)
9. [Step 6 — Report Cards](#step-6--report-cards)
10. [Step 7 — AI Notifications](#step-7--ai-notifications)
11. [Step 8 — Homework](#step-8--homework)
12. [Step 9 — Exam Results](#step-9--exam-results)
13. [End-to-End Daily Flow](#end-to-end-daily-flow)
14. [End-of-Semester Flow](#end-of-semester-flow)
15. [Database Schema Reference](#database-schema-reference)
16. [Module Maturity Reference](#module-maturity-reference)

---

## Overview

Parents are one of six user roles seeded in the Triple S database (`System Admin`, `Principal`, `Teacher`, `Homeroom Teacher`, `Parent`, `Student`). A parent's primary relationship in the system is to one or more enrolled students — their children — established through the `parent_student_links` table.

The parent experience is designed around **monitoring** rather than **managing**: parents view their child's academic progress, attendance, finances, and school communications, but do not create or modify academic records. The system targets information to parents through announcement audience filtering, exam publication flags, and (planned) AI-driven notifications.

### Actor Profile: Parent

| Attribute | Value |
|-----------|-------|
| Auth method | Supabase email/password (same login as all roles) |
| Role name | `Parent` (stored in `roles` table, linked via `user_roles`) |
| Auth profile | `profiles` table (Supabase auth user) |
| Parent account | `parent_accounts` table (linked to `profiles` via `profile_id`) |
| Child linkage | `parent_student_links` table (links `parent_accounts` to `students`) |
| Relationship types | Father, Mother, Guardian (stored in `parent_student_links.relationship`) |
| Primary contact flag | `parent_student_links.is_primary_contact` (boolean) |
| Access model | Read-only monitoring of linked children's data |

### Parent-Child Relationship Model

```mermaid
erDiagram
    profiles ||--|| parent_accounts : "profile_id"
    parent_accounts ||--o{ parent_student_links : "parent_account_id"
    students ||--o{ parent_student_links : "student_id"
    students ||--o{ student_guardians : "student_id"

    profiles {
        uuid id PK
        text full_name
        text login_identifier
    }
    parent_accounts {
        uuid id PK
        uuid profile_id FK
        varchar full_name
        varchar phone
        varchar email
    }
    parent_student_links {
        uuid id PK
        uuid parent_account_id FK
        uuid student_id FK
        varchar relationship
        boolean is_primary_contact
    }
    students {
        uuid id PK
        varchar full_name
        varchar nis
        uuid current_classroom_id FK
        varchar status
    }
    student_guardians {
        uuid id PK
        uuid student_id FK
        varchar guardian_type
        varchar full_name
        varchar phone
        varchar email
        boolean is_primary_guardian
    }
```

---

## Implementation Status

> **Important:** The parent portal is **explicitly planned but not yet implemented** as a dedicated UI. The `Parent` role is seeded in the database, and the `parent_accounts` / `parent_student_links` / `student_guardians` tables exist in production, but no application code currently:
> - Queries `parent_student_links` to scope a parent's view to their children
> - Admits the `Parent` role in any `<RoleGuard>` (parents are blocked from Finance, Reports, Settings, and MyExam)
> - Filters announcements by audience for the viewing user
> - Renders a parent-specific dashboard or sidebar
>
| Module | Current State | Parent Access |
|--------|---------------|---------------|
| Login | Operational | Same login form as all roles |
| Dashboard | Admin-oriented, no parent view | Parent sees admin dashboard (no scoping) |
| Attendance | Operational (teacher/admin) | No parent-facing view; parent can access teacher pages (no RoleGuard) |
| Announcements | Operational (create/edit) | Audience targeting supports "Parents Only" but no read-side filtering |
| Finance | Placeholder ("Coming Soon") | Blocked by RoleGuard (Admin/Principal only) |
| Report Cards | Placeholder (simulated data) | No RoleGuard; business rules list "Parent — view child's report card (future)" |
| AI Notifications | Not implemented | Future feature |
| Homework | Not implemented | No homework module exists |
| Exam Results | Not implemented | `exam_publishes.allow_parent_view` flag exists in DB but is unused |

This document describes the **intended parent workflow** — the target experience the system is designed to support — based on the database schema, business rules, and existing UI components. Where a feature is not yet implemented, it is clearly marked.

---

## Workflow Architecture

```mermaid
flowchart TD
    LOGIN[Login] --> DASH[Parent Dashboard]
    DASH --> ATT[Attendance Monitoring]
    DASH --> ANN[Announcements]
    DASH --> FIN[Finance]
    DASH --> HW[Homework]
    ATT --> EXAM[Exam Results]
    EXAM --> RPT[Report Cards]
    RPT --> AI[AI Notifications]
    ANN --> AI
    FIN --> AI
    HW --> AI

    style LOGIN fill:#dbeafe,stroke:#2563eb
    style DASH fill:#e0e7ff,stroke:#4f46d5
    style ATT fill:#dcfce7,stroke:#16a34a
    style ANN fill:#fef3c7,stroke:#d97706
    style FIN fill:#fef3c7,stroke:#d97706
    style HW fill:#fef3c7,stroke:#d97706
    style EXAM fill:#fee2e2,stroke:#dc2626
    style RPT fill:#f3e8ff,stroke:#9333ea
    style AI fill:#e0f2fe,stroke:#0284c7
```

---

## Step 1 — Login

### Purpose

Authenticate the parent and establish a Supabase session. Parents use the same login form as all other roles. The role is determined post-authentication via the `user_roles` table.

### Route

- **URL:** `/` (root)
- **File:** `src/app/page.tsx`

### UI Elements

| Element | Description |
|---------|-------------|
| Branding panel | Left column: "Triple S" logo, "Smart School Management System" tagline, "SD Presiden" footer (hidden on mobile) |
| Email input | Placeholder: `name@sdpresiden.sch.id` |
| Password input | Masked text field |
| "Sign In" button | Submits credentials to Supabase Auth |
| "Forgot password?" link | Currently a dead link (`href="#"`) |
| "Contact IT Support" link | Currently a dead link (`href="#"`) |
| Error banner | Displays on failed authentication |

### Workflow

```mermaid
sequenceDiagram
    participant P as Parent
    participant UI as Login Page
    participant SUPA as Supabase Auth
    participant MW as Middleware
    participant DB as Database

    P->>UI: Enter email + password
    P->>UI: Click "Sign In"
    UI->>SUPA: signInWithPassword(email, password)
    SUPA-->>UI: Session created (or error)
    alt Success
        UI->>MW: Redirect to /dashboard
        MW->>SUPA: getUser()
        SUPA-->>MW: User authenticated
        MW->>DB: Resolve role via user_roles → roles
        DB-->>MW: role_name = "Parent"
        MW-->>UI: Allow access to /dashboard
    else Failure
        UI-->>P: Show error banner
    end
```

### Detailed Steps

1. The parent navigates to the root URL `/`.
2. The login page renders with a two-column layout: branding on the left, sign-in card on the right.
3. The parent enters their school-issued email (format: `name@sdpresiden.sch.id`) and password.
4. Clicking "Sign In" calls Supabase `signInWithPassword`. On success, the browser is redirected to `/dashboard`.
5. The middleware (`src/middleware.ts`) intercepts the request and calls `supabase.auth.getUser()`. If no user is found, the request is redirected back to `/`.
6. The user's role is resolved via `user_roles` → `roles` join. For a parent, this returns `role_name = "Parent"`.
7. If authentication fails, an error banner appears on the login card.

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| Email and password are required | HTML form validation |
| Credentials must match a Supabase Auth user | Supabase Auth |
| User must have a role assigned in `user_roles` | Application check |

### Notes

- There is no role selection at login. The parent's role is determined automatically after authentication.
- Email confirmation is disabled — parents can sign in immediately after their account is created by an admin.
- The "Forgot password?" and "Contact IT Support" links are currently non-functional placeholders.
- **Intended future behavior:** After login, a parent should be redirected to a parent-specific dashboard (e.g., `/dashboard/parent`) rather than the admin dashboard. Currently, all roles land on `/dashboard`.

---

## Step 2 — Parent Dashboard

### Purpose

After login, the parent should land on a dashboard scoped to their linked children. This dashboard serves as the central hub for monitoring attendance, announcements, finances, homework, and exam results.

### Current State

> **Not implemented.** Parents currently land on the same admin-oriented dashboard (`/dashboard`) as all other users. This page displays school-wide KPIs (active students, teachers, classes), hardcoded events, and admin quick actions (Add New Student, Create Invoice, Publish Announcement). None of this is relevant to a parent.

### Intended UI

| Element | Description |
|---------|-------------|
| Page heading | "Parent Dashboard" with parent's name |
| Child selector | Dropdown to switch between linked children (if multiple) |
| Child summary card | Child's name, NIS, classroom, photo, current academic year/semester |
| Attendance today | Status of the selected child for today (Present/Absent/Late) |
| Upcoming assessments | List of upcoming assessments for the child's classroom/subjects |
| Recent announcements | Announcements targeted to parents or "All" |
| Outstanding invoices | Unpaid or due invoices for the child |
| Recent homework | Recent and upcoming homework assignments |
| Recent exam results | Latest exam scores published with `allow_parent_view = true` |
| AI notification feed | AI-generated alerts (at-risk attendance, grade drops, fee reminders) |

### Workflow

```mermaid
flowchart TD
    A[Login success] --> B[Resolve parent account]
    B --> C[Fetch parent_student_links]
    C --> D{Children linked?}
    D -- No --> E[Show: No children linked — contact school]
    D -- Yes --> F[Default to primary child]
    F --> G[Render parent dashboard]
    G --> H{Switch child?}
    H -- Yes --> I[Select from child dropdown]
    I --> G
    H -- No --> J[Review dashboard widgets]
    J --> K[Click widget to drill into module]
```

### Detailed Steps

1. After login, the system resolves the parent's `parent_accounts` record via `profile_id` → `profiles.id`.
2. The system fetches all `parent_student_links` for the parent account, retrieving the linked `students` records.
3. If no children are linked, the dashboard displays a message directing the parent to contact the school administration.
4. If one or more children are linked, the dashboard defaults to the child marked as `is_primary_contact = true` (or the first linked child).
5. The parent dashboard renders widgets scoped to the selected child:
   - **Attendance today** — queries the `attendance` table for today's record for the selected child.
   - **Upcoming assessments** — queries `assessments` for the child's classroom + subjects with dates >= today.
   - **Recent announcements** — queries `announcements` where `audience IN ('All', 'Parents')` and `status = 'Published'`, sorted by date descending.
   - **Outstanding invoices** — queries invoice/payment tables for the child with unpaid status (requires finance tables to be implemented).
   - **Recent homework** — queries homework assignments for the child's classroom (requires homework module to be implemented).
   - **Recent exam results** — queries `exam_publishes` where `allow_parent_view = true` and joins to the child's scores.
   - **AI notification feed** — displays AI-generated alerts (requires AI module to be implemented).
6. If the parent has multiple linked children, they can switch between them using the child selector dropdown.
7. The parent clicks any widget to drill into the corresponding module for a detailed view.

### Data Scoping

```mermaid
flowchart LR
    PARENT[Parent auth.user] --> PROFILE[profiles.id]
    PROFILE --> PA[parent_accounts.profile_id]
    PA --> PSL[parent_student_links.parent_account_id]
    PSL --> STUDENT[students.id]
    STUDENT --> ATT[attendance records]
    STUDENT --> SCORES[scores records]
    STUDENT --> INVOICES[invoice records]
    STUDENT --> CLASSROOM[classroom assessments]
    CLASSROOM --> HOMEWORK[homework assignments]
    CLASSROOM --> EXAMS[exam_publishes]
```

### Notes

- The parent dashboard is the single most important missing piece for a parent-facing experience. It requires the `parent_student_links` query to scope all data to the parent's children.
- The current admin dashboard's "Parent-Teacher Meeting (Grade 5)" event is hardcoded mock data — in the parent dashboard, school events relevant to the parent would be surfaced from a real events table.
- The topbar role label is hardcoded as "Administrator" for all users — a parent would be mislabeled. This is a known cosmetic issue.

---

## Step 3 — Attendance Monitoring

### Purpose

Parents monitor their child's daily attendance, review monthly patterns, and check historical records. Unlike teachers who *record* attendance, parents *consume* it — viewing their child's attendance status, identifying patterns of absenteeism or lateness, and responding to school communications about attendance issues.

### Current State

> **Partially accessible but not parent-scoped.** The attendance pages (`/academic/attendance`, `/academic/attendance/monthly`, `/academic/attendance/history`) have no `<RoleGuard>`, so a parent can access them. However, these pages are designed for teachers to *record* attendance for any classroom — they show classroom-wide rosters, not a single child's attendance. There is no parent-facing "my child's attendance" view.

### Intended Routes

| Route | Purpose | Parent Action |
|-------|---------|---------------|
| `/parent/attendance` | Child's attendance overview (today + recent) | View |
| `/parent/attendance/monthly` | Monthly attendance summary for the child | View |
| `/parent/attendance/history` | Historical attendance records with date filtering | View |

### Intended UI — Attendance Overview

| Element | Description |
|---------|-------------|
| Page heading | "My Child's Attendance" with child's name |
| Today's status card | Large status indicator: Present (green), Absent (red), Late (orange), Sick (yellow), Permission (blue) |
| This week summary | Mini-calendar showing the child's status for the current week |
| Monthly statistics | Present count, absent count, late count, sick count, permission count for the current month |
| Attendance rate | Percentage of days present out of total recorded days |
| Trend indicator | Comparison to previous month (improving/declining) |

### Intended UI — Monthly Recap

| Element | Description |
|---------|-------------|
| Page heading | "Monthly Attendance Recap" |
| Month picker | Select any month in the current academic year |
| Summary table | Date, Day, Status (color-coded) — one row per school day |
| Statistics row | Total Present, Total Absent, Total Late, Total Sick, Total Permission, Attendance Rate % |

### Intended UI — Attendance History

| Element | Description |
|---------|-------------|
| Page heading | "Attendance History" |
| Date range picker | From date and To date (defaults to current semester) |
| History table | Date, Day, Status, Notes (if any) — sorted newest first |
| Export button | Download attendance history as PDF or CSV |

### Workflow

```mermaid
flowchart TD
    A[Parent opens attendance module] --> B[Select child if multiple]
    B --> C[View today's attendance status]
    C --> D{Status concerning?}
    D -- Absent/Late --> E[Check if school sent notification]
    D -- Present --> F[No action needed]
    E --> G[Contact school if unexpected]
    C --> H[Review monthly recap]
    H --> I[Identify patterns: frequent lateness, sick days]
    I --> J{Pattern concerning?}
    J -- Yes --> K[Schedule meeting with homeroom teacher]
    J -- No --> L[Continue monitoring]
    C --> M[Review full history if needed]
    M --> N[Export for personal records]
```

### Detailed Steps

1. The parent navigates to the attendance module from the dashboard or sidebar.
2. If the parent has multiple linked children, they select the child to view.
3. The system queries the `attendance` table for records matching the selected child's `student_id`, scoped to the active academic year and semester.
4. **Today's status:** The system fetches today's attendance record. If found, the status is displayed prominently with a color-coded indicator. If no record exists, the status shows "Not yet recorded" (the teacher has not yet taken attendance).
5. **Weekly view:** The system fetches attendance records for the current week (Monday–Friday) and displays them in a mini-calendar format.
6. **Monthly statistics:** The system aggregates attendance records for the current month, counting each status type (Present, Late, Sick, Permission, Absent) and computing the attendance rate.
7. The parent reviews the monthly recap to identify patterns:
   - Frequent lateness may indicate a scheduling or transportation issue.
   - Frequent sick days may warrant a health check.
   - Unexpected absences may indicate the child is skipping school.
8. If a pattern is concerning, the parent can schedule a meeting with the homeroom teacher (via the planned "Message Parents" feature, currently a dead link).
9. The parent can view the full attendance history for the semester, filtering by date range.
10. The parent can export the attendance history for personal records or to share with another guardian.

### Attendance Statuses (Parent View)

| Status | Indonesian | Color | Parent Interpretation |
|--------|-----------|-------|----------------------|
| Present | Hadir | Green | Child attended school |
| Late | Terlambat | Orange | Child arrived late — check if this is recurring |
| Sick | Sakit | Yellow | Child reported ill — follow up if extended |
| Permission | Izin | Blue | Pre-approved absence — verify if parent initiated |
| Absent | Alpa | Red | Unexcused absence — contact school immediately |

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| Parent can only view attendance for their linked children | `parent_student_links` query scoping (planned) |
| Attendance records are scoped to active academic year/semester | Application query filter |
| Parent has read-only access — no recording or editing | Role-based access control (planned) |

### Notes

- The current attendance pages show classroom-wide rosters with recording controls (status buttons, "Save Attendance"). A parent-facing view should show only the parent's child's records, in a read-only format.
- The monthly recap page (`/academic/attendance/monthly`) is the closest existing page to a parent view — it shows per-student attendance counts. However, it displays all students in a classroom, not just the parent's child.
- The attendance business rules document (`docs/business-rules/attendance.md`) is currently a stub with no substantive content.

---

## Step 4 — Announcements

### Purpose

Parents receive school-wide and targeted announcements from the school administration. Announcements are the primary communication channel for events, schedule changes, parent-teacher meetings, fee reminders, and urgent notices. The system supports audience targeting so that parents only receive announcements relevant to them.

### Current State

> **Partially implemented.** The announcements module (`/communications/announcements`) is operational for creating and editing announcements. The create/edit form includes an audience selector with four options: "Everyone (Teachers, Students, Parents)", "Teachers Only", "Students Only", and "Parents Only". However, the announcements list page does **not filter by audience** — all authenticated users see all announcements regardless of the audience value. There is no parent-specific announcements view.

### Routes

| Route | File | Purpose |
|-------|------|---------|
| `/communications/announcements` | `src/app/communications/announcements/page.tsx` | List all announcements (no audience filtering) |
| `/communications/announcements/new` | `src/app/communications/announcements/new/page.tsx` | Create announcement (admin/teacher action) |
| `/communications/announcements/[id]/edit` | `src/app/communications/announcements/[id]/edit/page.tsx` | Edit announcement (admin/teacher action) |

### Announcement Data Model

| Field | Type | Values |
|-------|------|--------|
| `title` | text | Announcement headline |
| `audience` | enum | `All`, `Teachers`, `Students`, `Parents` |
| `status` | enum | `Draft`, `Published`, `Archived` |
| `content` | text | Announcement body |
| `date` | timestamp | Publication date |

### Audience Targeting

```mermaid
flowchart LR
    subgraph School creates
        A1[Announcement: "Parents Only"]
        A2[Announcement: "Everyone"]
        A3[Announcement: "Teachers Only"]
    end

    subgraph Parent sees
        V1[Sees "Parents Only" announcements]
        V2[Sees "Everyone" announcements]
        V3[Does NOT see "Teachers Only"]
        V4[Does NOT see "Students Only"]
    end

    A1 --> V1
    A2 --> V2
    A3 --> V3
```

### Intended Parent UI — Announcements Feed

| Element | Description |
|---------|-------------|
| Page heading | "Announcements" with description "School announcements for parents." |
| Filter tabs | All / Recent / Archived |
| Search input | Search by title |
| Announcement cards | Title, date, audience badge, content preview, "Read more" expansion |
| Pin indicator | Pinned/important announcements appear at the top |
| Read/unread indicator | Visual distinction for announcements the parent has read |

### Workflow

```mermaid
flowchart TD
    A[School admin creates announcement] --> B[Selects audience: Parents Only or Everyone]
    B --> C[Sets status: Published]
    C --> D[Announcement saved to database]
    D --> E[Parent logs in / opens dashboard]
    E --> F[System queries announcements WHERE audience IN ('All','Parents') AND status = 'Published']
    F --> G[Announcements displayed on parent dashboard and announcements page]
    G --> H[Parent reads announcement]
    H --> I{Action required?}
    I -- Yes --> J[Parent takes action: attend meeting, pay fee, etc.]
    I -- No --> K[Parent acknowledges / dismisses]
```

### Detailed Steps

1. A school administrator or teacher creates an announcement via `/communications/announcements/new`.
2. The creator selects the target audience:
   - **"Everyone (Teachers, Students, Parents)"** — visible to all roles.
   - **"Parents Only"** — visible only to parents.
3. The creator sets the status to "Publish Immediately" (or saves as Draft for later).
4. The announcement is saved to the `announcements` table with the selected `audience` and `status` values.
5. When the parent logs in or opens the dashboard, the system queries announcements where `audience IN ('All', 'Parents')` and `status = 'Published'`, sorted by date descending.
6. The parent sees announcement cards on the dashboard (recent items) and can navigate to the full announcements page for the complete list.
7. The parent clicks an announcement to read the full content.
8. If the announcement requires action (e.g., "Parent-Teacher Meeting on Friday at 2 PM"), the parent notes the date and attends.

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| Parent sees only announcements with audience = 'All' or 'Parents' | Query filter (planned — not currently implemented) |
| Parent sees only announcements with status = 'Published' | Query filter (planned) |
| Parent cannot create or edit announcements | Role-based access control (planned) |
| Draft and Archived announcements are hidden from parents | Query filter (planned) |

### Notes

- The announcements table and audience targeting mechanism are fully implemented in the database and the create/edit forms. The missing piece is **read-side filtering**: the list page currently shows all announcements to all users without checking the audience column against the viewer's role.
- The announcements list page has no `<RoleGuard>`, so a parent can currently access it and see all announcements (including those targeted to teachers or students only).
- The "New Announcement" button is visible to all users on the list page — it should be hidden from parents in the parent-facing view.
- KPI cards on the announcements list page (Total: 24, Published: 18, Drafts: 4, Archived: 2) are hardcoded and not relevant to parents.

---

## Step 5 — Finance

### Purpose

Parents view invoices, payment status, and payment history for their children. The finance module enables parents to see outstanding fees, download invoices, and (in future) make online payments. The school uses this module to track tuition, activity fees, and other charges per student.

### Current State

> **Not implemented for parents.** The finance page (`/finance`) is a placeholder displaying "Finance Module Coming Soon." It is protected by `<RoleGuard allowedRoles={["Admin", "Principal"]}>`, which explicitly excludes parents. There are no invoice or payment tables documented in the schema, and no parent-facing finance view exists.

### Database Context

The production database CSV export does not contain dedicated invoice or payment tables. The dashboard references "Pending Payments" (15) and "Create Invoice" but these are hardcoded mock values. The `admission_applicants` table captures `parent_name`, `parent_phone`, and `parent_email` during the admissions process, but this is not a billing table.

The finance business rules document (`docs/business-rules/finance.md`) is currently a stub with no substantive content.

### Intended Data Model

Based on the school management domain and the dashboard's references to invoices and payments, the following tables would be expected:

```mermaid
erDiagram
    students ||--o{ invoices : "student_id"
    invoices ||--o{ payments : "invoice_id"
    parent_student_links }o--|| students : "student_id"

    invoices {
        uuid id PK
        uuid student_id FK
        varchar invoice_number
        varchar description
        decimal amount
        date due_date
        varchar status
        date issued_date
    }
    payments {
        uuid id PK
        uuid invoice_id FK
        decimal amount_paid
        date payment_date
        varchar payment_method
        varchar status
    }
```

### Intended Routes

| Route | Purpose | Parent Action |
|-------|---------|---------------|
| `/parent/finance` | Invoice list for the selected child | View |
| `/parent/finance/[id]` | Invoice detail with payment history | View, Download PDF |
| `/parent/finance/payments` | Payment history for the child | View |

### Intended UI — Invoice List

| Element | Description |
|---------|-------------|
| Page heading | "My Child's Invoices" with child's name |
| Child selector | Dropdown to switch between linked children |
| Summary cards | Total Outstanding, Total Paid This Semester, Next Due Date |
| Invoice table | Invoice #, Description, Amount, Due Date, Status (Unpaid/Partial/Paid/Overdue) |
| Filter | All / Unpaid / Paid / Overdue |
| Download button | Per-invoice PDF download |

### Intended UI — Invoice Detail

| Element | Description |
|---------|-------------|
| Invoice header | Invoice number, issue date, due date, status badge |
| Student info | Child's name, NIS, classroom |
| Line items | Description, quantity, unit price, subtotal |
| Total | Total amount, amount paid, balance due |
| Payment history | Date, amount, method, reference number |
| Download PDF | Download invoice as PDF |
| Pay button | (Future) Initiate online payment |

### Workflow

```mermaid
flowchart TD
    A[Parent opens finance module] --> B[Select child if multiple]
    B --> C[View invoice summary]
    C --> D{Outstanding invoices?}
    D -- Yes --> E[Review invoice details]
    E --> F{Invoice overdue?}
    F -- Yes --> G[Pay immediately / contact school]
    F -- No --> H[Pay before due date]
    D -- No --> I[All invoices paid — no action needed]
    G --> J[Payment recorded by school admin]
    H --> J
    J --> K[Invoice status updated to Paid]
    K --> L[Parent sees updated status]
```

### Detailed Steps

1. The parent navigates to the finance module from the dashboard or sidebar.
2. If the parent has multiple linked children, they select the child to view.
3. The system queries invoices for the selected child's `student_id`, scoped to the active academic year.
4. The invoice list displays all invoices with their status:
   - **Unpaid** — invoice issued, no payment recorded.
   - **Partial** — some payment recorded, balance remaining.
   - **Paid** — full payment recorded.
   - **Overdue** — past due date with unpaid balance (highlighted in red).
5. Summary cards show the total outstanding amount, total paid this semester, and the next due date.
6. The parent clicks an invoice to view its detail page, which shows line items, total amount, payments made, and balance due.
7. The parent downloads the invoice as a PDF for their records.
8. If an invoice is overdue or approaching its due date, the parent arranges payment:
   - In the current implementation, payments are recorded by the school admin (no online payment gateway exists).
   - In a future implementation, the parent could click "Pay" to initiate an online payment (requires payment gateway integration).
9. Once the school admin records the payment, the invoice status updates to "Paid" and the parent sees the updated status on their next visit.

### Invoice Statuses

| Status | Description | Color |
|--------|-------------|-------|
| Unpaid | Invoice issued, no payment recorded | Yellow |
| Partial | Partial payment recorded, balance remaining | Orange |
| Paid | Full payment recorded | Green |
| Overdue | Past due date with unpaid balance | Red |

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| Parent can only view invoices for their linked children | `parent_student_links` query scoping (planned) |
| Parent has read-only access — no invoice creation or payment recording | Role-based access control (planned) |
| Invoices are scoped to the active academic year | Application query filter (planned) |

### Notes

- The finance module is the least implemented of all parent-facing modules. No invoice or payment tables exist in the documented schema, and the finance page is an empty placeholder.
- The finance business rules document (`docs/business-rules/finance.md`) is a stub — it contains no substantive rules about invoice generation, payment schedules, or fee structures.
- The dashboard's "Pending Payments (15)" and "Create Invoice" quick action are hardcoded mock values.
- The `admission_applicants` table captures parent contact info during admissions, which could be used to pre-populate parent accounts when a student is enrolled.

---

## Step 6 — Report Cards

### Purpose

Parents view their child's semester report card, which aggregates grades from all subjects, attendance summaries, and homeroom teacher notes. The report card is the primary artifact of a child's academic performance and is distributed to parents at the end of each semester.

### Current State

> **Placeholder with simulated data.** The report cards page (`/academic/report-cards`) exists and is accessible to all authenticated users (no `<RoleGuard>`). It displays a table with per-student GPA, attendance counts, and editable homeroom teacher notes. However, all academic data is simulated (GPA is a random value between 80.0 and 99.9; attendance counts are random). The business rules document explicitly lists "Parent — view child's report card (future)" as an actor, confirming this is a planned parent-facing feature.

### Route

- **URL:** `/academic/report-cards`
- **File:** `src/app/academic/report-cards/page.tsx`

### Current UI

| Element | Description |
|---------|-------------|
| Page heading | "Report Cards Foundation" |
| Description | "Prepare and verify semester grades, attendance, and homeroom notes before final generation." |
| Classroom dropdown | Loads all classrooms |
| Info note | "Grades are automatically aggregated from the Gradebook. Attendance is pulled from daily records." |
| "Generate All (PDF)" button | Shows a browser alert (non-functional) |
| Report card table | Student (name+NIS), Sem. GPA, Attendance (Present/Absent), Homeroom Teacher Notes, Action (download icon) |
| Notes input | Inline editable text field per student (local state only, not persisted) |

### Intended Parent UI — Report Card View

| Element | Description |
|---------|-------------|
| Page heading | "My Child's Report Card" with child's name and semester |
| Child selector | Dropdown to switch between linked children |
| Semester selector | Select academic year + semester |
| Student info card | Name, NIS, classroom, academic year, semester, homeroom teacher |
| Subject grades table | Subject, Average Score, Final Score, Grade (A/B/C/D), Predicate, Status (Pass/Remedial) |
| Semester GPA | Overall grade point average |
| Attendance summary | Total Present, Absent, Late, Sick, Permission days + attendance rate |
| Homeroom teacher notes | Personalized comments from the homeroom teacher (read-only for parents) |
| Rank | Class ranking (optional — may be hidden from parents per school policy) |
| Download PDF | Download the report card as a PDF |

### Workflow

```mermaid
flowchart TD
    A[End of semester] --> B[Teacher finalizes gradebook]
    B --> C[Teacher writes homeroom notes]
    C --> D[Admin/Principal generates report cards]
    D --> E[Report cards published]
    E --> F[Parent receives notification]
    F --> G[Parent opens report card module]
    G --> H[Select child + semester]
    H --> I[System fetches grades from gradebook]
    I --> J[System fetches attendance summary]
    J --> K[System fetches homeroom teacher notes]
    K --> L[Render report card on screen]
    L --> M{Download PDF?}
    M -- Yes --> N[Download report card PDF]
    M -- No --> O[Review on screen]
    O --> P{Concerned about grades?}
    P -- Yes --> Q[Schedule meeting with teacher]
    P -- No --> R[Acknowledge and discuss with child]
```

### Detailed Steps

1. At the end of each semester, teachers finalize the gradebook (Step 8 of the teacher workflow) and write homeroom teacher notes for each student.
2. An admin or principal generates the report cards, which aggregates:
   - **Subject grades** — from the gradebook, computed as weighted averages of assessment scores per subject.
   - **Attendance summary** — from the `attendance` table, counting each status type across the semester.
   - **Homeroom teacher notes** — personalized comments written by the homeroom teacher.
   - **Semester GPA** — the overall grade point average across all subjects.
3. Once report cards are published, the parent receives a notification (via the AI notification system or a standard announcement).
4. The parent navigates to the report card module from the dashboard or sidebar.
5. The parent selects the child (if multiple) and the semester (defaulting to the most recent completed semester).
6. The system fetches the report card data for the selected child and semester:
   - Subject grades from the gradebook aggregation.
   - Attendance summary from the `attendance` table.
   - Homeroom teacher notes from the report card record.
7. The report card renders on screen with:
   - Student information (name, NIS, classroom, academic year, semester, homeroom teacher).
   - A subject grades table showing each subject's average score, final score, letter grade, predicate, and pass/remedial status.
   - The semester GPA displayed prominently.
   - An attendance summary showing total counts for each status type and the overall attendance rate.
   - Homeroom teacher notes displayed in a dedicated section (read-only for parents).
8. The parent reviews the report card to understand their child's academic performance:
   - Subjects with "Remedial" status indicate the child needs additional support.
   - The GPA provides an overall performance indicator.
   - The attendance summary reveals engagement patterns.
   - The homeroom teacher notes provide qualitative context.
9. The parent downloads the report card as a PDF for their records.
10. If concerned about any grades or attendance patterns, the parent schedules a meeting with the homeroom teacher or subject teacher.

### Grading Scale

| Score Range | Letter Grade | Predicate (Indonesian) | Status |
|-------------|-------------|----------------------|--------|
| >= 90 | A | Sangat Baik (Very Good) | Lulus (Pass) |
| >= 80 | B | Baik (Good) | Lulus (Pass) |
| >= 75 | C | Cukup (Adequate) | Lulus (Pass) |
| < 75 | D | Kurang (Insufficient) | Remedial (Remediation) |

### Report Card Data Fields

| Field | Source | Current Status |
|-------|--------|----------------|
| Student name + NIS | `students` table | Real data |
| Subject grades | Gradebook aggregation | Simulated (placeholder) |
| Semester GPA | Gradebook aggregation | Simulated (random 80.0–99.9) |
| Present count | `attendance` table aggregation | Simulated (random 35–44) |
| Absent count | `attendance` table aggregation | Simulated (random 0–3) |
| Homeroom teacher notes | Teacher input | Local state only (not persisted) |

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| Parent can only view report cards for their linked children | `parent_student_links` query scoping (planned) |
| Report card must be published before parent can view | Status check (planned) |
| Parent has read-only access | Role-based access control (planned) |
| Homeroom teacher notes are read-only for parents | UI enforcement (planned) |

### Notes

- The business rules document (`docs/business-rules/academic.md`) explicitly lists "Parent — view child's report card (future)" as an actor for the Report Cards module, confirming this is a planned feature.
- The report card's purpose is described as "Designed for PDF generation and distribution to parents" — parents are the intended end consumers.
- The current report cards page shows all students in a classroom. A parent-facing view should show only the parent's child's report card.
- The "Generate All (PDF)" button and per-student download icon are currently non-functional (the button shows a browser alert; the icon does nothing).
- Homeroom teacher notes are editable inline on the current page — in a parent-facing view, these should be read-only.

---

## Step 7 — AI Notifications

### Purpose

The AI Assistant generates proactive, personalized notifications for parents based on their child's academic and attendance data. These notifications alert parents to emerging issues before they become serious — enabling early intervention and stronger parent-school collaboration.

### Current State

> **Not implemented.** No AI-related code exists in the current codebase. The topbar notification bell displays hardcoded mock notifications ("New Enrollment," "System Alert," "Payment Received," "Assessment Ready") that are not personalized or role-targeted. The business rules document mentions "Parent-friendly summaries: Generate plain-language summaries of academic progress for parents" as a future AI opportunity.

### Planned Notification Types

```mermaid
flowchart LR
    subgraph Data Sources
        ATT[Attendance Records]
        SCR[Score Data]
        INV[Invoice Data]
        ANN[Announcements]
        EXAM[Exam Publications]
    end

    subgraph AI Engine
        ANALYZE[Pattern Analysis]
        PREDICT[Predictive Modeling]
        GENERATE[Content Generation]
    end

    subgraph Parent Notifications
        RISK[At-Risk Attendance Alert]
        GRADE[Grade Drop Alert]
        FEE[Fee Reminder]
        EVENT[Event Reminder]
        EXAM_NOTIF[Exam Result Available]
        SUMMARY[Weekly Progress Summary]
    end

    ATT --> ANALYZE --> RISK
    SCR --> ANALYZE --> GRADE
    SCR --> PREDICT --> SUMMARY
    INV --> ANALYZE --> FEE
    ANN --> ANALYZE --> EVENT
    EXAM --> GENERATE --> EXAM_NOTIF
    ATT --> PREDICT --> SUMMARY
```

### Notification Categories

| Category | Trigger | Priority | Example |
|----------|---------|----------|---------|
| Attendance Alert | Child absent 2+ consecutive days or 3+ days in a month | High | "Your child Ahmad was absent on Tuesday and Wednesday. Please contact the school if this is unexpected." |
| Lateness Alert | Child late 3+ times in a week | Medium | "Your child has been late 3 times this week. Please check their morning routine." |
| Grade Drop Alert | Child's score drops 15+ points below their average in any subject | High | "Ahmad's Math score (62) is significantly below his average (78). Consider scheduling a meeting with the teacher." |
| Remedial Alert | Child receives "Remedial" status in any subject | High | "Your child received Remedial status in Science. Additional support is recommended." |
| Fee Reminder | Invoice due in 7 days or overdue | Medium | "Tuition invoice #INV-2024-015 for Rp 1,500,000 is due on July 15." |
| Event Reminder | School event targeting parents in 3 days | Low | "Parent-Teacher Meeting for Grade 5 is scheduled for Friday at 2 PM in the main hall." |
| Exam Result Available | Exam published with `allow_parent_view = true` | Medium | "Ahmad's Mid-Term Exam results are now available. Click to view." |
| Weekly Summary | Every Friday at 4 PM | Low | "Weekly summary: Ahmad attended 5/5 days, scored 85 on Math quiz, no concerns." |
| Improvement Recognition | Child's grade improves by 10+ points | Positive | "Great news! Ahmad's Science score improved from 72 to 88. Keep up the good work!" |

### Intended UI — Notification Feed

| Element | Description |
|---------|-------------|
| Notification bell | Topbar icon with unread badge count |
| Notification dropdown | List of recent notifications with icon, title, preview, timestamp |
| Notification types | Color-coded by priority: High (red), Medium (orange), Low (blue), Positive (green) |
| Action buttons | "View Details" (navigates to relevant module), "Dismiss" |
| Mark as read | Per-notification and "Mark all as read" |
| Notification settings | Parent can configure which notification types to receive (planned) |

### Workflow

```mermaid
sequenceDiagram
    participant DB as Database
    participant AI as AI Engine
    participant P as Parent
    participant UI as Notification UI

    loop Continuous monitoring
        DB->>AI: New attendance/score/invoice data
        AI->>AI: Analyze patterns
        AI->>AI: Check trigger conditions
    end

    alt Trigger condition met
        AI->>AI: Generate notification content
        AI->>DB: Store notification
        AI-->>UI: Push notification (real-time or on next login)
        UI-->>P: Display notification bell badge
        P->>UI: Click bell to view
        UI-->>P: Show notification list
        P->>UI: Click "View Details"
        UI-->>P: Navigate to relevant module
    end
```

### Detailed Steps

1. The AI engine continuously monitors the database for new attendance records, score entries, invoice issuances, and exam publications.
2. When a trigger condition is met (e.g., a child is marked absent for the second consecutive day), the AI engine generates a notification with:
   - A **category** (attendance, grade, fee, event, exam, summary).
   - A **priority level** (high, medium, low, positive).
   - A **personalized message** referencing the child's name and specific data.
   - A **deep link** to the relevant module (e.g., attendance page, gradebook, finance).
3. The notification is stored in a notifications table and pushed to the parent's notification feed.
4. The parent sees a badge count on the notification bell in the topbar.
5. The parent clicks the bell to open the notification dropdown, which lists recent notifications sorted by timestamp (newest first).
6. Each notification displays:
   - A color-coded icon indicating the category and priority.
   - A title and preview message.
   - A relative timestamp ("2 hours ago", "Yesterday").
   - An action button ("View Details") that navigates to the relevant module.
7. The parent clicks "View Details" to drill into the relevant module (e.g., attendance history for an attendance alert, gradebook for a grade drop alert).
8. The parent can dismiss individual notifications or mark all as read.
9. Every Friday at 4 PM, the AI engine generates a weekly summary notification covering the child's attendance, scores, and any concerns for the week.

### Notification Data Model (Planned)

| Field | Type | Description |
|-------|------|-------------|
| `id` | uuid | Primary key |
| `parent_account_id` | uuid | FK to `parent_accounts` |
| `student_id` | uuid | FK to `students` (the child the notification is about) |
| `category` | enum | `attendance`, `grade`, `fee`, `event`, `exam`, `summary` |
| `priority` | enum | `high`, `medium`, `low`, `positive` |
| `title` | text | Short headline |
| `message` | text | Full notification text |
| `link` | text | Deep link to the relevant module/route |
| `is_read` | boolean | Whether the parent has read it |
| `created_at` | timestamptz | When the notification was generated |

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| Notifications are scoped to the parent's linked children | `parent_student_links` query scoping (planned) |
| High-priority notifications cannot be dismissed without viewing | UI enforcement (planned) |
| Weekly summary is generated automatically every Friday | Scheduled job (planned) |

### Notes

- The AI notification system is entirely a future/planned feature. No AI-related code, notification tables, or scheduled jobs exist in the current codebase.
- The current topbar notification bell displays 4 hardcoded mock notifications that are identical for all users and roles.
- The `exam_publishes.allow_parent_view` flag in the production database is the intended trigger for "Exam Result Available" notifications — when a teacher publishes exam results with this flag set to `true`, parents of students in that classroom should receive a notification.
- The business rules document mentions "Parent-friendly summaries" as a future AI opportunity, aligning with the weekly summary notification type.

---

## Step 8 — Homework

### Purpose

Parents view homework assignments given to their child's class, track submission status, and help their child manage deadlines. The homework module provides visibility into what the child is expected to complete at home, when it's due, and whether it has been submitted.

### Current State

> **Not implemented.** No homework module exists in the current codebase. There is no homework table in the database schema, no homework routes, and no homework components. The assessment module's "Assignment" type is the closest existing concept, but assessments are designed for scoring, not for tracking homework submission status.

### Intended Data Model

```mermaid
erDiagram
    subjects ||--o{ homework : "subject_id"
    classrooms ||--o{ homework : "classroom_id"
    homework ||--o{ homework_submissions : "homework_id"
    students ||--o{ homework_submissions : "student_id"

    homework {
        uuid id PK
        uuid subject_id FK
        uuid classroom_id FK
        varchar title
        text description
        date assigned_date
        date due_date
        uuid academic_year_id FK
        uuid semester_id FK
        varchar status
    }
    homework_submissions {
        uuid id PK
        uuid homework_id FK
        uuid student_id FK
        varchar status
        date submitted_date
        text content
        decimal score
    }
```

### Intended Routes

| Route | Purpose | Parent Action |
|-------|---------|---------------|
| `/parent/homework` | Homework list for the selected child | View |
| `/parent/homework/[id]` | Homework detail with submission status | View |

### Intended UI — Homework List

| Element | Description |
|---------|-------------|
| Page heading | "My Child's Homework" with child's name |
| Child selector | Dropdown to switch between linked children |
| Filter tabs | All / Pending / Submitted / Overdue |
| Homework table | Title, Subject, Assigned Date, Due Date, Status, Days Remaining |
| Sort | By due date (default), by subject, by status |
| Overdue indicator | Red highlight for past-due unsubmitted homework |

### Intended UI — Homework Detail

| Element | Description |
|---------|-------------|
| Homework header | Title, subject, classroom, assigned date, due date |
| Description | Full assignment description (rich text, may include images) |
| Submission status | Not Started / In Progress / Submitted / Graded |
| Submitted date | When the child submitted the homework (if applicable) |
| Score | If graded, the score and feedback from the teacher |
| Attachment | Any attached files or resources |

### Workflow

```mermaid
flowchart TD
    A[Teacher creates homework assignment] --> B[Homework saved to database]
    B --> C[Parent receives notification]
    C --> D[Parent opens homework module]
    D --> E[Select child if multiple]
    E --> F[View homework list]
    F --> G{Pending homework?}
    G -- Yes --> H[Review assignment details]
    H --> I[Help child complete homework]
    I --> J[Child submits homework at school]
    J --> K[Teacher records submission]
    K --> L[Parent sees updated status: Submitted]
    L --> M{Homework graded?}
    M -- Yes --> N[Parent views score and feedback]
    M -- No --> O[Continue monitoring]
    G -- No --> P[No pending homework — check back later]
```

### Detailed Steps

1. A teacher creates a homework assignment scoped to a subject and classroom, with a title, description, assigned date, and due date.
2. The homework assignment is saved to the `homework` table, linked to the active academic year and semester.
3. The parent receives a notification (via the AI notification system) that new homework has been assigned.
4. The parent navigates to the homework module from the dashboard or sidebar.
5. If the parent has multiple linked children, they select the child to view.
6. The system queries homework assignments for the child's classroom, scoped to the active academic year and semester.
7. The homework list displays all assignments with their status:
   - **Not Started** — assigned but the child has not submitted anything.
   - **In Progress** — the child has started but not submitted (if the system supports draft submissions).
   - **Submitted** — the child has submitted the homework.
   - **Graded** — the teacher has graded the submission.
   - **Overdue** — past the due date with no submission (highlighted in red).
8. The parent reviews the homework list to identify pending and overdue assignments.
9. The parent clicks an assignment to view its detail page, which shows the full description, due date, and submission status.
10. The parent helps the child complete the homework and ensures it is submitted at school.
11. Once the teacher records the submission, the parent sees the updated status ("Submitted") on their next visit.
12. If the teacher grades the homework, the parent can view the score and any feedback.

### Homework Statuses

| Status | Description | Color |
|--------|-------------|-------|
| Not Started | Assigned, no submission | Gray |
| In Progress | Draft submission started | Yellow |
| Submitted | Homework submitted to teacher | Blue |
| Graded | Teacher has graded the submission | Green |
| Overdue | Past due date, no submission | Red |

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| Parent can only view homework for their linked children's classrooms | `parent_student_links` query scoping (planned) |
| Homework is scoped to the active academic year and semester | Application query filter (planned) |
| Parent has read-only access — no homework creation or submission | Role-based access control (planned) |

### Notes

- The homework module does not exist in the current codebase. It would need to be built from scratch, including database tables, routes, and UI components.
- The assessment module's "Assignment" type could be extended to serve as the homework data model, but assessments are currently designed for scoring (weight, max score, passing grade) rather than for tracking submission status.
- The homework module would integrate with the AI notification system to alert parents when new homework is assigned or when homework is overdue.

---

## Step 9 — Exam Results

### Purpose

Parents view their child's exam results when they are published by the school. The `exam_publishes` table includes an `allow_parent_view` flag that controls whether parents can see the results. This ensures exam results are only visible to parents after the school has officially released them.

### Current State

> **Not implemented.** The `exam_publishes` table exists in the production database with an `allow_parent_view` boolean column, but no UI consumes this flag. There is no parent-facing exam results view. The gradebook page (`/academic/gradebook`) displays grades but uses simulated data and is not parent-scoped. The assessments page (`/academic/assessments`) lists assessments but does not show individual student results to parents.

### Database Context

The `exam_publishes` table (from the production CSV export) contains:

| Column | Type | Description |
|--------|------|-------------|
| `id` | uuid | Primary key |
| `allow_parent_view` | boolean | Flag controlling parent visibility |
| (other columns) | — | Exam publication metadata (exam name, date, classroom, etc.) |

This flag is the intended gatekeeper for parent access to exam results. When a teacher or admin publishes exam results with `allow_parent_view = true`, parents of students in that classroom should be able to view their child's results.

### Intended Routes

| Route | Purpose | Parent Action |
|-------|---------|---------------|
| `/parent/exam-results` | List of published exam results for the child | View |
| `/parent/exam-results/[id]` | Detailed exam result for the child | View, Download PDF |

### Intended UI — Exam Results List

| Element | Description |
|---------|-------------|
| Page heading | "My Child's Exam Results" with child's name |
| Child selector | Dropdown to switch between linked children |
| Semester filter | Filter by academic year + semester |
| Exam results table | Exam Name, Subject, Date, Score, Grade, Predicate, Status, Published Date |
| Download button | Per-exam PDF download |

### Intended UI — Exam Result Detail

| Element | Description |
|---------|-------------|
| Exam header | Exam name, subject, date, classroom |
| Student info | Child's name, NIS |
| Score summary | Total score, max score, percentage, letter grade, predicate |
| Subject breakdown | If the exam covers multiple subjects, per-subject scores |
| Rank | Class ranking (optional — may be hidden per school policy) |
| Teacher feedback | Comments from the subject teacher (if provided) |
| Download PDF | Download the exam result as a PDF |

### Workflow

```mermaid
flowchart TD
    A[Teacher administers exam] --> B[Teacher enters scores via Score Entry]
    B --> C[Teacher/Admin publishes exam results]
    C --> D{allow_parent_view = true?}
    D -- No --> E[Results hidden from parents]
    D -- Yes --> F[Results visible to parents]
    F --> G[Parent receives AI notification: Exam Result Available]
    G --> H[Parent opens exam results module]
    H --> I[Select child if multiple]
    I --> J[View exam results list]
    J --> K[Click exam to view detail]
    K --> L[Review score, grade, predicate]
    L --> M{Download PDF?}
    M -- Yes --> N[Download exam result PDF]
    M -- No --> O[Review on screen]
    O --> P{Concerned about results?}
    P -- Yes --> Q[Schedule meeting with teacher]
    P -- No --> R[Discuss results with child]
```

### Detailed Steps

1. A teacher administers an exam (Mid Semester, Final Semester, or other type) and enters scores via the Score Entry page (`/academic/scores`).
2. The teacher or an admin publishes the exam results by creating an `exam_publishes` record with `allow_parent_view = true`.
3. If `allow_parent_view = false` (or no publish record exists), the exam results are hidden from parents — the parent sees no entry for that exam.
4. If `allow_parent_view = true`, the exam results become visible to parents of students in that classroom.
5. The AI notification system detects the publication and sends a "Exam Result Available" notification to the parent.
6. The parent navigates to the exam results module from the dashboard or notification deep link.
7. If the parent has multiple linked children, they select the child to view.
8. The system queries `exam_publishes` where `allow_parent_view = true` and joins to the child's scores for the corresponding assessments.
9. The exam results list displays all published exams with the child's score, grade, predicate, and status.
10. The parent clicks an exam to view its detail page, which shows the full score breakdown, grade, predicate, and any teacher feedback.
11. The parent downloads the exam result as a PDF for their records.
12. If concerned about the results, the parent schedules a meeting with the subject teacher.

### Exam Result Visibility Logic

```mermaid
flowchart TD
    A[Exam scores entered] --> B{Exam published?}
    B -- No --> C[Parent sees nothing]
    B -- Yes --> D{allow_parent_view = true?}
    D -- No --> E[Parent sees nothing]
    D -- Yes --> F[Parent sees child's results]
    F --> G[Parent receives notification]
```

### Validation Rules

| Rule | Enforcement |
|------|-------------|
| Parent can only view exam results for their linked children | `parent_student_links` query scoping (planned) |
| Exam must be published with `allow_parent_view = true` | `exam_publishes` query filter (planned) |
| Parent sees only their child's scores, not other students' | Query filter on `student_id` (planned) |
| Parent has read-only access | Role-based access control (planned) |

### Notes

- The `exam_publishes.allow_parent_view` flag is the key database mechanism for controlling parent visibility of exam results. It exists in production but is not consumed by any UI.
- The gradebook page (`/academic/gradebook`) currently uses simulated data (pseudo-random scores from student name/NIS). In the production implementation, exam results would be computed from real scores in the `scores` table.
- Class ranking may be hidden from parents per school policy — some schools choose not to share rankings to avoid competitive pressure. This would be a configurable setting.
- The exam results module would integrate with the AI notification system to alert parents when results are published.

---

## End-to-End Daily Flow

The following flowchart shows a parent's complete daily interaction with Triple S — from morning login through evening review:

```mermaid
flowchart TD
    MORNING[Morning: Login]
    MORNING --> DASH[Open Parent Dashboard]
    DASH --> TODAY_ATT[Check child's attendance today]
    TODAY_ATT --> ATT_STATUS{Child present?}
    ATT_STATUS -- Yes --> ANN[Read school announcements]
    ATT_STATUS -- No/Late --> CONTACT[Contact school]
    CONTACT --> ANN
    ANN --> ANN_ACTION{Action required?}
    ANN_ACTION -- Yes --> TAKE_ACTION[Take action: meeting, payment, etc.]
    ANN_ACTION -- No --> HW[Check homework assignments]
    TAKE_ACTION --> HW
    HW --> HW_STATUS{Pending homework?}
    HW_STATUS -- Yes --> HELP[Help child with homework]
    HW_STATUS -- No --> EVE[Evening]
    HELP --> EVE
    EVE --> NOTIF[Check AI notifications]
    NOTIF --> NOTIF_STATUS{New alerts?}
    NOTIF_STATUS -- Yes --> REVIEW_ALERT[Review and act on alerts]
    NOTIF_STATUS -- No --> DONE[End of day]

    style MORNING fill:#dbeafe,stroke:#2563eb
    style TODAY_ATT fill:#dcfce7,stroke:#16a34a
    style ANN fill:#fef3c7,stroke:#d97706
    style HW fill:#fef3c7,stroke:#d97706
    style NOTIF fill:#e0f2fe,stroke:#0284c7
    style DONE fill:#e0e7ff,stroke:#4f46d5
```

### Daily Timeline

| Time | Activity | Module | Route |
|------|----------|--------|-------|
| 07:00 | Login and check child's attendance status | Dashboard + Attendance | `/dashboard` → `/parent/attendance` |
| 07:15 | Read school announcements | Announcements | `/communications/announcements` |
| 08:00 | Check for new homework assignments | Homework | `/parent/homework` |
| 16:00 | Check for exam result publications | Exam Results | `/parent/exam-results` |
| 17:00 | Review AI notifications and alerts | AI Notifications | Topbar notification bell |
| 19:00 | Help child with pending homework | Homework | `/parent/homework` |
| 20:00 | End of day | — | — |

---

## End-of-Semester Flow

At the end of each semester, parents follow an extended workflow to review their child's comprehensive academic performance:

```mermaid
flowchart TD
    START[Semester End]
    START --> NOTIF[Receive notification: Report Cards Published]
    NOTIF --> RPT[Open Report Card module]
    RPT --> SELECT[Select child + semester]
    SELECT --> REVIEW[Review subject grades]
    REVIEW --> ATT[Review semester attendance summary]
    ATT --> NOTES[Read homeroom teacher notes]
    NOTES --> GRADES{Any remedial subjects?}
    GRADES -- Yes --> MEETING[Schedule meeting with teacher]
    GRADES -- No --> EXAM[Review exam results]
    EXAM --> FIN[Review outstanding invoices]
    FIN --> PAY{Outstanding fees?}
    PAY -- Yes --> SETTLE[Settle outstanding fees]
    PAY -- No --> DOWNLOAD[Download report card PDF]
    SETTLE --> DOWNLOAD
    DOWNLOAD --> DISCUSS[Discuss results with child]
    DISCUSS --> DONE[Semester review complete]

    style START fill:#dbeafe,stroke:#2563eb
    style RPT fill:#f3e8ff,stroke:#9333ea
    style EXAM fill:#fee2e2,stroke:#dc2626
    style FIN fill:#fef3c7,stroke:#d97706
    style DONE fill:#dcfce7,stroke:#16a34a
```

### Semester Timeline

| Phase | Activity | Module | Route |
|-------|----------|--------|-------|
| Notification | Receive report card published notification | AI Notifications | Topbar bell |
| Report card review | View child's semester report card | Report Cards | `/parent/report-cards` |
| Grade analysis | Review subject grades, GPA, predicates | Report Cards | `/parent/report-cards` |
| Attendance review | Review semester attendance summary | Report Cards / Attendance | `/parent/report-cards` → `/parent/attendance/monthly` |
| Teacher notes | Read homeroom teacher's qualitative notes | Report Cards | `/parent/report-cards` |
| Exam results | Review published exam results | Exam Results | `/parent/exam-results` |
| Finance | Review and settle outstanding invoices | Finance | `/parent/finance` |
| Download | Download report card and exam result PDFs | Report Cards / Exam Results | `/parent/report-cards` → `/parent/exam-results` |
| Discussion | Discuss academic performance with child | — | — |

---

## Database Schema Reference

### Parent-Related Tables (Production Database)

> **Note:** These tables exist in the production database (per the CSV export `docs/database/database-schema-2026-07-04.csv.csv`) but are **not documented in `docs/database/schema.md`**. Per `docs/PROJECT_RULES.md`, the production DB is the source of truth.

#### `parent_accounts`

| Column | Type | Description |
|--------|------|-------------|
| `id` | uuid (PK) | Primary key |
| `profile_id` | uuid (FK → `profiles.id`) | Links to the Supabase auth user profile |
| `full_name` | varchar | Parent's full name |
| `phone` | varchar | Parent's phone number |
| `email` | varchar | Parent's email address |
| `created_at` | timestamptz | Record creation timestamp |

#### `parent_student_links`

| Column | Type | Description |
|--------|------|-------------|
| `id` | uuid (PK) | Primary key |
| `parent_account_id` | uuid (FK → `parent_accounts.id`) | The parent account |
| `student_id` | uuid (FK → `students.id`) | The linked student (child) |
| `relationship` | varchar | Relationship type (Father, Mother, Guardian) |
| `is_primary_contact` | boolean | Whether this parent is the primary contact |
| `created_at` | timestamptz | Record creation timestamp |

#### `student_guardians`

| Column | Type | Description |
|--------|------|-------------|
| `id` | uuid (PK) | Primary key |
| `student_id` | uuid (FK → `students.id`) | The student |
| `guardian_type` | varchar | Type of guardian |
| `full_name` | varchar | Guardian's full name |
| `phone` | varchar | Guardian's phone number |
| `email` | varchar | Guardian's email address |
| `occupation` | varchar | Guardian's occupation |
| `is_primary_guardian` | boolean | Whether this is the primary guardian |
| `created_at` | timestamptz | Record creation timestamp |

#### `exam_publishes`

| Column | Type | Description |
|--------|------|-------------|
| `id` | uuid (PK) | Primary key |
| `allow_parent_view` | boolean | Flag controlling parent visibility of exam results |
| (other columns) | — | Exam publication metadata |

#### `admission_applicants` (parent fields)

| Column | Type | Description |
|--------|------|-------------|
| `parent_name` | varchar | Parent's name captured during admission |
| `parent_phone` | varchar | Parent's phone number |
| `parent_email` | varchar | Parent's email address |

#### `readiness_interviews` (parent field)

| Column | Type | Description |
|--------|------|-------------|
| `parent_interview_notes` | text | Notes from a parent interview during readiness assessment |

### Roles Table

The `roles` table is seeded with six roles, including `Parent`:

| Role | Description |
|------|-------------|
| System Admin | Full system access |
| Principal | School-wide management and reporting |
| Teacher | Subject teaching, assessment, scoring |
| Homeroom Teacher | Class-level management and attendance |
| **Parent** | **Read-only monitoring of linked children** |
| Student | (Future) Student self-service portal |

### Announcements Audience Values

The `announcements` table's `audience` column accepts:

| Value | Visible To |
|-------|-----------|
| `All` | All roles (Teachers, Students, Parents) |
| `Teachers` | Teachers and Homeroom Teachers only |
| `Students` | Students only |
| `Parents` | Parents only |

---

## Module Maturity Reference

| Module | Route | Data Source | Status |
|--------|-------|-------------|--------|
| Login | `/` | Supabase Auth | Operational (shared with all roles) |
| Parent Dashboard | — | Not implemented | Future |
| Attendance Monitoring | — | `attendance` table (real) | Future (parent-scoped view needed) |
| Announcements | `/communications/announcements` | `announcements` table (real) | Partially operational (audience targeting works on write; no read-side filtering) |
| Finance | `/finance` | Not implemented | Future (blocked by RoleGuard; no invoice tables) |
| Report Cards | `/academic/report-cards` | Simulated (mock data) | Placeholder (business rules list parent as future actor) |
| AI Notifications | — | Not implemented | Future |
| Homework | — | Not implemented | Future (no homework tables or routes) |
| Exam Results | — | `exam_publishes` table (real, unused) | Future (`allow_parent_view` flag exists but is not consumed) |
