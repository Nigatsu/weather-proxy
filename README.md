# CoverTree — Property Management GraphQL API

NestJS GraphQL backend for managing US property records. On creation, it calls
the [Weatherstack](https://weatherstack.com) `/current` endpoint and persists
the returned `current` block plus latitude/longitude alongside the property.

## Stack

- **Runtime**: Node.js 24, TypeScript 5
- **Framework**: NestJS 10 (official module structure)
- **API**: GraphQL via Apollo (code-first, Apollo Sandbox UI at `/graphql`)
- **Validation**: Zod (custom `ZodValidationPipe`)
- **DB**: SQLite via Prisma
- **HTTP**: `@nestjs/axios`
- **Tests**: Vitest
- **Container**: Docker + Docker Compose

## User stories covered

| # | Story | Done |
|---|---|---|
| 1 | Query all properties | ✅ |
| 2 | Sort properties by creation date | ✅ |
| 3 | Filter by city / zip / state (partial match) | ✅ |
| 4 | Query single property | ✅ |
| 5 | Create property (US, weather fetched on create) | ✅ |
| 6 | Delete property | ✅ |
| 7 | All required fields stored (id, city, street, state, zipCode, weatherData, lat, long) | ✅ |

## Quick start (Docker)

```bash
cp .env.example .env
# edit .env: set API_TOKEN and WEATHERSTACK_API_KEY
docker compose up --build
```

API at `http://localhost:3000/graphql`.

## Quick start (local)

```bash
cp .env.example .env
npm install
npx prisma db push          # sync SQLite schema (creates ./data/dev.db)
npm run start:dev
```

## Auth

Every request requires:

```
Authorization: Bearer <API_TOKEN>
```

`API_TOKEN` is read from `.env`. Comparison is constant-time. (MVP — production
would use proper JWT/OAuth.)

## Calling the API

Apollo Sandbox is served at [http://localhost:3000/graphql](http://localhost:3000/graphql)
— interactive query explorer, schema docs, autocomplete. Set the header in the
"Headers" tab:

```json
{ "Authorization": "Bearer <API_TOKEN>" }
```

### Sample queries

**Create**:
```graphql
mutation {
  createProperty(input: {
    city: "New York"
    street: "350 Fifth Avenue"
    state: "NY"
    zipCode: "10118"
  }) {
    id
    city
    street
    state
    zipCode
    lat
    long
    weatherData
    createdAt
  }
}
```

**List with filter + sort**:
```graphql
query {
  properties(
    filter: { city: "Fount", state: "AZ" }
    sort: { field: CREATED_AT, direction: DESC }
  ) { id city zipCode createdAt }
}
```

**Get one**:
```graphql
query { property(id: "xxx") { id city weatherData } }
```

**Delete**:
```graphql
mutation { deleteProperty(id: "xxx") { id } }
```

### curl example

```bash
curl -X POST http://localhost:3000/graphql \
  -H "Authorization: Bearer $API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"query":"query { properties { id city } }"}'
```

## Behavior notes

- **Weather fetch failure** → property still persisted with `weatherData=null`,
  `lat=null`, `long=null`. Warning logged. (Product decision.)
- **Filter** is partial substring match (SQLite `LIKE`, ASCII case-insensitive).
- **Sort** field currently restricted to `CREATED_AT`.
- **State** input auto-uppercased and validated as 2 letters; **zipCode** as 5 digits.

## Tests

```bash
npm test            # one-shot
npm run test:watch  # watch
npm run test:cov    # coverage
```

Covered:
- `PropertiesService` — create (happy + weather-fail), list, get, delete, NotFound paths, corrupted JSON.
- `WeatherService` — success, error payload, network failure.
- `AuthGuard` — valid / missing / wrong scheme / wrong token.
- `createPropertySchema` — zip, state, blank validation.

## Project layout

```
src/
├── main.ts
├── app.module.ts
├── config/env.ts                # Zod-validated environment
├── auth/                        # Bearer guard (global via APP_GUARD)
├── database/                    # Prisma service + global module
├── weather/                     # Weatherstack client
├── properties/
│   ├── properties.module.ts
│   ├── properties.resolver.ts   # GraphQL surface
│   ├── properties.service.ts    # Use cases
│   ├── properties.repository.ts # Prisma boundary
│   ├── dto/                     # Zod schemas + GraphQL input types
│   └── entities/property.entity.ts
└── common/zod-validation.pipe.ts
prisma/schema.prisma
```

## Architecture decisions

- **Code-first GraphQL** keeps the schema close to the TypeScript types and
  avoids a parallel SDL file going stale.
- **Repository layer** isolates Prisma so the service stays unit-testable with
  trivial mocks (no Prisma test container needed).
- **Zod schemas live next to GraphQL inputs** — single source of truth for
  validation rules; pipe runs before resolver.
- **Weather failures degrade, don't reject** — a transient Weatherstack outage
  must not block property creation.
- **SQLite** keeps the assignment self-contained (one file, one container).
