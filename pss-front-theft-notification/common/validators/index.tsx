const emailValidor = (_: any, value: string) => {
  if (
    !value ||
    value.match(
      /^[_a-z0-9-]+(\.[_a-z0-9-]+)*(\+[a-z0-9-]+)?@[a-z0-9-]+(\.[a-z0-9-]+)+$/,
    )
  ) {
    return Promise.resolve();
  }
  return Promise.reject(new Error('El formato de correo es inválido'));
};

const Validator = {
  emailValidor,
};

export default Validator;
