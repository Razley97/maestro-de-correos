import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { objectToQueryString } from 'src/infraestructure/common/utils/query-parser.utils';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { UserPermissionsDto } from './dto/get-permissions.auth.dto';
import { GetValidateAuthDto } from './dto/get-validate.auth.dto';

@Injectable()
export class AuthService {
  private URL_AM_AUTH: string;
  private URL_AUTH: string;

  constructor(
    private readonly logger: LoggerService,
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.URL_AM_AUTH = this.configService.get<string>('accessManagerAuth.url');
    this.URL_AUTH = `${this.URL_AM_AUTH}/auth`;
  }

  async getPermissionsByEmail(parameters: any): Promise<UserPermissionsDto> {
    try {
      const queryString = objectToQueryString(parameters);
      const { data } = await this.httpService.axiosRef.get(
        `${this.URL_AUTH}/permissions?${queryString}`,
      );
      return data;
    } catch (error) {
      this.logger.customError(`AuthService.getPermissionsByEmail`, {
        error: error?.response?.data ?? error?.message,
      });
    }
  }

  async validate(validateRequestDto: any): Promise<GetValidateAuthDto> {
    try {
      console.log(validateRequestDto);
      const { data } = await this.httpService.axiosRef.post(
        `${this.URL_AUTH}/validate`,
        validateRequestDto,
      );
      return data;
    } catch (error) {
      this.logger.customError(`AuthService.validate`, {
        error: error?.response?.data ?? error?.message,
      });
    }
  }

  async validateAzureToken(
    validateRequestDto: any,
  ): Promise<GetValidateAuthDto> {
    const { accessToken } = validateRequestDto;

    const url = `${this.URL_AUTH}/validate-azure`;

    const { data } = await this.httpService.axiosRef.post(url, {
      accessToken,
    });
    return data;
  }
}
