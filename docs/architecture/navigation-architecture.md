# Navigation Architecture Proposal

## 1. Core Principles
1. **Domain-Driven Navigation**: Navigation groups must reflect actual school business domains, not development epics or implementation history.
2. **Role-Based Access**: Sidebar items are dynamically filtered based on the user's role (Super Admin, Principal, Teacher, Parent, etc.).
3. **Single Source of Truth**: The `NavigationService` (`src/lib/navigation/`) must be the sole driver of the sidebar UI, replacing the hardcoded `app-sidebar.tsx`.

## 2. Business Domains vs. Modules vs. Features
- **Domain**: A broad area of school operations (e.g., "Student Affairs", "Learning & Assessment"). Forms the top-level Sidebar sections.
- **Module**: A distinct functional area within a domain (e.g., "Attendance", "MyExam"). Forms the clickable Sidebar links.
- **Feature**: Specific capabilities within a module (e.g., "Auto Scoring", "Daily Summary"). Forms the page tabs or actions within the module.

## 3. Proposed Sidebar Hierarchy

### Main
- **Dashboard** (`/dashboard`) - *All Roles (Widgets vary by role)*

### Academic & Curriculum
*Target Roles: Super Admin, Principal, Curriculum, Teachers*
- **Academic Setup** (`/academic/setup`) - Levels, Subjects, Classrooms
- **Teachers** (`/academic/teachers`) - Teacher directory and assignments

### Student Affairs
*Target Roles: Super Admin, Principal, Student Affairs, Homeroom Teachers*
- **Students** (`/students`) - Directory, Promotion, Transfer
- **Attendance** (`/attendance`) - Daily and Monthly tracking

### Learning & Assessment
*Target Roles: Super Admin, Principal, Curriculum, Teachers*
- **MyExam** (`/myexam`) - Question Bank, Exams, Sessions
- **Gradebook** (`/gradebook`) - Subject-level score aggregation
- **Report Cards** (`/report-cards`) - Semester reports generation

### Finance
*Target Roles: Super Admin, Principal, Finance*
- **Billing & Payments** (`/finance`) - Invoices, Payment Categories, Transactions
- **Finance Reports** (`/finance/reports`) - Financial summaries

### Administration
*Target Roles: Super Admin, Principal, Administration*
- **PPDB (Admissions)** (`/ppdb`) - Registration, Selection
- **Communications** (`/communications`) - Announcements, Messages
- **General Reports** (`/reports`) - Cross-module exports

### Tools & Portals
*Target Roles: Varying by Portal*
- **AI Center** (`/ai-center`) - *Staff & Teachers*
- **Parent Portal** (`/parent`) - *Parents only*
- **Student Portal** (`/student`) - *Students only (Future)*

### System
*Target Roles: Super Admin*
- **Settings** (`/settings`) - Global configuration

## 4. Role-Based Navigation Mapping

| Role | Visible Domains |
|------|-----------------|
| **Super Admin** | All Domains |
| **Principal** | Dashboard, Academic, Student Affairs, Learning, Finance (View), Admin |
| **Curriculum** | Dashboard, Academic, Learning |
| **Student Affairs** | Dashboard, Student Affairs, Admin (Comm) |
| **Administration** | Dashboard, Admin (PPDB, Comm), Student Affairs (View) |
| **Finance** | Dashboard, Finance |
| **Teacher** | Dashboard, Academic (View), Learning, AI Center |
| **Homeroom Teacher**| Dashboard, Student Affairs (Attendance), Learning (Report Cards) |
| **Parent** | Dashboard, Parent Portal |
| **Student** | Dashboard, Student Portal |

## 5. Dashboard Hierarchy
The Dashboard will utilize a widget-based architecture driven by `NavigationService.getDashboardCards()`.
- **Top Metrics**: Dynamic KPI cards (e.g., "Active Students", "Unpaid Invoices") filtered by role.
- **Quick Actions**: Context-aware action buttons (e.g., "Create Exam", "Mark Attendance") from `QUICK_ACTIONS_REGISTRY`.
- **Activity Feed**: Recent domain-specific events (e.g., "New Announcement", "Exam Published").

## 6. Migration to NavigationService
**Analysis:** `NavigationService` in `src/lib/navigation/` currently contains a robust programmatic foundation that supports Role Checks, Feature Toggle Checks, and Permission Checks (`isNodeAccessible`).
**Recommendation:** `NavigationService` MUST become the single source of truth for the sidebar. `app-sidebar.tsx` should be refactored to consume `SIDEBAR_REGISTRY` recursively instead of using hardcoded JSX structures. This ensures that feature toggles and permission matrices automatically propagate to the UI without requiring UI code changes, allowing seamless scalability for new modules.
