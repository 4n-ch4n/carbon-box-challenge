# CarbonBox — Sistema de Procesamiento Asíncrono de Documentos

Prueba técnica de Desarrollador Full Stack. Sistema que permite subir archivos CSV con datos de actividad, procesarlos de forma asíncrona via una cola de mensajes, y visualizar los resultados cuando el procesamiento termina.

## Estado actual del proyecto

**El sistema esta 100% implementado — backend y frontend — y verificado de punta a punta contra los contenedores corriendo, no con casos simulados.**

- ✅ **Backend — completo**, `pnpm typecheck` sin errores ni warnings, `pnpm test` 9/9. Dominio, aplicación (CQRS completo, los 4 command/query handlers), infraestructura (Prisma, S3, SQS) y presentation (`UploadController`, sus 4 endpoints).
- ✅ **Frontend — completo**, `pnpm typecheck`/`pnpm lint`/`pnpm build` sin errores. Los 4 hooks de React Query (`useUploads`, `useUpload`, `useUploadResults`, `useCreateUpload`), sus 4 actions de Axios, y los 6 componentes del feature (`UploadForm`, `UploadList`, `UploadDetail`, `ProcessingStatus`, `ResultsTable`, `UploadsSummary`) están implementados y probados contra el backend real.
- ✅ **Flujo completo verificado end-to-end**: `POST /api/v1/uploads` con `sample-data.csv` real crea el upload en estado `PENDING`; el worker lo recoge de SQS, descarga el archivo de S3, lo parsea, y unos segundos después el estado pasa a `COMPLETED` con `totalRows: 55, processedRows: 55, failedRows: 0`; la UI en `http://localhost:3000` hace polling cada 3s mientras procesa y muestra la tabla de resultados al terminar — probado tanto por API (`curl`) como navegando la UI real con Playwright.

