# Authorization Business Rules

## Purpose

Authorization determines what an authenticated user is allowed to do inside Triple S.

Authentication verifies identity.

Authorization determines permissions.

Authorization is handled centrally through PermissionService.

---

# Authorization Flow

Identity

↓

Authentication

↓

Authorization

↓

Permission Evaluation

↓

Feature Evaluation

↓

Navigation

↓

UI

---

# Single Source of Truth

PermissionService is the only authorization engine.

No component should implement authorization independently.

---

# RoleGuard

RoleGuard is a UI helper.

RoleGuard delegates authorization decisions to PermissionService.

RoleGuard must never contain business authorization logic.

---

# Permission Matrix

Every permission is evaluated using the Permission Matrix.

Permissions are action-based instead of role-based.

Examples:

- students.view
- students.create
- students.update
- students.delete

- finance.view

- reports.export

- ai.generate

---

# Super Admin

Super Admin has unrestricted authorization.

This rule is implemented inside PermissionService.

No UI component should implement its own Super Admin bypass.

---

# Feature Toggles

Authorization must respect FeatureService.

If a feature is disabled:

Permission alone does not grant access.

---

# Navigation

Navigation must only display modules that pass:

Permission Evaluation

AND

Feature Evaluation

---

# Dashboard

Dashboard widgets must also follow authorization.

Users should only see widgets they are allowed to access.

---

# Future Enhancements

Custom Roles

Temporary Permissions

Delegated Access

Department-based Permissions

Time-limited Permissions

School Year Permissions
