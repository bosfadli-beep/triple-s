# Triple S Project Rules

## Source of Truth

The production database schema is the single source of truth.

The database dictionary located in:

docs/database/

must always be used before implementing any database-related feature.

## Database Rules

- Do NOT create migrations unless explicitly requested.
- Do NOT invent table names.
- Do NOT invent column names.
- Do NOT rename columns.
- Do NOT modify the production schema.

## Development Rules

- Reuse existing components whenever possible.
- Follow the Triple S Design System.
- Keep business logic separate from UI.
- Use shared services and reusable hooks.

## AI Rules

Before implementing any feature:

1. Read the database documentation.
2. Read the business rules.
3. Never assume the schema.

## Mandatory Read Order

Before implementing any feature, every AI assistant MUST follow this exact order:

1. Read PROJECT_RULES.md
2. Read docs/database/README.md
3. Read docs/database/database-schema-2026-07-04.csv
4. Read relevant Business Rules
5. Read the existing implementation
6. Only then modify code.

Never skip this sequence.

## Forbidden Sources

The following files MUST NOT be used to infer the current database schema:

- supabase/migrations/*
- historical SQL files
- previous pull requests
- application code
- comments inside source files

These files may be outdated.

The production database documentation always overrides them.

## Conflict Resolution

If two sources disagree:

Production Database Documentation
        >
Business Rules
        >
Existing Code
        >
Historical Migration Files

Always follow the highest-priority source.

Never attempt to reconcile conflicts by inventing new columns or changing the database.

## Sprint Discipline

Every sprint must remain within its defined scope.

Do not refactor unrelated modules.

Do not improve unrelated code.

Do not modify shared infrastructure unless explicitly required.

Finish the requested sprint first.

Refactoring belongs to a dedicated refactoring sprint.
