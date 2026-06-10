// utils/cryptoHelper.ts
import CryptoJS from 'crypto-js';

const cryptoKey = process.env.NEXT_PUBLIC_CRYPTOJS_KEY || '';

const encryptAndEncodeObject = (originalObject: any): string => {
  const encrypted = CryptoJS.AES.encrypt(originalObject, cryptoKey).toString();
  return encrypted;
};

export { encryptAndEncodeObject };
