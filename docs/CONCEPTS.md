# Concepts from the Project 2 Kit, Explained

## 1. The IPO model (Input, Process, Output)
Every endpoint is a small machine: take **input** (URL, query, JSON body), **process** it (validate, apply rules, read/write data), return **output** (status code + JSON). "Control the inputs, predict the outputs." In this repo: `POST /api/users` takes a body, validates and checks uniqueness, then returns 201 with the new user.

## 2. Bridging the synaptic gap
The network between browser and server has three realities:
- **Latency**: requests are slow and can fail, so keep responses small and fast.
- **Statelessness**: each request must carry everything the server needs; the server remembers nothing between calls. That is why IDs go in the URL and data in the body.
- **Resilience**: expect failures; return clear errors and shut down gracefully (`server.js`).

## 3. HTTP methods
| Method | Purpose | Safe | Idempotent |
|---|---|---|---|
| GET | Retrieve | Yes | Yes |
| POST | Create | No | No (two POSTs make two users) |
| PUT | Replace/update | No | Yes (same PUT twice = same result) |
| DELETE | Remove | No | Yes (end state is the same) |

## 4. RESTful naming
**Resources are nouns, methods are verbs.** Use `GET /users`, `POST /users`, `GET /users/{id}/posts`. Avoid `GET /getUsers`, `POST /createUser`, or `/users.xml`.

## 5. The Gatekeeper Rule: never trust the client
- **Syntactic validation**: is the format right? (string vs number, valid email, valid JSON). See `validators/user.js`.
- **Semantic validation**: is the logic valid? (email already taken, user exists). See `routes/users.js`.
Also: whitelist fields, cap body size, check Content-Type.

## 6. JSON, the neurotransmitter
Lightweight, machine-parsable and human-readable. Keys are double-quoted strings, values can be strings, numbers, booleans, null, arrays or nested objects.

## 7. Status codes: don't make the client guess
`1xx` info, `2xx` success, `3xx` redirect, `4xx` client error, `5xx` server error.
| Code | Use |
|---|---|
| 201 | Resource created (POST) |
| 204 | Success, nothing to return (DELETE) |
| 400 | Malformed/invalid request |
| 401 | Not authenticated (who are you?) |
| 403 | Authenticated but not allowed |
| 404 | Not found |
| 429 | Too many requests |
| 500 | Our bug, not the client's |

## 8. Security and resilience
- **AuthN** = identity, **AuthZ** = permissions. (Not implemented in this project; a natural extension.)
- **Statelessness** lets servers restart or scale without losing sessions.
- **Circuit breakers** isolate failing dependencies. Our rate limiter is a cousin: it protects the system from overload.

## 9. Documentation and DX
"If it isn't documented, it doesn't exist." Your users are other developers: be predictable, give runnable examples (see `docs/API.md`).

## 10. Gateway architecture (looking ahead)
As systems grow, an API gateway centralizes auth, rate limiting and routing in front of many microservices. The middleware here (rate limiter, error handler) is the same idea at small scale.

## 11. Portfolio impact: beyond CRUD
Employers want to see low latency, high availability and error resilience: tests, consistent errors, rate limiting, logging and docs, all present in this repo.
