# Authentication

## Purpose

Authentication is responsible for verifying user identity before granting access to Triple S.

Authentication only answers one question:

"Who is logging in?"

It does not determine permissions.

Permissions are handled by the Permission Service.

---

# Scope

This module manages:

- Login
- Logout
- Session Management
- Password Management
- Account Lock
- First Login
- Password Reset
- Remember Me
- Device Session
- Login Audit

This module does NOT manage:

- Roles
- Permissions
- Navigation
- Feature Visibility

---

# Primary Users

- Super Admin
- Employee
- Teacher
- Student
- Parent

---

# Authentication Flow

User

↓

Enter Credentials

↓

Validate Account

↓

Validate Password

↓

Create Session

↓

Load Roles

↓

Load Permissions

↓

Redirect Dashboard

---

# Login Methods

## Employee

Identifier

NIK

Password

---

## Student

Identifier

NIS

Password

---

## Parent

Identifier

Email

or

Phone Number

Password

---

## Super Admin

Identifier

Username

Password

---

# Future Authentication

Supported in future versions

- Google Login
- Microsoft Login
- OTP Login
- QR Login
- Single Sign-On (SSO)
- Multi-Factor Authentication

---

# Session

Each successful login creates one session.

Session stores

- User
- Device
- Browser
- IP Address
- Login Time
- Last Activity
- Expiration

---

# Session Timeout

Default

30 minutes inactive

Configurable

15

30

60

120

Never

---

# Remember Me

If enabled

Session duration

30 Days

Configurable

---

# Concurrent Login

Supported Modes

Single Session

Only one device allowed

---

Multiple Sessions

Unlimited devices

---

Limited Sessions

Maximum configurable

Example

3 devices

---

# Logout

Supported

Logout

Logout All Devices

Force Logout

Session Expired

---

# Password Policy

Minimum Length

8 Characters

Must Contain

Uppercase

Lowercase

Number

Recommended

Special Character

---

# Password Expiration

Configurable

Examples

Never

90 Days

180 Days

365 Days

---

# Password History

Prevent reuse

Configurable

Example

Cannot reuse last

5 passwords

---

# First Login

System generates

Temporary Password

↓

User Login

↓

Must Change Password

↓

Activate Account

---

# Reset Password

Supported Methods

Email

Phone OTP

Administrator Reset

Temporary Password

---

# Failed Login

Track

Failed Attempts

Default

5 Attempts

↓

Lock Account

15 Minutes

Configurable

---

# Locked Account

Can be unlocked by

- Administrator
- Automatic Timeout

---

# Account Status

Supported

Pending

Active

Inactive

Locked

Archived

Disabled

---

# Login Audit

Record

- User
- Timestamp
- Device
- Browser
- IP Address
- Login Result
- Failure Reason

---

# Security

Supported

HTTPS Only

Secure Cookies

HttpOnly Cookies

CSRF Protection

Session Rotation

Rate Limiting

---

# Device Management

Every login stores

- Device Name
- Browser
- Operating System
- IP Address
- Country (Future)

Users can

View Devices

Logout Specific Device

Logout All Devices

---

# Business Rules

## BR-001

Authentication only verifies identity.

---

## BR-002

Authorization is handled by Permission Service.

---

## BR-003

Every account must be linked to one Identity.

---

## BR-004

Inactive accounts cannot login.

---

## BR-005

Locked accounts cannot login.

---

## BR-006

Archived accounts cannot login.

---

## BR-007

Temporary passwords must be changed on first login.

---

## BR-008

Every successful login creates an Audit Log.

---

## BR-009

Every failed login creates an Audit Log.

---

## BR-010

Passwords are never stored in plain text.

---

## BR-011

Every session must have an expiration.

---

## BR-012

Users may terminate all active sessions.

---

## BR-013

System administrators may force logout any user.

---

# Dependencies

Identity Management

Permission Service

Audit Service

Notification Service

Storage Service

---

# Related Modules

Identity Management

Administration

Academic

Finance

Student Affairs

MyExam

Parent Portal

Communication
