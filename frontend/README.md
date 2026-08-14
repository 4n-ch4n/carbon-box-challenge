# CarbonBox — Frontend

Next.js 15 (App Router) + React Query + Tailwind. Ver el [README principal](../README.md) para la descripcion completa del proyecto, arquitectura y limitaciones conocidas — este archivo cubre solo lo especifico de este paquete.

## Comandos

```bash
pnpm install
cp .env.local.example .env.local   # NEXT_PUBLIC_API_URL apuntando al backend
pnpm dev                            # http://localhost:3000 (requiere el backend en :3001)
pnpm typecheck
pnpm build
pnpm lint
```

## Estructura

- `src/app/` — rutas (App Router): dashboard, lista de uploads, formulario de subida, detalle.
- `src/features/document-processing/` — componentes, hooks de React Query y tipos especificos del feature.
- `src/shared/` — cliente de Axios, configuracion de React Query, componentes de UI compartidos (Layout, StatusBadge, LoadingSpinner).

Los componentes de negocio (`UploadForm`, `UploadList`, `UploadDetail`, `ProcessingStatus`, `ResultsTable`) y los hooks de `uploadsApi.ts` estan marcados con `TODO` — ver el comentario en cada archivo para los pasos de implementacion.

## Alternativa: Docker

`docker compose up --build` desde la raiz corre `pnpm dev` (`next dev`) dentro de un contenedor, con hot-reload via bind mount — no hace falta `pnpm install` local para esa opcion. Ver el `Dockerfile` de este paquete y la seccion "Docker Compose para desarrollo" del [README principal](../README.md).
