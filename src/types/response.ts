export interface BaseResponse<T = unknown> {
  message: string;
  data?: T;
  error?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> extends BaseResponse<T[]> {
  meta: PaginationMeta;
}
