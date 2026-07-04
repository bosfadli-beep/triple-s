# Triple S - MyExam Audit & Development Plan

## Audit of Existing Implementation vs. Vision

The most critical finding from the audit is a fundamental mismatch between the current UI implementation and the database schema regarding the **Question Bank**.

The current UI treats a "Question Bank" as a folder or container that holds multiple questions. However, the database schema (`question_banks` table) actually represents a **single question** per row (with `question_options`, `question_media`, etc., linked to it). The "folder" concept is handled by `exam_packages`, which groups questions together for an exam.

Here is the detailed module-by-module breakdown:

### 1. Question Bank
*   **Existing implementation:** Basic UI scaffolding (`/myexam/question-bank`) that incorrectly models banks as folders. It tries to save a `level_id` (which doesn't exist) and simulates nested questions on the edit screen.
*   **Missing functionality:** Proper CRUD for individual questions, managing multiple-choice options (`question_options`), keywords (`question_keywords`), and media (`question_media`).
*   **UI gaps:** Currently, the UI is built around creating "Banks" (folders).
    *   **UI Preservation Strategy:** As requested, we will *not* redesign the existing UI. Instead, we will map the concept of a "Folder Bank" in the UI to an `exam_packages` record in the database (or a generic tag/topic applied to `question_banks` entries). Since the UI expects to create a "Bank" and then add questions to it, we can store the "Bank" metadata as an `exam_package` and the individual questions as `question_banks` rows, linking them via `exam_package_questions`. This preserves the familiar "create bank -> add questions" workflow without violating the strict schema.
    *   *Documentation of technical friction:* This mapping means a UI "Question Bank" is technically stored as an `exam_packages` row. Real `question_banks` records will simply be the questions created inside that package.
*   **Database gaps:** UI uses `level_id` instead of `grade_level` (Integer). Missing `created_by_teacher_id` on insert.
*   **Security gaps:** Needs to tie question creation and editing to the authenticated user's ID.
*   **Business rule gaps:** Needs to handle `usage_count` tracking and soft deletes (`is_deleted`).
*   **AI opportunities:** AI-assisted question generation (e.g., "Generate 4 plausible distractors for this math problem", or auto-generating the `explanation` field).

### 2. Exam Builder
*   **Existing implementation:** None.
*   **Missing functionality:** Creating `exam_packages` and linking questions to them via `exam_package_questions`.
*   **UI gaps:** Needs an "Exam Packages" dashboard, an interface to set exam metadata (duration, randomization toggles), and a builder to assign points/ordering.
*   **Database gaps:** Missing UI for dedicated exam package settings.
*   **Security gaps:** Only authorized roles (Admin, Teacher) should create or modify exam packages.
*   **Business rule gaps:** Validation to ensure total points sum up correctly, and preventing edits to an exam package once it's linked to an active session.
*   **AI opportunities:** Auto-generating an entire exam package based on a prompt.

### 3. Exam Session
*   **Existing implementation:** None.
*   **Missing functionality:** Scheduling exams (`exam_sessions`), assigning students (`exam_session_students`), and handling student test-taking (`exam_attempts`).
*   **UI gaps:** Teacher UI for scheduling and monitoring active sessions. Student UI to see upcoming exams and the actual test-taking interface with a countdown timer.
*   **Database gaps:** UI missing for `exam_sessions`, `exam_session_students`, and `exam_attempts`.
*   **Security gaps:** Strict access controls so students can only access exams during the time window.
*   **Business rule gaps:** Auto-submit exams when the session duration expires.

### 4. Auto Scoring
*   **Existing implementation:** None.
*   **Missing functionality:** Automatically evaluating objective questions upon submission and calculating scores.
*   **UI gaps:** Teacher dashboard to review student submissions, override auto-scores (`teacher_score`), grade essays, and provide `teacher_feedback`.
*   **Database gaps:** Logic needed to correctly populate `score`, `teacher_score`, and `ai_score` in `exam_answers`.
*   **Security gaps:** Auto-scoring must be handled server-side.
*   **Business rule gaps:** Differentiating between auto-scored questions (Multiple Choice) and manually graded questions (Essays).

### 5. Result Publishing
*   **Existing implementation:** None.
*   **Missing functionality:** Publishing finalized results so they become visible to students and parents (`exam_publishes`).
*   **UI gaps:** A simple Teacher UI to toggle publishing (`allow_student_view`, `allow_parent_view`). Student/Parent portal view.
*   **Database gaps:** Implementation of the `exam_publishes` table logic.
*   **Security gaps:** Hard block on viewing scores until published.
*   **Business rule gaps:** Audit logging of publishing actions.

### 6. Assessment Integration
*   **Existing implementation:** None.
*   **Missing functionality:** Syncing the final exam scores into the centralized grading/assessment system.
*   **UI gaps:** A "Sync to Gradebook" action/dashboard.
*   **Database gaps:** Implementing `exam_assessment_syncs`.
*   **Security gaps:** Ensuring only authorized teachers can push grades.
*   **Business rule gaps:** Score normalization.

---

## Development Plan (Implementation Sprints)

To align the codebase with the Triple S vision while preserving the existing UI workflows, the implementation is broken down into the following sprints:

**Sprint 1: Schema Alignment & Question Bank Foundation**
*   **Goal:** Refactor the existing `/myexam/question-bank` UI to connect to the actual database schema without changing the visual user experience.
*   **Mapping Strategy:** When a user creates a "Question Bank" in the UI, we will create an `exam_packages` record (since it acts as a collection). When they add questions inside that bank, we insert them into `question_banks` and link them via `exam_package_questions`.
*   Implement backend logic for these CRUD operations.

**Sprint 2: Exam Builder Module**
*   **Goal:** Build the exam generation and configuration UI.
*   Create the `/myexam/packages` interface (distinct from the Question Bank UI) to configure exam metadata (duration, randomization) and select specific questions/banks to include.

**Sprint 3: Sessions & Test Taking**
*   **Goal:** Implement the exam delivery system.
*   Build the `/myexam/sessions` UI for teachers to schedule exams and assign students (`exam_session_students`).
*   Build the Student Portal view for taking the exam (`exam_attempts`, `exam_answers`), including the timer and submission flow.

**Sprint 4: Auto-Scoring & Manual Review**
*   **Goal:** Grade the exams.
*   Implement the backend auto-scoring logic for objective questions.
*   Build the Teacher Review UI to manually grade essays, override scores, and provide feedback.
*   Implement `ai_score` functionality.

**Sprint 5: Publishing & Integration**
*   **Goal:** Finalize and distribute results.
*   Add the Publishing workflow (`exam_publishes`).
*   Build the Student/Parent post-exam result view.
*   Implement the integration pipeline to push final grades to the main `assessments` table (`exam_assessment_syncs`).
