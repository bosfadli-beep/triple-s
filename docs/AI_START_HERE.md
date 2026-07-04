# Triple S AI Quick Start

Welcome to the Triple S project.

Before writing ANY code, always understand the project first.

---

# Step 1 - Read the Core Documentation

Read these documents in order:

1. PROJECT_RULES.md
2. ARCHITECTURE.md
3. ROADMAP.md

These documents define the project vision, architecture, development rules, and long-term roadmap.

---

# Step 2 - Read the Database Documentation

The Production Database is the ONLY source of truth.

Read:

1. docs/database/README.md
2. docs/database/database-schema-2026-07-04.csv

Never assume table names.

Never assume column names.

Never infer schema from SQL migrations.

Never use:

- supabase/migrations
- old SQL files

The production database documentation always overrides migrations.

---

# Step 3 - Read Module Documentation

Before working on any module, read its documentation.

Examples:

docs/modules/academic.md

docs/modules/myexam.md

docs/modules/finance.md

docs/modules/administration.md

docs/modules/student-affairs.md

---

# Step 4 - Read Business Rules

Every module has business rules.

Read the matching document before implementing any feature.

Examples:

docs/business-rules/academic.md

docs/business-rules/assessment.md

docs/business-rules/attendance.md

docs/business-rules/myexam.md

docs/business-rules/finance.md

docs/business-rules/ppdb.md

---

# Step 5 - Read Workflow Documentation

Understand how users use the system before implementing features.

Examples:

docs/workflows/parent-workflow.md

docs/workflows/myexam-workflow.md

---

# Implementation Rules

Before implementing:

- Understand the architecture.
- Understand the module.
- Understand the business rules.
- Understand the workflow.
- Verify the database schema.

Never implement based on assumptions.

---

# Database Rules

- Never create migrations unless explicitly requested.
- Never modify the production schema.
- Never invent tables.
- Never invent columns.
- Never rename database columns.

---

# Development Rules

- Reuse existing components whenever possible.
- Reuse shared services whenever possible.
- Keep business logic outside UI components.
- Avoid duplicated code.
- Follow the Triple S Design System.
- Follow the existing folder structure.

---

# Before Opening a Pull Request

Always run:

npm run lint

npm run build

Both commands must pass successfully before creating a Pull Request.

---

# When Unsure

Stop.

Perform an audit.

Read the documentation again.

Do NOT guess.

Documentation is always preferred over assumptions.
