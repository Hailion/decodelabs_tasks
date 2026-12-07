# API Reference

Base URL: `http://localhost:3000`. All bodies are JSON (`Content-Type: application/json`).

## Error format (all errors)

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Invalid user data",
    "details": [{ "field": "email", "message": "email is required and must be a valid email address" }]
  }
}
```

`details` appears only for validation errors.

## User object

| Field | Type | Rules |
|---|---|---|
| id | integer | assigned by server |
| name | string | required, 2-50 chars (trimmed) |
| email | string | required, valid format, unique, stored lowercase |
| age | integer | optional, 0-120 |

## GET /api/users

Query: `search` (name/email substring), `page` (default 1), `limit` (default 10, max 100).

```bash
curl "http://localhost:3000/api/users?search=ada&page=1&limit=5"
```
```json
{ "data": [{ "id": 1, "name": "Ada Lovelace", "email": "ada@example.com", "age": 36 }],
  "meta": { "total": 1, "page": 1, "limit": 5 } }
```

## GET /api/users/:id

`200` with `{ "data": user }`, `400 INVALID_ID`, or `404 USER_NOT_FOUND`.

## POST /api/users

```bash
curl -i -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Grace Hopper","email":"grace@example.com","age":45}'
```
```
HTTP/1.1 201 Created
Location: /api/users/3
```
```json
{ "data": { "id": 3, "name": "Grace Hopper", "email": "grace@example.com", "age": 45 } }
```

Errors: `400 VALIDATION_FAILED` / `INVALID_JSON`, `409 EMAIL_TAKEN`, `413 PAYLOAD_TOO_LARGE` (over 10kb), `415 UNSUPPORTED_MEDIA_TYPE`.

## PUT /api/users/:id

Replaces the whole user (send all required fields). `200`, or `400`, `404`, `409`.

## DELETE /api/users/:id

`204` with no body, or `400`, `404`.

## Rate limiting

Every `/api` response carries `X-RateLimit-Limit` and `X-RateLimit-Remaining`. When the limit is exceeded you get `429 RATE_LIMITED` with a `Retry-After` header (seconds).

## Status codes used

| Code | Meaning here |
|---|---|
| 200 | OK |
| 201 | Created |
| 204 | Deleted, no content |
| 400 | Bad input (JSON, ID, query, validation) |
| 404 | User or route not found |
| 409 | Email already exists |
| 413 | Body too large |
| 415 | Wrong Content-Type |
| 429 | Too many requests |
| 500 | Unexpected server error |
