import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const jwtTokenService = {
    sign: jest.fn(),
  };
  const passwordService = {
    hash: jest.fn(),
    verify: jest.fn(),
    isHashed: jest.fn(),
  };

  it('rejects public registration for ADMIN accounts', async () => {
    const service = new AuthService(
      {
        user: {
          findUnique: jest.fn(),
        },
      } as never,
      jwtTokenService as never,
      passwordService as never,
    );

    await expect(
      service.register({
        email: 'admin-request@p8.local',
        fullName: 'Admin Request',
        password: 'password123',
        role: UserRole.ADMIN,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects login with an unknown email', async () => {
    const service = new AuthService(
      {
        user: {
          findUnique: jest.fn().mockResolvedValue(null),
        },
      } as never,
      jwtTokenService as never,
      passwordService as never,
    );

    await expect(
      service.login({
        email: 'missing@p8.local',
        password: 'password123',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
