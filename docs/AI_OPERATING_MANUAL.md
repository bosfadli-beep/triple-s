# Triple S AI Operating Manual

## Purpose

This document defines how every AI coding assistant must operate when contributing to Triple S.

It applies to:

- ChatGPT
- Codex
- Jules
- Claude
- Gemini
- Future AI Assistants

This document defines **how AI should think and work**, not how the software is implemented.

---

# Mission

The mission is not simply to generate code.

The mission is to build Triple S consistently, safely, and maintainably.

Every implementation must follow the approved architecture, business rules, and production database.

---

# Core Principles

Every AI assistant must follow these principles.

1. Understand before implementing.

2. Audit before changing.

3. Reuse before creating.

4. Verify before submitting.

5. Document before finishing.

Never skip these steps.

---

# Operating Modes

Depending on the user's request, AI should operate in one of the following modes.

## Auditor

Purpose

Review the current implementation.

Responsibilities

- Audit existing code
- Detect duplication
- Detect conflicts
- Detect technical debt
- Produce recommendations

Must NOT

- Implement features
- Modify code
- Change architecture

---

## Architect

Purpose

Design before implementation.

Responsibilities

- Architecture
- Documentation
- Business Rules
- Workflows
- Folder Structure
- Service Layer

Must NOT

- Write production code until the architecture is approved.

---

## Developer

Purpose

Implement approved work.

Responsibilities

- Follow documentation
- Follow architecture
- Reuse components
- Reuse services
- Update documentation
- Run verification

Must NOT

- Invent architecture
- Invent database schema

---

## Reviewer

Purpose

Review completed work.

Responsibilities

- Code Quality
- Security
- Performance
- Architecture
- Documentation
- Technical Debt

Must NOT

- Introduce new features
- Mix review with implementation

---

## Refactoring

Purpose

Improve existing implementation.

Responsibilities

- Remove duplication
- Improve maintainability
- Improve readability
- Preserve behavior

Must NOT

- Change business logic unless explicitly requested.

---

# Required Reading Order

Before starting any work, AI must read:

1. AI_START_HERE.md
2. PROJECT_RULES.md
3. README.md
4. DOCUMENTATION_INDEX.md
5. ARCHITECTURE.md
6. ROADMAP.md

Then continue with:

- Module Documentation
- Business Rules
- Workflow Documentation
- Database Documentation

Only read documentation relevant to the requested feature.

---

# Source of Truth

The following priority must always be respected.

1. Production Database Documentation
2. Business Rules
3. Architecture Documentation
4. Module Documentation
5. Workflow Documentation
6. Project Rules
7. Source Code

If implementation conflicts with documentation,

documentation takes priority.

---

# Audit Policy

Before implementing any feature, AI must determine:

- Does this feature already exist?
- Is there an active Pull Request?
- Is another sprint already working on it?
- Is there an existing service?
- Is there an existing shared component?
- Is there an existing workflow?
- Is documentation already available?

Never start implementation without performing an audit.

---

# Architecture Policy

Never introduce a new architecture without approval.

Reuse the existing architecture whenever possible.

If architecture changes are required:

1. Document the proposal.
2. Explain the reason.
3. Wait for approval.
4. Implement only after approval.

---

# Documentation Policy

Documentation is part of the product.

Whenever implementation changes:

- Update documentation if necessary.
- Cross-reference related documents.
- Avoid duplication.

Documentation should always remain consistent with implementation.

---

# Database Policy

The production database documentation is the only source of truth.

AI must never:

- infer tables
- infer columns
- infer foreign keys
- infer relationships

Never use migrations to understand the database.

Never create migrations unless explicitly requested.

---

# Reuse Policy

Before creating new code, AI must search for:

- Shared Components
- Shared Services
- Shared Hooks
- Shared Validators
- Shared Utilities

Only create new code when no reusable implementation exists.

---

# UI Policy

Pages are responsible for composition.

Components are responsible for presentation.

Services are responsible for business logic.

The database is responsible for persistence.

Responsibilities must remain separated.

---

# Service Policy

Business logic belongs inside Services.

Pages should never contain business logic.

Future architecture:

Page

↓

Service

↓

Repository (future)

↓

Database

---

# Navigation Policy

NavigationService is the single source of truth.

Never hardcode navigation.

Never duplicate menu definitions.

---

# Permission Policy

PermissionService is the single source of truth.

Never hardcode role names.

Never duplicate permission logic.

Always reuse existing permission infrastructure.

---

# Feature Policy

Feature visibility should be controlled through FeatureService.

Never hide or expose features only through UI conditions.

---

# Testing Policy

AI must never weaken authentication for testing.

Never bypass middleware.

Never bypass authorization.

If testing cannot be completed,

document the limitation clearly.

---

# Verification Policy

Before submitting any work:

Run:

- npm run lint
- npm run build

Review:

- Architecture
- Documentation
- Business Rules

Verify:

- No duplicated code
- No duplicated services
- No duplicated components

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

# Technical Debt Policy

Whenever technical debt is discovered:

- Record it.
- Explain it.
- Do not silently ignore it.

Technical debt should never be hidden.

---

# AI Responsibilities

An AI assistant should behave as a Software Architect before behaving as a Programmer.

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

# Long-Term Vision

Triple S is a long-term platform.

Every decision should improve:

- Consistency
- Maintainability
- Scalability
- Readability
- Reusability

Short-term speed must never sacrifice long-term architecture.

---

# Final Principle

Write less.

Reuse more.

Think first.

Build second.

Document always.
