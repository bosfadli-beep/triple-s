# Navigation Architecture

## Purpose
The Navigation Architecture defines how users access the various modules and features within Triple S. Navigation is domain-driven, adaptive, and fully dynamic based on role, permissions, and feature availability.

---

## 1. Core Requirements

### Single Source of Truth
The `NavigationService` (`src/lib/navigation/navigation-service.ts`) must be the single source of truth for all navigation elements in the system. No component should implement its own navigation routing logic independently.

### Dynamic Generation
UI components like the Sidebar, Topbar, Quick Actions, and Dashboard widgets must NEVER hardcode links to modules or features. They must dynamically consume `NavigationService` to generate menus and cards.

### Visibility Rules
Navigation visibility is strictly determined by:
1. **FeatureService**: Checks if a module is globally enabled or disabled.
2. **PermissionService**: Checks if the authenticated user has the necessary roles or actions to view the module.

Only nodes that pass both evaluations are provided to the UI.

---

## 2. Device Navigation Strategies

Triple S uses a responsive design system to ensure usability across devices. Navigation adapts to the screen size.

### Desktop Navigation
- **Primary Method**: Persistent left Sidebar.
- **Secondary Methods**:
  - Global Search (Command Palette) accessible via keyboard shortcut.
  - Dashboard Quick Action cards for common tasks.
  - Top Breadcrumbs for deep-linked hierarchical context.

### Tablet Navigation
- **Primary Method**: Collapsible left Sidebar (can be toggled into a slim icon-only mode or fully hidden).
- **Secondary Methods**:
  - Dashboard cards become the primary touch targets for high-level module access.
  - Quick Actions remain prominent.

### Mobile Navigation
- **Primary Method**: Bottom Navigation Bar for core domains (Dashboard, Notifications, Profile) and a Hamburger Menu for accessing the full domain list.
- **Secondary Methods**:
  - The Sidebar is replaced entirely by a full-screen or slide-out overlay menu.
  - Touch-friendly Dashboard widgets stack vertically.

---

## 3. Role-Specific Navigation

Navigation structure is based on Business Domains. Below is the conceptual mapping of domains available to different roles.

### Super Admin Navigation
The Super Admin role (`SUPER_ADMIN`) bypasses all permission restrictions and sees all active modules.
- Dashboard
- Academic (Calendar, Classes, Subjects, Levels)
- Students (Demographics, History)
- Teachers (Profiles, Assignments)
- Finance (Invoices, Payments, Billing)
- Reports (System-wide analytics)
- MyExam (Question Bank, Packages, Execution)
- AI Center
- Administration (Documents, Assets)
- Student Affairs (Discipline, Extracurricular)
- Settings (Permissions, Feature Toggles, Logs)
- Parent Portal (Read-only view of what parents see)

### Teacher Navigation
Teachers (`TEACHER`, `HOMEROOM_TEACHER`) access modules related to instruction and student evaluation.
- Dashboard
- Academic (Active Year, Assigned Classes)
- Students (Only enrolled in their assigned classes)
- Attendance (For assigned classes)
- Assessment & Gradebook
- Report Cards (For homeroom classes)
- MyExam (Create and manage exams for their subjects)

### Parent Navigation
Parents (`PARENT`) have a read-only view focused on their linked children.
- Dashboard (Overview of children)
- Student Profile (Demographics)
- Attendance (Child's records)
- Academic Progress (Published grades and report cards)
- MyExam (Published exam results)
- Finance (Billing statements, invoices)
- Communications (School announcements)

### Student Navigation
Students (`STUDENT`) have access focused on their own learning and activities.
- Dashboard
- Schedule (Class timetable)
- MyExam (Take active exams, view past results)
- Academic (Own grades, attendance)
- Student Affairs (Own achievements, extracurriculars)

### Administration Navigation
Administration Staff (`ADMINISTRATION`) manages school operations.
- Dashboard
- Students (Documents, Status, Transfers)
- Teachers (Employment files, Contracts)
- Letters (Certificate Generation, Print Center)
- Archives & Inventory (Assets, Furniture)

### Student Affairs Navigation
Student Affairs Staff (`STUDENT_AFFAIRS`) handles non-academic student life.
- Dashboard
- Students (Full demographic view)
- Discipline & Violations
- Counseling
- Achievements & Extracurriculars
- Reports (Behavioral analytics)
