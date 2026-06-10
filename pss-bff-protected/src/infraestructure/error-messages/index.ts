import { validationsErrors } from './categories/100.validations.errors';
import { autentizationErrors } from './categories/200.autentication.errors ';
import { databaseErrors } from './categories/300.database.errors';
import { serverErrors } from './categories/400.server.errors';
import { usuarioErrors } from './categories/500.user.errors';

export const errorCodes = {
  ...validationsErrors,
  ...autentizationErrors,
  ...databaseErrors,
  ...serverErrors,
  ...usuarioErrors,
};
