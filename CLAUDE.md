# Online Debates

Platform for 1-on-1 video debates: users pick a subject, book time slots, and join
a video session (WebRTC via mediasoup) with chat.

# Project structure

- `api/` - NestJS 11 backend (TypeORM + MariaDB, Redis cache, Socket.IO, mediasoup)
- `client/` - Nuxt 4 user frontend (Nuxt UI, Pinia, i18n, mediasoup-client)
- `admin/` - Nuxt 4 admin panel (Nuxt UI, Pinia)

Each part is a separate npm project: run commands from its own directory.
They share no code; API response types are duplicated on the frontends.

Versions: Node.js 22, MariaDB 11.8, Redis 8.

# Commands

## api/
- `npm run start:dev` - dev server with watch
- `npm run build` - build to `dist/`
- `npm run lint` - eslint with `--fix`
- `npm run test` / `npm run test:e2e` - jest (few tests exist)
- Generate migration:
  `npx typeorm-ts-node-commonjs migration:generate --dataSource=./src/db/datasource.ts src/db/migrations/<name>`
- Run migrations:
  `npx typeorm-ts-node-commonjs migration:run --dataSource=./src/db/datasource.ts`

## client/ and admin/
- `npm run dev`, `npm run build`, `npm run lint`, `npm run typecheck`
- also `npm run lint:fix`, `npm run format`, `npm run format:check`

Config is in `.env` files (api has `.env.example`). Never commit `.env` or `dist/`.

# Backend architecture (api/src)

The backend is organized into feature modules and infrastructure modules.

## Feature modules
`user`, `categories`, `subjects`, `slots`, `sessions`, `support`, `admin`

Layout, e.g. `src/categories/`:
- `*.controller.ts` - HTTP endpoints; delegate to the service.
  Admin endpoints live in separate `admin-*.controller.ts` files.
- `dto/` - request DTOs with class-validator.
- `service/*.service.ts` - business logic; uses infrastructure services.
- `*.gateway.ts` - Socket.IO gateways (`user`, `sessions`).
- `*.schedule.ts` - cron jobs (`@nestjs/schedule`).

Controllers receive HTTP requests and delegate business operations to services.
DTOs define the shape and validation of data at the API boundary.

## Infrastructure modules
- `src/db/<entity>/` - one module per table:
  - `<entity>.entity.ts` - TypeORM entity (database model)
  - `<entity>.service.ts` - repository; class named `<Entity>ServiceDb`,
    contains all queries and writes
  - `<entity>.mapper.ts` - static `toDomain(...)` etc., converts entities to
    domain types and back
  - `interfaces/` - domain types (`<Entity>DomainInterface`) used by feature services
- `src/db/datasource.ts` - TypeORM datasource for migrations. Register new entities
  here AND in `src/app.module.ts` (`TypeOrmModule.forRoot` entities, used at runtime).
- `src/db/migrations/` - migrations (`synchronize` is off, schema changes need a migration).
- `src/integrations/` - external integrations: `mailer`, `webRTC` (mediasoup).

## Adding or changing a feature
- Add HTTP endpoints and their DTOs to the corresponding feature module.
- Put business rules and decisions in the feature service.
- Put database queries and writes in the `*ServiceDb` in `src/db/<entity>/`.
  Feature services must not use TypeORM repositories directly.
- Keep conversions between entities and domain types in the mapper.
- New table or column: change the entity, then generate a migration.
- To create a new feature, entity or integration use the `new-api-feature` skill
  (`.claude/skills/new-api-feature/`), which has templates.

## WebRTC
Each session has its own mediasoup router kept in memory in `WebRTCService`.
Every user has a send and a receive transport on backend and frontend;
producers/consumers are created on the backend, the frontend calls
`produce`/`consume`. New producers are announced to the other user via WebSocket.
Consumers are created paused and resumed after the frontend creates its side.
Full flow (in Ukrainian): `api/README.md`.

# Frontends (client/app, admin/app)

- `pages/` - routes, `components/` - components, `guards/` - route guards
- `store/<feature>/` - Pinia stores; **all API calls happen in stores**, via
  `useApiFetch` (`libs/useApiFetch.ts` in client, `libs/use-api-fetch.ts` in admin),
  which adds the Bearer token and handles 401.
  Request/response types live in `store/<feature>/interfaces/`.
- `utils/` - helper functions, `libs/` - abstractions
- client: Socket.IO via `nuxt-socket-io` (sockets `sessions`, `user`),
  `plugins/socket.client.ts`.
- client i18n: `client/i18n/locales/{en,uk,ru}.json`, strategy `no_prefix`.
  Any new user-facing text must be added to all three locales.

# Code style
All three projects share one Prettier config (`.prettierrc`): 4 spaces, double quotes,
semicolons, trailing commas, width 100. ESLint runs Prettier via `eslint-plugin-prettier`;
in client/admin the Nuxt stylistic rules are disabled (`eslint.config.stylistic: false`
in `nuxt.config.ts`). Keep the configs identical when changing one.
Run `npm run lint` (api) or `npm run lint:fix` (client/admin) in each project you changed.

# Review
After a non-trivial change, before reporting it done, run the matching subagent:
- `api-reviewer` for changes in `api/`
- `frontend-reviewer` for changes in `client/` or `admin/`
Both are read-only; fix their verified findings yourself. Skip them for tiny edits.
