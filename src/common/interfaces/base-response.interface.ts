/**
 * Base Response Interface
 *
 * WHY THIS EXISTS:
 * Defines a consistent response structure for all API endpoints.
 * Having a standardized response format makes it easier for
 * frontend applications to handle responses consistently.
 *
 * BEST PRACTICE:
 * - Always include success status
 * - Include timestamp for debugging
 * - Provide request tracking ID
 * - Separate data from metadata
 */

export interface BaseResponse<T> {
  /**
   * Indicates if the request was successful
   */
  success: boolean;

  /**
   * HTTP status code
   */
  statusCode: number;

  /**
   * Human-readable message
   */
  message: string;

  /**
   * The actual response data
   */
  data: T;

  /**
   * ISO timestamp of when the response was generated
   */
  timestamp: string;

  /**
   * Unique request identifier for tracing
   */
  requestId: string;

  /**
   * API path that was called
   */
  path: string;
}

export interface PaginatedResponse<T> extends BaseResponse<T[]> {
  /**
   * Pagination metadata
   */
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export interface ErrorResponse {
  success: false;
  statusCode: number;
  message: string;
  error: string;
  details?: Record<string, unknown>;
  timestamp: string;
  requestId: string;
  path: string;
}
