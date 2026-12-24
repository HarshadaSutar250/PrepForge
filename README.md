# PrepForge

PrepForge is a full-stack interview-preparation app built with React, Vite,
Node.js, Express, and PostgreSQL. It provides authenticated interview and MCQ
practice, SQL and coding exercises, personal study notes, and activity
reporting. It uses Google Gemini to generate questions and to give feedback on
interview answers.

## Features

- Registration, login, JWT-protected routes, and editable user profile.
- AI-generated interview questions and MCQs by subject and difficulty (Gemini).
- AI feedback and a score (0-100) for interview answers (Gemini).
- Interview question bank, text-based Practice Mode, and Audio-First sessions
  using browser Text-to-Speech. Interview attempts are appended to history.
- MCQ practice with answer explanations and authenticated attempt history.
- SQL and coding exercise prompts, reference solutions, and saved submissions.
- Private study notes that can be created, edited, and deleted.
- Dashboard and progress page based on saved database activity.
- Responsive pages and clear loading, empty, and error states.

## Technology

- Frontend: React 19, Vite, JavaScript, CSS.
- Backend: Node.js, Express, JavaScript.
- Database: PostgreSQL.
- Authentication: JWT and bcryptjs.
- AI: Google Gemini API.

## Requirements

- Node.js 20 or newer and npm.
- PostgreSQL 13 or newer.

## Database setup

Create a PostgreSQL database for PrepForge and configure the backend connection
in `server/.env`. Example values (replace placeholders; do not commit secrets):

```dotenv
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=prepforge
DB_USER=prepforge_app
DB_PASSWORD=replace-with-a-private-password
JWT_SECRET=replace-with-a-long-random-secret
GEMINI_API_KEY=replace-with-your-gemini-api-key
# Optional: override the default model
# GEMINI_MODEL=
```

Without `GEMINI_API_KEY` the app still runs and saves interview answers, but
question generation and AI feedback are unavailable.

The frontend defaults to `http://localhost:5000` for API requests. Set
`VITE_API_BASE_URL` when running Vite if the backend uses another local URL.

For a **new, empty database**, apply the SQL migrations in order:

```powershell
psql -d prepforge -f server\migrations\000_initial_schema.sql
psql -d prepforge -f server\migrations\001_attempts_foreign_keys.sql
psql -d prepforge -f server\migrations\002_practice_modules.sql
```

For an existing PrepForge database that already has the core tables, back it up
and apply only migrations `001` and `002`. Migration `000` uses
`CREATE TABLE IF NOT EXISTS` to support empty databases; it does not transform
pre-existing table definitions. The migrations are designed to preserve
existing records, add missing constraints/columns/tables, and insert sample
questions only when they are not already present. They can be rerun safely.

Run schema migrations using a database owner/migration account. The application
connection should use a separate least-privilege role limited to the required
tables and operations; never grant it superuser or database-owner privileges.

## Install and run

In one terminal:

```powershell
cd server
npm ci
npm run dev
```

In a second terminal:

```powershell
cd client
npm ci
npm run dev
```

Vite prints the local frontend URL. The backend defaults to port `5000` and
accepts an override through `PORT`.

## API overview

All user-specific endpoints require `Authorization: Bearer <token>`.

| Area | Routes |
| --- | --- |
| Authentication/profile | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/profile`, `PATCH /api/auth/profile` |
| Dashboard | `GET /api/dashboard/stats` |
| Interviews | `POST /api/questions/generate`, `GET /api/questions`, `GET /api/questions/attempts`, `GET /api/questions/:id`, `GET /api/questions/:questionId/answer`, `POST /api/questions/answer` |
| MCQ | `POST /api/mcqs/generate`, `GET /api/mcqs`, `GET /api/mcqs/attempts`, `POST /api/mcqs/answer` |
| SQL/coding practice | `GET /api/practice/:type`, `GET /api/practice/:type/attempts`, `POST /api/practice/:type/attempts` (`type` is `sql` or `coding`) |
| Study notes | `GET /api/notes`, `POST /api/notes`, `PATCH /api/notes/:id`, `DELETE /api/notes/:id` |

Interview and MCQ histories are scoped to the authenticated user. Interview
resubmissions create new attempts rather than replacing older answers. History
screens omit dates, but timestamps remain stored for ordering and reporting.

## Evaluation and execution limitations

- **SQL practice is non-executing.** Submitted SQL is stored as text and is
  never run against the application database. No query results or correctness
  claims are generated.
- **Coding practice is non-executing.** Submitted code is stored as text and
  is not run in Node.js, a browser sandbox, or an external judge.
- **AI feedback is for practice only.** Gemini scores and comments can be
  wrong. If evaluation fails, the answer is still saved and marked as not
  evaluated.
- MCQ scoring uses the stored answer key. AI-generated MCQs may contain mistakes.

Enabling SQL or code execution requires a separately
designed and isolated service with least-privilege access, and resource limits. Do not execute user-submitted SQL using the
PrepForge application database connection.

## Checks

From `client\`:

```powershell
npm run lint
npm run build
```

For backend syntax checks from the repository root:

```powershell
Get-ChildItem server -Recurse -Filter *.js |
  Where-Object { $_.FullName -notmatch '\\node_modules\\' } |
  ForEach-Object { node --check $_.FullName }
```

The project does not currently define a dedicated automated unit-test script.