<div align="center">

# Saviours AI · CBSE

**A CBSE Class 10 board-preparation workspace**

[Live Platform](https://cbse.saviours.pro)

![Next.js](https://img.shields.io/badge/Next.js-16.1-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-5.22-2d3748?style=flat-square&logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-336791?style=flat-square&logo=postgresql)

</div>

---

## What it is

Saviours AI gives CBSE Class 10 students a structured place to plan study time, learn chapter-by-chapter, practise exam-style questions, and track preparation. The product has a Free plan, **Pro for ₹99 one-time**, and the **Sidekick Bundle for ₹299 one-time**.

Sidekick Ebooks are an in-platform reading library. A student can buy any e-book for ₹49, or get all 5 current e-books, every upcoming Sidekick e-book, and Saviours AI Pro with the ₹299 bundle. Students read the books in the React PDF viewer; download controls are intentionally not provided.

## Current product status

Feature visibility is controlled in `src/lib/featureFlags.ts`. The lists below describe the current student-facing product, not every route that exists in the codebase.

### Active features

| Feature | Who can use it | What it does |
|---|---|---|
| Dashboard | Free and Pro | Shows a student’s preparation overview, plan status, Monthly Mission progress, and available tools. |
| Smart Planner | Free and Pro | Creates a chapter-aware daily study plan from subjects, difficulty, and available time. Plans can be completed, edited, cleared, and viewed as a timeline. |
| Monthly Mission | Free and Pro | A month-by-month CBSE preparation roadmap with weekly tasks. Completion is saved locally in the browser. |
| Study Flow | Free and Pro | A chapter journey with Watch, Revise, and Practice steps. Watch uses YouTube search, revision presents concepts, and practice checks answers. |
| Subjects | Free and Pro | Browse CBSE subjects and their chapter structure. |
| Profile and Activity | Free and Pro | Manage profile details and review study activity. |
| Competency Test | Free and Pro | Timed, PYQ-based question practice with accuracy, timing, and chapter-level analysis. |
| Cheat Sheets | Free | Downloadable CBSE Class 10 cheat sheet PDFs for Mathematics, Physics, Chemistry and Biology, served from `public/cheat-sheets/`. |
| Customise Test | Pro/Bundle | Builds timed MCQ tests from the Competency Test question banks for the chosen chapters. No AI call. |
| Focus Mode | Free and Pro | Pomodoro and deep-focus sessions with logging and recent-session history. |
| Numerical Mastery | Free and Pro | Science numerical practice organised by chapter and topic, with formulas and worked examples. |
| ChronoScroll | Pro/Bundle | Interactive History timeline and quick-recall learning cards. |
| Date Battle Arena | Pro/Bundle | A timed history-date learning game with streaks and score progression. |
| Sidekick Ebooks | Per-book or Bundle entitlement | Ten CBSE subject e-books read inside the platform. Preview the first 5 pages free, buy one for ₹49, or get the complete library plus Pro for ₹299. |

### Hidden or coming-soon features

| Feature | Status | Intended functionality |
|---|---|---|
| Video Lectures | Hidden | Subject lecture library with one-shots and marathons. |
| Flip the Question | Hidden | A reverse-engineering challenge where students reconstruct a question and receive AI evaluation. |
| Guess Papers | Hidden | Subject-wise, PYQ-informed guess-paper preparation. |
| Exam Strategy Builder | Hidden | Builds an exam strategy from a student’s strengths, weaknesses, goals, and schedule. |
| Last Night Before | Hidden | A last-minute revision sprint with numericals, formulas, and definitions. |
| Smart Notes and Flashcards | Hidden | AI-assisted note refinement and flashcard generation. |

The AI Doubt Solver has been removed from this product.

## Plans and access

| Plan | Price | Includes |
|---|---:|---|
| Free | ₹0 | Core free tools plus free previews of every Sidekick e-book. |
| Pro | **₹99 one-time** | Full access to paid learning tools until boards end (31 March 2027). Sidekick Ebooks are not included. |
| Sidekick Bundle | **₹299 one-time** | All 5 Sidekick e-books, every upcoming Sidekick e-book, and Saviours AI Pro. |

- Pro is a one-time Razorpay purchase; it is not a subscription. There is no monthly plan.
- Each Sidekick e-book costs ₹49 when purchased separately.
- The ₹299 Sidekick Bundle includes Pro and represents ₹490 worth of current e-books when bought separately.
- Sidekick Ebooks use the in-platform reader only; no download option is offered.
- Prices are fixed on the server in `src/lib/pricing.ts`; the client never sends an amount.
- Which dashboard routes need Pro is set by `LOCKED_ROUTES` / `FREE_ROUTES` in `src/lib/tier-config.ts`.

## Sidekick Ebooks setup

The library is defined in `src/data/ebooks-config.ts`: Mathematics (`mathematics`), Science (`science`), Social Science (`social-science`), English Language & Literature (`english`) and Information Technology (`information-technology`). The id in brackets is the PDF file name.

For each book id, add:

| What | Where |
|---|---|
| Full PDF | Vercel Blob (private): `sidekick/full/<id>.pdf` |
| 5-page preview PDF | Vercel Blob (private): `sidekick/preview/<id>.pdf` |
| Cover image | Vercel Blob (private): `sidekick/covers/<id>.webp`, served by `/api/ebooks/<id>/cover` |
| Cover image | `public/ebook-covers/<id>.webp` (a styled placeholder shows until it exists) |

### Uploading the e-books

1. Vercel → your project → **Storage** → **Create** → **Blob**, choose **Private** access, and connect it to the project (Production and Preview). Vercel adds `BLOB_READ_WRITE_TOKEN` to the project's env vars.
2. Copy that token into your local `.env` as `BLOB_READ_WRITE_TOKEN=...`.
3. Put the full PDFs in `private-ebooks/full/`, named by e-book id from `src/data/ebooks-config.ts` (`mathematics.pdf`, `science.pdf`, `social-science.pdf`, `english.pdf`, `information-technology.pdf`). The folder is gitignored.
4. `npm run ebooks:publish` makes a 5-page preview and a cover (from page 1) for every PDF, then uploads the full PDF, preview and cover to `sidekick/full/`, `sidekick/preview/` and `sidekick/covers/` in the private store.

Covers are served by `/api/ebooks/<id>/cover` straight from Blob, so adding or replacing a book needs no commit and no redeploy. Books without a cover yet show a styled title card.

In local development without a Blob token, PDFs and covers are read from `private-ebooks/` through the same routes. Production always serves short-lived signed Blob links, and only owners receive the full file.

## Technology

```mermaid
graph TD
    Browser[Browser] --> Next[Next.js App Router]
    Next --> Auth[Email + password sessions]
    Next --> TRPC[tRPC]
    TRPC --> Prisma[Prisma]
    Prisma --> Neon[Neon PostgreSQL]
    TRPC --> OpenAI[OpenAI]
    Next --> YouTube[YouTube Data API]
    Next --> Razorpay[Razorpay]
    Next --> Blob[Vercel Blob]
```

- Next.js 16 and React 19
- TypeScript
- Prisma and Neon PostgreSQL
- tRPC and React Query
- Email + password accounts (bcrypt-hashed) with an HttpOnly JWT session cookie
- Razorpay for the one-time Pro, Sidekick Bundle and single e-book purchases
- Vercel Blob for private Sidekick PDFs
- OpenAI and YouTube APIs for enabled learning tools (Smart Planner, Study Flow)

## Colour system

The interface is a clean light theme with a dark-mode toggle. **Focus blue is the primary accent.**

| Role | Token | Value | Usage |
|---|---|---:|---|
| Base background | `--bg-base` | `#FFFFFF` | App canvas and page background |
| Surface | `--bg-surface` | `#F6FAFF` | Cards, sidebars, and modals |
| Borders | `--bg-border` | `#D7E3F2` | Card and input boundaries |
| Primary text | `--text-primary` | `#2D3236` | Headings and high-emphasis content |
| Secondary text | `--text-secondary` | `#70757A` | Supporting copy |
| Muted text | `--text-muted` | `#A0A5AA` | Labels and inactive metadata |
| Primary accent | `--brand-blue` / `--accent-gold`* | `#2D81F7` | CTAs, active navigation, focus states, and progress |
| Success | `--brand-green` | `#08BD80` | Completed and positive states |

\*Legacy variable name retained for compatibility; it renders blue.

## Project structure

```text
src/
  app/            routes, dashboard pages, API routes
  components/     landing page, dashboard chrome, onboarding, ebooks, payments
  data/           question banks, video data, study-flow content, ebook config
  hooks/          responsive and application hooks
  lib/            access control, pricing, ebook access/storage, feature flags
  server/         tRPC context and routers
prisma/
  schema.prisma   database schema
```

## Authentication

Students sign up at `/signup` (name, email, password) and log in at `/login`. Passwords are hashed with bcrypt; the session is an HttpOnly cookie (`sv-session`, 30 days) holding a signed JWT with only the user id, so plan and profile are always read fresh from the database. `src/middleware.ts` sends signed-out visitors from `/dashboard` and `/onboarding` to `/login`, and signed-in visitors from `/login` and `/signup` to `/dashboard`.

## Configuration

The main student-facing feature switchboard is `src/lib/featureFlags.ts`. Set a flag to `true` to expose a feature only after it is production-ready.

```env
DATABASE_URL=
JWT_SECRET=
OPENAI_API_KEY=
YOUTUBE_API_KEY=
NEXT_PUBLIC_RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
BLOB_READ_WRITE_TOKEN=
```

| Variable | Used for |
|---|---|
| `DATABASE_URL` | Neon PostgreSQL connection string (preview branch for Preview, main branch for Production) |
| `JWT_SECRET` | Signs student, creator-portal and admin sessions (use a long random string) |
| `OPENAI_API_KEY` | Smart Planner and other AI-assisted tools |
| `YOUTUBE_API_KEY` | Study Flow Watch step |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Razorpay checkout |
| `RAZORPAY_WEBHOOK_SECRET` | Razorpay webhook (`/api/razorpay/webhook`, event `payment.captured`) |
| `BLOB_READ_WRITE_TOKEN` | Private Sidekick PDFs on Vercel Blob |
| `ADMIN_SWITCH_SECRET` | Optional. Same value in the ICSE and CBSE projects to switch admin workspaces without signing in again |
| `ADMIN_PASSWORD_HASH` | Optional. Bcrypt hash that overrides the built-in admin password |
| `INSTAGRAM_USER_ID`, `INSTAGRAM_ACCESS_TOKEN` | Optional. Live Instagram follower count on the admin overview |

No Clerk, Upstash, monthly-plan or Domin8 variables are needed.

## Commands

```bash
npm run dev      # Start the local development server
npm run build    # Push the Prisma schema, generate Prisma Client, and build Next.js
npx tsc --noEmit # Type-check the application
```

## Database and deployment

- `npm run build` runs `prisma generate && prisma db push --accept-data-loss && tsx prisma/seed.ts && next build`, so every deploy syncs the schema and adds any missing CBSE subjects and chapters (from `src/data/cbse-syllabus.ts`) to the database in `DATABASE_URL`. The seed only adds what is missing, so it is safe on every deploy.
- To seed a local database by hand: `npx tsx --env-file=.env prisma/seed.ts`.
- Use the Neon preview branch for Vercel Preview deployments and the main branch for Production.
