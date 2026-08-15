# Uso de Inteligencia Artificial en esta Prueba

## Herramientas Utilizadas

- [x] Claude Code
- [ ] GitHub Copilot
- [ ] ChatGPT
- [ ] Cursor AI
- [ ] Otra: ___________

## Contexto: como se uso Claude Code en este proyecto

Claude Code se encargo de la generación del cascaron completo del proyecto. No había usado Fastify, LocalStack ni el patron Either antes de esta prueba, asi que le pedí a Claude Code que construyera la estructura completa (backend + frontend + Docker) siguiendo exactamente la arquitectura DDD/Clean Architecture/CQRS que pide el enunciado y me explicara varios conceptos, dejando toda la infraestructura y configuration funcionando. Después de la generación fui corrigiendo cosas que pense en usar de otra forma y fui pidiendo ayuda de apoco y siempre comprendiendo el output.

## ¿Que Genere con IA?

### Backend

- [x] Estructura completa de carpetas siguiendo DDD/Clean Architecture/CQRS
- [ ] Configuracion de TypeScript, package.json, pnpm-workspace.yaml
- [ ] Schema de Prisma
- [x] `docker-compose.yml` + script de inicializacion de LocalStack (bucket S3, cola SQS + Dead Letter Queue)
- [x] Patron `Either` (`shared/domain/Either.ts`) — implementacion completa con `map`/`fold`, mas tests
- [x] Interfaces de dominio (`IUploadRepository`, `IActivityDataRepository`, `IFileStorage`) y de CQRS (`ICommandHandler`, `IQueryHandler`)
- [ ] Wiring de InversifyJS
- [ ] Logica de negocio de los handlers, el parser de CSV, los mappers de Prisma, y las implementaciones de S3/SQS.

### Frontend

- [x] Setup de Next.js 15 (App Router), Tailwind, ESLint flat config
- [ ] Cliente de Axios y configuracion de React Query (`shared/lib/`)
- [ ] Tipos TypeScript del dominio (`upload.types.ts`)
- [x] Layout, StatusBadge, LoadingSpinner — componentes compartidos completos
- [x] Estructura de paginas (dashboard, lista, detalle, formulario) con el routing de Next 15 ya resuelto
- [ ] Lógica de los componentes de negocio

## ¿Que Modifique o Corregi?

1. **Awilix → InversifyJS**: el enunciado recomienda Awilix; hice el cambio a InversifyJS porque ya lo conozco de otros proyectos y tiene un adaptador HTTP nativo para Fastify (`@inversifyjs/http-fastify`) que Awilix no tiene.
2. **`@Controller()` + `@injectable()` duplicados**: la IA inicialmente decoro los controllers con ambos decoradores. Eso revienta en runtime porque `@Controller()` ya aplica `@injectable()` internamente. Tuve que modificarlo para que solo se implementara el decorador `@Controller()`.
3. **Dockerizacion del backend/frontend, en dos vueltas (pedido explicito mio, no parte del scaffold inicial)**:
   - **Primera vuelta**: pedi eliminar `dotenv` y que `docker compose up --build` levantara todo con un solo comando. La IA lo interpreto como un build de produccion multi-stage. Aparecieron problemas reales al ejecutarlo: sin copiar `package.json` al stage final, Node no sabe que `dist/*.js` es ESM y el contenedor rompe; el CLI de `prisma` tuvo que moverse a `dependencies` para sobrevivir al `--prod`; las variables `NEXT_PUBLIC_*` de Next se "hornean" en el build (no se leen en runtime), asi que tuvieron que pasarse como build arg en vez de variable de entorno; y `output: 'standalone'` (necesario para una imagen liviana) crea symlinks que en Windows sin "Modo de desarrollador" fallan con `EPERM` — verificado reproduciendo el error real con `pnpm build`, no adivinando.
   - **Correccion mia**: le aclare a la IA que `docker-compose.yml` es para desarrollo, no para simular produccion — no tiene sentido optimizar el tamaño de imagen ni automatizar migraciones sin que me entere, en un entorno donde debería poder editar código y verlo reflejado al toque.
   - **Segunda vuelta**: se rehízo con bind mounts + `tsx watch`/`next dev` como comando, con `node_modules` en un volumen nombrado aparte para no pisar los binarios nativos de Linux con los del host. Esto de paso elimino la necesidad de migraciones automáticas. El aprendizaje real aca no fue técnico sino de alcance: la primera implementacion funcionaba, pero resolvia el problema equivocado.
