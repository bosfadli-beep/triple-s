1. **Understand requirements**: Implement Finance - Billing Management for the missing parts. Features requested: Billing Types, Billing Items, Academic Year Billing, Student Billing Assignment, and Billing Status. DO NOT implement payment recording.
2. **Audit Report**:
    - The module `/finance` currently displays a "Finance Module Coming Soon" empty state.
    - There is no implementation of Billing Management in the application so far.
    - The database schema defines `billing_types`, `billings`, and `student_billings`.
3. **Implementation Plan**:
    - `src/lib/finance/types.ts`: Define the interfaces `BillingType`, `Billing`, `StudentBilling`. (Already done).
    - `src/lib/finance/finance-service.ts`: Since the db schema is strictly locked and local Supabase refuses connections (per Memory: ECONNREFUSED), use a mock class (`MockFinanceService` or similar) to manage data in memory. (Already done).
    - `src/app/finance/page.tsx`: Update to display the sub-modules or redirect to `/finance/billing`. Let's actually implement tabs on this page or make sub-pages. I will make a unified Billing dashboard at `/finance` with Tabs for "Billing Types", "Billings", and "Student Billings".
    - `src/components/finance/billing-types-tab.tsx`: Implement the list of billing types.
    - `src/components/finance/billings-tab.tsx`: Implement the list of billings.
    - `src/components/finance/student-billings-tab.tsx`: Implement the list of student billings (which includes their assignment status).
4. **Pre-commit**:
    - Run lint (`npm run lint`).
    - Run build (`npm run build`).
5. **Submit**:
    - Create PR on branch `feature/finance-billing`.
