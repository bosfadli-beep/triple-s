# Authentication Business Rules

## Purpose

Authentication controls how users securely access Triple S.

Authentication verifies identity before authorization begins.

---

# Authentication Flow

User

↓

Login

↓

Authentication

↓

Identity Resolution

↓

Permission Check

↓

Dashboard

---

# Login Methods

Triple S supports three login identities.

| User | Login Username |
|------|----------------|
| Staff | NIK |
| Student | NIS |
| Parent | Phone Number or Email |

The login screen always displays:

Username

Password

The interface should never require users to understand internal authentication providers.

---

# Authentication Provider

Triple S currently uses Supabase Authentication.

Email may be stored internally for provider compatibility.

Users should not be required to know or remember their technical email address.

---

# Password Rules

Passwords must follow security policies.

Passwords are encrypted.

Passwords are never stored in plain text.

---

# Session Management

Successful login creates a session.

Expired sessions require re-authentication.

Logout immediately invalidates the current session.

---

# Authorization

Authentication only confirms identity.

Authorization is handled separately by PermissionService.

---

# Super Admin

Super Admin is authenticated like every other staff member.

Super Admin does not bypass authentication.

Super Admin receives unrestricted authorization through PermissionService.

---

# Failed Login

Multiple failed attempts should be logged.

Future versions may implement:

- CAPTCHA
- Temporary Lock
- Device Verification

---

# Audit

Every authentication event should be recorded.

Examples:

Login

Logout

Password Change

Password Reset

Failed Login

---

# Future Enhancements

Google Login

Microsoft Login

Single Sign-On

Multi-Factor Authentication

Magic Link

Biometric Authentication
