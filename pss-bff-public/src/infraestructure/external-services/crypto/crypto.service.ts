import { Injectable } from '@nestjs/common';
import CryptoJS from 'crypto-js';

@Injectable()
export class CryptoJsService {
  private readonly cryptoKey = process.env.CRYPTOJS_KEY;
  private readonly publicApiKey = process.env.PSS_FRONT_API_KEY;

  encryptAndEncodeObject(originalObject: any): string {
    // Encriptar el objeto
    const encrypted = CryptoJS.AES.encrypt(
      originalObject,
      this.cryptoKey,
    ).toString();

    return encrypted;
  }

  decryptApiKey(encryptedApiKey: string): string {
    const decoded = this.urlSafeBase64Decode(encryptedApiKey);

    // Desencriptar el objeto
    const decrypted = CryptoJS.AES.decrypt(decoded, this.cryptoKey).toString(
      CryptoJS.enc.Utf8,
    );

    return decrypted;
  }

  private urlSafeBase64Decode(input: string): string {
    let output = input.replace(/-/g, '+').replace(/_/g, '/');
    switch (output.length % 4) {
      case 0:
        break;
      case 2:
        output += '==';
        break;
      case 3:
        output += '=';
        break;
      default:
        throw 'Invalid base64 URL string';
    }
    return output;
  }

  validateApiKey(encodedObject: string): boolean {
    // Compara la API key proporcionada con la almacenada
    const apiKey = this.decryptApiKey(encodedObject);
    return apiKey === this.publicApiKey;
  }
}
