import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'crypto';

type JwtPayload = Record<string, unknown> & {
  sub: string;
  email: string;
  role: string;
  exp?: number;
  iat?: number;
};

type JwtSignPayload = {
  sub: string;
  email: string;
  role: string;
};

@Injectable()
export class JwtTokenService {
  private readonly secret: string;
  private readonly expiresInSeconds: number;

  constructor(private readonly configService: ConfigService) {
    this.secret =
      this.configService.get<string>('JWT_SECRET') ?? 'dev-secret-change-me';
    this.expiresInSeconds = Number(
      this.configService.get<string>('JWT_EXPIRES_IN_SECONDS') ?? 86400,
    );
  }

  sign(payload: JwtSignPayload): {
    accessToken: string;
    expiresIn: number;
  } {
    const now = Math.floor(Date.now() / 1000);
    const fullPayload: JwtPayload = {
      ...payload,
      iat: now,
      exp: now + this.expiresInSeconds,
    };

    const header = this.encode({ alg: 'HS256', typ: 'JWT' });
    const body = this.encode(fullPayload);
    const signature = this.signPart(`${header}.${body}`);

    return {
      accessToken: `${header}.${body}.${signature}`,
      expiresIn: this.expiresInSeconds,
    };
  }

  verify(token: string): JwtPayload {
    const [header, body, signature] = token.split('.');
    if (!header || !body || !signature) {
      throw new UnauthorizedException('Token không hợp lệ');
    }

    const expectedSignature = this.signPart(`${header}.${body}`);
    const signatureBuffer = Buffer.from(signature);
    const expectedSignatureBuffer = Buffer.from(expectedSignature);

    if (
      signatureBuffer.length !== expectedSignatureBuffer.length ||
      !timingSafeEqual(signatureBuffer, expectedSignatureBuffer)
    ) {
      throw new UnauthorizedException('Token không hợp lệ');
    }

    let payload: JwtPayload;
    try {
      payload = JSON.parse(
        Buffer.from(body, 'base64url').toString('utf8'),
      ) as JwtPayload;
    } catch {
      throw new UnauthorizedException('Token không hợp lệ');
    }

    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
      throw new UnauthorizedException('Token không hợp lệ');
    }

    return payload;
  }

  private encode(value: unknown): string {
    return Buffer.from(JSON.stringify(value)).toString('base64url');
  }

  private signPart(value: string): string {
    return createHmac('sha256', this.secret).update(value).digest('base64url');
  }
}
