import type { ContentfulStatusCode } from 'hono/utils/http-status';
import { HttpStatus } from '../constants';
import type { Context } from '../types/context';
import type { BaseResponse, PaginatedResponse, PaginationMeta } from '../types/response';

function jsonResponse<T>(
  c: Context,
  body: BaseResponse<T>,
  status: ContentfulStatusCode
) {
  return c.json(body, status);
}

export function success<T>(c: Context, data: T, message = 'Success') {
  return jsonResponse<T>(c, { message, data }, HttpStatus.OK);
}

export function created<T>(c: Context, data: T, message = 'Created successfully') {
  return jsonResponse<T>(c, { message, data }, HttpStatus.CREATED);
}

export function error(
  c: Context,
  errorMessage: string,
  message = 'An error occurred',
  status: ContentfulStatusCode = HttpStatus.INTERNAL_SERVER_ERROR
) {
  return jsonResponse(c, { message, error: errorMessage }, status);
}

export function badRequest(c: Context, errorMessage: string, message = 'Bad request') {
  return error(c, errorMessage, message, HttpStatus.BAD_REQUEST);
}

export function unauthorized(
  c: Context,
  errorMessage = 'Unauthorized',
  message = 'Authentication required'
) {
  return error(c, errorMessage, message, HttpStatus.UNAUTHORIZED);
}

export function forbidden(
  c: Context,
  errorMessage = 'Forbidden',
  message = 'Access denied'
) {
  return error(c, errorMessage, message, HttpStatus.FORBIDDEN);
}

export function notFound(
  c: Context,
  errorMessage = 'Not found',
  message = 'Resource not found'
) {
  return error(c, errorMessage, message, HttpStatus.NOT_FOUND);
}

export function conflict(c: Context, errorMessage: string, message = 'Conflict') {
  return error(c, errorMessage, message, HttpStatus.CONFLICT);
}

export function paginated<T>(
  c: Context,
  data: T[],
  meta: PaginationMeta,
  message = 'Success'
) {
  const body: PaginatedResponse<T> = { message, data, meta };
  return c.json(body, HttpStatus.OK);
}
