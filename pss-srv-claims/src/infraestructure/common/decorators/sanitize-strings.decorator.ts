import { Transform } from 'class-transformer';

export const SanitizeString = () => {
  return Transform(({ value }) => {
    if (typeof value !== 'string') {
      return value;
    }
    // Remueve caracteres especiales como <, > y otros utilizados en inyección de código
    return value.replace(/[<>;{}()$%&"'`=/]/g, '');
  });
};
