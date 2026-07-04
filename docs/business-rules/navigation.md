# Navigation Business Rules

## Purpose

Navigation provides access to every business domain inside Triple S.

Navigation follows Business Domains rather than technical implementation.

---

# Single Source of Truth

NavigationService is the single navigation source.

Sidebar

Dashboard

Quick Actions

Search

Breadcrumbs

must all consume NavigationService.

---

# Navigation Hierarchy

Business Domain

↓

Module

↓

Feature

↓

Page

---

# Business Domains

Dashboard

Academic

MyExam

Student Affairs

Administration

Finance

Communication

PPDB

AI Center

Reports

Parent Portal

System

---

# Visibility

Navigation visibility depends on:

PermissionService

AND

FeatureService

---

# Sidebar

Sidebar should never hardcode modules.

Sidebar is generated from NavigationService.

---

# Dashboard

Dashboard cards should be generated from NavigationService.

---

# Search

Global Search should search only modules the user can access.

---

# Future Enhancements

Favorites

Recent Pages

Pinned Modules

Personalized Navigation

AI Suggested Shortcuts
