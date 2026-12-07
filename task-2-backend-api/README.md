# DecodeLabs Project 2: Backend API Development

A small, production-minded REST API built with **Node.js + Express** for the DecodeLabs Full Stack Development Industrial Training Kit (Batch 2026).

> Project 1 was the skin. Project 2 is the life.

## What this covers (kit requirements)

| Requirement | Where |
|---|---|
| Create API endpoints (GET / POST) | `src/routes/users.js` |
| Handle user input and responses | JSON in / JSON out, `express.json()` |
| Validate basic data | `src/validators/user.js` (syntactic + semantic) |
| Beyond CRUD (portfolio extras) | rate limiting, central error handler, request logging, tests, pagination |

## Quick start

```bash
npm install
npm test          # run the test suite (Node's built-in test runner)
npm start         # http://localhost:3000
npm run dev       # auto-restart on file changes
```

Requires Node.js 18 or newer. Copy `.env.example` to `.env` if you want to change settings (export them in your shell, or use `node --env-file=.env src/server.js` on Node 20+).

## Endpoints

| Method | Path | Success | Errors |
|---|---|---|---|
| GET | `/api/health` | 200 | 429 |
| GET | `/api/users?search=&page=&limit=` | 200 | 400, 429 |
| GET | `/api/users/:id` | 200 | 400, 404 |
| POST | `/api/users` | 201 (+ `Location`) | 400, 409, 413, 415 |
| PUT | `/api/users/:id` | 200 | 400, 404, 409 |
| DELETE | `/api/users/:id` | 204 | 400, 404 |

Full request/response examples: [`docs/API.md`](docs/API.md).
Concept explanations from the slides: [`docs/CONCEPTS.md`](docs/CONCEPTS.md).

## Try it

```bash
curl -i http://localhost:3000/api/users

curl -i -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Grace Hopper","email":"grace@example.com","age":45}'

# Trigger validation errors on purpose
curl -i -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"A","email":"not-an-email"}'
```

## Project structure

```
src/
  app.js                  App factory (middleware order, routes)
  server.js               Entry point + graceful shutdown
  store.js                In-memory data layer (swap for a DB in Project 3)
  errors.js               ApiError class
  routes/users.js         Resource endpoints
  validators/user.js      Input validation and sanitising
  middleware/
    rateLimiter.js        429 protection
    requestLogger.js      Method, URL, status, latency
    errorHandler.js       404 + uniform JSON errors
test/users.test.js        End-to-end API tests
docs/                     API reference and concept notes
```

## Design decisions

- **Uniform error shape** so clients never guess: `{ "error": { "code", "message", "details?" } }`.
- **Whitelisting** in the validator drops unknown fields (prevents mass assignment).
- **No stack traces** leak to clients; unexpected errors become a generic 500.
- **Data layer isolated** in `store.js`, so moving to a database later only touches one file.

## Git workflow used

Work is committed in small, meaningful steps (see `git log`). Suggested next steps: create a GitHub repo, then `git remote add origin <url>` and `git push -u origin main`.

## Ideas to extend

- Authentication (JWT) and role-based authorization (401 / 403)
- Persist to SQLite/PostgreSQL/MongoDB
- OpenAPI/Swagger spec
- Docker + CI running `npm test`
