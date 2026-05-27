import { Prisma } from '@prisma/client';

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface SortParams {
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface QueryParams extends PaginationParams, SortParams {
  search?: string;
  [key: string]: any;
}

export function buildPagination(params: PaginationParams) {
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.max(1, Math.min(100, Number(params.limit) || 20));
  const skip = (page - 1) * limit;
  const take = limit;

  return { skip, take, page, limit };
}

export function buildOrderBy(params: SortParams, defaultSort: string = 'createdAt') {
  const sortBy = params.sortBy || defaultSort;
  const sortOrder = params.sortOrder || 'desc';

  return { [sortBy]: sortOrder };
}

export function buildMetadata(total: number, page: number, limit: number) {
  return {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}
