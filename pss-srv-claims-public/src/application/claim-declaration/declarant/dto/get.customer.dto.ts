import { IsNotEmpty, IsString, MaxLength, Validate } from 'class-validator';
import { SanitizeString } from 'src/infraestructure/common/decorators/sanitize-strings.decorator';
import { RutValidator } from 'src/infraestructure/custom-validators/rut-validator';

export class GetCustomerDto {
  @IsString()
  @MaxLength(8)
  @IsNotEmpty()
  @SanitizeString()
  deviceId: string;

  @Validate(RutValidator)
  @IsString()
  @MaxLength(30)
  @IsNotEmpty()
  customerIdentityNumber: string;
}
