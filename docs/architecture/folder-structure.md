# Folder Structure

## Purpose

This document defines the official source code organization for Triple S.

Every developer and AI assistant must follow this structure to ensure consistency, maintainability, and scalability.

This document is the single source of truth for repository organization.

---

## Scope

This document applies to the entire `src/` directory.

---

## Primary Users

- Developers
- AI Coding Assistants
- Technical Reviewers

---

## Dependencies

- PROJECT_RULES.md
- ARCHITECTURE.md
- DOCUMENTATION_INDEX.md
- docs/database/database-schema-2026-07-04.csv

---

# Repository Structure

```
src/

app/
components/
hooks/
lib/
styles/
types/
utils/
middleware.ts
```

---

# app/

The `app` directory is responsible only for routing and page composition.

Allowed:

- page.tsx
- layout.tsx
- loading.tsx
- error.tsx

Responsibilities:

- Next.js routing
- Page composition
- Layout composition

Must NOT contain:

- Business Logic
- Database Queries
- Validation Rules
- Complex Data Processing

Example:

```
app/

finance/

payments/

receive/

page.tsx
```

---

# components/

Contains reusable React components.

```
components/

ui/
shared/
layout/
auth/
```

Rules:

- UI only
- No direct database access
- No business rules

---

# hooks/

Contains reusable React hooks.

Examples:

- usePagination
- useCurrentAcademicYear
- usePermission
- useSettings

Hooks should coordinate UI state, not business logic.

---

# lib/

Contains all business logic.

Every business domain should have its own namespace.

Example:

```
lib/

academic/
finance/
attendance/
assessment/
myexam/
communication/
reports/
settings/
permissions/
navigation/
```

Each domain should follow the same structure.

Example:

```
finance/

services/
types/
validators/
constants/
utils/
```

Future:

```
repositories/
mappers/
```

---

# styles/

Contains global styling.

Examples:

- globals.css
- variables.css

---

# types/

Contains shared types used across multiple domains.

Examples:

- Pagination
- ApiResponse
- UserProfile
- SelectOption

Domain-specific types belong inside the corresponding domain.

---

# utils/

Contains generic helper functions.

Examples:

- formatCurrency
- formatDate
- parseError
- downloadFile

Utilities should not depend on a specific business domain.

---

# Domain Structure

Every domain should use the same internal structure.

Example:

```
lib/

finance/

services/
types/
validators/
constants/
utils/
```

Example:

```
lib/

myexam/

services/
types/
validators/
constants/
utils/
```

This consistency is required for all future modules.

---

# Shared Components

Shared reusable components belong in:

```
components/shared/
```

Never duplicate components between domains.

---

# UI Components

Generic UI primitives belong in:

```
components/ui/
```

Examples:

- Button
- Card
- Dialog
- Table
- Tabs

---

# Business Logic

Business logic belongs only inside Services.

Never inside:

- page.tsx
- React Components
- Layouts

---

# Validation

Validation logic belongs inside:

```
validators/
```

Validation should never be duplicated across pages.

---

# Constants

Domain-specific constants belong inside:

```
constants/
```

Examples:

- Status
- Enum
- Labels

---

# Data Access

UI must never access Supabase directly.

Required flow:

```
Page

↓

Service

↓

Supabase

↓

Database
```

Future architecture:

```
Page

↓

Service

↓

Repository

↓

Supabase

↓

Database
```

---

# Naming Conventions

Folders:

- lowercase
- kebab-case

Examples:

```
student-affairs

parent-portal
```

Files:

```
finance-service.ts

payment-form.tsx

finance-types.ts

finance-validator.ts

finance-constants.ts
```

---

# Import Rules

Use absolute imports whenever possible.

Example:

```
@/components/ui/button

@/lib/finance/services/finance-service
```

Avoid deep relative imports.

---

# Architectural Rules

Do:

- Separate UI from business logic.
- Reuse shared components.
- Reuse services.
- Keep domain boundaries clear.

Do NOT:

- Query Supabase directly from pages.
- Duplicate services.
- Duplicate validators.
- Implement business rules inside UI components.

---

# Related Documents

- PROJECT_RULES.md
- ARCHITECTURE.md
- DOCUMENTATION_INDEX.md
- service-layer.md
- data-access.md

---

# Future Enhancements

- Repository Pattern
- Domain Events
- CQRS
- Background Jobs
- Dependency Injection
