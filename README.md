# PathSeeker

PathSeeker is a full-stack career exploration and guidance platform built for people navigating a changing technology industry. It combines a six-dimension career check-in, AI-assisted guidance and 90-day roadmaps, live hot-topic engineering blogs, trending GitHub repositories, curated career videos, and a full administrator console backed by MongoDB.

## Project Structure

- `frontend/`: Next.js App Router application (`src/app/`), editorial UI components (`src/components/site/`), assessment scoring (`src/lib/assessment.ts`), and server-side API proxies (`src/app/api/`).
- `backend/`: Express API (`src/server.js`), Mongoose models (`src/models/`), controllers (`src/controllers/`), AI and discovery services (`src/services/`), AES-256-GCM key vault (`src/utils/cryptoVault.js`), and integration tests (`src/tests/`).

## Prerequisites

- Node.js 20 or newer
- A MongoDB database (MongoDB Atlas or local MongoDB)

## Local Setup

1. Install dependencies for both services:

```bash
npm run install:all
```

2. Configure `backend/.env` using `backend/.env.example` as a reference:
   - Set `MONGO_URI` to your MongoDB connection string.
   - Set `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` (each at least 32 characters).
   - Add any AI and discovery provider keys (`GEMINI_API_KEY`, `GOOGLE_AGENT_PLATFORM_API_KEY`, `ANTHROPIC_API_KEY`, `YOUTUBE_API_KEY`, `TAVILY_API_KEY`, `GOOGLE_SEARCH_API_KEY`, `GOOGLE_SEARCH_CX`, `SERPAPI_KEY`).
   - Optionally enable `ADMIN_BOOTSTRAP_ENABLED=true` with `ADMIN_EMAIL` and `ADMIN_PASSWORD` (at least 16 characters) for initial administrator creation.

3. Configure `frontend/.env.local` (or deployment environment variables) with:

```env
PATHSEEKER_API_BASE_URL=http://127.0.0.1:5000/api
```

4. Start both the frontend and backend in development mode:

```bash
npm run dev
```

## Security Model

- All third-party AI and search API keys remain strictly on the backend and are never exposed to browser code.
- Administrators can also store or rotate provider API keys inside MongoDB via the encrypted key vault (`AES-256-GCM`), which only returns masked previews to the admin UI.
- Express applies rate limiting on `/api` and `/api/auth`, strips MongoDB query operators (`$` and `.` keys) from incoming payloads, enforces strict CORS origins via `CLIENT_URL`, and verifies JWTs and `admin` role permissions from MongoDB on every protected request.

## Testing & Verification

Run the backend test suite (authentication, persistence, isolation, and admin CRUD):

```bash
npm test
```

Run frontend linting and production build:

```bash
npm run lint
npm run build
```

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