Ver la sección [Limitaciones Conocidas](#limitaciones-conocidas) para lo que quedo fuera de alcance deliberadamente y por que.

## Requisitos previos

- Node.js 22+
- [pnpm](https://pnpm.io/) 10+
- Docker + Docker Compose

## Instalacion

```bash
docker compose up --build
```

Un solo comando levanta los 5 servicios — PostgreSQL, LocalStack (S3 + SQS), API, worker y frontend — **con hot-reload real**: `docker-compose.yml` monta el código fuente como bind mount y corre `tsx watch`/`next dev` dentro de los contenedores, asi que editar un archivo en el host reinicia/recarga el proceso correspondiente sin rebuildear la imagen. Ver la sección [Docker Compose para desarrollo](#docker-compose-para-desarrollo) para el detalle de como esta armado.

- Frontend: http://localhost:3000
- API: http://localhost:3001
- LocalStack: http://localhost:4566

**Primera vez (y cada vez que cambies `schema.prisma`)**: las tablas no se crean solas — hay que generar/aplicar la migración desde dentro del contenedor `api`, una vez que `docker compose up` ya este corriendo:

```bash
docker compose exec api pnpm prisma:migrate
```

### Alternativa sin Docker para api/worker/frontend

Si prefieres correrlos directo en tu maquina en vez de en contenedores (la infraestructura si sigue necesitando Docker):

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

En este modo, `pnpm dev`/`pnpm worker` cargan `.env.development` (ya versionado, sin secretos reales — LocalStack acepta cualquier credencial) usando el flag nativo de Node `--env-file`, sin depender de ningún paquete adicional. Copia `.env.example` a `.env` si necesitas sobrescribir algún valor.

## Como probarlo

1. **Por la UI, en `http://localhost:3000`** (la forma normal de probarlo):
   - "Subir nuevo archivo" con [`sample-data.csv`](./sample-data.csv) crea el upload con estado `PENDING` y redirige a `/uploads/:id`.
   - El worker lo recoge de SQS, descarga el CSV de S3, lo parsea y guarda las filas validas.
   - El frontend hace polling cada 3s mientras el estado es `PENDING`/`PROCESSING` (`ProcessingStatus` muestra una barra indeterminada, ya que el worker no reporta avance parcial fila a fila).
   - Al completar, la pagina de detalle muestra la tabla de resultados; `/uploads` lista todos los uploads paginados, y `/` muestra el resumen por estado.
2. **Por API, directo con `curl`** (util para depurar sin pasar por el navegador):
   ```bash
   curl -X POST -F "file=@sample-data.csv" http://localhost:3001/api/v1/uploads
   # {"id":"...","status":"PENDING","fileName":"sample-data.csv","createdAt":"..."}
   ```
   Con el `id` que devuelve, esperar unos segundos y consultar:
   ```bash
   curl http://localhost:3001/api/v1/uploads/<id>
   # {"status":"COMPLETED","totalRows":55,"processedRows":55,"failedRows":0,...}
   curl http://localhost:3001/api/v1/uploads/<id>/results
   # {"data":[{"category":"Electricity","amount":150.5,"unit":"kWh","date":"..."},...]}
   ```
   Este flujo completo (upload → S3 → SQS → worker → parseo → resultados) funciona de punta a punta — verificado con el `sample-data.csv` real, no con datos simulados, tanto por API como navegando la UI con Playwright.
3. Ademas, podes verificar la infraestructura de forma independiente:
   ```bash
   curl http://localhost:3001/health                        # { "status": "ok" }
   docker compose exec localstack awslocal s3 ls             # bucket carbonbox-uploads
   docker compose exec localstack awslocal sqs list-queues   # cola + DLQ
   ```

## Arquitectura del sistema

### Diagramas

- [`docs/flujo-sistema.md`](./docs/flujo-sistema.md) — diagrama de secuencia completo (subida → cola → worker → polling → resultados).
- [`docs/arquitectura-aws.md`](./docs/arquitectura-aws.md) — como se desplegaría este sistema en AWS real (VPC, ECS Fargate, RDS Multi-AZ, S3, SQS+DLQ, CloudWatch, Secrets Manager).

### Bounded context

Todo el dominio vive en un único bounded context, `document-processing`, dentro de `backend/src/`:

```
document-processing/
├── domain/           # Entidades (Upload, ActivityData), value objects (FileName, UploadStatus),
│                      # interfaces de repositorio (IUploadRepository, IActivityDataRepository, IFileStorage).
│                      # Sin dependencias externas — no importa Prisma, AWS SDK, ni Fastify.
├── application/       # Commands + Queries (CQRS) y sus handlers, mas los servicios de orquestación
│                      # (CsvParserService, FileProcessingService). Depende de domain/, nunca de infrastructure/.
├── infrastructure/    # Implementaciones concretas: PrismaUploadRepository, S3FileStorage,
│                      # SqsMessagePublisher/Consumer, y el modulo de InversifyJS que cablea todo.
└── presentation/      # Controllers HTTP (decorados con @Controller/@Get/@Post de InversifyJS) y rutas.
```

La regla de dependencias de Clean Architecture se cumple en el sentido `infrastructure → application → domain`: los controllers dependen de handlers (application), los handlers dependen de interfaces (domain), y las implementaciones concretas (infrastructure) son las únicas que conocen Prisma/AWS SDK/Fastify.

### CQRS

Separation explicita de lectura y escritura:

- **Commands** (`application/commands/`): `CreateUploadCommand`, `ProcessFileCommand`, cada uno con su handler que implementa `ICommandHandler<TCommand, TResult>`.
- **Queries** (`application/queries/`): `GetUploadByIdQuery`, `ListUploadsQuery`, `GetUploadResultsQuery`, cada una con su handler que implementa `IQueryHandler<TQuery, TResult>`.

### Either pattern

`shared/domain/Either.ts` implementa el patron Either (`Left` = error, `Right` = éxito) para reemplazar `throw`/`try-catch` en la lógica de negocio. Todos los command/query handlers devuelven `Promise<Either<Error, TResult>>`. `shared/infrastructure/http/BaseController.ts` es el **único** lugar donde ese `Either` se convierte en una respuesta HTTP (mapeando `ValidationError` → 400, `NotFoundError` → 404, cualquier otro error → 500) — los controllers nunca hacen `try/catch`.

### Inyección de dependencias: InversifyJS

El enunciado recomienda Awilix; este proyecto usa **InversifyJS 8** en su lugar. La razón es concreta: Inversify publica [`@inversifyjs/http-fastify`](https://www.npmjs.com/package/@inversifyjs/http-fastify), un adaptador HTTP de primera parte que expone decoradores (`@Controller`, `@Get`, `@Post`, `@Params`, `@Body`, `@Query`) y resuelve los controllers directamente desde el contenedor — con Awilix el routing se tendría que cablear a mano. Detalles que esto arrastra:

### Mensajería y almacenamiento: LocalStack

A diferencia de la opción B del enunciado (mock en memoria), este proyecto usa **AWS SQS y S3 reales contra LocalStack** (`docker-compose.yml` + `docker/localstack/init-aws.sh`, que crea el bucket, la cola principal y su Dead Letter Queue al arrancar). El código de `S3FileStorage`/`SqsMessagePublisher`/`SqsMessageConsumer` usa el AWS SDK v3 real, apuntando a `AWS_ENDPOINT=http://localhost:4566` en desarrollo — el mismo código funcionaria contra AWS real simplemente dejando esa variable vacía (ver `.env.production.example`).

### Gestor de paquetes: pnpm

Se uso pnpm en vez de npm por mejor manejo de cache y mayor seguridad.

### Docker Compose para desarrollo

`docker-compose.yml` — es el entorno de desarrollo. Los 5 servicios (postgres, localstack, api, worker, frontend) están pensados para que `docker compose up` sea equivalente a tener todo corriendo con `pnpm dev` localmente, solo que containerized.

## Decisiones técnicas

| Decision | Por que |
|---|---|
| pnpm en vez de npm | Cache mas eficiente, instalaciones deterministas, bloqueo de postinstall scripts por defecto. |
| InversifyJS en vez de Awilix | Adaptador HTTP de primera parte para Fastify (`@inversifyjs/http-fastify`); Awilix habría requerido cablear las rutas a mano. |
| LocalStack en vez de mock en memoria | Cumple el flujo real de AWS SDK (SendMessageCommand, PutObjectCommand, etc.) sin necesitar una cuenta de AWS real — mas fiel al stack de production que un mock. |
| Convict para configuracion | Pedido explícitamente por la estructura del enunciado (`IConvictProps.ts`); valida el schema de variables de entorno al arrancar en vez de fallar silenciosamente con `undefined`. |
| Tailwind CSS v3 (no v4) | El enunciado pide `tailwind.config.ts`, que es el modelo de configuracion de Tailwind v3 (v4 es CSS-first y no usa ese archivo). |
| Next.js 15 (App Router) | Ultima version estable con soporte completo de Server/Client Components; se tuvo en cuenta que en Next 15 `params` de una ruta dinámica es una `Promise` (breaking change vs. Next 14). |
| Un solo `UploadController` en vez de 4 | El enunciado sugiere un controller por acción (`CreateUploadController`, `GetUploadByIdController`, etc.), cada uno declarando `@Controller('/api/v1/uploads')` por separado — la misma ruta base repetida 4 veces. Se consolido en un único `UploadController` con los 4 métodos (`create`/`byId`/`results`/`list`), cada uno inyectando solo el handler que necesita. |
| `actions/` + `hooks/` en vez de un `uploadsApi.ts` único | El `uploadsApi.ts` original mezclaba en un mismo archivo las llamadas HTTP puras (Axios) y los hooks de React Query. Se separo con una function por endpoint, sin dependencia de React, y `hooks/` con un hook por acción que la envuelve en `useQuery`/`useMutation`. |
| Sin librería de componentes (shadcn/ui, etc.) | El feature entero son tablas, badges y un formulario de un solo campo — nada que necesite primitivas headless de accesibilidad compleja (`Dialog`, `Select`, `Combobox`). Se reutilizo el mismo lenguaje de color que ya definía `StatusBadge` (ámbar/azul/verde/rojo para PENDING/PROCESSING/COMPLETED/FAILED) en `UploadForm` (drag activo, error de validación), `ProcessingStatus` (barra azul) y `StatCard` (acentos por categoría), en vez de introducir una paleta nueva. |
|

## Limitaciones Conocidas

### Frontend — resumen sin endpoint dedicado y sin paginar resultados

- `UploadsSummary` (las 4 tarjetas del dashboard) no tiene un endpoint de backend que le devuelva los conteos ya agregados: pide `useUploads(1, 1000)` y cuenta por `status` en el cliente. Con hasta 1000 uploads esto es instantáneo, pero si el catalogo creciera mas allá de eso los conteos dejarían de ser exactos.
- `ResultsTable` tampoco pagina — renderiza todas las filas de `ActivityData` de un upload en una sola tabla. Para el `sample-data.csv` (55 filas) no se nota, pero un CSV de varios miles de filas haría la tabla pesada de renderizar.
- **Con mas tiempo haría**: agregar un `GetUploadsSummaryQuery` que cuente por status con `GROUP BY` en SQL en vez de traer filas; paginar `GetUploadResultsQuery` igual que `ListUploadsQuery`.

### Testing

- Backend: solo hay tests de ejemplo para `Either` y `FileName` (9/9 pasando via `pnpm test`) — nada del resto de la lógica de negocio ya implementada tiene tests todavía.
- Frontend: no hay tests. Toda la verificacion del frontend fue manual.
- **Razón**: se priorizo implementar el flujo completo primero; agregar tests quedo fuera del alcance.
- **Con mas tiempo haría**: en el backend, tests unitarios para `Upload`/`ActivityData`, `CsvParserService`, y los handlers, mas al menos un test de integracion del flujo completo `CreateUploadCommandHandler → SqsMessagePublisher → FileProcessingWorker` contra el LocalStack real de `docker-compose.yml`. En el frontend, tests de componentes con Testing Library para `UploadForm` y `UploadsSummary`, mas mocks de los hooks de React Query para no depender de un backend real corriendo.

### Objeto huérfano en S3 si falla el guardado en base de datos

- `CreateUploadCommandHandler.execute()` sube el archivo a S3 *antes* de guardar el `Upload` en la base de datos. Si el `save()` falla por cualquier motivo, el archivo ya quedo subido a S3 pero no existe ningún registro de `Upload` que lo referencie — un objeto huérfano, sin dueño, que nadie va a limpiar.
- **Razón**: no hay una transaccion que abarque ambos servicios (S3 no participa de transacciones de Postgres), y el handler no tiene lógica de compensacion si el paso siguiente falla.
- **Con mas tiempo haría**: envolver el `uploadRepository.save(...)` en un `try/catch` (o que el propio `Either` capture la falla del repositorio) y, si falla, llamar a `fileStorage.delete(key)` como compensation antes de devolver el error — o mover el orden al revés, que ademas evitaría tener un `Upload` sin archivo asociado si fuera el paso de S3 el que fallara.

### Reintento de un Upload trabado en PROCESSING

- Si el worker muere o falla después de que `FileProcessingService.process()` ya persistio el estado `PROCESSING` pero antes de llamar `consumer.delete()` sobre el mensaje de SQS, SQS reentrega el mismo mensaje tras el `VisibilityTimeout`. En ese reintento, `upload.markProcessing()` falla: la maquina de estados de `UploadStatus` no permite la transicion `PROCESSING -> PROCESSING` (solo `PROCESSING -> COMPLETED|FAILED`). El handler devuelve `Left`, el worker hace `continue` sin borrar el mensaje, y el ciclo se repite hasta agotar los 3 intentos de la `RedrivePolicy` y caer a la DLQ. El `Upload` queda permanentemente en `PROCESSING` en la base de datos, visible para el frontend como "procesando" para siempre, sin ningún proceso que vuelva a tocarlo.
- **Razón**: arreglarlo bien no es solo permitir la transicion `PROCESSING -> PROCESSING` — si el crash ocurrio *después* de `activityDataRepository.saveMany(validRows)` pero antes de `markCompleted()`, permitir el reintento sin mas volvería a insertar las mismas filas de `ActivityData` (no es idempotente), duplicando datos.
- **Con mas tiempo haría**: permitir `PROCESSING -> PROCESSING` en `UploadStatus.canTransitionTo`, y en `FileProcessingService.process()` borrar las filas de `ActivityData` ya guardadas para ese `uploadId` antes de volver a parsear y guardar — asi un reintento completo es seguro de repetir sin duplicar datos.

### Autenticación

- No hay sistema de usuarios/autenticación real. `UploadController` usa un `userId` fijo, documentado explícitamente como placeholder en el propio código — no hay forma de obtenerlo de una session real.
- **Razón**: fuera del alcance del enunciado, que no menciona autenticación en ningún requisito.
- **Con mas tiempo haría**: reemplazar el valor fijo por un header simple (`x-user-id`) o un sistema de sesiones real.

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
