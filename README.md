# ExamPrepKaro / ExamSupport — Competitive Exam & CBT Mock Test Platform

A full-stack Next.js 15, TypeScript, Tailwind CSS, and SQLite (`node:sqlite`) examination preparation platform featuring **1,300+ mock tests** across **14 exam categories** and **83 examinations**, a realistic Computer-Based Test (CBT) engine, AI study studio, fair leaderboards, subscriptions, and a role-based Admin & Question Bank studio.

## Key Features

- **Complete Exam Directory (`/exams`, `/exams/[slug]`)**: Government (Police, SSC, Banking, Railway, Teaching, Defence, UPSC, State PSC), Computer, Aptitude, Job Placement (TCS NQT, Wipro, Infosys, Accenture, Cognizant, Capgemini), Language (IELTS, TOEFL, PTE, Spoken English, Hindi), School (Class 6–12, CBSE, ICSE, State Boards), and Competitive Academic (NEET, JEE Main, JEE Advanced, CUET, CAT, GATE).
- **Subject & Topic Drills (`/subjects`, `/subjects/[slug]`)**: Reasoning, Mathematics, English, Hindi (व्याकरण, समास, संधि, विलोम, पर्यायवाची, मुहावरे), General Knowledge/GS, Computer Awareness, Placement Tech, and Academic Sciences.
- **Advanced CBT Examination Engine (`/tests/[id]/attempt`)**:
  - Question palette with status colors (Answered, Not Answered, Marked for Review, Answered & Marked, Not Visited)
  - `Save & Next`, `Mark for Review & Next`, `Clear Response`, `Previous`, sectional tabs, full-screen toggle, bilingual `EN / हिं` toggle, countdown timer with auto-submit, and submit confirmation dialog
  - Supports 7 question formats: Single-Choice MCQ, Multi-Correct MCQ, Numerical (with on-screen keypad), True/False, Match the Following, Passage-Based, and Image/SVG diagram questions
- **Detailed Results & Analytics (`/results/[attemptId]`)**: Positive & negative marking breakdown, topic-wise accuracy bars, printable merit certificate (`60%+` score), provisional/reliable percentile computation, and AI strategy hints.
- **Student Dashboard (`/dashboard`) & AI Studio (`/ai-studio`)**: Performance KPIs, subject progress, weak-topic study plans, adaptive practice generator (tagged `AI Practice` and queued for editorial review), and bookmarked tests/questions.
- **Leaderboard (`/leaderboard`) & Subscriptions (`/pricing`)**: Daily/Weekly/Monthly/All-Time rankings with eligibility filtering, achievement badges, and test-mode subscription checkout with promo codes (`BLOOM20`, `ASPIRANT50`).
- **Role-Based Admin Studio (`/admin`)**: RBAC (`admin`, `editor`, `teacher`, `student`), dynamic exam & mock test creation, bulk CSV question import with duplicate-hash protection, AI draft review queue, announcements, and coupons.

## Demo Accounts (`/auth`)

| Role | Email | Password |
| :--- | :--- | :--- |
| Student (Premium) | `student@exambloom.in` | `Student@123` |
| Administrator | `admin@exambloom.in` | `Admin@123` |
| Question Editor | `editor@exambloom.in` | `Editor@123` |
| Teacher | `teacher@exambloom.in` | `Teacher@123` |

## Local Development

Requires **Node.js 24+** (for built-in `node:sqlite`):

```bash
npm install
npm run dev
```

Run checks and integration tests:

```bash
npm run typecheck
npm run build
npm run test:api
```

For persistent PostgreSQL / Supabase deployment, see `db/postgres-schema.sql`.
