# Authentication Architecture

This document describes the authentication architecture for Triple S (School Smart System). It outlines how identities are resolved, the flow of authentication, and the integration with the underlying authentication provider.

## Identity Resolution

Identity is the foundation of authentication in Triple S. Every user has a unique identity, categorized by their role:
- **Staff (Employees):** Identified uniquely by their NIK (Employee Number). NIK is permanent and never changes.
- **Students:** Identified uniquely by their NIS (Nomor Induk Siswa). NIS is permanent and never changes.
- **Parents:** Identified by either their Mobile Phone Number or Email Address.

Identity resolution is the process of mapping these business identifiers to a unified authentication system. Authentication confirms this identity before the `PermissionService` handles authorization.

## Login Flow

The login process strictly focuses on verifying identity. The flow is as follows:
1. **User Request:** The user attempts to log in via the client application (e.g., providing credentials).
2. **Authentication:** The credentials (Username and Password) are verified by the authentication provider.
3. **Session Creation:** Upon successful verification, a secure session is established (stored in cookies and managed via middleware).
4. **Identity Resolution:** The authenticated user's ID is resolved against internal tables (like `user_roles`) to determine their identity and initial profile.
5. **Permission Check & Routing:** The resolved identity is checked by the `PermissionService` (via `RoleGuard` or server-side actions) to determine access, routing the user to their appropriate dashboard.

## Supabase Authentication

Triple S currently uses **Supabase Authentication** as the underlying identity provider.
- All sessions are managed via `@supabase/ssr` with Next.js middleware handling route protection.
- Passwords are encrypted and never stored in plain text.
- To maintain compatibility with Supabase, business identifiers (like NIK and NIS) may be internally mapped to a system-generated email address format. The user interface abstracts this complexity so users are not required to know or remember this internal email address.

## NIK Login

For Staff and Employees (including Super Admins, Principals, Teachers, etc.):
- **Username:** NIK (Employee Number)
- **Mapping:** The NIK is mapped internally to a valid Supabase email address (e.g., `[NIK]@internal.sdpresiden.sch.id`).
- Staff members input their NIK and password directly on the login screen.

## NIS Login

For Students:
- **Username:** NIS
- **Mapping:** Similar to staff, the NIS is mapped internally to a valid Supabase email address (e.g., `[NIS]@student.sdpresiden.sch.id`).
- Students input their NIS and password directly on the login screen.

## Parent Login

For Parents:
- **Username:** Mobile Phone Number or Email Address.
- **Mapping:** Since parents can provide an email or phone number, Supabase's native email or phone authentication can be utilized directly, depending on which credential they registered with.
- A single parent account can be linked to multiple student profiles.

## Future SSO

Future enhancements include Single Sign-On (SSO) integration. The architecture is designed to support:
- Google Login
- Microsoft Login
- Government Identity Integration
These external providers will map seamlessly to the established identity resolution flow.

## Future MFA

To enhance security, the system anticipates the integration of Multi-Factor Authentication (MFA). Future implementations will support:
- SMS/Email OTP (One-Time Passwords)
- Magic Links
- Device Verification
- Biometric Authentication (e.g., Face Recognition, Fingerprint)

MFA will be integrated directly into the Supabase Authentication flow after the initial password verification step.
