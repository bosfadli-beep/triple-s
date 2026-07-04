# Identity Management Business Rules

## Purpose

Identity Management defines how every user is uniquely identified inside Triple S.

Identity is the foundation for authentication, authorization, permissions, and user management.

Every person must have exactly one identity within the system.

---

# Identity Types

Triple S supports the following identity types.

| Identity Type | User |
|---------------|------|
| Staff | Employees |
| Student | Students |
| Parent | Parents |

---

# Staff Identity

Staff includes:

- Super Admin
- Principal
- Vice Principal
- Curriculum Staff
- Student Affairs Staff
- Administration Staff
- Finance Staff
- Teachers
- Librarians
- Laboratory Staff

Every staff member must have:

- NIK (Employee Number)

NIK must be unique.

---

# Student Identity

Every student must have:

- NIS

Optional:

- NISN

NIS must be unique.

NIS remains permanently assigned.

---

# Parent Identity

Parents do not use NIS or NIK.

A parent account may use:

- Mobile Phone Number
or
- Email Address

A parent may be linked to multiple students.

A student may have multiple parents or guardians.

---

# Identity Ownership

One identity belongs to one person.

Identity cannot be shared.

---

# Identity Lifecycle

Create

↓

Activate

↓

Update

↓

Deactivate

↓

Archive

Identity history must always be preserved.

---

# Identity Relationships

Staff

↓

Profile

↓

Role

↓

Permissions

Student

↓

Profile

↓

Classroom

↓

Parent

Parent

↓

Linked Students

---

# Business Rules

NIK must never change.

NIS must never change.

Email may change.

Phone number may change.

Display name may change.

Identity ID must remain permanent.

---

# Future Enhancements

Single Sign-On

Government Identity Integration

Biometric Login

RFID

Face Recognition

Digital Student Card
