# Triple S Documentation

Welcome to the official documentation for **Triple S (Smart School System)**.

This documentation is the primary reference for developers, AI assistants, and contributors.

Before writing code, every contributor must understand the documentation structure.

---

# Documentation Philosophy

Triple S follows a **Documentation First Development** approach.

Every feature should be documented before implementation.

Documentation is considered part of the software architecture.

---

# Documentation Structure

```
docs/

AI_START_HERE.md
PROJECT_RULES.md
ARCHITECTURE.md
ROADMAP.md
DECISIONS.md
README.md

database/
modules/
business-rules/
workflows/
architecture/
ui/
development/
api/
ai/
checklists/
```

---

# Documentation Overview

## AI_START_HERE.md

Starting point for every AI assistant.

Contains the required reading order before implementing any feature.

---

## PROJECT_RULES.md

Defines project-wide development rules.

Examples:

- Source of Truth
- Database rules
- Coding rules
- Reusable components
- AI guidelines

---

## ARCHITECTURE.md

Describes the overall architecture of Triple S.

Includes:

- System architecture
- Business domains
- Module hierarchy
- Shared services
- Design principles

---

## ROADMAP.md

Long-term development roadmap.

Defines:

- Epics
- Future modules
- Planned improvements
- Development priorities

---

## DECISIONS.md

Records important architectural decisions.

Every major technical decision should be documented here.

---

# Folder Documentation

---

## database/

Database documentation.

Contains:

- Production Schema
- Database Rules
- Naming Conventions
- ERD (future)

The production database schema is the only source of truth.

Never infer schema from migrations.

---

## modules/

Documents every module.

Each module describes:

- Purpose
- Features
- Pages
- Navigation
- Dependencies
- Future plans

Examples:

- Academic
- Finance
- MyExam
- PPDB
- AI Center

---

## business-rules/

Defines business logic.

Business rules explain **what the system should do**, not how it is implemented.

Examples:

- Academic
- Attendance
- Finance
- Identity
- Authentication
- Authorization
- Permissions
- Navigation

---

## workflows/

End-to-end user journeys.

Workflows explain how users interact with Triple S.

Examples:

- Parent Workflow
- Teacher Workflow
- Finance Workflow
- MyExam Workflow

---

## architecture/

Technical architecture documentation.

Examples:

- Navigation Architecture
- Permission Architecture
- Authentication Flow
- Service Layer
- Folder Structure

---

## ui/

User Interface documentation.

Contains:

- Design System
- Colors
- Typography
- Sidebar
- Dashboard
- Tables
- Forms

---

## development/

Developer documentation.

Contains:

- Coding Standards
- Folder Convention
- Testing
- Pull Request Guide
- Deployment

---

## api/

API documentation.

Describes:

- Service interfaces
- API contracts
- Endpoint behavior

---

## ai/

Artificial Intelligence documentation.

Contains:

- Prompt Guidelines
- AI Coding Standards
- AI Review Checklist
- AI Audit Guide

---

## checklists/

Reusable project checklists.

Examples:

- New Module Checklist
- Pull Request Checklist
- Release Checklist

---

# Documentation Principles

Documentation should be:

- Accurate
- Up-to-date
- Reusable
- Cross-referenced
- Easy to understand

Documentation should never duplicate information unnecessarily.

---

# Source of Truth

Priority order:

1. Production Database
2. Business Rules
3. Architecture
4. Modules
5. Workflows
6. Implementation

Implementation must follow documentation.

Documentation always overrides assumptions.

---

# Documentation Lifecycle

Business Idea

↓

Business Rules

↓

Architecture

↓

Module Documentation

↓

Workflow

↓

Implementation

↓

Testing

↓

Release

---

# Documentation Standards

Every document should include:

- Purpose
- Scope
- Primary Users
- Dependencies
- Business Rules
- Related Documents
- Future Enhancements

---

# AI Contributor Guide

Before writing code:

Read:

- AI_START_HERE.md
- PROJECT_RULES.md
- ARCHITECTURE.md
- ROADMAP.md

Then read the relevant:

- Module
- Business Rules
- Workflow
- Database documentation

Only after understanding the documentation may implementation begin.

---

# Future Documentation

The following documentation is planned:

Architecture

- Navigation Architecture
- Permission Architecture
- Authentication Flow
- Service Layer
- Deployment

Business Rules

- Identity
- Authentication
- Authorization
- Feature Toggle
- Notifications
- Audit
- Search

Modules

- Administration
- Student Affairs
- AI Center
- Communication

Workflows

- Teacher
- Student
- Finance
- Administration
- AI

Development

- Coding Standards
- Testing
- Deployment

UI

- Design System
- Dashboard
- Sidebar
- Responsive Design

---

# Goal

The goal of this documentation is to make Triple S understandable without reading the source code.

A new developer or AI assistant should be able to understand the architecture, business rules, workflows, and implementation strategy before writing a single line of code.
