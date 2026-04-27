import { Injectable } from '@nestjs/common';
import {
  randomBytes,
  scrypt as scryptCallback,
  type ScryptOptions,
  timingSafeEqual,
} from 'crypto';
const KEY_LENGTH = 64;
const SCRYPT_PARAMS = {
  N: 16384,
  r: 8,
  p: 1,
};

@Injectable()
export class PasswordService {
  async hash(password: string): Promise<string> {
    const salt = randomBytes(16).toString('base64url');
    const key = await this.scrypt(password, salt, SCRYPT_PARAMS);

    return `scrypt$${SCRYPT_PARAMS.N}$${SCRYPT_PARAMS.r}$${SCRYPT_PARAMS.p}$${salt}$${key.toString('base64url')}`;
  }

  async verify(password: string, storedPassword: string): Promise<boolean> {
    if (!storedPassword.startsWith('scrypt$')) {
      return password === storedPassword;
    }

    const [, n, r, p, salt, storedKey] = storedPassword.split('$');
    if (!n || !r || !p || !salt || !storedKey) {
      return false;
    }

    const key = await this.scrypt(password, salt, {
      N: Number(n),
      r: Number(r),
      p: Number(p),
    });
    const storedKeyBuffer = Buffer.from(storedKey, 'base64url');

    return (
      key.length === storedKeyBuffer.length &&
      timingSafeEqual(key, storedKeyBuffer)
    );
  }

  isHashed(password: string): boolean {
    return password.startsWith('scrypt$');
  }

  private scrypt(
    password: string,
    salt: string,
    options: ScryptOptions,
  ): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      scryptCallback(password, salt, KEY_LENGTH, options, (error, key) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(key);
      });
    });
  }
}
