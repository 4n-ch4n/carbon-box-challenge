import { useMutation, useQuery, type UseMutationResult, type UseQueryResult } from '@tanstack/react-query';

import { apiClient } from '@/shared/lib/api-client';

import type {
  ActivityData,
  CreateUploadResponse,
  PaginatedResponse,
  Upload,
} from '../types/upload.types';

// --- Llamadas HTTP puras (sin React Query) ---

async function getUploads(page: number, limit: number): Promise<PaginatedResponse<Upload>> {
  const response = await apiClient.get<PaginatedResponse<Upload>>('/uploads', {
    params: { page, limit },
  });

  return response.data;
}

async function getUploadById(id: string): Promise<Upload> {
  const response = await apiClient.get<Upload>(`/uploads/${id}`);

  return response.data;
}

async function getUploadResults(id: string): Promise<{ data: ActivityData[] }> {
  const response = await apiClient.get<{ data: ActivityData[] }>(`/uploads/${id}/results`);

  return response.data;
}

async function postUpload(file: File): Promise<CreateUploadResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await apiClient.post<CreateUploadResponse>('/uploads', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return response.data;
}

// --- Hooks de React Query ---

export function useUploads(_page: number, _limit: number): UseQueryResult<PaginatedResponse<Upload>> {
  // TODO: `useQuery({ queryKey: ['uploads', page, limit], queryFn: () => getUploads(page, limit) })`.
  // El queryKey debe incluir page/limit: React Query trata cada combinacion
  // como una entrada de cache distinta, asi que cambiar de pagina dispara
  // un fetch nuevo (o sirve de cache si ya se visito esa pagina).
  throw new Error('Not implemented: useUploads');
}

export function useUpload(_id: string): UseQueryResult<Upload> {
  // TODO: `useQuery({ queryKey: ['uploads', id], queryFn: () => getUploadById(id),
  //   refetchInterval: (query) => query.state.data?.status === 'PROCESSING' ? 3000 : false })`.
  // Este es el polling automatico que pide el enunciado ("cada 3 segundos
  // mientras status = PROCESSING"): `refetchInterval` puede ser una funcion
  // que recibe el ultimo resultado y decide si seguir o parar — al llegar a
  // COMPLETED/FAILED devuelve `false` y React Query deja de repetir la query.
  throw new Error('Not implemented: useUpload');
}

export function useUploadResults(_id: string): UseQueryResult<{ data: ActivityData[] }> {
  // TODO: `useQuery({ queryKey: ['uploads', id, 'results'], queryFn: () => getUploadResults(id),
  //   enabled: <solo cuando el upload esta COMPLETED> })`.
  // `enabled` evita pedir resultados de un upload que todavia no termino.
  throw new Error('Not implemented: useUploadResults');
}

export function useCreateUpload(): UseMutationResult<CreateUploadResponse, Error, File> {
  // TODO: `useMutation({ mutationFn: postUpload })`. El componente que use
  // este hook (UploadForm.tsx) es quien debe redirigir a /uploads/:id en
  // `onSuccess`, no este hook — mantiene la navegacion fuera de la capa de
  // datos.
  throw new Error('Not implemented: useCreateUpload');
}
