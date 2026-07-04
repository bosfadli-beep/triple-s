# Permission Management Business Rules

## Purpose

Permission Management defines how actions are granted inside Triple S.

Permissions are independent from roles.

Roles simply group permissions.

---

# Core Concepts

Role

↓

Permission

↓

Action

↓

Resource

Example:

Teacher

↓

students.view

↓

View

↓

Student

---

# Permission Naming

Permissions follow this format:

resource.action

Examples:

students.view

students.create

students.update

students.delete

attendance.view

attendance.take

assessment.publish

finance.payment.create

reports.export

myexam.package.create

ai.generate

settings.update

---

# Actions

Standard actions include:

- View
- Create
- Update
- Delete
- Approve
- Publish
- Export
- Import
- Generate AI

Modules may define additional actions.

---

# Permission Evaluation

PermissionService evaluates permissions.

UI components should never evaluate permissions directly.

---

# Feature Visibility

A visible feature requires:

Permission

AND

Feature Enabled

---

# Navigation

NavigationService only displays features that pass permission evaluation.

---

# Reports

Reports must respect the same permissions as their originating module.

Example:

A teacher without Finance permissions cannot access Finance Reports.

---

# Future Enhancements

Permission Templates

Permission Groups

Inherited Permissions

Temporary Permissions

Permission Expiration
