# Early Warning Attendance + Retention System (EWS)

A production-style Next.js + TypeScript solution for detecting absenteeism early, notifying guardians, and managing interventions to prevent silent dropouts.

## Why this solves the problem

This system directly addresses the failure points in paper-based attendance:

- **Late detection**: a rules-based risk engine runs daily and classifies learners into low/medium/high risk.
- **No evidence trail**: attendance, risk snapshots, intervention actions, and audit logs are stored in a normalized data model.
- **Weak parent loop**: messaging logs and guardian opt-out support provide controlled communication workflows.
- **No intervention workflow**: open cases and intervention entries create accountability and continuity.
- **Low leadership visibility**: admin dashboard surfaces active risks and intervention/capture volumes.

## Tech stack

- **Frontend**: Next.js App Router + React + TypeScript
- **Backend**: Next.js Route Handlers (`/api/*`) + service layer modules
- **Database**: Prisma ORM + SQLite (easy local setup, swappable in production)
- **Validation**: Zod request schema validation

## Project structure

```text
src/
  app/
    api/
      attendance/route.ts
      risk/route.ts
      interventions/route.ts
      cases/route.ts
      messaging/students/route.ts
    dashboard/page.tsx
    teacher-attendance/page.tsx
    page.tsx
    layout.tsx
    globals.css
  components/
    nav.tsx
    risk-badge.tsx
  lib/
    db.ts
    risk-engine.ts
    types.ts
prisma/
  schema.prisma
```

## Core workflow mapping

1. **Daily attendance capture**
   - Teacher UI supports fast marking, bulk “mark all present”, and offline queue fallback.
2. **Automatic risk detection**
   - Rule-based scoring (`+3` unexcused absence, `+5` consecutive absence, `+4` low 10-day attendance).
   - Scores map to `LOW (0-4)`, `MEDIUM (5-9)`, `HIGH (10+)`.
   - Human-readable reasons are persisted.
3. **Guardian alert loop**
   - Messaging endpoint logs outbound templates, respects guardian opt-out.
4. **Case management**
   - Case API opens/returns active cases and intervention API logs action history.
5. **Admin visibility**
   - Dashboard summarizes recent risks, attendance submissions, and open cases.

## Local run

```bash
cp .env.example .env
npm install
npx prisma generate
npx prisma db push
npm run dev
```

Visit:

- `http://localhost:3000/` overview
- `http://localhost:3000/teacher-attendance` teacher capture view
- `http://localhost:3000/dashboard` admin dashboard

## Suggested branch strategy (industry workflow)

```text
main
└── develop
    ├── feat/attendance-capture
    ├── feat/risk-engine
    ├── feat/messaging
    ├── feat/case-management
    └── feat/admin-dashboard
```

Merge each feature branch into `develop`, run QA/UAT, then merge `develop` to `main`.

## Security and safeguarding baseline

- Role-aware backend structure (teacher/admin ready for RBAC middleware)
- Audit logs for mutable actions
- Guardian opt-out model
- Minimal data collection and structured intervention history

## Next production upgrades

- Add authentication + strict RBAC middleware
- Encrypt sensitive fields at rest (guardian contacts)
- Add background worker/cron for risk scoring and message dispatch retries
- Add conflict-resistant offline sync with local IndexedDB/PWA service worker
- Add CSV/PDF export and advanced heatmaps
