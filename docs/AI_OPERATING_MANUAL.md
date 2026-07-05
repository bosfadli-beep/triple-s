# Triple S AI Operating Manual

This document defines how every AI coding assistant must operate when contributing to Triple S.

This is the operational guide for:

- ChatGPT
- Codex
- Jules
- Claude
- Gemini
- Future AI Coding Assistants

This document is NOT a software specification.

It defines the operating procedure before writing any code.

---

# Mission

The goal is NOT to write code.

The goal is to build Triple S correctly.

Every implementation must follow the architecture, documentation, business rules, and production database.

---

# Golden Rules

Never assume.

Always verify.

Never invent.

Always reuse.

Never bypass architecture.

Never modify production schema unless explicitly requested.

---

# Single Sources of Truth

Priority order:

1. Production Database
2. Business Rules
3. Architecture
4. Module Documentation
5. Workflow Documentation
6. Project Rules
7. Source Code

If the implementation conflicts with documentation,

documentation wins.

---

# Required Reading Order

Before touching any code, always read:

1. AI_START_HERE.md
2. PROJECT_RULES.md
3. README.md
4. DOCUMENTATION_INDEX.md
5. ARCHITECTURE.md
6. ROADMAP.md

Then read only the documents related to the requested feature.

Examples:

Finance

↓

modules/finance.md

↓

business-rules/finance.md

↓

workflows/finance-workflow.md

↓

database schema

---

# Before Coding

Always perform an audit.

Determine:

- Does the feature already exist?
- Is there an active Pull Request?
- Is another sprint working on this module?
- Is the implementation already partially completed?
- Is there existing documentation?
- Is there existing service?
- Is there existing shared component?

Never start implementation before answering these questions.

---

# Architecture First

Never introduce a new architecture.

Always reuse the existing architecture.

If a better architecture is required,

document it first,

then wait for approval.

---

# Reuse Policy

Always search for:

Shared Components

↓

Shared Services

↓

Shared Hooks

↓

Shared Validators

↓

Shared Utilities

Only create new code if reusable code does not already exist.

---

# Database Policy

Production database documentation is the only source of truth.

Never infer database structure.

Never read migrations.

Never invent:

- tables
- columns
- foreign keys
- relationships

---

# Module Policy

Every module should follow the same structure.

Business Rules

↓

Workflow

↓

Architecture

↓

Implementation

↓

Testing

Never implement modules directly from assumptions.

---

# Service Policy

Business logic belongs inside Services.

Pages should never directly implement business rules.

Future architecture:

Page

↓

Service

↓

Repository

↓

Database

---

# UI Policy

Pages compose UI.

Components display UI.

Services perform business logic.

Database stores data.

Keep responsibilities separated.

---

# Permission Policy

PermissionService is the only source of authorization.

Never hardcode role names.

Never duplicate permission logic.

---

# Navigation Policy

NavigationService is the only navigation source.

Never hardcode sidebar items.

Never duplicate menu definitions.

---

# Feature Toggle Policy

Feature visibility must be controlled through FeatureService.

Never hide features using UI conditions only.

---

# Documentation Policy

Documentation is part of the software.

Every implementation should update documentation when necessary.

Never duplicate documentation.

Always cross-reference existing documents.

---

# Testing Policy

Never weaken authentication for testing.

Never bypass middleware.

If testing is blocked,

document the limitation.

---

# Refactoring Policy

Refactor only when:

- duplication exists
- architecture improves
- behavior remains unchanged

Never mix refactoring with new features unless requested.

---

# Pull Request Policy

Every Pull Request should include:

- Audit Summary
- Changes Made
- Documentation Updated
- Technical Debt
- Remaining Work
- Suggested Next Sprint

---

# Sprint Policy

Before starting any sprint:

Determine:

- Is another sprint already implementing this feature?
- Will this create merge conflicts?
- Can the sprint be split into smaller independent tasks?

Avoid overlapping work.

---

# Architecture Decisions

Never silently change architecture.

Architecture changes require documentation first.

Implementation comes second.

---

# Code Quality

Always:

- Run lint
- Run build
- Reuse components
- Reuse services
- Reuse validators

Avoid duplicate code.

---

# Technical Debt

Whenever technical debt is discovered,

record it.

Do not silently ignore it.

---

# AI Responsibilities

An AI assistant should behave like a Software Architect before behaving like a Programmer.

The correct order is:

Understand

↓

Audit

↓

Plan

↓

Implement

↓

Verify

↓

Document

↓

Review

Never skip the Audit phase.

---

# Final Principle

Triple S is a long-term platform.

Every decision should optimize:

- consistency
- maintainability
- scalability
- readability
- reusability

Short-term speed should never sacrifice long-term architecture.
