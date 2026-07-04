# Permission Business Rules

## Purpose

Control authorization throughout Triple S.

---

## Owner

Super Admin

---

## Primary Users

All authenticated users.

---

## Business Goals

- Centralize authorization.
- Remove hardcoded role checks.
- Support Feature Toggles.

---

## Core Concepts

- Roles
- Permissions
- Actions
- Feature Toggles

---

## Key Business Rules

- PermissionService is the single authorization source.
- RoleGuard consumes PermissionService.
- Super Admin always has unrestricted access.
- Feature visibility follows FeatureService.

---

## Permissions

Every action must be validated.

Examples:

- View
- Create
- Update
- Delete
- Approve
- Publish
- Generate AI

---

## Related Modules

All modules.

---

## Future Enhancements

- Custom Roles
- Temporary Permissions
- Delegation
- Permission Audit
