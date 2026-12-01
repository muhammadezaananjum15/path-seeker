# PathSeeker — Career Passport

PathSeeker is a full-stack career exploration app with an interest quiz, career guidance, learning resources, articles, and saved user content.

## Project layout

- `frontend/` contains the Next.js app, UI, assets, and frontend dependencies.
- `backend/` contains the Express API, MongoDB models, authentication, uploads, and server-only provider integrations.
- `start-dev.js` starts both local services from the repository root.

## Local setup

Use Node.js 20 or newer and MongoDB (local or an isolated Atlas database).

1. Run `npm run install:all` from the repository root.
2. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET`. Each JWT secret must be an independent random value of at least 32 characters.
3. Start both applications with `npm run dev` from the repository root. The frontend is at `http://localhost:3000`; the API is at `http://localhost:5000`.
4. To run only one service, use `npm run dev` inside `frontend/` or `backend/`.

The API refuses to start without MongoDB and secure JWT secrets. There is no JSON or in-memory account fallback. In development, email verification codes are shown in the registration screen when SMTP is not configured. Production email verification requires working SMTP settings.

For a first administrator account, set `ADMIN_BOOTSTRAP_ENABLED=true`, `ADMIN_EMAIL`, and a unique `ADMIN_PASSWORD` of at least 16 characters. After the first successful startup, turn the bootstrap flag off. Public registration cannot create an administrator.

## Provider keys and where they are used

Keep provider credentials only in the ignored file `backend/.env` or a managed secret store. Never use `NEXT_PUBLIC_*` for secrets. The file `backend/.env.example` lists the supported variable names without credentials.

- `GOOGLE_AGENT_PLATFORM_API_KEY` powers the signed-in career quiz's generated guidance through Agent Platform's Gemini `generateContent` endpoint. `GEMINI_API_KEY` is the fallback for that feature and is also read by the other Gemini integrations, including career tips, roadmaps, and article generation.
- `ANTHROPIC_API_KEY` is read by the backend Claude guidance routes. Those routes currently call the Claude Messages API. A Claude Managed Agents runtime also needs a configured agent and session lifecycle; `ANTHROPIC_AGENT_ID` alone does not implement that runtime.
- `GOOGLE_CLOUD_PROJECT`, `GOOGLE_CLOUD_LOCATION`, and Application Default Credentials are used for project based Agent Platform access. The career quiz uses the express-mode `generateContent` endpoint when `GOOGLE_AGENT_PLATFORM_API_KEY` is present; other Agent Platform operations can require a project, IAM role, and ADC.
- `YOUTUBE_API_KEY`, `GOOGLE_SEARCH_API_KEY`, `GOOGLE_SEARCH_CX`, `TAVILY_API_KEY`, and `SERPAPI_KEY` are optional backend content/search integrations.

The keys pasted into chat should be revoked and replaced. The implementation reads replacement credentials from backend environment variables and does not contain those pasted values.

## Run and deploy

The frontend is a Next.js application rooted at `frontend/`. Configure a frontend deployment with that project root. Set `PATHSEEKER_API_BASE_URL` in the frontend deployment to the deployed API URL ending in `/api`. Deploy `backend/` as a separate Node service with its own MongoDB URI and provider secrets. The API no longer serves the frontend build.

## Database and security

Accounts, profiles, quiz maps, bookmarks, and other API resources use MongoDB. Authentication resolves the account from the database, hashes passwords, ignores role claims from client tokens, and rotates persisted refresh tokens. The API limits allowed origins through `CLIENT_URL`.

`npm --prefix backend run seed` is destructive. It refuses to run unless `ALLOW_DESTRUCTIVE_SEED=true` and the MongoDB database name ends in `_seed`; use an isolated database only.

## Checks

From the repository root, run `npm run lint`, `npm run build`, and `npm test`.

## License

No repository-wide license is included yet. Confirm the ownership and license terms of bundled artwork and other third-party materials before publishing one.
