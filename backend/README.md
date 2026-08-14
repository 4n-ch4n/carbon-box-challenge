# CarbonBox — Backend

API REST (Fastify) + worker de procesamiento asincrono. Ver el [README principal](../README.md) para la descripcion completa del proyecto, arquitectura, decisiones tecnicas y limitaciones conocidas — este archivo cubre solo lo especifico de este paquete.

## Comandos

```bash
pnpm install
pnpm prisma:generate     # genera el cliente de Prisma
pnpm prisma:migrate      # aplica migraciones (requiere docker compose up -d postgres en la raiz)
pnpm dev                 # API con hot-reload en http://localhost:3001
pnpm worker               # worker de procesamiento (proceso separado)
pnpm typecheck
pnpm test                 # Vitest
pnpm build                # compila a dist/ (para correr con "node dist/main/index.js" sin tsx)
```

Alternativa: `docker compose up --build` desde la raiz corre estos mismos `pnpm dev`/`pnpm worker` dentro de contenedores, con hot-reload via bind mount (ver el `Dockerfile` de este paquete y la seccion "Docker Compose para desarrollo" del README principal).

## Estructura

Bounded context `document-processing/` organizado en capas (`domain` → `application` → `infrastructure` → `presentation`) mas `shared/` (primitivos de dominio, DI, HTTP base) y `config/` (Convict). Ver la seccion "Arquitectura del sistema" del README principal para el detalle completo de cada capa.

## Variables de entorno

Ver [`.env.example`](./.env.example) para la lista completa. `.env.development` ya esta versionado con los valores por defecto de `docker-compose.yml` (LocalStack acepta cualquier credencial, no son secretos reales).
