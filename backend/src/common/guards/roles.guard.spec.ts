import { ForbiddenException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { RolesGuard } from './roles.guard';

describe('RolesGuard', () => {
  it('returns 403 when user role is not allowed', () => {
    const guard = new RolesGuard({
      getAllAndOverride: jest.fn(() => [UserRole.ADMIN]),
    } as never);

    expect(() =>
      guard.canActivate({
        getHandler: jest.fn(),
        getClass: jest.fn(),
        switchToHttp: () => ({
          getRequest: () => ({
            user: {
              role: UserRole.USER,
            },
          }),
        }),
      } as never),
    ).toThrow(ForbiddenException);
  });
});
