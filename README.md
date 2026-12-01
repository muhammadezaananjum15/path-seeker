# PathSeeker — Career Passport

PathSeeker is a career guidance application for students, graduates, and working professionals. It brings career discovery, assessments, learning resources, job listings, career stories, saved items, and AI-assisted guidance into one product.

## Project structure

- `src/app/` contains the Next.js App Router frontend and its route handlers.
- `server/src/` contains the Express API, Mongoose models, authentication, and feature routes.
- `legacy/vite-pages/` contains retained screens from the earlier frontend.
- `docs/` contains design and implementation notes.

The frontend and API run as separate services during development. The API requires MongoDB and will not start with JSON or in-memory persistence.

## Technology

- Next.js 16, React 19, TypeScript, Tailwind CSS
- Node.js, Express 4, MongoDB, and Mongoose
- JWT authentication, bcryptjs password hashing, and Nodemailer
- Gemini integrations use the existing `@google/generative-ai` package

## Run locally

Use Node.js 20 or newer and a local MongoDB instance or an isolated MongoDB Atlas database.

1. Install root dependencies with `npm install`.
2. Copy `.env.example` to `.env` if you need to change the local API URL.
3. Copy `server/.env.example` to `server/.env`.
4. Set `MONGO_URI`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET`. Use independent random signing secrets of at least 32 characters.
5. Start the API in one terminal with `npm run dev` from `server/`.
6. Start the frontend in another terminal with `npm run dev` from the repository root.

For a first administrator account, set `ADMIN_BOOTSTRAP_ENABLED=true`, `ADMIN_EMAIL`, and a unique `ADMIN_PASSWORD` of at least 16 characters. After the first successful startup, set the bootstrap flag back to `false`. Public registration cannot create an admin account.

The backend example file lists optional mail, content, and AI provider settings. Do not place server credentials in `NEXT_PUBLIC_*` variables or frontend code.

## AI provider status

- Gemini is used by existing application features through backend routes. It is the intended provider for direct, single-request guidance.
- The existing Claude endpoints use the Anthropic Messages API. Claude Managed Agents sessions, ownership, lifecycle handling, and streaming are not implemented yet.
- Google Gemini Enterprise Agent Platform lifecycle APIs are not wired into the application. These operations require a Google Cloud project, location, and IAM/Application Default Credentials; an API key by itself does not authorize agent lifecycle management.

The three provider credentials shared in chat should be revoked and replaced before use. Configure replacements only in a secure secret store or the ignored backend environment file. The example templates contain no credentials.

## Database and security notes

MongoDB is required at startup. The API fails closed when the connection or JWT secrets are unavailable. Authentication resolves users from MongoDB, ignores role claims in access tokens, rotates persisted refresh tokens, rate-limits sign-in and verification requests, and limits public CORS origins to `CLIENT_URL`.

`npm run seed` is destructive. It refuses to run unless `ALLOW_DESTRUCTIVE_SEED=true` and the MongoDB database name ends in `_seed`; use an isolated database only.

## Checks

From the repository root:

```sh
npm run lint
npm run build
```

The backend currently has no automated test suite. MongoDB persistence, full role isolation, provider calls, and production deployment still require integration verification against isolated service credentials and databases.

## License

No repository-wide license is included yet. The ownership and licensing terms of bundled artwork and other third-party materials need to be confirmed before publishing an MIT license for the repository.
