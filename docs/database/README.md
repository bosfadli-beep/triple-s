# Triple S Database Documentation

## Database Source of Truth

The production database schema stored in this directory is the **ONLY** source of truth for all database-related development.

Every developer and every AI assistant **MUST** read this documentation before modifying any database-related code.

## Rules

1. Use ONLY the production schema documentation in this folder.
2. Never assume column names.
3. Never invent new columns.
4. Never infer schema from application code.
5. Never infer schema from old migration files.
6. Never create database migrations unless explicitly requested.
7. If the production schema conflicts with any migration file, **the production schema always wins**.
8. If any uncertainty exists, stop and ask for clarification instead of guessing.

## Outdated Sources

The following are **NOT** authoritative sources for schema decisions:

- `supabase/migrations/*`
- old SQL scripts
- application code
- historical pull requests

These files may exist for historical reasons and may not match the current production database.

## Official References

Use these files only:

- `database-schema-2026-07-04.csv`
- `schema.md`
- `CURRENT_SCHEMA.md` (when available)

Only after reading these files should any CRUD, query, or model changes be made.
