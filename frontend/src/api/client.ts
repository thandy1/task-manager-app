/**
 * Provides the frontend's API client for communicating with the backend.
 * Defines API types and handles requests, responses, and API errors.
 */

import type { components } from '../types/api';

export type Task = components['schemas']['Task'];
export type CreateTaskRequest = components['schemas']['CreateTaskRequest'];
export type UpdateTaskRequest = components['schemas']['UpdateTaskRequest'];

type ApiErrorBody = components['schemas']['ErrorResponse'];
type ApiErrorCode = ApiErrorBody['error']['code'];
type ApiErrorDetail = NonNullable<ApiErrorBody['error']['details']>[number];

/** Represents an API error response. */
export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly details?: ApiErrorDetail[];
  readonly status: number;

  constructor(
    message: string,
    code: ApiErrorCode,
    status: number,
    details?: ApiErrorDetail[],
  ) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

const errorCodes: ApiErrorCode[] = [
  'VALIDATION_ERROR',
  'INVALID_JSON',
  'NOT_FOUND',
  'INTERNAL_ERROR',
];

/** Checks whether a value matches the API error response structure. */
function isApiErrorBody(value: unknown): value is ApiErrorBody {
  if (typeof value !== 'object' || value === null || !('error' in value)) {
    return false;
  }

  const error = value.error;
  if (typeof error !== 'object' || error === null || !('code' in error) || !('message' in error)) {
    return false;
  }

  return (
    typeof error.code === 'string' &&
    errorCodes.includes(error.code as ApiErrorCode) &&
    typeof error.message === 'string' &&
    (!('details' in error) ||
      error.details === undefined ||
      (Array.isArray(error.details) &&
        error.details.every(
          (detail) =>
            typeof detail === 'object' &&
            detail !== null &&
            'field' in detail &&
            typeof detail.field === 'string' &&
            'message' in detail &&
            typeof detail.message === 'string',
        )))
  );
}

const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL;
const baseUrl = configuredBaseUrl?.replace(/\/+$/, '');
const networkErrorMessage = 'Could not reach the server. Check your connection and try again.';

/** Sends an API request and handles its response. */
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!baseUrl) {
    throw new Error('VITE_API_BASE_URL is not configured.');
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, init);
  } catch (caught) {
    if (caught instanceof TypeError) {
      throw new Error(networkErrorMessage, { cause: caught });
    }
    throw caught;
  }

  if (!response.ok) {
    let body: unknown;
    try {
      body = await response.json();
    } catch {
      body = undefined;
    }

    if (isApiErrorBody(body)) {
      throw new ApiError(
        body.error.message,
        body.error.code,
        response.status,
        body.error.details,
      );
    }

    throw new ApiError(
      `Request failed with status ${response.status}.`,
      'INTERNAL_ERROR',
      response.status,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

/** Builds fetch options for a JSON request body. */
function jsonRequest(method: 'POST' | 'PATCH', body: CreateTaskRequest | UpdateTaskRequest): RequestInit {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  };
}

/** Retrieves all tasks. */
export function listTasks(): Promise<Task[]> {
  return request<Task[]>('/tasks');
}

/** Retrieves a task by ID. */
export function getTask(id: number): Promise<Task> {
  return request<Task>(`/tasks/${id}`);
}

/** Creates a task. */
export function createTask(body: CreateTaskRequest): Promise<Task> {
  return request<Task>('/tasks', jsonRequest('POST', body));
}

/** Updates a task by ID. */
export function updateTask(id: number, body: UpdateTaskRequest): Promise<Task> {
  return request<Task>(`/tasks/${id}`, jsonRequest('PATCH', body));
}

/** Deletes a task by ID. */
export function deleteTask(id: number): Promise<void> {
  return request<void>(`/tasks/${id}`, { method: 'DELETE' });
}

/** Deletes all tasks. */
export function clearTasks(): Promise<void> {
  return request<void>('/tasks', { method: 'DELETE' });
}
