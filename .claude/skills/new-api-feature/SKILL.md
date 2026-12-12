---
name: new-api-feature
description: Create a new feature, database entity or external integration in the NestJS backend (api/) following the project architecture - feature module with controller/DTO/service, a module per entity in src/db, integrations in src/integrations, mapper, migration and registration. Use when adding a new module, endpoint group, table/entity or third-party integration to api/.
argument-hint: "<feature description>"
---

# New API feature

Build a new piece of the NestJS backend in `api/src` by the project architecture.
Templates with a complete working example (`Note` entity, `notes` feature) are in
`templates/` next to this file: read the ones you need and adapt them, do not
invent a different structure.

## Architecture rules

1. **One module per area of responsibility.** A feature module
   `src/<feature>/` (plural kebab-case: `notes`, `slots`, `support`) owns one domain
   area: its controllers, DTOs and service. Do not put unrelated endpoints into an
   existing module; do not split one area across modules.
2. **Business logic lives in the module's service** `src/<feature>/service/<feature>.service.ts`.
   Controllers only parse input and call the service. Every rule, check and decision
   (ownership, statuses, limits, time calculations) is in the service.
3. **Database access: a module per entity in `src/db/<entity>/`** (singular:
   `note`, `category`). It holds the entity, the repository class `<Entity>ServiceDb`,
   the mapper and domain interfaces. Feature services use only `<Entity>ServiceDb`,
   never TypeORM `Repository`/`EntityManager`/entities directly.
4. **External integrations: a module per service in `src/integrations/<name>/`**
   (like `mailer`, `webRTC`). It wraps the external API/SDK, reads config from
   `ConfigService`, contains no business rules, and is imported by feature modules
   that need it.

## Step 0: plan, then confirm

From the request ($ARGUMENTS), work out and show the user a short plan before
writing code:
- feature module name and endpoints (method, path, guard: user / admin / public);
- entities: new or changed, their columns and relations;
- integrations: new or existing;
- which existing modules are affected.

Look at similar existing modules first (`src/support`, `src/categories`,
`src/db/support`, `src/db/category`, `src/integrations/mailer`) and reuse existing
`*ServiceDb` modules instead of duplicating queries. If an entity already has a db
module, extend it rather than creating a second one. Ask the user only about real
ambiguities (e.g. who may access an endpoint); otherwise proceed.

## Step 1: database module (if a new entity is needed)

Templates: `templates/db/`. Create `src/db/<entity>/`:

| File | Content |
|---|---|
| `<entity>.entity.ts` | TypeORM entity, `@Entity({ name: "<table_plural>" })`, explicit column types |
| `interfaces/<entity>.interfaces.ts` | `<Entity>Interface` (data to save, `id?`) and `<Entity>DomainInterface` (data returned) |
| `<entity>.mapper.ts` | `<Entity>Mapper.toDomain(model)` and `toSave(data)` |
| `<entity>.service.ts` | `@Injectable() class <Entity>ServiceDb` with `@InjectRepository`; all queries; returns only domain types |
| `<entity>.module.ts` | `<Entity>ModuleDb`: `TypeOrmModule.forFeature([<Entity>])`, provides and exports `<Entity>ServiceDb` |

Then register the entity in **both** places:
- `src/db/datasource.ts` -> `entities` (used by migrations);
- `src/app.module.ts` -> `TypeOrmModule.forRoot({ entities: [...] })` (used at runtime).

Rules:
- Queries that belong to one user take `userId` and filter by it
  (`findByIdAndUserId`), so ownership is enforced in the query.
- Several dependent writes that must succeed together go in one `*ServiceDb`
  method using `this.em.transaction("READ COMMITTED", ...)` (see
  `src/db/sessions/sessions.service.ts`).
- Relations: add the relation on both entities and update their mappers.
- For a changed existing entity: update entity, interfaces and mapper together.

## Step 2: migration (if any entity was added or changed)

