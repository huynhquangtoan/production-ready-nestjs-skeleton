# Production-Ready NestJS Skeleton

A clean architecture NestJS project with best practices for building scalable, maintainable APIs.

## 📁 Project Structure

```
production-ready-nestjs-skeleton/
├── prisma/                          # Prisma ORM
│   └── schema.prisma                # Database schema
├── src/
│   ├── common/                      # Shared utilities
│   │   ├── decorators/              # Custom decorators
│   │   │   ├── api-paginated-response.decorator.ts
│   │   │   ├── current-user.decorator.ts
│   │   │   ├── public.decorator.ts
│   │   │   ├── roles.decorator.ts
│   │   │   └── index.ts
│   │   ├── dto/                     # Shared DTOs
│   │   │   ├── pagination.dto.ts
│   │   │   └── index.ts
│   │   ├── filters/                 # Exception filters
│   │   │   ├── all-exceptions.filter.ts
│   │   │   ├── http-exception.filter.ts
│   │   │   └── index.ts
│   │   ├── guards/                  # Auth guards
│   │   │   ├── roles.guard.ts
│   │   │   └── index.ts
│   │   ├── interceptors/            # Request/Response interceptors
│   │   │   ├── logging.interceptor.ts
│   │   │   ├── timeout.interceptor.ts
│   │   │   ├── transform-response.interceptor.ts
│   │   │   └── index.ts
│   │   ├── interfaces/              # TypeScript interfaces
│   │   │   ├── base-response.interface.ts
│   │   │   └── index.ts
│   │   ├── middleware/              # HTTP middleware
│   │   │   ├── request-id.middleware.ts
│   │   │   └── index.ts
│   │   └── index.ts
│   ├── config/                      # Configuration
│   │   ├── app.config.ts            # App configuration
│   │   ├── database.config.ts       # Database configuration
│   │   ├── env.validation.ts        # Environment validation (Joi)
│   │   ├── jwt.config.ts            # JWT configuration
│   │   ├── redis.config.ts          # Redis configuration
│   │   ├── throttle.config.ts       # Rate limiting configuration
│   │   └── index.ts
│   ├── database/                    # Database layer
│   │   ├── generated/               # Prisma generated client
│   │   ├── database.module.ts       # Database module
│   │   ├── prisma.service.ts        # Prisma service wrapper
│   │   └── index.ts
│   ├── modules/                     # Feature modules
│   │   ├── auth/                    # Authentication module
│   │   │   ├── dto/
│   │   │   │   ├── auth-response.dto.ts
│   │   │   │   ├── login.dto.ts
│   │   │   │   ├── refresh-token.dto.ts
│   │   │   │   ├── register.dto.ts
│   │   │   │   └── index.ts
│   │   │   ├── guards/
│   │   │   │   ├── jwt-auth.guard.ts
│   │   │   │   ├── jwt-refresh.guard.ts
│   │   │   │   └── index.ts
│   │   │   ├── strategies/
│   │   │   │   ├── jwt.strategy.ts
│   │   │   │   └── jwt-refresh.strategy.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.service.ts
│   │   │   └── index.ts
│   │   ├── health/                  # Health check module
│   │   │   ├── health.controller.ts
│   │   │   ├── health.module.ts
│   │   │   └── index.ts
│   │   ├── users/                   # Users module (example)
│   │   │   ├── dto/
│   │   │   │   ├── create-user.dto.ts
│   │   │   │   ├── update-user.dto.ts
│   │   │   │   ├── user-response.dto.ts
│   │   │   │   └── index.ts
│   │   │   ├── users.controller.ts
│   │   │   ├── users.module.ts
│   │   │   ├── users.service.ts
│   │   │   ├── users.service.spec.ts  # Unit test
│   │   │   └── index.ts
│   │   └── index.ts
│   ├── app.module.ts                # Root module
│   └── main.ts                      # Application entry point
├── test/                            # E2E tests
│   ├── app.e2e-spec.ts
│   └── jest-e2e.json
├── .env.example                     # Environment template
├── docker-compose.yml               # Docker services
├── Dockerfile                       # Multi-stage Docker build
├── eslint.config.mjs                # ESLint configuration
├── nest-cli.json                    # NestJS CLI configuration
├── package.json
├── tsconfig.json                    # TypeScript (strict mode)
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- npm
- Docker & Docker Compose (for database)

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Start database services
docker-compose up -d postgres redis

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Start development server
npm run start:dev
```

### Available Commands

```bash
npm run start:dev     # Development with hot reload
npm run start:debug   # Debug mode
npm run build         # Build for production
npm run start:prod    # Production server
npm run test          # Unit tests
npm run test:e2e      # E2E tests
npm run lint          # Lint code
npm run format        # Format code
```

## 🏗️ Architecture

### Global Setup (main.ts)

- **ValidationPipe**: Auto-validates DTOs with class-validator
- **HttpExceptionFilter**: Standardizes error responses
- **AllExceptionsFilter**: Catches unhandled exceptions
- **LoggingInterceptor**: Logs all requests with timing
- **TransformResponseInterceptor**: Wraps responses in standard format
- **TimeoutInterceptor**: Prevents hanging requests
- **JwtAuthGuard**: Global authentication (use @Public() to bypass)
- **ThrottlerGuard**: Rate limiting protection

### Configuration System

- Environment-based config with Joi validation
- Typed configuration with `@nestjs/config`
- Separate configs for app, database, redis, jwt, throttle

### Database Layer

- **Prisma ORM** with generated client
- **PrismaService** with graceful shutdown
- Migrations and schema management

### Authentication

- **JWT Strategy** for access tokens
- **Refresh Token Strategy** for token refresh
- **@Public()** decorator for public routes
- **@Roles()** decorator for role-based access
- **@CurrentUser()** decorator for getting user from request

### Response Format

All responses follow this format:

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Success",
  "data": { ... },
  "timestamp": "2024-01-01T00:00:00.000Z",
  "requestId": "uuid",
  "path": "/api/v1/endpoint"
}
```

Error responses:

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Error message",
  "error": "Bad Request",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "requestId": "uuid",
  "path": "/api/v1/endpoint"
}
```

## 📚 API Documentation

Swagger UI is available at `/docs` in non-production environments.

## 🔒 Security Features

- **Helmet**: HTTP security headers
- **CORS**: Configurable cross-origin requests
- **Rate Limiting**: Protects against abuse
- **JWT Authentication**: Secure token-based auth
- **Password Hashing**: bcrypt with salt rounds
- **Input Validation**: All inputs validated
- **Role-Based Access**: Fine-grained permissions

## 🐳 Docker

### Development

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down
```

### Production

```bash
# Build production image
docker build -t nestjs-skeleton-api .

# Run container
docker run -p 3000:3000 --env-file .env nestjs-skeleton-api
```

## 🧪 Testing

### Unit Tests

```bash
npm run test
npm run test:watch
npm run test:cov
```

### E2E Tests

```bash
npm run test:e2e
```

## 📋 Environment Variables

See `.env.example` for all available configuration options.

| Variable           | Description                    | Default     |
| ------------------ | ------------------------------ | ----------- |
| NODE_ENV           | Environment mode               | development |
| APP_PORT           | Server port                    | 3000        |
| DATABASE_URL       | PostgreSQL connection string   | required    |
| JWT_SECRET         | JWT signing secret (32+ chars) | required    |
| JWT_REFRESH_SECRET | Refresh token secret           | required    |
| REDIS_HOST         | Redis host                     | localhost   |
| REDIS_PORT         | Redis port                     | 6379        |

## 📄 License

MIT
