import { HttpStatus, Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { AuthService } from 'src/application/v1/auth/auth.service';
import { UserPermissionsDto } from 'src/application/v1/auth/dto/get-permissions.auth.dto';
import { GetValidateAuthDto } from 'src/application/v1/auth/dto/get-validate.auth.dto';
import { BaseService } from 'src/infraestructure/common/base.service';
import { errorCodes } from 'src/infraestructure/error-messages';
import { CustomException } from 'src/infraestructure/exceptions/custom-exception';
import { LoggerService } from 'src/infraestructure/logger/logger.service';

export interface RequestModel extends Request {
  userPermissions: string[];
  userId: string;
  userRole: string;
}

@Injectable()
export class AuthPermissionsMiddleware
  extends BaseService
  implements NestMiddleware
{
  constructor(
    private readonly logger: LoggerService,
    private readonly authService: AuthService,
  ) {
    super();
  }

  async use(
    req: RequestModel,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    const namespace = `${this.getNamespace()}.use`;

    try {
      const authHeader = req.headers['authorization'];
      const tokenArray = authHeader?.split(' ');

      if (!tokenArray || tokenArray.length !== 2) {
        this.logger.customError(namespace, {
          message: 'Authorization header inválido o faltante',
        });
        throw new CustomException(
          errorCodes.UNAUTHORIZED.message,
          HttpStatus.UNAUTHORIZED,
          errorCodes.UNAUTHORIZED.code,
        );
      }

      const accessToken = tokenArray[1];

      this.logger.customInfo(namespace, {
        accessTokenPreview: accessToken.substring(0, 10) + '...',
      });

      // Decodificamos manualmente el token para obtener el issuer
      const decodedPayload = this.manualDecode(accessToken);
      const issuer = decodedPayload?.iss;

      if (!issuer) {
        throw new CustomException(
          errorCodes.NOT_FOUND_ISSUER.message,
          HttpStatus.UNAUTHORIZED,
          errorCodes.NOT_FOUND_ISSUER.code,
        );
      }

      this.logger.customInfo(namespace, {
        message: 'Issuer detectado',
        issuer,
      });

      // Validación de token según issuer
      let userValidated: GetValidateAuthDto;
      if (issuer.includes('cognito')) {
        this.logger.customInfo(namespace, { message: 'Usando flujo Cognito' });
        userValidated = await this.authService.validate({ accessToken });
      } else if (issuer.includes('azure') || issuer.includes('windows.net')) {
        this.logger.customInfo(namespace, {
          message: 'Usando flujo Azure B2C',
        });
        userValidated = await this.authService.validateAzureToken({
          accessToken,
        });
      } else {
        throw new CustomException(
          errorCodes.UNKNOWN_ISSUER.message,
          HttpStatus.UNAUTHORIZED,
          errorCodes.UNKNOWN_ISSUER.code,
        );
      }

      if (!userValidated) {
        throw new CustomException(
          errorCodes.UNAUTHORIZED.message,
          HttpStatus.UNAUTHORIZED,
          errorCodes.UNAUTHORIZED.code,
        );
      }

      this.logger.customInfo(namespace, {
        message: 'Token validado correctamente',
        userValidated,
      });

      // Obtener permisos
      const user: UserPermissionsDto =
        await this.authService.getPermissionsByEmail({
          email: userValidated.username ?? userValidated.upn,
        });

      if (!user) {
        throw new CustomException(
          errorCodes.PERMISSIONS_NOT_FOUND.message,
          HttpStatus.UNAUTHORIZED,
          errorCodes.PERMISSIONS_NOT_FOUND.code,
        );
      }

      const appName = 'PSS';
      const permissionsInfo = this.getPermissionsByApplication(user, appName);

      if (!permissionsInfo) {
        throw new CustomException(
          errorCodes.PERMISSIONS_NOT_FOUND.message,
          HttpStatus.UNAUTHORIZED,
          errorCodes.PERMISSIONS_NOT_FOUND.code,
        );
      }

      req.userPermissions = permissionsInfo.permissions ?? [];
      req.userId = permissionsInfo.userId;
      req.userRole = permissionsInfo.role;

      next();
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.use`, {
        message: 'Error en middleware de autenticación',
        error: error?.message,
      });
      throw new CustomException(
        errorCodes.UNAUTHORIZED.message,
        HttpStatus.UNAUTHORIZED,
        errorCodes.UNAUTHORIZED.code,
      );
    }
  }

  private manualDecode(token: string): any {
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new Error('Token mal formado');
    }
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      '=',
    );
    const decoded = Buffer.from(padded, 'base64').toString('utf8');
    return JSON.parse(decoded);
  }

  private getPermissionsByApplication(
    userPermissions: UserPermissionsDto,
    appName: string,
    organizationId?: string,
  ) {
    let applicationList = [];
    const { organizationsPermissions } = userPermissions;

    const organization = organizationsPermissions.find((org) =>
      organizationId ? org.organizationId === organizationId : true,
    );

    for (const { applications } of organizationsPermissions) {
      applicationList = [...applicationList, ...applications];
    }

    if (!organization) return null;

    const application = applicationList.find(
      (app) => app.application === appName,
    );

    if (!application) return null;

    const permissions = application.resources.reduce((acc, res) => {
      acc.push(...res.permissions);
      return acc;
    }, []);

    return {
      permissions: permissions.length > 0 ? permissions : null,
      role: application.role,
      userId: userPermissions.userId,
    };
  }
}
