import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { AuthGuard } from '@auth/auth.guard';

function ctx(authHeader?: string): ExecutionContext {
  const req = { headers: authHeader ? { authorization: authHeader } : {} };
  return {
    getType: () => 'http',
    switchToHttp: () => ({ getRequest: () => req }),
  } as unknown as ExecutionContext;
}

describe('AuthGuard', () => {
  const guard = new AuthGuard();
  // setup-env sets API_TOKEN=test-token-12345
  it('allows valid bearer', () => {
    expect(guard.canActivate(ctx('Bearer test-token-12345'))).toBe(true);
  });

  it('rejects missing header', () => {
    expect(() => guard.canActivate(ctx())).toThrow(UnauthorizedException);
  });

  it('rejects wrong scheme', () => {
    expect(() => guard.canActivate(ctx('Basic abc'))).toThrow(UnauthorizedException);
  });

  it('rejects wrong token', () => {
    expect(() => guard.canActivate(ctx('Bearer nope'))).toThrow(UnauthorizedException);
  });
});
