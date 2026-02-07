/**
 * Application Entry Point
 *
 * WHY THIS EXISTS:
 * Bootstraps the NestJS application with all global configurations.
 * Sets up validation, exception handling, logging, and Swagger docs.
 *
 * BEST PRACTICE:
 * - Configure global pipes, filters, and interceptors
 * - Enable CORS for API access
 * - Set up Swagger for API documentation
 * - Implement graceful shutdown
 */

import { NestFactory, Reflector } from '@nestjs/core';
import {
  ValidationPipe,
  Logger,
  VersioningType,
  ClassSerializerInterceptor,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';
import {
  HttpExceptionFilter,
  AllExceptionsFilter,
  LoggingInterceptor,
  TransformResponseInterceptor,
  TimeoutInterceptor,
} from './common';
import { JwtAuthGuard } from './modules/auth/guards';

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  // Create NestJS application
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  // Get config service
  const configService = app.get(ConfigService);
  const port = configService.get<number>('app.port') || 3000;
  const apiPrefix = configService.get<string>('app.apiPrefix') || 'api';
  const nodeEnv = configService.get<string>('app.nodeEnv') || 'development';

  // Security middleware
  app.use(helmet());

  // Enable CORS
  app.enableCors({
    origin: configService.get<string>('app.corsOrigin') || '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
    credentials: true,
  });

  // Set global prefix (e.g., /api)
  app.setGlobalPrefix(apiPrefix);

  // Enable API versioning
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Strip non-whitelisted properties
      forbidNonWhitelisted: true, // Throw error on non-whitelisted properties
      transform: true, // Auto-transform payloads to DTO instances
      transformOptions: {
        enableImplicitConversion: true, // Allow implicit type conversion
      },
      disableErrorMessages: nodeEnv === 'production', // Hide detailed errors in production
    }),
  );

  // Global exception filters (order matters - last registered is executed first)
  app.useGlobalFilters(
    new AllExceptionsFilter(), // Catch-all filter
    new HttpExceptionFilter(), // HTTP-specific filter
  );

  // Global interceptors
  const reflector = app.get(Reflector);
  app.useGlobalInterceptors(
    new LoggingInterceptor(), // Log all requests
    new TransformResponseInterceptor(), // Transform responses
    new TimeoutInterceptor(), // Handle request timeouts
    new ClassSerializerInterceptor(reflector), // Serialize responses
  );

  // Global auth guard (with @Public() decorator for exceptions)
  const jwtAuthGuard = app.get(JwtAuthGuard);
  app.useGlobalGuards(jwtAuthGuard);

  // Swagger API documentation (only in non-production)
  if (nodeEnv !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Production-Ready NestJS Skeleton API')
      .setDescription('Production-ready NestJS API with clean architecture')
      .setVersion('1.0')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'Authorization',
          description: 'Enter JWT token',
          in: 'header',
        },
        'access-token',
      )
      .addTag('Health', 'Health check endpoints')
      .addTag('Authentication', 'Auth endpoints')
      .addTag('Users', 'User management endpoints')
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('docs', app, document, {
      swaggerOptions: {
        persistAuthorization: true,
        tagsSorter: 'alpha',
        operationsSorter: 'alpha',
      },
    });

    logger.log(`Swagger documentation available at /docs`);
  }

  // Graceful shutdown
  app.enableShutdownHooks();

  // Start the server
  await app.listen(port);

  logger.log(`Application running on: http://localhost:${port}/${apiPrefix}`);
  logger.log(`Environment: ${nodeEnv}`);
}

bootstrap().catch((error) => {
  console.error('Failed to start application:', error);
  process.exit(1);
});
