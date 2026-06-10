import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { errorCodes } from 'src/infraestructure/error-messages';
import { CustomException } from 'src/infraestructure/exceptions/custom-exception';
import { PERMISSIONS_KEY } from '../decorators/require-permissions.decorator';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private readonly _reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const permissions: string[] = this._reflector.get<string[]>(
      PERMISSIONS_KEY,
      context.getHandler(),
    );

    if (!permissions) {
      return true;
    }
    const req = context.switchToHttp().getRequest();
    const { userPermissions } = req;

    const hasPermission = () =>
      userPermissions.some((permission: string) =>
        permissions.includes(permission),
      );

    if (userPermissions && hasPermission()) {
      return true;
    } else {
      throw new CustomException(
        errorCodes.FORBIDDEN.message,
        401,
        errorCodes.FORBIDDEN.code,
      );
    }
  }
}
