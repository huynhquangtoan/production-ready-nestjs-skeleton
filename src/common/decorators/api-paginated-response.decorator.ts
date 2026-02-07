/**
 * API Paginated Response Decorator
 *
 * WHY THIS EXISTS:
 * Provides consistent Swagger documentation for paginated endpoints.
 * Combines common response decorators into a single reusable decorator.
 *
 * BEST PRACTICE:
 * - Use custom decorators to reduce boilerplate
 * - Keep Swagger documentation accurate and up-to-date
 * - Type responses properly for client generation
 */

import { applyDecorators, Type } from '@nestjs/common';
import { ApiExtraModels, ApiOkResponse, getSchemaPath } from '@nestjs/swagger';

export const ApiPaginatedResponse = <TModel extends Type<unknown>>(
  model: TModel,
) => {
  return applyDecorators(
    ApiExtraModels(model),
    ApiOkResponse({
      description: 'Paginated response',
      schema: {
        allOf: [
          {
            properties: {
              success: { type: 'boolean', example: true },
              statusCode: { type: 'number', example: 200 },
              message: { type: 'string', example: 'Success' },
              data: {
                type: 'array',
                items: { $ref: getSchemaPath(model) },
              },
              meta: {
                type: 'object',
                properties: {
                  page: { type: 'number', example: 1 },
                  limit: { type: 'number', example: 10 },
                  total: { type: 'number', example: 100 },
                  totalPages: { type: 'number', example: 10 },
                  hasNextPage: { type: 'boolean', example: true },
                  hasPreviousPage: { type: 'boolean', example: false },
                },
              },
              timestamp: {
                type: 'string',
                example: '2024-01-01T00:00:00.000Z',
              },
              requestId: { type: 'string', example: 'uuid-v4' },
              path: { type: 'string', example: '/api/v1/resource' },
            },
          },
        ],
      },
    }),
  );
};
