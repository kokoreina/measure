import { UnauthorizedException } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';

describe('JwtAuthGuard', () => {
  it('returns 401 when token is invalid', async () => {
    const guard = new JwtAuthGuard(
      {
        verify: jest.fn(() => {
          throw new UnauthorizedException('Invalid token');
        }),
      } as never,
      {
        getCurrentUser: jest.fn(),
      } as never,
    );

    await expect(
      guard.canActivate({
        switchToHttp: () => ({
          getRequest: () => ({
            headers: {
              authorization: 'Bearer invalid-token',
            },
          }),
        }),
      } as never),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
