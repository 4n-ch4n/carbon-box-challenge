import axios from 'axios';

/**
 * Instancia de Axios compartida por todos los hooks de React Query (ver
 * features/document-processing/api/uploadsApi.ts). Centralizar baseURL y
 * headers aqui evita repetir `process.env.NEXT_PUBLIC_API_URL` en cada
 * llamada y es el unico lugar donde se agregarian interceptors (auth,
 * logging) si el proyecto los necesitara.
 */
export const apiClient = axios.create({
  baseURL: process.env['NEXT_PUBLIC_API_URL'] ?? 'http://localhost:3001/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});
