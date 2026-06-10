const bufferABase64 = (buffer) => btoa(String.fromCharCode(...new Uint8Array(buffer)));
const base64ABuffer = (buffer) => Uint8Array.from(atob(buffer), (c) => c.charCodeAt(0));
const LONGITUD_SAL = 16;
const LONGITUD_VECTOR_INICIALIZACION = LONGITUD_SAL;

const generatePassword = async (password, sal, iteraciones, longitud, hash, algoritmo = 'AES-CBC') => {
  const encoder = new TextEncoder();
  let keyMaterial = await window.crypto.subtle.importKey('raw', encoder.encode(password), { name: 'PBKDF2' }, false, ['deriveKey']);
  return await window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: encoder.encode(sal),
      iterations: iteraciones,
      hash,
    },
    keyMaterial,
    { name: algoritmo, length: longitud },
    false,
    ['encrypt', 'decrypt']
  );
};

export const encrypt = async (password, textoPlano) => {
  const encoder = new TextEncoder();
  const sal = window.crypto.getRandomValues(new Uint8Array(16));
  const vectorInicializacion = window.crypto.getRandomValues(new Uint8Array(16));
  const bufferTextoPlano = encoder.encode(textoPlano);
  const clave = await generatePassword(password, sal, 100000, 256, 'SHA-256');
  const encrypted = await window.crypto.subtle.encrypt({ name: 'AES-CBC', iv: vectorInicializacion }, clave, bufferTextoPlano);
  return bufferABase64([...sal, ...vectorInicializacion, ...new Uint8Array(encrypted)]);
};

export const decrypt = async (password, encriptadoEnBase64) => {
  const decoder = new TextDecoder();
  const datosEncriptados = base64ABuffer(encriptadoEnBase64);
  const sal = datosEncriptados.slice(0, LONGITUD_SAL);
  const vectorInicializacion = datosEncriptados.slice(0 + LONGITUD_SAL, LONGITUD_SAL + LONGITUD_VECTOR_INICIALIZACION);
  const clave = await generatePassword(password, sal, 100000, 256, 'SHA-256');
  const datosDesencriptadosComoBuffer = await window.crypto.subtle.decrypt(
    { name: 'AES-CBC', iv: vectorInicializacion },
    clave,
    datosEncriptados.slice(LONGITUD_SAL + LONGITUD_VECTOR_INICIALIZACION)
  );
  return decoder.decode(datosDesencriptadosComoBuffer);
};
