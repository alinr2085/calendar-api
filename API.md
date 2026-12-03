# Calendar API reference

Base URL: `http://localhost:3000`

Every response is JSON. Errors use NestJS' standard shape:

```json
{ "statusCode": 400, "message": ["date must be a real Gregorian date in YYYY-MM-DD format"], "error": "Bad Request" }
```

## Conventions

| Field | Format | Notes |
|-------|--------|-------|
| `date` | `YYYY-MM-DD` | Gregorian, must be a real date (`2026-02-30` → 400) |
| `startTime` / `endTime` | `HH:mm` | 24h, `startTime < endTime` required |
| `title` | string | 1–100 characters |
| `description` | string? | optional, ≤ 2000 characters |
| Ordering | | all lists: `date` ASC, then `startTime` ASC |

---

## POST /events — ADD

Creates an event. Returns `201` with the stored entity.

```bash
curl -X POST http://localhost:3000/events \
  -H 'Content-Type: application/json' \
  -d '{
    "title": "Design review",
    "description": "UI walkthrough",
    "date": "2026-12-01",
    "startTime": "09:30",
    "endTime": "10:30"
  }'
```

```json
{
  "id": "0f0f0c48-2f5a-4d1b-9a2e-1d0f0d9a3d21",
  "title": "Design review",
  "description": "UI walkthrough",
  "date": "2026-12-01",
  "startTime": "09:30",
  "endTime": "10:30",
  "createdAt": "2026-12-01T10:00:00.000Z"
}
```

Errors: `400` invalid body / inverted range, `409` when 10,000 events already exist.

## DELETE /events?date=&startTime= — REMOVE

Deletes every event starting at that exact slot (conflicting events can share a
start, so the count is returned).

```bash
curl -X DELETE 'http://localhost:3000/events?date=2026-12-01&startTime=09:30'
```

```json
{ "deleted": 1 }
```

Errors: `404` when nothing matches.

## PATCH /events/:id — EDIT

Changes the title only; date and times are immutable.

```bash
curl -X PATCH http://localhost:3000/events/<id> \
  -H 'Content-Type: application/json' \
  -d '{"title": "Design review v2"}'
```

Errors: `404` unknown id, `400` title outside 1–100 characters.

## GET /events/day?date= — LIST

```bash
curl 'http://localhost:3000/events/day?date=2026-12-01'
```

```json
{
  "date": "2026-12-01",
  "count": 2,
  "events": [
    { "id": "…", "title": "Team standup", "description": "daily sync", "date": "2026-12-01", "startTime": "09:00", "endTime": "10:00", "createdAt": "…" },
    { "id": "…", "title": "Design review", "description": "UI walkthrough", "date": "2026-12-01", "startTime": "09:30", "endTime": "10:30", "createdAt": "…" }
  ]
}
```

## GET /events/week?date= — WEEK

Returns the given date plus the following six days (inclusive).

```bash
curl 'http://localhost:3000/events/week?date=2026-12-01'
```

Response shape is identical to `LIST`, with `date` echoing the start of the window.

## GET /events/month?month=YYYY-MM — MONTH

```bash
curl 'http://localhost:3000/events/month?month=2026-12'
```

```json
{ "month": "2026-12", "count": 4, "events": [ … ] }
```

Leap years are handled: `2024-02` ends on the 29th, `2025-02` on the 28th.

## GET /events/search?q= — SEARCH

Case-insensitive substring match on `title` and `description`.

```bash
curl 'http://localhost:3000/events/search?q=design'
```

```json
{ "query": "design", "count": 1, "events": [ { "title": "Design review", … } ] }
```

`%` and `_` in the query are treated literally, not as SQL wildcards.

## GET /events/conflicts?date= — CONFLICTS

Every overlapping pair within the day, plus the de-duplicated events involved.

```bash
curl 'http://localhost:3000/events/conflicts?date=2026-12-01'
```

```json
{
  "date": "2026-12-01",
  "pairs": [
    {
      "first":  { "id": "a…", "title": "Team standup",  "startTime": "09:00", "endTime": "10:00" },
      "second": { "id": "b…", "title": "Design review", "startTime": "09:30", "endTime": "10:30" }
    }
  ],
  "events": [ { "id": "a…" }, { "id": "b…" } ]
}
```

Two events conflict when `first.startTime < second.endTime` **and**
`second.startTime < first.endTime`. Back-to-back events (`10:00–10:30` then
`10:30–11:00`) do **not** conflict.

## GET /events/:id

Convenience lookup used by clients that only keep the id.

## GET /health

```json
{ "status": "ok" }
```
