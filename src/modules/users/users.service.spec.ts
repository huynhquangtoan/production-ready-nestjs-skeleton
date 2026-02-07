/**
 * Users Service Unit Tests
 *
 * WHY THIS EXISTS:
 * Tests the UsersService in isolation with mocked dependencies.
 * Ensures business logic works correctly without database.
 *
 * BEST PRACTICE:
 * - Mock all external dependencies
 * - Test each method independently
 * - Cover edge cases and error scenarios
 * - Use descriptive test names
 */

import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';
import { PrismaService } from '../../database/prisma.service';
import { CreateUserDto, UserRole } from './dto';

// Mock bcrypt
jest.mock('bcrypt', () => ({
  hash: jest.fn().mockResolvedValue('hashed-password'),
}));

describe('UsersService', () => {
  let service: UsersService;
  let prismaService: jest.Mocked<PrismaService>;

  // Mock user data
  const mockUser = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    email: 'test@example.com',
    firstName: 'John',
    lastName: 'Doe',
    role: 'USER',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockCreateUserDto: CreateUserDto = {
    email: 'test@example.com',
    password: 'SecurePassword123!',
    firstName: 'John',
    lastName: 'Doe',
    role: UserRole.USER,
  };

  beforeEach(async () => {
    // Create mock PrismaService
    const mockPrismaService = {
      user: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    prismaService = module.get(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new user successfully', async () => {
      // Arrange
      prismaService.user.findUnique = jest.fn().mockResolvedValue(null);
      prismaService.user.create = jest.fn().mockResolvedValue(mockUser);

      // Act
      const result = await service.create(mockCreateUserDto);

      // Assert
      expect(result).toEqual(mockUser);
      expect(prismaService.user.findUnique).toHaveBeenCalledWith({
        where: { email: mockCreateUserDto.email.toLowerCase() },
      });
      expect(prismaService.user.create).toHaveBeenCalled();
    });

    it('should throw ConflictException if user already exists', async () => {
      // Arrange
      prismaService.user.findUnique = jest.fn().mockResolvedValue(mockUser);

      // Act & Assert
      await expect(service.create(mockCreateUserDto)).rejects.toThrow(
        ConflictException,
      );
      expect(prismaService.user.create).not.toHaveBeenCalled();
    });

    it('should hash the password before saving', async () => {
      // Arrange
      prismaService.user.findUnique = jest.fn().mockResolvedValue(null);
      prismaService.user.create = jest.fn().mockResolvedValue(mockUser);

      // Act
      await service.create(mockCreateUserDto);

      // Assert
      expect(prismaService.user.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            password: 'hashed-password',
          }),
        }),
      );
    });
  });

  describe('findOne', () => {
    it('should return a user if found', async () => {
      // Arrange
      prismaService.user.findUnique = jest.fn().mockResolvedValue(mockUser);

      // Act
      const result = await service.findOne(mockUser.id);

      // Assert
      expect(result).toEqual(mockUser);
      expect(prismaService.user.findUnique).toHaveBeenCalledWith({
        where: { id: mockUser.id },
        select: expect.any(Object),
      });
    });

    it('should throw NotFoundException if user not found', async () => {
      // Arrange
      prismaService.user.findUnique = jest.fn().mockResolvedValue(null);

      // Act & Assert
      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findAll', () => {
    it('should return paginated users', async () => {
      // Arrange
      const users = [mockUser];
      prismaService.user.findMany = jest.fn().mockResolvedValue(users);
      prismaService.user.count = jest.fn().mockResolvedValue(1);

      const pagination = { page: 1, limit: 10, skip: 0, take: 10 };

      // Act
      const result = await service.findAll(pagination);

      // Assert
      expect(result.data).toEqual(users);
      expect(result.meta).toEqual({
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
      });
    });

    it('should calculate pagination correctly', async () => {
      // Arrange
      prismaService.user.findMany = jest.fn().mockResolvedValue([]);
      prismaService.user.count = jest.fn().mockResolvedValue(25);

      const pagination = { page: 2, limit: 10, skip: 10, take: 10 };

      // Act
      const result = await service.findAll(pagination);

      // Assert
      expect(result.meta).toEqual({
        page: 2,
        limit: 10,
        total: 25,
        totalPages: 3,
        hasNextPage: true,
        hasPreviousPage: true,
      });
    });
  });

  describe('update', () => {
    it('should update a user successfully', async () => {
      // Arrange
      const updateData = { firstName: 'Jane' };
      const updatedUser = { ...mockUser, ...updateData };

      prismaService.user.findUnique = jest.fn().mockResolvedValue(mockUser);
      prismaService.user.update = jest.fn().mockResolvedValue(updatedUser);

      // Act
      const result = await service.update(mockUser.id, updateData);

      // Assert
      expect(result.firstName).toBe('Jane');
      expect(prismaService.user.update).toHaveBeenCalledWith({
        where: { id: mockUser.id },
        data: updateData,
        select: expect.any(Object),
      });
    });

    it('should throw NotFoundException if user not found', async () => {
      // Arrange
      prismaService.user.findUnique = jest.fn().mockResolvedValue(null);

      // Act & Assert
      await expect(
        service.update('non-existent-id', { firstName: 'Jane' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete a user successfully', async () => {
      // Arrange
      prismaService.user.findUnique = jest.fn().mockResolvedValue(mockUser);
      prismaService.user.delete = jest.fn().mockResolvedValue(mockUser);

      // Act
      await service.remove(mockUser.id);

      // Assert
      expect(prismaService.user.delete).toHaveBeenCalledWith({
        where: { id: mockUser.id },
      });
    });

    it('should throw NotFoundException if user not found', async () => {
      // Arrange
      prismaService.user.findUnique = jest.fn().mockResolvedValue(null);

      // Act & Assert
      await expect(service.remove('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