`synchronize` is off, so every schema change needs a migration. From `api/`:

```bash
npx typeorm-ts-node-commonjs migration:generate --dataSource=./src/db/datasource.ts src/db/migrations/<snake_case_description>
```

This needs a reachable database from `api/.env`. If generation fails because the
DB is unavailable, write the migration by hand in the same format as
`src/db/migrations/*` (class `<CamelName><timestamp>`, `name` field, `up`/`down`
with raw SQL for MariaDB) and tell the user it was not generated.
Always read the generated file: it must contain only the intended changes, and
`down` must revert `up`. Do not run the migration unless the user asks.

## Step 3: integration module (if an external service is needed)

Templates: `templates/integration/`. Create `src/integrations/<name>/`
with `<name>.service.ts` and `<name>.module.ts` (provides and exports the service).
- Config/secrets via `this.configService.getOrThrow("<NAME>_...")`; add the new
  keys with empty values to `api/.env.example` and tell the user to set them in `.env`.
- Methods describe what the external system does (`sendMail`, `createRoom`), not
  business decisions. Throw on failed responses.

## Step 4: feature module

Templates: `templates/feature/`. Create `src/<feature>/`:

| File | Content |
|---|---|
| `<feature>.module.ts` | imports the `*ModuleDb` and integration modules it needs; declares controllers and the service |
| `<feature>.controller.ts` | user endpoints, `@Controller("<feature>")` |
| `admin-<feature>.controller.ts` | admin endpoints (only if needed), `@Controller("admin/<feature>")`, `@UseGuards(AdminAuthGuard)` |
| `dto/*.dto.ts` | request DTOs with class-validator (+ `@Type(() => Number)` for query numbers); response types as `*-response.dto.ts` |
| `service/<feature>.service.ts` | business logic, uses `*ServiceDb` and integration services |

Rules:
- Guards: `@UseGuards(AuthGuard)` for user endpoints (class or method level),
  `@UseGuards(AdminAuthGuard)` for admin ones. Public endpoints are an explicit
  decision; mention them in the plan.
- The current user comes from `@User() user: UserDomainInterface`
  (`src/user/auth/decorators/user.decorator.ts`), never from body/query/params.
  Import it with `import type { UserDomainInterface }`: a plain import fails to compile
  in decorated signatures (`isolatedModules` + `emitDecoratorMetadata`).
- Every body/query field is declared and validated in a DTO. Never spread a DTO
  into save data (`ValidationPipe` has no `whitelist`): map fields explicitly.
- `@Param("id", new ParseIntPipe()) id: number` for numeric ids.
- The service throws Nest HTTP exceptions (`NotFoundException`,
  `ForbiddenException`, `BadRequestException`, ...) for business errors.
- Times: store and compare in UTC; use luxon with an explicit zone when the user's
  timezone matters.

Register the feature module in `src/app.module.ts` -> `imports`.
If the feature needs a new WebSocket event or cron job, add it to this module
(`<feature>.gateway.ts`, `<feature>.schedule.ts`), following
`src/sessions/sessions.gateway.ts` and `src/slots/slots.schedule.ts`.

## Step 5: verify

From `api/`:
1. `npm run lint` - must pass with no errors.
2. `npm run build` - must compile.
3. Check registration: entity in `datasource.ts` and `app.module.ts`, feature module
   in `app.module.ts`, db/integration modules imported by the feature module.
4. Run the `api-reviewer` subagent on the change and fix verified findings.

## Step 6: report

Tell the user (in their language):
- created/changed files grouped by db / integrations / feature;
- the endpoints (method, path, guard, body/query);
- the migration file and whether it was generated or written by hand, and the
  command to run it;
- new `.env` keys, if any;
- what was not verified (e.g. migration not run, endpoints not called).

If the frontend will use the endpoints, offer to add the store actions and
interfaces in `client/` or `admin/` as a follow-up.
