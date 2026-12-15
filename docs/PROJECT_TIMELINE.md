# Project Timeline — Jamatho

## Target Deadline

**January 10, 2027** — MVP release and university submission.

## Current Status (as of 2026-11-28)

- **Backend scaffold:** Complete — `Jamatho.Api`, `Jamatho.AppHost`, `Jamatho.ServiceDefaults` are in place. `dotnet run` in `Jamatho.AppHost` starts API + Postgres + pgAdmin together.
- **DbContext & EF Core migrations:** Complete — `JamathoDbContext` with 6 migrations (`InitialCreate`, `AddCkeExamModifications`, `AddQuestionNumberToQuizQuestion`, `AddCategoryIndexAndQuestionNumber`, `AddStudentQuestionProgress`, `ImageUrlInLessons`).
- **API endpoints implemented:**
  - Auth (register/login, JWT, refresh tokens, change/forgot/reset password) — `AuthController`
  - Categories & lessons — `CategoriesController`, `LessonController`, category/lesson seeders, JSON seed data
  - Quizzes & exams — `QuizzesController`, quiz evaluation, XP calculation, submit endpoint
  - Practice problems — `PracticeProblem`, `PracticeHint` entities with API endpoints
  - Progress tracking — `StudentProgressService`, `LessonProgress`, `StudentQuestionProgress`, `UsersController`
  - Parent-student linking — `ParentStudentController`, `ParentLinkService`
- **CORS:** Configured for local frontend ports.
- **Docker / pgAdmin:** `Dockerfile`, `docker-compose`, preconfigured `servers.json`.
- **Frontend:** Initialized (`package.json`, TypeScript config). Branchy `frontend/login-page`, `frontend/register`, `frontend/dashboard`, `frontend/user-profil`, `frontend/formulas-page` exist, but are not yet merged into the main frontend.
- **Lesson content:** 8 lessons seeded per category (L1.1–L8.6) — exceeds MVP minimum of 1 lesson per category.

## Gantt Chart

```mermaid
gantt
    title Jamatho Project Timeline
    dateFormat  YYYY-MM-DD
    excludes    weekends

    section Documentation Architecture
    Vision requirements       :done,    doc1, 2026-10-01, 2026-10-15
    ADRs tech stack DB auth API Aspire :done, doc2, 2026-10-15, 2026-10-31
    Frontend framework decision React :done, doc3, 2026-11-01, 2026-11-14

    section Backend Development
    Aspire AppHost API scaffold :done,   be1, 2026-10-25, 2026-11-14
    EF Core DbContext migrations :done,   be2, 2026-10-25, 2026-11-24
    User accounts register login :done,  be3, 2026-11-01, 2026-11-27
    Password reset forgot change :done,  be3b, 2026-11-05, 2026-11-27
    Math categories lessons API :done,   be4, 2026-11-05, 2026-11-25
    Quiz test endpoints         :done,   be5, 2026-11-05, 2026-11-27
    Parent dashboard API        :done,   be6, 2026-11-10, 2026-11-27
    Practice API endpoints      :done,   be7, 2026-11-05, 2026-11-27
    Progress tracking API       :done,   be8, 2026-11-10, 2026-11-27
    More lesson content seeders :done,   be9, 2026-11-15, 2026-11-28

    section Frontend Development
    React scaffold routing      :done,   fe1, 2026-11-01, 2026-11-28
    Auth UI login register      :        fe2, 2026-11-28, 2026-12-08
    Category lesson views       :        fe3, 2026-12-05, 2026-12-15
    Practice test UI            :        fe4, 2026-12-10, 2026-12-20
    Parent dashboard UI         :        fe5, 2026-12-15, 2026-12-28

    section Testing Polish
    Accessibility WCAG AA       :        test1, 2026-12-20, 2026-12-28
    Bug fixes polish            :        test2, 2026-12-22, 2027-01-05
    Final testing submission prep:        test3, 2027-01-02, 2027-01-10
```

## Roadmap Phases

| Phase | Timeline | Focus | Status |
|-------|----------|-------|--------|
| Phase 1 | Nov 30 – Dec 18, 2026 | Remaining frontend UI merge (login, register, dashboard, user profile, formulas) + final polish | In progress |
| Phase 2 | Dec 18, 2026 – Jan 05, 2027 | Polish, accessibility (WCAG AA), bug fixes | Upcoming |
| Phase 3 | Jan 05 – Jan 10, 2027 | Final testing, university submission, MVP release | Upcoming |

## Key Milestones

| Date | Milestone |
|------|-----------|
| 2026-10-01 | Vision, requirements, MVP, user stories documented |
| 2026-10-15 | ADRs 0001–0006 completed (tech stack, frontend, auth, DB, API style, Aspire) |
| 2026-10-25 | Backend initialized: .NET 9 API + Aspire AppHost + ServiceDefaults |
| 2026-11-24 | EF Core migrations complete (InitialCreate + CKE exam + QuestionNumber + CategoryIndex) |
| 2026-11-27 | Core API endpoints complete (auth, categories, lessons, quizzes, parent-student) |
| 2026-11-28 | Project status review — backend core done (auth, categories, lessons, quizzes, practice, progress, parent-student), frontend initialized but not merged |
| 2026-12-18 | Phase 1 complete: frontend UI merged, MVP ready for testing |
| 2027-01-05 | Phase 2 complete: polish, accessibility, bug fixes |
| 2027-01-10 | Final testing, university submission, MVP release |

## Notes

- Backend core (scaffold, DbContext, migrations, auth, categories, lessons, quizzes, practice, progress tracking, parent-student API) is complete on `develop`.
- `Jamatho.Api/Migrations` is gitignored and contains 6 migration files — do not track them in git.
- Frontend is initialized but UI work happens on separate branches (`frontend/login-page`, `frontend/register`, `frontend/dashboard`, `frontend/user-profil`, `frontend/formulas-page`) and must be merged.
- Lesson content: 8 lessons seeded per category (L1.1–L8.6) — exceeds MVP minimum of 1 lesson per category.
- All dates are inclusive. Weekends are excluded from the Gantt chart working days.