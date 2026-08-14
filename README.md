# CarbonBox — Sistema de Procesamiento Asincrono de Documentos

Prueba tecnica de Desarrollador Full Stack. Sistema que permite subir archivos CSV con datos de actividad, procesarlos de forma asincrona via una cola de mensajes, y visualizar los resultados cuando el procesamiento termina.

## Estado actual del proyecto

**El backend esta 100% implementado y verificado de punta a punta; el frontend sigue siendo un cascaron.**

- ✅ **Backend — completo, `pnpm typecheck` sin errores ni warnings, flujo real probado de punta a punta contra los contenedores corriendo** (no un caso simulado): `POST /api/v1/uploads` con `sample-data.csv` real vía `curl` devolvio `201` con status `PENDING`; el worker lo recogio de SQS, descargo el archivo de S3, lo parseo, y unos segundos despues `GET /api/v1/uploads/:id` mostraba `status: "COMPLETED", totalRows: 55, processedRows: 55, failedRows: 0`; `GET /api/v1/uploads/:id/results` devolvio las 55 filas parseadas. Dominio, aplicacion (CQRS completo, los 4 command/query handlers), infraestructura (Prisma, S3, SQS) y presentacion (`UploadController`, sus 4 endpoints) — todo implementado, nada mockeado.
- 🔨 **Pendiente**: solo el frontend — `UploadForm`, `UploadList`, `UploadDetail`, `ProcessingStatus`, `ResultsTable` y los hooks de React Query siguen como `TODO` (cada uno con su comentario explicando que hacer). El backend que van a consumir ya funciona de verdad, asi que se puede implementar la UI contra el flujo real, no contra un mock.

