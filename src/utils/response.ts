import type { Context } from '../types/context';
import type { BaseResponse, PaginatedResponse, PaginationMeta } from '../types/response';

export function success<T>(
  c: Context,
  data: T,
  message = 'Success',
  status = 200 as const
) {
  const response: BaseResponse<T> = {
    message,
    data,
  };
  return c.json(response, status);
}

export function created<T>(
  c: Context,
  data: T,
  message = 'Created successfully'
) {
  return c.json({
    message,
    data,
  } as BaseResponse<T>, 201);
}

export function error(
  c: Context,
  error: string,
  message = 'An error occurred',
  status = 500 as const
) {
  const response: BaseResponse = {
    message,
    error,
  };
  return c.json(response, status);
}

export function badRequest(
  c: Context,
  errorMessage: string,
  message = 'Bad request'
) {
  return c.json({
    message,
    error: errorMessage,
  } as BaseResponse, 400);
}

export function unauthorized(
  c: Context,
  errorMessage = 'Unauthorized',
  message = 'Authentication required'
) {
  return c.json({
    message,
    error: errorMessage,
  } as BaseResponse, 401);
}

export function forbidden(
  c: Context,
  errorMessage = 'Forbidden',
  message = 'Access denied'
) {
  return c.json({
    message,
    error: errorMessage,
  } as BaseResponse, 403);
}

export function notFound(
  c: Context,
  errorMessage = 'Not found',
  message = 'Resource not found'
) {
  return c.json({
    message,
    error: errorMessage,
  } as BaseResponse, 404);
}

export function conflict(
  c: Context,
  errorMessage: string,
  message = 'Conflict'
) {
  return c.json({
    message,
    error: errorMessage,
  } as BaseResponse, 409);
}

export function paginated<T>(
  c: Context,
  data: T[],
  meta: PaginationMeta,
  message = 'Success'
) {
  const response: PaginatedResponse<T> = {
    message,
    data,
    meta,
  };
  return c.json(response, 200);
}
