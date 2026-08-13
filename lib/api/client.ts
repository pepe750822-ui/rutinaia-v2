import type { Session } from '@supabase/supabase-js';
import { getSession } from '../supabase/auth';
import type { ApiError, ApiResponse } from '../../types/api';
import { logger } from '../../utils/logger';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

export const isApiConfigured = Boolean(BASE_URL);

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  timeoutMs?: number;
}

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status = 0, code = 'api_error') {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> {
  if (!BASE_URL) {
    return { data: null, error: { code: 'api_not_configured', message: 'API no configurada.' } };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? 20000);

  try {
    const session: Session | null = await getSession();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };
    if (session?.access_token) {
      headers.Authorization = `Bearer ${session.access_token}`;
    }

    const raw = await fetch(`${BASE_URL}${path}`, {
      ...options,
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    if (!raw.ok) {
      const body = await raw.json().catch(() => ({}));
      const message = (body as { message?: string }).message ?? `Error HTTP ${raw.status}`;
      throw new ApiClientError(message, raw.status, (body as { code?: string }).code ?? 'http_error');
    }

    const data = (await raw.json()) as T;
    return { data, error: null };
  } catch (error) {
    if (error instanceof ApiClientError) {
      logger.warn(`apiFetch ${error.status} ${path}`, error.message);
      return { data: null, error: { code: error.code, message: error.message } };
    }
    const message = error instanceof Error ? error.message : 'Error de red. Intenta de nuevo.';
    logger.error(`apiFetch failed ${path}`, error);
    return { data: null, error: { code: 'network_error', message } };
  } finally {
    clearTimeout(timeout);
  }
}

export function mapApiError(error: ApiError | null): string {
  return error?.message ?? 'Ocurrió un error inesperado.';
}