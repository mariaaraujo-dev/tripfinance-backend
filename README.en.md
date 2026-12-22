[Leia em Português](./README.md)

# TripFinance Backend (`driver-backend`)

REST API for the **TripFinance** application, responsible for JWT authentication, trip persistence, multi-region telemetry (**BR / US**), and offline-first synchronization with idempotency via `clientUuid`.

## Architecture & Stack

- **Framework:** NestJS (TypeScript)
- **ORM:** Prisma (`src/prisma/schema.prisma`)
- **Database:** PostgreSQL (Supabase)
- **Authentication:** JWT with guard (`src/auth/jwt-auth.guard.ts`)
- **Testing:** Jest

## Key Features

- **Authentication (`/auth`):** sign-up (`/auth/signup`) and sign-in (`/auth/signin`) returning an `access_token` (JWT).
- **Identity Resolution (`User` ↔ `Driver`):** `TripsService` resolves the record owner whether the token provides a `Driver.id` (UUID), an email address, or a numeric `User` ID (e.g., `1`), linking or creating the corresponding `Driver` record.
- **Idempotency (`clientUuid`):** duplicate `POST /trips` requests sharing the same `clientUuid` do not create duplicate rows. If the record already belongs to the same driver, the API returns it indicating idempotency was applied; if it belongs to another driver, it returns `401 Unauthorized`.
- **Multi-Region Telemetry (`BR` / `US`):** supports `country`, `baseFare`, `tips`, `fareAmount`, `distance`, `hours`, `timezone`, and `tripDate` (with UTC conversion via `convertToUTC` when `tripDate` is omitted).

## Project Structure

```text
src/
├── auth/
│   ├── auth.service.ts
│   ├── auth.controller.ts
│   └── jwt-auth.guard.ts
├── prisma/
│   ├── schema.prisma
│   ├── prisma.service.ts
│   └── migrations/
│       ├── 20261219161600_init/
│       └── 20261219162000_add_trip_telemetry_idempotency/
├── utils/
│   └── timezone.util.ts
├── create-trip.dto.ts
├── update-trip.dto.ts
├── trips.controller.ts
├── trips.service.ts
└── main.ts