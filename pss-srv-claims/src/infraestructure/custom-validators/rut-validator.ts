import {
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { format, validate } from 'rut.js';
import { IdentifierType } from '../common/enums/identifier-type.enum';

@ValidatorConstraint({ name: 'RutValidator', async: false })
export class RutValidator implements ValidatorConstraintInterface {
  validate(rut: string, args: ValidationArguments) {
    const object = args.object as any;

    if (
      args.property === 'declarantIdentityNumber' &&
      object.identifierType === IdentifierType.RUT
    ) {
      return validate(format(rut));
    }

    if (
      args.property === 'customerIdentityNumber' &&
      object.customerIdentifierType === IdentifierType.RUT
    ) {
      return validate(format(rut));
    }

    return true;
  }

  defaultMessage(args: ValidationArguments) {
    return `${args.property} is not a valid RUT!`;
  }
}
