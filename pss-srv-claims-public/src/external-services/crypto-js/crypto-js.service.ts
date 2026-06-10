import { Injectable } from '@nestjs/common';
import * as CryptoJS from 'crypto-js';
import { LoggerService } from 'src/infraestructure/logger/logger.service';

@Injectable()
export class CryptoJsService {
  private readonly cryptoKey = process.env.CRYPTOJS_KEY;

  constructor(private readonly loggerService: LoggerService) {}

  encryptAndEncodeObject(originalObject: any): string {
    // Encriptar el objeto
    const encrypted = CryptoJS.AES.encrypt(
      JSON.stringify(originalObject),
      this.cryptoKey,
    ).toString();

    // Codificar en Base64 URL seguro
    const encoded = this.urlSafeBase64Encode(encrypted);

    return encoded;
  }

  decryptAndDecodeObject(encodedObject: string): any {
    // Decodificar de Base64 URL seguro
    const decoded = this.urlSafeBase64Decode(encodedObject);

    // Desencriptar el objeto
    const decrypted = CryptoJS.AES.decrypt(decoded, this.cryptoKey).toString(
      CryptoJS.enc.Utf8,
    );

    return JSON.parse(decrypted);
  }

  private urlSafeBase64Encode(input: string): string {
    return input.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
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
}
