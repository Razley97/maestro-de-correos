import { IsEnum } from 'class-validator';
import { OSDescriptionsEnum, OSTypesEnum } from '../enums/OS365.enum';

export class PutServiceOrderDto {
  @IsEnum(OSTypesEnum)
  osType: OSTypesEnum;

  @IsEnum(OSDescriptionsEnum)
  osTypeDescription: OSDescriptionsEnum;
}
