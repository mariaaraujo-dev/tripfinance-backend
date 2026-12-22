import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'crypto';

function base64UrlDecode(input: string): string {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  return Buffer.from(padded, 'base64').toString('utf8');
}

function signHs256(headerB64: string, payloadB64: string, secret: string): string {
  return createHmac('sha256', secret)
    .update(`${headerB64}.${payloadB64}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const authHeader: string | undefined = req.headers?.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Token Bearer ausente.');
    }

    const token = authHeader.slice(7).trim();
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new UnauthorizedException('Token JWT malformado.');
    }

    const [headerB64, payloadB64, signatureB64] = parts;
    const secret = process.env.JWT_SECRET || process.env.SECRET_KEY;

    if (!secret) {
      throw new UnauthorizedException('JWT_SECRET não configurado no servidor.');
    }

    const expectedSig = signHs256(headerB64, payloadB64, secret);
    const sigBuf = Buffer.from(signatureB64);
    const expBuf = Buffer.from(expectedSig);

    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
      throw new UnauthorizedException('Assinatura JWT inválida.');
    }

    let payload: Record<string, any>;
    try {
      payload = JSON.parse(base64UrlDecode(payloadB64));
    } catch {
      throw new UnauthorizedException('Payload JWT inválido.');
    }

    if (typeof payload.exp === 'number' && Date.now() >= payload.exp * 1000) {
      throw new UnauthorizedException('Token JWT expirado.');
    }

    req.user = payload;
    return true;
  }
}