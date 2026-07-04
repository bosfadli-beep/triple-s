# Triple S Documentation Index

This document is the master registry of every documentation file used in Triple S.

Its purpose is to:

- Prevent duplicate documentation.
- Identify missing documentation.
- Help AI assistants understand the documentation architecture.
- Track documentation completeness.

Documentation is considered part of the software architecture.

---

# Documentation Status

Status Legend

✅ Existing

🟡 Planned

❌ Missing

---

# Core Documentation

| Document | Status | Description |
|----------|--------|-------------|
| AI_START_HERE.md | ✅ | AI entry point |
| PROJECT_RULES.md | ✅ | Global project rules |
| ARCHITECTURE.md | ✅ | System architecture |
| ROADMAP.md | ✅ | Product roadmap |
| DECISIONS.md | ✅ | Architecture decisions |
| README.md | ✅ | Documentation overview |

---

# Database

| Document | Status |
|----------|--------|
| README.md | ✅ |
| database-schema.csv | ✅ |
| ERD.md | ✅ |
| naming-convention.md | ✅ |
| database-lifecycle.md | ✅ |

---

# Business Rules

## Core Platform

| Document | Status |
|----------|--------|
| identity.md | ✅ |
| authentication.md | ✅ |
| authorization.md | ✅ |
| permissions.md | ✅ |
| navigation.md | ✅ |

---

## Academic

| Document | Status |
|----------|--------|
| academic.md | ✅ |
| attendance.md | ✅ |
| assessment.md | ✅ |
| report-card.md | ✅ |
| myexam.md | ✅ |

---

## Administration

| Document | Status |
|----------|--------|
| administration.md | ✅ |
| finance.md | ✅ |
| communication.md | ✅ |
| settings.md | ✅ |
| student-affairs.md | ✅ |
| ppdb.md | ✅ |
| parent-portal.md | ✅ |
| ai-center.md | ✅ |

---

## Cross Cutting

| Document | Status |
|----------|--------|
| dashboard.md | ✅ |
| reports.md | ✅ |
| audit.md | ✅ |
| notification.md | ✅ |
| feature-toggle.md | ✅ |
| search.md | ✅ |
| file-storage.md | ✅ |
| ai-provider.md | ✅ |

---

# Module Documentation

| Module | Status |
|---------|--------|
| Dashboard | ✅ |
| Academic | ✅ |
| Students | ✅ |
| Teachers | ✅ |
| Subjects | ✅ |
| Classrooms | ✅ |
| Attendance | ✅ |
| Assessment | ✅ |
| Gradebook | ✅ |
| Report Cards | ✅ |
| MyExam | ✅ |
| Finance | ✅ |
| Reports | ✅ |
| Communication | ✅ |
| Parent Portal | ✅ |
| PPDB | ✅ |
| Administration | ✅ |
| Student Affairs | ✅ |
| Settings | ✅ |
| AI Center | ✅ |

---

# Workflows

| Workflow | Status |
|-----------|--------|
| Parent | ✅ |
| MyExam | ✅ |
| AI | ✅ |
| Teacher | ✅ |
| Student | ✅ |
| Attendance | ✅ |
| Assessment | ✅ |
| Finance | ✅ |
| Administration | ✅ |
| Student Affairs | ✅ |
| Communication | ✅ |
| PPDB | ✅ |
| Report Card | ✅ |
| Super Admin | ✅ |

---

# Architecture

| Document | Status |
|----------|--------|
| navigation-architecture.md | ✅ |
| permission-architecture.md | ✅ |
| authentication-flow.md | ✅ |
| authorization-flow.md | ✅ |
| service-layer.md | ✅ |
| folder-structure.md | ✅ |
| dashboard-architecture.md | ✅ |
| module-loading.md | ✅ |
| deployment.md | ✅ |
| security.md | ✅ |
| logging.md | ✅ |
| feature-toggle.md | ✅ |

---

# UI Documentation

| Document | Status |
|----------|--------|
| design-system.md | ✅ |
| sidebar.md | ✅ |
| dashboard.md | ✅ |
| forms.md | ✅ |
| tables.md | ✅ |
| dialogs.md | ✅ |
| typography.md | ✅ |
| colors.md | ✅ |
| responsive.md | ✅ |

---

# Development

| Document | Status |
|----------|--------|
| coding-standards.md | ✅ |
| folder-convention.md | ✅ |
| reusable-components.md | ✅ |
| reusable-services.md | ✅ |
| pull-request.md | ✅ |
| testing.md | ✅ |
| deployment.md | ✅ |

---

# API

| Document | Status |
|----------|--------|
| academic.md | ✅ |
| finance.md | ✅ |
| attendance.md | ✅ |
| assessment.md | ✅ |
| myexam.md | ✅ |
| communication.md | ✅ |
| parent.md | ✅ |
| settings.md | ✅ |

---

# AI

| Document | Status |
|----------|--------|
| prompt-guidelines.md | ✅ |
| coding-guidelines.md | ✅ |
| review-guidelines.md | ✅ |
| audit-checklist.md | ✅ |
| release-checklist.md | ✅ |

---

# Checklists

| Checklist | Status |
|-----------|--------|
| New Module | ✅ |
| New Page | ✅ |
| New Service | ✅ |
| New Workflow | ✅ |
| Before Pull Request | ✅ |
| Before Release | ✅ |

---

# Documentation Rules

Every documentation file should include:

- Purpose
- Scope
- Primary Users
- Dependencies
- Business Rules
- Related Documents
- Future Enhancements

Documentation should never duplicate information.

Cross-reference related documentation whenever possible.

---

# Source of Truth Priority

1. Production Database
2. Business Rules
3. Architecture
4. Module Documentation
5. Workflow Documentation
6. UI Documentation
7. Source Code

Implementation must always follow documentation.

---

# Long-Term Goal

The documentation should be complete enough that:

- a new developer,
- an AI coding assistant,
- or a technical reviewer

can understand Triple S without reading the implementation.
