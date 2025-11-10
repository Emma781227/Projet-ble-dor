import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

export type Role = 'OWNER'|'MANAGER'|'STAFF'|'CLIENT';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private allowed: Role[]) {}
  canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest();
    const user = req.user as { role?: Role } | undefined;
    return !!user && this.allowed.includes(user.role as Role);
  }
}
export const Roles = (...roles: Role[]) => new RolesGuard(roles);
