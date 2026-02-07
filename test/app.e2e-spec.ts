/**
 * End-to-End Tests
 *
 * WHY THIS EXISTS:
 * Tests the complete application flow from HTTP request to response.
 * Validates that all components work together correctly.
 *
 * BEST PRACTICE:
 * - Test complete user flows
 * - Use supertest for HTTP requests
 * - Clean up test data after tests
 * - Test both success and error scenarios
 */

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/database/prisma.service';
import { Server } from 'http';

describe('AppController (e2e)', () => {
  let app: INestApplication<Server>;
  let prismaService: PrismaService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    // Apply the same configuration as main.ts
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();

    prismaService = app.get(PrismaService);
  });

  afterAll(async () => {
    // Clean up test data
    await prismaService.refreshToken.deleteMany({});
    await prismaService.user.deleteMany({
      where: { email: { contains: '@test.com' } },
    });

    await app.close();
  });

  describe('Health Check', () => {
    it('/api/v1/health/live (GET) - should return ok status', () => {
      return request(app.getHttpServer())
        .get('/api/v1/health/live')
        .expect(200)
        .expect((res: { body: { status: string } }) => {
          expect(res.body).toHaveProperty('status', 'ok');
          expect(res.body).toHaveProperty('timestamp');
        });
    });

    it('/api/v1/health (GET) - should return health check results', () => {
      return request(app.getHttpServer())
        .get('/api/v1/health')
        .expect(200)
        .expect((res: { body: { status: string; info: object } }) => {
          expect(res.body).toHaveProperty('status');
          expect(res.body).toHaveProperty('info');
        });
    });
  });

  describe('Authentication', () => {
    const testUser = {
      email: `test-${Date.now()}@test.com`,
      password: 'SecurePassword123!',
      firstName: 'Test',
      lastName: 'User',
    };
    let accessToken: string;
    let refreshToken: string;

    it('/api/v1/auth/register (POST) - should register a new user', () => {
      return request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send(testUser)
        .expect(201)
        .expect(
          (res: {
            body: {
              user: { email: string };
              tokens: { accessToken: string; refreshToken: string };
            };
          }) => {
            expect(res.body).toHaveProperty('user');
            expect(res.body).toHaveProperty('tokens');
            expect(res.body.user.email).toBe(testUser.email.toLowerCase());
            expect(res.body.tokens).toHaveProperty('accessToken');
            expect(res.body.tokens).toHaveProperty('refreshToken');

            accessToken = res.body.tokens.accessToken;
            refreshToken = res.body.tokens.refreshToken;
          },
        );
    });

    it('/api/v1/auth/register (POST) - should fail with duplicate email', () => {
      return request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send(testUser)
        .expect(409);
    });

    it('/api/v1/auth/register (POST) - should fail with invalid email', () => {
      return request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({
          email: 'invalid-email',
          password: 'SecurePassword123!',
        })
        .expect(400);
    });

    it('/api/v1/auth/register (POST) - should fail with weak password', () => {
      return request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({
          email: 'another@test.com',
          password: 'weak',
        })
        .expect(400);
    });

    it('/api/v1/auth/login (POST) - should login successfully', () => {
      return request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password,
        })
        .expect(200)
        .expect(
          (res: {
            body: {
              user: object;
              tokens: { accessToken: string; refreshToken: string };
            };
          }) => {
            expect(res.body).toHaveProperty('user');
            expect(res.body).toHaveProperty('tokens');
            accessToken = res.body.tokens.accessToken;
            refreshToken = res.body.tokens.refreshToken;
          },
        );
    });

    it('/api/v1/auth/login (POST) - should fail with wrong password', () => {
      return request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({
          email: testUser.email,
          password: 'WrongPassword123!',
        })
        .expect(401);
    });

    it('/api/v1/auth/me (GET) - should return current user profile', () => {
      return request(app.getHttpServer())
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res: { body: { email: string } }) => {
          expect(res.body).toHaveProperty(
            'email',
            testUser.email.toLowerCase(),
          );
        });
    });

    it('/api/v1/auth/me (GET) - should fail without token', () => {
      return request(app.getHttpServer()).get('/api/v1/auth/me').expect(401);
    });

    it('/api/v1/auth/refresh (POST) - should refresh tokens', () => {
      return request(app.getHttpServer())
        .post('/api/v1/auth/refresh')
        .send({ refreshToken })
        .expect(200)
        .expect(
          (res: {
            body: {
              accessToken: string;
              refreshToken: string;
              expiresIn: number;
            };
          }) => {
            expect(res.body).toHaveProperty('accessToken');
            expect(res.body).toHaveProperty('refreshToken');
            expect(res.body).toHaveProperty('expiresIn');
          },
        );
    });

    it('/api/v1/auth/logout (POST) - should logout successfully', () => {
      return request(app.getHttpServer())
        .post('/api/v1/auth/logout')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(204);
    });
  });

  describe('Users (Protected Routes)', () => {
    let adminToken: string;

    beforeAll(async () => {
      // Create admin user for testing
      const adminEmail = `admin-${Date.now()}@test.com`;

      // Register admin
      const registerRes = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({
          email: adminEmail,
          password: 'AdminPassword123!',
          firstName: 'Admin',
          lastName: 'User',
        });

      adminToken = registerRes.body.tokens.accessToken;

      // Update user to admin role directly in database
      await prismaService.user.update({
        where: { email: adminEmail.toLowerCase() },
        data: { role: 'ADMIN' },
      });

      // Re-login to get token with admin role
      const loginRes = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({
          email: adminEmail,
          password: 'AdminPassword123!',
        });

      adminToken = loginRes.body.tokens.accessToken;
    });

    it('/api/v1/users (GET) - should require authentication', () => {
      return request(app.getHttpServer()).get('/api/v1/users').expect(401);
    });

    it('/api/v1/users (GET) - should return users for admin', () => {
      return request(app.getHttpServer())
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200)
        .expect(
          (res: { body: { data: object[]; meta: { total: number } } }) => {
            expect(res.body).toHaveProperty('data');
            expect(res.body).toHaveProperty('meta');
            expect(Array.isArray(res.body.data)).toBe(true);
            expect(res.body.meta).toHaveProperty('total');
          },
        );
    });
  });
});
