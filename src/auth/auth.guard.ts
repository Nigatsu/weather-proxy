import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ContextLogger } from '@common/context-logger';
import { GqlExecutionContext } from '@nestjs/graphql';
import { timingSafeEqual } from 'crypto';
import { env } from '@config/env';

@Injectable()
export class AuthGuard implements CanActivate {
  private readonly logger = new ContextLogger(AuthGuard.name);

  canActivate(context: ExecutionContext): boolean {
    const req = this.extractRequest(context);
    const header = req?.headers?.authorization ?? req?.headers?.Authorization;
    if (typeof header !== 'string' || !header.startsWith('Bearer ')) {
      this.logger.warn('Auth failed — missing bearer token');
      throw new UnauthorizedException('Missing bearer token');
    }
    const token = header.slice(7).trim();
    if (!this.safeCompare(token, env.API_TOKEN)) {
      this.logger.warn('Auth failed — invalid token');
      throw new UnauthorizedException('Invalid token');
    }
    this.logger.log('Auth succeeded');
    return true;
  }

  private extractRequest(context: ExecutionContext): any {
    if (context.getType<string>() === 'graphql') {
      return GqlExecutionContext.create(context).getContext().req;
    }
    return context.switchToHttp().getRequest();
  }

  private safeCompare(a: string, b: string): boolean {
    const ab = Buffer.from(a);
    const bb = Buffer.from(b);
    if (ab.length !== bb.length) return false;
    return timingSafeEqual(ab, bb);
  }
}
