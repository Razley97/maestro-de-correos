import { IsBoolean, IsUUID } from 'class-validator';

export class ActivateDeactivateTheftDto {
  @IsUUID()
  theftId: string;

  @IsBoolean()
  isActive: boolean;
}
