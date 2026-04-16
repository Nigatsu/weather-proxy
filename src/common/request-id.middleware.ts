import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';
import { requestContext } from '@common/request-context';

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(_req: Request, _res: Response, next: NextFunction) {
    const store = { requestId: randomUUID() };
    requestContext.run(store, () => next());
  }
}
