import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { Role } from '@prisma/client';
import { RolesGuard } from './roles.guard';
import { ROLES_KEY } from './roles.decorator';

type AnyFn = (...args: any[]) => any;

describe('RolesGuard', () => {
  let reflector: { getAllAndOverride: jest.Mock<AnyFn> };
  let guard: RolesGuard;

  const handler = () => undefined;
  class TestController {}

  const contextFor = (user?: { role?: Role }) =>
    ({
      getHandler: () => handler,
      getClass: () => TestController,
      switchToHttp: () => ({ getRequest: () => ({ user }) }),
    }) as any;

  beforeEach(() => {
    reflector = { getAllAndOverride: jest.fn<AnyFn>() };
    guard = new RolesGuard(reflector as any);
  });

  it('reads the required roles from the handler and the controller', () => {
    reflector.getAllAndOverride.mockReturnValue([Role.LIBRARIAN]);

    guard.canActivate(contextFor({ role: Role.LIBRARIAN }));

    expect(reflector.getAllAndOverride).toHaveBeenCalledWith(ROLES_KEY, [
      handler,
      TestController,
    ]);
  });

  it('allows any request when no roles are required', () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);

    expect(guard.canActivate(contextFor(undefined))).toBe(true);
  });

  it('allows any request when the required roles list is empty', () => {
    reflector.getAllAndOverride.mockReturnValue([]);

    expect(guard.canActivate(contextFor({ role: Role.PATRON }))).toBe(true);
  });

  it('allows a user whose role is required', () => {
    reflector.getAllAndOverride.mockReturnValue([Role.LIBRARIAN]);

    expect(guard.canActivate(contextFor({ role: Role.LIBRARIAN }))).toBe(true);
  });

  it('blocks a user whose role is not required', () => {
    reflector.getAllAndOverride.mockReturnValue([Role.LIBRARIAN]);

    expect(guard.canActivate(contextFor({ role: Role.PATRON }))).toBe(false);
  });

  it('blocks a request with no user attached', () => {
    reflector.getAllAndOverride.mockReturnValue([Role.LIBRARIAN]);

    expect(guard.canActivate(contextFor(undefined))).toBe(false);
  });
});