export const serverErrors = {
  UNKNOWN_ERROR: {
    code: 400,
    message: 'Error interno del servidor: error desconocido',
  },
  NOT_FOUND: {
    code: 401,
    message:
      'Lo sentimos, el recurso que estás buscando no pudo ser encontrado',
  },
  UNAUTHORIZED: {
    code: 402,
    message: 'Tu sesión ha expirado o las credenciales son incorrectas',
  },
  FORBIDDEN: {
    code: 403,
    message: 'No tienes los permisos necesarios para acceder a este recurso',
  },
  NOT_FOUND_ISSUER: {
    code: 404,
    message: 'Token mal formado: issuer no encontrado',
  },
  UNKNOWN_ISSUER: {
    code: 405,
    message: 'Token issuer desconocido',
  },
  PERMISSIONS_NOT_FOUND: {
    code: 406,
    message: 'Permisos de usuario no encontrados',
  },
};
