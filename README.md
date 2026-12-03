# Calendar API

A Google Calendar–style event management REST API built with **NestJS**, **TypeORM** and **PostgreSQL**.

## Features

- Create, delete and rename events
- Day / week / month agenda views
- Keyword search across title and description
- Overlap (conflict) detection with an `O((n + k) log n)` sweep algorithm
- Hard limits enforced by the service: **10,000 events** per instance, **100 characters** per title

All dates are Gregorian `YYYY-MM-DD`; all times are zero-padded 24h `HH:mm`.
Every list response is ordered by `date`, then `startTime`.

## Quick start

```bash
cp .env.example .env
docker compose up -d db          # PostgreSQL on host port 5434 (see note)
npm install
npm run start:dev                # API on :3000
```

Or run everything in containers:

```bash
docker compose up --build        # API on :3000, PostgreSQL on :5434
```

> The bundled database is published on **5434** because a locally installed
> PostgreSQL usually owns 5432. `.env.example` already points there — change
> `DB_PORT` (and `DB_HOST`, `DB_USER`, …) to use an existing server instead.

## Tests

```bash
npm test          # unit tests: conflict algorithm, date maths, service limits
npm run test:e2e  # HTTP tests against a real PostgreSQL (needs the db container)
```

## Postman

`postman/` holds pre-request and test scripts for every endpoint plus an
importable `collection.json`. See [postman/README.md](./postman/README.md).

```bash
npx newman run postman/collection.json   # 12 requests, 51 assertions
```

## API

| Method | Path | Operation |
|--------|------|-----------|
| `POST` | `/events` | ADD an event |
| `DELETE` | `/events?date=&startTime=` | REMOVE a slot |
| `PATCH` | `/events/:id` | EDIT the title |
| `GET` | `/events/day?date=` | LIST a day |
| `GET` | `/events/week?date=` | WEEK (date + 6 days) |
| `GET` | `/events/month?month=YYYY-MM` | MONTH |
| `GET` | `/events/search?q=` | SEARCH title/description |
| `GET` | `/events/conflicts?date=` | CONFLICTS for a day |
| `GET` | `/health` | liveness probe |

Full request/response examples: [API.md](./API.md).

### Examples

```bash
curl -X POST http://localhost:3000/events \
  -H 'Content-Type: application/json' \
  -d '{"title":"Design review","description":"UI walkthrough","date":"2026-12-01","startTime":"09:30","endTime":"10:30"}'

curl 'http://localhost:3000/events/day?date=2026-12-01'
curl 'http://localhost:3000/events/week?date=2026-12-01'
curl 'http://localhost:3000/events/month?month=2026-12'
curl 'http://localhost:3000/events/search?q=design'
curl 'http://localhost:3000/events/conflicts?date=2026-12-01'
curl -X PATCH http://localhost:3000/events/<id> -H 'Content-Type: application/json' -d '{"title":"Design review v2"}'
curl -X DELETE 'http://localhost:3000/events?date=2026-12-01&startTime=09:30'
```

## Design notes

- **Time as `varchar(5)`.** `HH:mm` strings sort lexicographically exactly like
  they sort chronologically, so day/week/month queries are plain range scans on
  the composite index `(date, startTime)` with no casts and no timezone drift.
  Validation keeps the format canonical.
- **Conflict detection.** Events of a day are sorted by start time and swept with
  a min-heap keyed on end time; an event is compared only with intervals still
  open at its start. Touching intervals (`10:00–10:30`, `10:30–11:00`) are not
  conflicts.
- **Months are real months.** `month=2026-02` respects leap years; `2026-02-30`
  is rejected before it reaches the database.
- **Capacity.** The 10,000 ceiling is checked in the service and surfaces as
  `409 Conflict`; the title length is enforced by both DTO validation and the
  column definition.

## Project layout

```
src/
  main.ts                 bootstrap + global ValidationPipe
  app.module.ts           config, TypeORM connection
  health.controller.ts
  common/
    date.util.ts          date maths + format regexes
    is-calendar-date.validator.ts
  events/
    event.entity.ts
    events.controller.ts  HTTP layer
    events.service.ts     business rules
    conflict.util.ts      overlap sweep algorithm
    dto/                  request contracts
test/
  events.e2e-spec.ts      end-to-end HTTP suite
```
