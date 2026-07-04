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
