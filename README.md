[Read in English](./README.en.md)

# TripFinance Backend (`driver-backend`)

API REST do aplicativo **TripFinance**, responsável por autenticação JWT, persistência de corridas, telemetria multi-região (**BR / US**) e sincronização offline-first com idempotência via `clientUuid`.

## Arquitetura e Stack

- **Framework:** NestJS (TypeScript)
- **ORM:** Prisma (`src/prisma/schema.prisma`)
- **Banco de Dados:** PostgreSQL (Supabase)
- **Autenticação:** JWT com guard (`src/auth/jwt-auth.guard.ts`)
- **Testes:** Jest

## Principais Funcionalidades

- **Autenticação (`/auth`):** cadastro (`/auth/signup`) e login (`/auth/signin`) com retorno de `access_token` (JWT).
- **Resolução de Identidade (`User` ↔ `Driver`):** o `TripsService` resolve automaticamente o proprietário do registro mesmo quando o token envia `Driver.id` (UUID), e-mail ou ID numérico de `User` (ex.: `1`), vinculando ou criando o registro correspondente em `Driver`.
- **Idempotência (`clientUuid`):** requisições `POST /trips` com o mesmo `clientUuid` não duplicam corridas no banco. Se o registro já existir para o mesmo motorista, a API retorna o registro existente informando que a idempotência foi aplicada; se pertencer a outro motorista, retorna `401 Unauthorized`.
- **Telemetria Multi-Região (`BR` / `US`):** suporte a `country`, `baseFare`, `tips`, `fareAmount`, `distance`, `hours`, `timezone` e `tripDate` (com conversão UTC via `convertToUTC` quando `tripDate` não é informado).

## Estrutura Principal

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