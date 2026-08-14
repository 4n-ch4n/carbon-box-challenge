import { QueryClient } from '@tanstack/react-query';

/**
 * Factory en vez de un singleton exportado directamente: con App Router, un
 * QueryClient creado a nivel de modulo se compartiria entre requests
 * durante SSR/streaming, filtrando cache de un usuario a otro. `providers.tsx`
 * llama a esta funcion dentro de `useState(() => createQueryClient())` para
 * que cada sesion de navegador tenga su propia instancia.
 *
 * `staleTime` en 10s (en vez del default de React Query, que es 0) evita
 * refetch inmediato de los listados al reenfocar la pestana; el polling de
 * ProcessingStatus (ver UploadDetail.tsx) usa su propio `refetchInterval`
 * por query, que tiene prioridad sobre este default.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 10_000,
        refetchOnWindowFocus: false,
        retry: 1,
      },
    },
  });
}
