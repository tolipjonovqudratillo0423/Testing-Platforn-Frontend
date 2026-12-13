# Al-Khwarizmi Testing Platform — Frontend

Frontend application for the **Al-Khwarizmi Testing Platform**, an online school examination and assessment system designed for students, teachers, and school administrators.

> **Task 01 Scope:** Frontend foundation, semantic design system (light/dark themes), and the distraction-free Student Examination Interface (`/student/demo-exam`) powered by a local mock repository.

---

## Technology Stack

- **React 19** + **TypeScript** (`strict: true`)
- **Vite 8**
- **Tailwind CSS v4** (`@tailwindcss/vite`) with CSS custom properties
- **shadcn/ui** component primitives (`@radix-ui/react-dialog`, `@radix-ui/react-slot`, `class-variance-authority`, `clsx`, `tailwind-merge`)
- **React Router** (`react-router-dom`)
- **Lucide React** icons
- **next-themes** for light/dark theme management with system-preference detection and zero-flash startup
- **Inter** (`@fontsource-variable/inter`) with system sans-serif fallback
- **Vitest** + **React Testing Library** + **Oxlint**

---

## Folder Architecture

```text
src/
├── app/
│   ├── App.tsx                     # Root composition (providers + router)
│   ├── router.tsx                  # Route definitions (/student/demo-exam)
│   ├── providers/
│   │   ├── AppProviders.tsx
│   │   └── ThemeProvider.tsx       # next-themes configuration
│   └── styles/
│       └── globals.css             # Tailwind v4 + light/dark semantic tokens
│
├── features/
│   └── student-exam/
│       ├── api/
│       │   └── examRepository.ts   # ExamRepository interface + MockExamRepository
│       ├── components/
│       │   ├── AnswerOption.tsx    # Accessible radio-option card
│       │   ├── DemoSubmissionResult.tsx
│       │   ├── ExamHeader.tsx      # Branding, candidate, save status, timer, theme
│       │   ├── ExamNavigation.tsx  # Previous / Next / Review & Submit controls
│       │   ├── ExamTimer.tsx       # MM:SS demonstration countdown
│       │   ├── QuestionCard.tsx    # Question prompt, review toggle, type renderer
│       │   ├── QuestionPalette.tsx # Scalable navigator with filters & legend
│       │   └── SubmitDialog.tsx    # Confirmation modal with demo notice
│       ├── constants/
│       │   └── copy.ts             # Centralized UI copy for future i18n
│       ├── data/
│       │   └── mockExam.ts         # 20-question Grade 10 Math mock exam
│       ├── hooks/
│       │   └── useDemoExam.ts      # Exam session state, timer, save lifecycle
│       ├── model/
│       │   ├── examState.ts        # Pure reducer, selectors, time formatting
│       │   └── types.ts            # Domain TypeScript interfaces
│       └── pages/
│           └── StudentExamPage.tsx
│
├── layouts/
│   └── StudentExamLayout.tsx       # Distraction-free exam shell (no admin sidebar)
│
├── shared/
│   ├── components/
│   │   ├── ui/                     # Reusable shadcn/ui primitives
│   │   ├── BrandMark.tsx
│   │   └── ThemeToggle.tsx
│   ├── constants/
│   │   └── app.ts
│   ├── lib/
│   │   └── utils.ts
│   └── types/
│       └── common.ts
│
└── test/
    └── setup.ts
```

---

## Getting Started

### Installation

```bash
npm install
```

### Development Server

```bash
npm run dev
```

Open `http://localhost:5173/student/demo-exam` (visiting `/` also redirects to `/student/demo-exam`).

### Production Build & Verification Commands

```bash
npm run typecheck   # Strict TypeScript check (tsc -b)
npm run lint        # Oxlint check
npm run test        # Vitest unit & component tests
npm run build       # TypeScript check + Vite production bundle
```

---

## Mock Data Overview

The demonstration dataset in `src/features/student-exam/data/mockExam.ts` includes:

- **Exam:** *Semestr monitoring testi* (`Matematika`, `10-sinf`, `60 minutes`)
- **Questions:** 20 unique `single_choice` questions (`q-01` through `q-20`) in Uzbek (Latin) with mathematical notation, each with 4 distinct options (`A`–`D`) and topic metadata
- **Candidate:** Mock student record (`Azizbek Karimov`, `AK-10A-014`)

---

## Current Limitations (Demo Mode)

- **No Backend Persistence:** Answers are stored only in browser memory inside `MockExamRepository` and reset on page reload or demo reset.
- **Client-Side Timer Only:** The 60:00 countdown is a UI demonstration. It is not tamper-resistant or authoritative.
- **Single Question Type Enabled:** Only `single_choice` questions are implemented in Task 01; `QuestionCard` is structured to dispatch additional types (`multiple_choice`, `true_false`, `short_answer`, `long_answer`) in later tasks.
- **Single Prototype Locale:** UI copy and mock questions are in Uzbek (Latin) centralized in `src/features/student-exam/constants/copy.ts`, prepared for future multi-language dictionaries (e.g., Russian / English).
- **No Official Grading:** Submitting the demo locks editing locally and displays a completion summary without fabricating scores.

---

## Future FastAPI Integration Approach

UI components and `useDemoExam` depend on the `ExamRepository` interface (`src/features/student-exam/api/examRepository.ts`), not on mock data directly:

```ts
export interface ExamRepository {
  getExam(examId: string): Promise<Exam>
  saveAnswer(input: SaveAnswerInput): Promise<void>
  submitAttempt(attemptId: string, options?: SubmitAttemptOptions): Promise<SubmissionSummary>
}
```

When connecting the FastAPI + PostgreSQL backend:

1. Implement a `FastApiExamRepository` (e.g., `fetch` / TanStack Query client) conforming to `ExamRepository`.
2. Hydrate initial `remainingSeconds`, existing `answers`, and `status` from server-managed attempt endpoints so the backend owns authoritative timing and state.
3. Inject `FastApiExamRepository` into `useDemoExam` (or a production `useExamSession` hook) without rewriting `QuestionCard`, `QuestionPalette`, `ExamHeader`, or `SubmitDialog`.
