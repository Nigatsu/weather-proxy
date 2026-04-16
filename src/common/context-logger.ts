import { Logger } from '@nestjs/common';
import { getRequestId } from '@common/request-context';

export class ContextLogger {
  private readonly logger: Logger;

  constructor(context: string) {
    this.logger = new Logger(context);
  }

  private fmt(message: string): string {
    return `[${getRequestId()}] ${message}`;
  }

  log(message: string) {
    this.logger.log(this.fmt(message));
  }

  warn(message: string) {
    this.logger.warn(this.fmt(message));
  }

  error(message: string) {
    this.logger.error(this.fmt(message));
  }
}
