# Testing

## Protected Route Testing

Currently, NextJS middleware (`src/middleware.ts`) protects all core application routes, redirecting unauthenticated users to the `/` login page. This prevents tools like Playwright from accessing the protected pages directly during automated testing without proper authentication.

**Limitation:**
Because the security architecture must remain intact, we cannot modify `middleware.ts` or `RoleGuard` solely to bypass security for test verification.

**How authenticated UI should be verified in the future:**
1. **Mock Auth Provider / Cookie Mocking:** Playwright tests should programmatically inject valid authentication cookies (e.g., `sb-access-token`, `sb-refresh-token`) representing a mock user with appropriate roles before navigating to the protected route.
2. **Dedicated Test Accounts:** Use a dedicated test account in the staging/test Supabase environment and have the Playwright script log in via the UI before proceeding to the protected route.
3. **API Fixtures:** Use Playwright's APIRequestContext to perform a backend login, retrieve the session token, and populate the browser context before the test runs.