Ver la seccion [Limitaciones Conocidas](#limitaciones-conocidas) para el detalle completo de que falta y por que se dejo asi.

## Requisitos previos

- Node.js 22+
- [pnpm](https://pnpm.io/) 10+ (`corepack enable` lo instala automaticamente si usas Corepack)
- Docker + Docker Compose

## Instalacion

```bash
docker compose up --build
```

Un solo comando levanta los 5 servicios — PostgreSQL, LocalStack (S3 + SQS), API, worker y frontend — **con hot-reload real**: `docker-compose.yml` monta el codigo fuente como bind mount y corre `tsx watch`/`next dev` dentro de los contenedores, asi que editar un archivo en el host reinicia/recarga el proceso correspondiente sin rebuildear la imagen. Ver la seccion [Docker Compose para desarrollo](#docker-compose-para-desarrollo) para el detalle de como esta armado.

- Frontend: http://localhost:3000
- API: http://localhost:3001
- LocalStack: http://localhost:4566

**Primera vez (y cada vez que cambies `schema.prisma`)**: las tablas no se crean solas — hay que generar/aplicar la migracion desde dentro del contenedor `api`, una vez que `docker compose up` ya este corriendo:

```bash
docker compose exec api pnpm prisma:migrate
```

### Alternativa sin Docker para api/worker/frontend

Si preferis correrlos directo en tu maquina en vez de en contenedores (la infraestructura si sigue necesitando Docker):

```bash
docker compose up -d postgres localstack

cd backend
pnpm install
pnpm prisma:migrate         # primera vez / tras cambiar el schema
pnpm dev                    # API en http://localhost:3001

# en otra terminal
cd backend && pnpm worker

# en otra terminal
cd frontend
pnpm install
cp .env.local.example .env.local
pnpm dev                    # http://localhost:3000
```

En este modo, `pnpm dev`/`pnpm worker` cargan `.env.development` (ya versionado, sin secretos reales — LocalStack acepta cualquier credencial) usando el flag nativo de Node `--env-file`, sin depender de ningun paquete adicional. Copia `.env.example` a `.env` si necesitas sobreescribir algun valor.

## Como probarlo

1. **Backend, ahora mismo, por API** (el frontend todavia no tiene UI para esto — ver mas abajo):
   ```bash
   curl -X POST -F "file=@sample-data.csv" http://localhost:3001/api/v1/uploads
   # {"id":"...","status":"PENDING","fileName":"sample-data.csv","createdAt":"..."}
   ```
   Con el `id` que devuelve, esperar unos segundos (el worker hace polling cada 3s) y consultar:
   ```bash
   curl http://localhost:3001/api/v1/uploads/<id>
   # {"status":"COMPLETED","totalRows":55,"processedRows":55,"failedRows":0,...}
   curl http://localhost:3001/api/v1/uploads/<id>/results
   # {"data":[{"category":"Electricity","amount":150.5,"unit":"kWh","date":"..."},...]}
   ```
   Este flujo completo (upload → S3 → SQS → worker → parseo → resultados) ya funciona de punta a punta — verificado con el `sample-data.csv` real, no con datos simulados.
2. **Frontend**: una vez implementados `UploadForm`/`UploadList`/`UploadDetail`/`ProcessingStatus`/`ResultsTable`, el mismo flujo se prueba desde `http://localhost:3000`:
   - "Subir nuevo archivo" con [`sample-data.csv`](./sample-data.csv) crea el upload con estado `PENDING` y redirige a `/uploads/:id`.
   - El worker lo recoge de SQS, descarga el CSV de S3, lo parsea y guarda las filas validas.
   - El frontend hace polling cada 3s mientras el estado es `PROCESSING`.
   - Al completar, la pagina de detalle muestra la tabla de resultados.
3. Ademas, podes verificar la infraestructura de forma independiente:
   ```bash
   curl http://localhost:3001/health                        # { "status": "ok" }
   docker compose exec localstack awslocal s3 ls             # bucket carbonbox-uploads
   docker compose exec localstack awslocal sqs list-queues   # cola + DLQ
   ```

## Arquitectura del sistema

### Diagramas

- [`docs/flujo-sistema.md`](./docs/flujo-sistema.md) — diagrama de secuencia completo (subida → cola → worker → polling → resultados).
- [`docs/arquitectura-aws.md`](./docs/arquitectura-aws.md) — como se desplegaria este sistema en AWS real (VPC, ECS Fargate, RDS Multi-AZ, S3, SQS+DLQ, CloudWatch, Secrets Manager).

### Bounded context

Todo el dominio vive en un unico bounded context, `document-processing`, dentro de `backend/src/`:

```
document-processing/
├── domain/           # Entidades (Upload, ActivityData), value objects (FileName, UploadStatus),
│                      # interfaces de repositorio (IUploadRepository, IActivityDataRepository, IFileStorage).
│                      # Sin dependencias externas — no importa Prisma, AWS SDK, ni Fastify.
├── application/       # Commands + Queries (CQRS) y sus handlers, mas los servicios de orquestacion
│                      # (CsvParserService, FileProcessingService). Depende de domain/, nunca de infrastructure/.
├── infrastructure/    # Implementaciones concretas: PrismaUploadRepository, S3FileStorage,
│                      # SqsMessagePublisher/Consumer, y el modulo de InversifyJS que cablea todo.
└── presentation/      # Controllers HTTP (decorados con @Controller/@Get/@Post de InversifyJS) y rutas.
```

La regla de dependencias de Clean Architecture se cumple en el sentido `infrastructure → application → domain`: los controllers dependen de handlers (application), los handlers dependen de interfaces (domain), y las implementaciones concretas (infrastructure) son las unicas que conocen Prisma/AWS SDK/Fastify.

### CQRS

Separacion explicita de lectura y escritura:

- **Commands** (`application/commands/`): `CreateUploadCommand`, `ProcessFileCommand`, cada uno con su handler que implementa `ICommandHandler<TCommand, TResult>`.
- **Queries** (`application/queries/`): `GetUploadByIdQuery`, `ListUploadsQuery`, `GetUploadResultsQuery`, cada una con su handler que implementa `IQueryHandler<TQuery, TResult>`.

No hay un `CommandBus`/`QueryBus` intermediario: los controllers inyectan el handler especifico directamente — mas simple de trazar con un solo bounded context. Un bus se justificaria si el sistema creciera a multiples bounded contexts y `UploadController` no quisiera conocer la clase concreta de cada handler; con uno solo, la inyeccion directa no cuesta nada y evita una capa de indireccion sin uso real (ver "¿Que Modifique o Corregi?" en `USO-DE-IA.md`, punto sobre `ICommandBus`).

### Either pattern

`shared/domain/Either.ts` implementa el patron Either (`Left` = error, `Right` = exito) para reemplazar `throw`/`try-catch` en la logica de negocio. Todos los command/query handlers devuelven `Promise<Either<Error, TResult>>`. `shared/infrastructure/http/BaseController.ts` es el **unico** lugar donde ese `Either` se convierte en una respuesta HTTP (mapeando `ValidationError` → 400, `NotFoundError` → 404, cualquier otro error → 500) — los controllers nunca hacen `try/catch`.

### Inyeccion de dependencias: InversifyJS

El enunciado recomienda Awilix; este proyecto usa **InversifyJS 8** en su lugar. La razon es concreta: Inversify publica [`@inversifyjs/http-fastify`](https://www.npmjs.com/package/@inversifyjs/http-fastify), un adaptador HTTP de primera parte que expone decoradores (`@Controller`, `@Get`, `@Post`, `@Params`, `@Body`, `@Query`) y resuelve los controllers directamente desde el contenedor — con Awilix el ruteo se tendria que cablear a mano. Detalles que esto arrastra:

- El backend es **ESM puro** (`"type": "module"` en `package.json`, `module: NodeNext` en `tsconfig.json`), porque todo el stack de Inversify 8 se publica solo como ESM.
- `reflect-metadata` se importa como primera linea de `main/index.ts` y `workers/FileProcessingWorker.ts`.
- Los bindings estan centralizados en `config/DependencyContainer.ts`, con los `Symbol` de las **interfaces** (`IUploadRepository`, `IFileStorage`, etc.) definidos en `config/Symbols.ts` — las clases concretas (handlers, controllers, servicios) se inyectan por referencia directa a la clase (`@inject(FileProcessingService)`), que es el patron idiomatico de Inversify cuando no hay multiples implementaciones posibles.
- **Cuidado real verificado durante el desarrollo de este scaffold**: `@Controller()` ya aplica `@injectable()` internamente — decorar una clase con ambos revienta en runtime (`Cannot apply @injectable decorator multiple times`). Y cada parametro de constructor de una clase `@injectable()` necesita su propio `@inject(...)` explicito (Inversify no infiere por tipo solo); un caso real de esto (`FileProcessingService` con un parametro sin decorar) se detecto arrancando el servidor, no en el `tsc --noEmit` — el compilador no valida el grafo de DI.

### Mensajeria y almacenamiento: LocalStack (no mocks)

A diferencia de la opcion B del enunciado (mock en memoria), este proyecto usa **AWS SQS y S3 reales contra LocalStack** (`docker-compose.yml` + `docker/localstack/init-aws.sh`, que crea el bucket, la cola principal y su Dead Letter Queue al arrancar). El codigo de `S3FileStorage`/`SqsMessagePublisher`/`SqsMessageConsumer` usa el AWS SDK v3 real, apuntando a `AWS_ENDPOINT=http://localhost:4566` en desarrollo — el mismo codigo funcionaria contra AWS real simplemente dejando esa variable vacia (ver `.env.production.example`).

### Gestor de paquetes: pnpm

Se uso pnpm en vez de npm por mejor manejo de cache (store global con hard links, instalaciones repetidas mas rapidas) y mayor seguridad (desde pnpm 10, los scripts de `postinstall` de dependencias de terceros estan bloqueados por defecto — hay que aprobarlos explicitamente via `onlyBuiltDependencies` en `pnpm-workspace.yaml`, lo que evita que una dependencia comprometida ejecute codigo arbitrario en la instalacion sin que quede registrado).

### Docker Compose para desarrollo

`docker-compose.yml` **no es un build de produccion** — es el entorno de desarrollo. Los 5 servicios (postgres, localstack, api, worker, frontend) estan pensados para que `docker compose up` sea equivalente a tener todo corriendo con `pnpm dev` localmente, solo que containerizado. Decisiones no obvias:

- **Bind mounts, no imagenes congeladas**: `api`, `worker` y `frontend` montan su carpeta (`./backend`, `./frontend`) directo dentro del contenedor. Los `Dockerfile` de ambos son de una sola etapa — solo instalan dependencias; el codigo real lo trae el volumen en runtime, y el `CMD` es `pnpm dev`/`pnpm worker` (`tsx watch` / `next dev`). Guardar un archivo en el host reinicia el proceso dentro del contenedor.
- **`node_modules` en volumen aparte**: si el bind mount trajera tambien `node_modules`, pisaria los binarios nativos de Linux (motor de Prisma, esbuild) instalados dentro del contenedor con los de Windows/Mac del host. Por eso `backend_node_modules`/`frontend_node_modules` son volumenes nombrados independientes — Docker los "superpone" sobre esa carpeta especifica del bind mount.
- **Sin `dotenv`**: el backend no carga archivos `.env` desde codigo. Convict lee `process.env` directamente; quien lo puebla depende del modo de arranque — Docker Compose via `env_file`/`environment` en `docker-compose.yml` (que sobreescriben `DATABASE_URL`/`AWS_ENDPOINT` para usar los nombres de servicio en vez de `localhost`), o el flag nativo de Node `--env-file` en los scripts `dev`/`worker` para uso local sin Docker. Se verifico que las variables de Docker Compose tienen prioridad sobre `--env-file` (Node no sobreescribe un `process.env` ya poblado), asi que ambos mecanismos conviven sin pisarse.
- **`NEXT_PUBLIC_API_URL` como variable de entorno normal**: en un build de produccion de Next.js, las variables `NEXT_PUBLIC_*` se "hornean" en el bundle del navegador durante `next build`. Como aca corremos `next dev` (sin build previo), se leen en caliente en cada request — un `environment:` comun en `docker-compose.yml` alcanza, no hace falta pasarla como build arg.
- **Las migraciones no corren solas**: a proposito no hay ningun paso automatico de `prisma migrate` al arrancar el contenedor `api` — en desarrollo, generar una migracion nueva es una accion humana deliberada (cambiaste el schema, corres el comando), no algo que deba pasar sin que te des cuenta cada vez que reinicias los contenedores. Se corre a mano con `docker compose exec api pnpm prisma:migrate` (ver Instalacion).
- **Polling en vez de eventos nativos de sistema de archivos**: los bind mounts de Docker Desktop en Windows (via WSL2) no siempre propagan eventos `inotify` al contenedor — sin esto, guardar un archivo en el host no dispara nada dentro. `CHOKIDAR_USEPOLLING=true` (backend, usado por `tsx watch`) y `WATCHPACK_POLLING=true` (frontend, usado por `next dev`) fuerzan a los watchers a revisar los archivos por polling en vez de esperar un evento que nunca llega. Verificado en vivo: sin estas variables, editar un archivo con los contenedores corriendo no recargaba nada; con ellas, si.
- **`.dockerignore` en `backend/` y `frontend/`**: sin el, `COPY . .` en el `Dockerfile` copia tambien el `node_modules` local del host (si existe) por encima del que "RUN pnpm install" acaba de construir dentro del contenedor Linux — y como pnpm usa symlinks, el `node_modules` de Windows tiene rutas absolutas tipo `C:/Users/...` que no significan nada en Linux. Sintoma real que esto causo: `Error: Cannot find module '/app/node_modules/tsx/dist/cli.mjs'` al arrancar el contenedor, con symlinks corruptos visibles en `docker compose run --rm api ls -la node_modules`.

## Decisiones tecnicas

| Decision | Por que |
|---|---|
| pnpm en vez de npm | Cache mas eficiente, instalaciones deterministas, bloqueo de postinstall scripts por defecto (ver arriba). |
| InversifyJS en vez de Awilix | Adaptador HTTP de primera parte para Fastify (`@inversifyjs/http-fastify`); Awilix habria requerido cablear las rutas a mano. |
| LocalStack en vez de mock en memoria | Cumple el flujo real de AWS SDK (SendMessageCommand, PutObjectCommand, etc.) sin necesitar una cuenta de AWS real — mas fiel al stack de produccion que un mock. |
| Convict para configuracion | Pedido explicitamente por la estructura del enunciado (`IConvictProps.ts`); valida el schema de variables de entorno al arrancar en vez de fallar silenciosamente con `undefined`. |
| Tailwind CSS v3 (no v4) | El enunciado pide `tailwind.config.ts`, que es el modelo de configuracion de Tailwind v3 (v4 es CSS-first y no usa ese archivo). |
| Next.js 15 (App Router) | Ultima version estable con soporte completo de Server/Client Components; se tuvo en cuenta que en Next 15 `params` de una ruta dinamica es una `Promise` (breaking change vs. Next 14). |
| Un solo `UploadController` en vez de 4 | El enunciado sugiere un controller por accion (`CreateUploadController`, `GetUploadByIdController`, etc.), cada uno declarando `@Controller('/api/v1/uploads')` por separado — la misma ruta base repetida 4 veces. Se consolido en un unico `UploadController` con los 4 metodos (`create`/`byId`/`results`/`list`), cada uno inyectando solo el handler que necesita: un controller por recurso HTTP, no por operacion de CQRS (esa separacion sigue existiendo un nivel mas abajo, en `application/commands/` vs `application/queries/`). |

## Limitaciones Conocidas

### Frontend — logica de negocio pendiente

- El backend esta 100% implementado (ver [Estado actual del proyecto](#estado-actual-del-proyecto) — verificado subiendo `sample-data.csv` real de punta a punta). Lo que falta es la UI: `UploadForm`, `UploadList`, `UploadDetail`, `ProcessingStatus`, `ResultsTable` y los hooks de React Query (`useUploads`, `useUpload`, `useUploadResults`, `useCreateUpload`) siguen como `TODO`.
- **Razon**: el alcance de esta sesion se centro primero en dejar el backend completo y probado, para poder implementar el frontend contra un flujo real en vez de contra un mock.
- **Con mas tiempo haria**: implementar los componentes en el orden que ya sugiere el enunciado — `uploadsApi.ts` (los hooks) primero, despues `UploadForm` (para poder crear uploads desde la UI), `UploadList`, y por ultimo `UploadDetail`/`ProcessingStatus`/`ResultsTable` (que dependen de tener un upload real para probarse). Cada componente ya tiene su propio `TodoPlaceholder` con el hook de React Query que le corresponde documentado.

### Testing

- Solo hay tests de ejemplo para `Either` y `FileName` (9/9 pasando via `pnpm test`) — nada del resto de la logica de negocio ya implementada tiene tests todavia, a pesar de que casi todo el backend esta implementado.
- **Razon**: se priorizo implementar el flujo completo primero; agregar tests quedo fuera del alcance de esta pasada.
- **Con mas tiempo haria**: tests unitarios para `Upload`/`ActivityData` (las transiciones de estado y las validaciones son las piezas con mas logica real para testear), `CsvParserService` (filas validas/invalidas mezcladas), y los handlers (mockeando los repositorios via las interfaces de `domain/repositories/`), mas al menos un test de integracion del flujo completo `CreateUploadCommandHandler → SqsMessagePublisher → FileProcessingWorker` contra el LocalStack real de `docker-compose.yml`.

### Reintento de un Upload trabado en PROCESSING

- Si el worker muere o falla despues de que `FileProcessingService.process()` ya persistio el estado `PROCESSING` pero antes de llamar `consumer.delete()` sobre el mensaje de SQS (crash del proceso, corte de red hacia S3 sin capturar, reinicio del contenedor), SQS reentrega el mismo mensaje tras el `VisibilityTimeout`. En ese reintento, `upload.markProcessing()` falla: la maquina de estados de `UploadStatus` no permite la transicion `PROCESSING -> PROCESSING` (solo `PROCESSING -> COMPLETED|FAILED`). El handler devuelve `Left`, el worker hace `continue` sin borrar el mensaje, y el ciclo se repite hasta agotar los 3 intentos de la `RedrivePolicy` y caer a la DLQ. El `Upload` queda permanentemente en `PROCESSING` en la base de datos, visible para el frontend como "procesando" para siempre, sin ningun proceso que vuelva a tocarlo.
- **Razon**: arreglarlo bien no es solo permitir la transicion `PROCESSING -> PROCESSING` — si el crash ocurrio *despues* de `activityDataRepository.saveMany(validRows)` pero antes de `markCompleted()`, permitir el reintento sin mas volveria a insertar las mismas filas de `ActivityData` (no es idempotente), duplicando datos. Es un problema de reprocesamiento idempotente, no un cambio de una linea.
- **Con mas tiempo haria**: permitir `PROCESSING -> PROCESSING` en `UploadStatus.canTransitionTo`, y en `FileProcessingService.process()` borrar (`deleteMany({ where: { uploadId } })`) las filas de `ActivityData` ya guardadas para ese `uploadId` antes de volver a parsear y guardar — asi un reintento completo es seguro de repetir sin duplicar datos.

### Autenticacion

- No hay sistema de usuarios/autenticacion real. `UploadController` usa un `userId` fijo (`DEMO_USER_ID = 'demo-user'`), documentado explicitamente como placeholder en el propio codigo — no hay forma de obtenerlo de una sesion real.
- **Razon**: fuera del alcance del enunciado, que no menciona autenticacion en ningun requisito.
- **Con mas tiempo haria**: reemplazar el valor fijo por un header simple (`x-user-id`) o un sistema de sesiones real.

### Docker Compose

Verificado en vivo end-to-end: `docker compose up --build` levanta los 5 servicios sanos (`docker compose ps` en `healthy`/`Up`, sin restarts), `/health` del API responde 200, LocalStack crea el bucket S3 y ambas colas SQS (principal + DLQ), `docker compose exec api pnpm prisma:migrate` crea las tablas, y editar un archivo en `backend/src/` o `frontend/src/` con los contenedores corriendo recarga el proceso dentro del contenedor sin reiniciarlo manualmente (hot-reload confirmado en ambos, no solo asumido).

Dos problemas reales aparecieron y se resolvieron durante esa verificacion (ver `USO-DE-IA.md` para el detalle completo):
- `localstack/localstack:latest` fallaba con `License activation failed` (exit code 55) — LocalStack unifico sus imagenes community/pro en una sola desde la version 2026.3.0, y `:latest` ahora exige un `LOCALSTACK_AUTH_TOKEN` incluso para S3/SQS. Se fijo a `4.4.0`.
- Faltaba `.dockerignore`, lo que causaba `Error: Cannot find module '/app/node_modules/tsx/dist/cli.mjs'` en `api`/`worker` (el `node_modules` de Windows del host, con symlinks rotos en Linux, pisaba al que el contenedor acababa de instalar).

**Nota sobre produccion**: este `docker-compose.yml` es deliberadamente solo para desarrollo (bind mounts, `tsx watch`/`next dev`). Los `Dockerfile` de `backend/` y `frontend/` son de una sola etapa e instalan `devDependencies`, asi que no son aptos para desplegar tal cual — para eso serviria una imagen multi-stage con build de produccion, que es lo que asume conceptualmente `docs/arquitectura-aws.md` (ECS Fargate), pero no esta implementada en este repositorio.

## Estructura del proyecto

```
carbon-box-challenge/
├── backend/            # Node.js + TypeScript + Fastify + Prisma + InversifyJS
├── frontend/            # Next.js 15 + React Query + Tailwind
├── docs/                 # Diagramas de arquitectura y flujo
├── docker-compose.yml    # PostgreSQL + LocalStack (S3 + SQS)
├── docker/localstack/    # Script de inicializacion de bucket/colas
├── sample-data.csv       # 55 filas de datos de prueba
├── USO-DE-IA.md          # Documentacion de uso de IA (obligatorio)
└── README.md
```
