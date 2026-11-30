# API conventions

What every endpoint in this API has in common. New routes follow these.

## Paths

- Business routes live under `/v1`. A breaking change gets a new prefix, not a changed route.
- `/health`, `/ready`, `/openapi` and `/api/auth/*` are outside the version prefix.
- Plural nouns for collections (`/v1/todos`), the ID for one item (`/v1/todos/:id`). No trailing slash.

## Requests

- Bodies are JSON with `content-type: application/json`.
- Unknown query parameters are ignored. Known ones are validated strictly: a repeated parameter is an error, even when the values match.
- Sessions are cookies set by `/api/auth/*`. A browser on another origin can call the API only if that origin is listed in `CORS_ORIGINS`.

## Responses

| Situation                                               | Status                 |
| ------------------------------------------------------- | ---------------------- |
| Read or update succeeded                                | 200 with the resource  |
| Created                                                 | 201 with the resource  |
| Deleted                                                 | 204 with no body       |
| Body or parameters invalid                              | 422                    |
| Body is not valid JSON                                  | 400                    |
| No session where one is required                        | 401                    |
| The resource does not exist, or belongs to someone else | 404                    |
| Too many requests                                       | 429 with `Retry-After` |
| A dependency is unavailable                             | 503                    |
| Anything unexpected                                     | 500                    |

Someone else's resource is reported as 404, never 403, so the API does not confirm that an ID exists.

## Fields

- Names are `camelCase`.
- IDs are UUID version 7 strings. They sort by creation time.
- Timestamps are ISO 8601 in UTC with milliseconds, for example `2026-11-30T19:39:22.772Z`.
- A response has its own schema. It is never the database row.

## Errors

Every error is RFC 9457 problem details with `content-type: application/problem+json`:

```json
{
  "type": "about:blank#validation",
  "title": "Validation failed",
  "status": 422,
  "detail": "The request did not match the expected shape.",
  "instance": "/v1/todos",
  "requestId": "01a22df9-1dd4-7485-a861-5919e15a4681",
  "errors": [
    { "path": "title", "message": "Title must contain visible characters." }
  ]
}
```

- `type` ends in a stable code a client can switch on: `validation`, `malformed-body`, `unauthenticated`, `not-found`, `todo-not-found`, `rate-limited`, `not-ready`, `internal`.
- `requestId` matches the `x-request-id` response header and every log line for the request.
- `errors` is present for validation failures, one entry per field.

## Lists

Offset pagination, as specified in [the pagination work package](work/todo-pagination/SPEC.md).

| Parameter | Values   | Default |
| --------- | -------- | ------- |
| `limit`   | 1 to 100 | 25      |
| `offset`  | 0 and up | 0       |

The response is `{ "items": [...], "nextOffset": 25 }`. `nextOffset` is `null` on the last page. Request the next page with that offset and the same filters. Items are ordered by ascending ID.

## Headers on every response

- `x-request-id`: the request's ID. Send your own in the request and it is reused when it is 8 to 128 characters of letters, digits, `.`, `:`, `_` or `-`.
- `ratelimit-limit`, `ratelimit-remaining`, `ratelimit-reset`: the client's allowance in the current window.
- Security headers, including a content security policy that allows nothing, since responses are JSON.
