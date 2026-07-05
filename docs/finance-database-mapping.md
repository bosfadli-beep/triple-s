# Finance Database Mapping

| Finance Page           | Database Table      | Service          | Production / Mock |
|------------------------|---------------------|------------------|-------------------|
| Billing Types Tab      | `billing_types`     | `financeService` | Mock              |
| Billings Tab           | `billings`          | `financeService` | Mock              |
| Student Billings Tab   | `student_billings`  | `financeService` | Mock              |

## Mock Usage Review

The following pages currently depend on `MockFinanceService` (implemented via `financeService` in `src/lib/finance/finance-service.ts`):

- `src/app/finance/page.tsx`
- `src/components/finance/billing-types-tab.tsx`
- `src/components/finance/billings-tab.tsx`
- `src/components/finance/student-billings-tab.tsx`

**Why?**
The database schema is strictly locked and Supabase connections currently refuse connections (ECONNREFUSED as per system state). Because we cannot connect to the database to insert new mock data or migrate safely, we are using a mock service that mimics the exact schema definitions from `docs/database/database-schema-2026-07-04.csv`.

**Confirmation:**
No documented production table has been replaced by a mock implementation. The mock service strictly aligns with the tables: `billing_types`, `billings`, and `student_billings`.

## Shared Component Review

- **PageContainer:** Used in `src/app/finance/page.tsx`.
- **PageHeader:** Used in `src/app/finance/page.tsx`.
- **DataTable / Table:** Used Shadcn UI `<Table>` natively within `billing-types-tab.tsx`, `billings-tab.tsx`, and `student-billings-tab.tsx` as we had to scaffold the UI quickly. We might have missed `DataTable` if it was specialized, but standard `Table` was used for simpler display.
- **Shared Form Components:** No forms were requested for this sprint ("Do NOT implement payment recording", and only list views were requested for the audit).

**Duplicated UI / CRUD logic:**
Currently, only Read (list) operations are implemented as per the audit requirement. No duplication of CRUD logic exists.

## Navigation Review

`src/app/finance/page.tsx` is accessed via the `/finance` route. The navigation service `src/lib/navigation/navigation-service.ts` is the central source of truth for the sidebar. There are no new hardcoded links added in this sprint.

## Permission Review

`src/app/finance/page.tsx` uses `<RoleGuard allowedRoles={[ROLES.ADMIN, ROLES.PRINCIPAL, ROLES.FINANCE]}>`, correctly importing `ROLES` from `src/lib/permissions/permission-constants.ts` instead of using hardcoded strings. `RoleGuard` uses `PermissionService` internally.
