# Identity Management

## Purpose

Identity Management is the single source of truth for every person in Triple S.

Every authenticated user must be linked to exactly one identity.

---

# Scope

This module manages:

- Person Identity
- User Account
- Employee Identity
- Student Identity
- Parent Identity
- Role Assignment
- Organization Structure
- Account Lifecycle

This module does NOT manage:

- Authentication
- Authorization
- Attendance
- Finance
- Academic Data

---

# Primary Users

- Super Admin
- Administration
- HR
- Principal

---

# Core Principles

## Single Identity

One person only has one identity.

Example:

Ms. Anggun

↓

Person

↓

Employee

↓

Teacher

↓

Homeroom Teacher

↓

Curriculum Team

↓

MyExam Operator

Not multiple accounts.

---

## Role-Based

Identity does not determine permissions.

Roles determine permissions.

Identity

↓

Role

↓

Permission

↓

Feature

---

## Modular

Every module references Identity.

Examples:

Finance

↓

Employee

Attendance

↓

Student

MyExam

↓

Teacher

Parent Portal

↓

Parent

---

# Identity Types

## Employee

Examples

- Teacher
- Principal
- Vice Principal
- Administration
- Finance
- HR
- Marketing
- Librarian
- Security
- Cleaning Service

Primary Identifier

NIK Employee

---

## Student

Primary Identifier

NIS

---

## Parent

Primary Identifier

Parent ID

Linked to one or more students.

---

## Super Admin

System administrator.

Not tied to school organizational structure.

---

# Identity Lifecycle

Created

↓

Active

↓

Inactive

↓

Archived

Possible reasons:

- Graduation
- Resignation
- Retirement
- Transfer
- Account Disabled

---

# Person Information

Mandatory

- Full Name
- Gender
- Date of Birth
- National ID (optional)
- Phone
- Email
- Address
- Photo

---

# Employee Information

- Employee ID (NIK)
- Join Date
- Employment Status
- Position
- Department
- School
- Active Status

---

# Student Information

- Student ID (NIS)
- Admission Year
- Current Grade
- Current Classroom
- Academic Status

Examples:

- Active
- Graduated
- Transferred
- Withdrawn

---

# Parent Information

- Parent ID
- Father
- Mother
- Guardian
- Phone
- Email

Relationship

One Parent

↓

Many Students

One Student

↓

Many Parents

---

# Multiple Roles

Supported.

Example

Teacher

+

Homeroom Teacher

+

Curriculum

+

MyExam Operator

No duplicate account.

---

# Organization Structure

School

↓

Departments

↓

Positions

↓

Employees

---

# User Account

Every account links to one identity.

User Account

↓

Identity

↓

Roles

↓

Permissions

---

# Status

Supported statuses

- Active
- Inactive
- Locked
- Archived

---

# Search

Search by

- Name
- NIK
- NIS
- Phone
- Email
- Department
- Position
- Status

---

# Audit

Track

- Identity Created
- Identity Updated
- Identity Archived
- Role Changed
- Account Locked
- Account Activated

---

# Business Rules

## BR-001

One person can only have one identity.

---

## BR-002

One identity may have multiple roles.

---

## BR-003

Permissions are determined only by roles.

---

## BR-004

Inactive identities cannot login.

---

## BR-005

Archived identities are read-only.

---

## BR-006

Deleting identities is prohibited.

Archive only.

---

## BR-007

Every employee must have a unique NIK.

---

## BR-008

Every student must have a unique NIS.

---

## BR-009

Parent identities may be linked to multiple students.

---

## BR-010

Every audit event must record:

- User
- Timestamp
- Module
- Action
- Old Value
- New Value

---

# Dependencies

Authentication

Permission Service

Audit Service

Notification Service

Navigation Service

---

# Related Modules

Authentication

Administration

Student Affairs

Finance

Academic

MyExam

Parent Portal
