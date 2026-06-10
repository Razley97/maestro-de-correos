import CryptoJS from 'crypto-js';

const cryptoKey = process.env.REACT_APP_CRYPTOJS_KEY || '';

const encryptAndEncodeObject = (originalObject: any): string => {
  const encrypted = CryptoJS.AES.encrypt(originalObject, cryptoKey).toString();

  const encoded = encrypted;

  return encoded;
};

export { encryptAndEncodeObject };