4. **`docker compose up`**:
   - **LocalStack ":latest" pedía licencia Pro**: el contenedor entraba en loop de reinicio con `License activation failed... No credentials were found`. No lo sabia de antemano — LocalStack unifico sus imágenes community/pro en una version reciente, y `:latest` ahora asume que se usara la version paga. Lo busque en vez de adivinar una solución, confirme que la fecha del workaround gratuito ya habia vencido, y fije la imagen a `localstack/localstack:4.4.0`.
5. **Migración de Prisma 6 a Prisma 7**: la IA implemento originalmente todo con Prisma 6. Yo arranque la migración a Prisma 7: agregue `prisma.config.ts` (con `defineConfig`/`env`), cambie el generator del schema a `"prisma-client"` con `output` propio, y sume `@prisma/adapter-pg` + `pg`. Ademas, `prisma init` genera automáticamente carpetas `.claude/skills/`, `.windsurf/skills/` y `.agents/skills/` con guias oficiales de Prisma para agentes de IA.
6. **Barrel imports (`index.ts` por carpeta) — correccion mia sobre las extensiones `.js`**: le pedí a Claude Code que organizara el backend con barrel imports (un `index.ts` por carpeta re-exportando sus archivos, actualizando todos los imports para apuntar a la carpeta en vez del archivo especifico). La IA los implemento agregando `.js` a cada import nuevo, siguiendo la convencion NodeNext estandar de Node ESM. Yo corregí eso: en este proyecto no hace falta, porque `tsconfig.json` usa `moduleResolution: "bundler"` y en desarrollo corremos todo con `tsx watch`, que resuelve extensionless imports de la misma forma en runtime. Le pedí también que dejara esta convencion documentada en un `CLAUDE.md` del backend para que no se repita el mismo error en el futuro.
7. **Biome como linter/formatter**: elegí Biome en vez de ESLint + Prettier por separado porque es fácil de configurar y liviano.
8. **4 controllers separados consolidados en un solo `UploadController`**: el scaffold original tenia `CreateUploadController`, `GetUploadByIdController`, `GetUploadResultsController` y `ListUploadsController` como 4 archivos distintos, cada uno con su propio `@Controller('/api/v1/uploads')` declarado por separado — la misma ruta base repetida 4 veces. Se consolido en un único `UploadController` con los 4 métodos adentro, cada uno inyectando solo el handler que necesita, ya que no tenia sentido tener multiples controllers apuntando al mismo recurso.
9. **`actions/` + `hooks/` en el frontend, en vez de un `uploadsApi.ts` único**: el `uploadsApi.ts` que genero la IA mezclaba en un mismo archivo las llamadas HTTP puras (Axios) y los hooks de React Query. Lo separe siguiendo un patron: una carpeta `actions/` con una funcion por endpoint (sin dependencia de React — se podrían llamar o testear igual desde afuera de un componente) y una carpeta `hooks/` con un hook por acción que la envuelve en `useQuery`/`useMutation`.

## ¿Que Aprendí?

1. **El patron Either**: no lo conocía antes de esta prueba. Le fui preguntando a Claude Code que hacia cada pieza de `shared/domain/Either.ts` hasta entender el archivo completo, no solo copiarlo. Lo que mas me costo entender al principio fue por que `map` en `Left` ignora la funcion que recibe (`_fn`) — una vez que lo vi como "si ya hay un error, no hay nada que transformar, solo se propaga" tuvo sentido. Es una forma de manejar errores totalmente distinta a lo que conocía.
2. **CQRS**: entendí que la idea central es separar las operaciones que cambian datos de las que solo leen, cada una con su propio handler dedicado, en vez de un service genérico que hace todo. La separacion no es solo organizativa: `ICommandHandler` y `IQueryHandler` son casi identicas en forma, pero la diferencia es semantica — le dicen a cualquiera que lea el codigo si esa pieza tiene efectos secundarios o no, sin tener que leer la implementacion.
3. **Convict (`config/index.ts`)**: no conocía esta librería. Con Convict se define un schema y `config.validate({ allowed: 'strict' })` revienta al arrancar la app si falta una variable requerida o el formato no matchea — el error aparece una sola vez, al inicio, con un mensaje claro.
4. **Fastify**: nunca lo había usado, solo lo había escuchado nombrar. Gracias a mi decision de usar InversifyJS en vez de Awilix integrarlo fue mucho mas fácil de lo que esperaba: `@inversifyjs/http-fastify` se encarga de levantar la instancia de Fastify y registrar las rutas a partir de los decoradores de los controllers ya bindeados en el contenedor — no tuve que aprender la API de ruteo nativa de Fastify para tener los 4 endpoints funcionando.

## Tiempo Invertido

- Generacion del scaffold: 50m
- Implementacion de logica de negocio backend: 1:30h
- Implementacion de logica de negocio frontend: 1h
- Debugging y ajustes finales: 30m
